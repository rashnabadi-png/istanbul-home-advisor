// Builds the bot's project list from the Google Sheet, with a bundled snapshot as fallback.
// Rules (two tiers, from Dec 2026):
//  - Tier 1 "Active Sales" = on sale now from the developer / sales office. The bot recommends these:
//    rows in "Tier 1 Research" with Approved? = "Yes" AND a tier starting with "1" in Source Inventory column C.
//  - Tier 1 projects without approved research -> name recognition only (tier1x).
//  - Tier 2 "Existing Info" (old Tier 2 + Tier 3) -> the bot can describe the project (district, developer,
//    status, description) but never gives a price: no active developer sales, only 2nd-hand/resale may be available.
//  - "Removed" -> ignored.
import fs from "node:fs";
import { readRanges, writeRanges, sheetsConfigured } from "./sheet.js";
import { parseMapLink, resolveMapLink } from "./geo.js";

const COLS = ["id","name_in_list","official_name","match_confidence","sales_status","side","district","neighbourhood",
  "developer","property_types","segment","total_units","blocks_floors","land_area_m2","unit_types","unit_sizes_m2",
  "project_status","delivery_date","starting_price","price_by_unit_type","price_per_m2","payment_plan",
  "price_source_and_date","citizenship","title_deed","vat_rate","title_deed_fee","views","facilities",
  "nearby_transport","key_selling_points","best_for","description","official_url","sources","notes","approved"];

const TTL = 10 * 60 * 1000; // re-read the sheet at most every 10 minutes
let cache = null, cacheAt = 0;

const s = (v, n = 400) => {
  v = String(v ?? "").replace(/\s+/g, " ").trim();
  return v.length <= n ? v : v.slice(0, n - 1) + "…";
};
const list = (v) => s(v, 600).split("|").map((x) => x.trim()).filter(Boolean);

export function usdFrom(text) {
  const m = String(text || "").match(/\$\s?(\d[\d,.]*)\s*(k|m)?\b/i);
  if (!m) return null;
  let digits = m[1];
  digits = (digits.match(/\./g) || []).length > 1 ? digits.replace(/[.,]/g, "") : digits.replace(/,/g, "");
  let n = parseFloat(digits);
  if (m[2]) n *= m[2].toLowerCase() === "k" ? 1e3 : 1e6;
  return n > 1000 ? Math.round(n) : null;
}

function toProject(o) {
  const name = o.name_in_list;
  const risk = [];
  if (/babacan/i.test(name + " " + o.developer)) risk.push("developer-investigation");
  const sales = s(o.sales_status);
  if (/^(sold|resale)/i.test(sales)) risk.push("no-developer-stock");
  const from_ = s(o.starting_price, 220);
  return {
    id: o.id, name: s(o.official_name) || name, listName: name, conf: s(o.match_confidence).toLowerCase(),
    sales, side: s(o.side), district: s(o.district), hood: s(o.neighbourhood), dev: s(o.developer, 120),
    type: s(o.property_types, 120), seg: s(o.segment), units: s(o.total_units, 80), status: s(o.project_status),
    delivery: s(o.delivery_date, 120), unitTypes: s(o.unit_types, 150), sizes: s(o.unit_sizes_m2, 200),
    from_, prices: s(o.price_by_unit_type, 400), pay: s(o.payment_plan, 220), priceSrc: s(o.price_source_and_date, 220),
    cit: s(o.citizenship, 200), deed: s(o.title_deed, 80), vat: s(o.vat_rate, 100), views: s(o.views, 100),
    fac: s(o.facilities, 260), transport: s(o.nearby_transport, 220), ksp: list(o.key_selling_points),
    bestFor: list(o.best_for), desc: s(o.description, 500), url: s(o.official_url, 200),
    caution: s(o.notes, 600), risk, fromUSD: usdFrom(from_),
  };
}

function snapshot() {
  const read = (f) => JSON.parse(fs.readFileSync(new URL("./snapshot/" + f, import.meta.url), "utf8"));
  let pins = []; try { pins = read("pins.json"); } catch {}
  return { projects: read("data.json"), names: read("names.json"), pins, source: "snapshot" };
}

async function fromSheet() {
  const [research, inventory, links, locs] = await readRanges(["'Tier 1 Research'!A2:AK1000", "'Source Inventory'!A2:AC3000",
    "'Source Inventory'!AI2:AI3000", "'Source Inventory'!AS2:AU3000"]);
  const d = buildFromRows(research, inventory, links, locs);
  await upgradeLocations(d).catch((e) => console.error("Location upgrade skipped:", e.message));
  return d;
}

// Short Google Maps links in "Map Location" (column AI) are opened here, and the exact spot is written
// back to Latitude / Longitude / Location accuracy (AS:AU). A few per refresh, so the sheet improves by itself.
async function upgradeLocations(d, max = 30) {
  const todo = d.locRows.filter((x) => x.link && !/^exact/i.test(x.acc)).slice(0, max);
  if (!todo.length) return;
  const out = [];
  const work = todo.map(async (x) => {
    const ll = parseMapLink(x.link) || await resolveMapLink(x.link);
    if (!ll) return;
    x.lat = ll[0]; x.lng = ll[1]; x.acc = "Exact – map link";
    out.push({ range: `'Source Inventory'!AS${x.row}:AU${x.row}`, values: [[x.lat, x.lng, x.acc]] });
    d.applyLoc(x);
  });
  await Promise.race([Promise.allSettled(work), new Promise((r) => setTimeout(r, 7000))]);
  if (out.length) await writeRanges(out);
}

const accKind = (a) => /^exact/i.test(a) ? "exact" : /neighbourhood/i.test(a) ? "hood" : /district/i.test(a) ? "district" : "";

// Tier 2 never shows a price: drop any sentence or bracket in a description that mentions money.
const MONEY = /[$€£]|\b(usd|eur|tl|try|million|billion)\b|\d[\d.,]*\s?(k|m)\b/i;
export const noPrice = (t) => String(t || "").replace(/\([^)]*\)/g, (m) => (MONEY.test(m) ? "" : m))
  .split(/(?<=[.!?])\s+/).filter((x) => !MONEY.test(x)).join(" ").replace(/\s{2,}/g, " ").replace(/\s+([.,;])/g, "$1").trim();

// ===== Nicknames: visitors only ever see a project's nickname ("Marketing Alias Name", filled from the
// Nicknames tab). The real name, developer and links stay on the server for agents and the Leads tab.
const GENERIC = new Set(("residence residences rezidans residans suites suite homes home evleri evler konutlari konutları konaklari konakları " +
  "villalari villaları villas villa istanbul i̇stanbul city park tower towers project projesi the and by of new yeni life garden " +
  "premium plus gyo insaat inşaat yapi yapı holding group grubu a.s. as.").split(" "));
const words = (t) => String(t || "").toLocaleLowerCase("tr").match(/[\p{L}\p{N}][\p{L}\p{N}'’.-]*/gu) || [];
const reEsc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export function fallbackNick(p) {
  const kind = /villa/i.test(p.type) ? "Villas" : /brand|hotel|serviced/i.test(p.type) ? "Serviced Suites" : "Homes";
  return ((p.hood || p.district || "Istanbul").split(/[\/(,]/)[0].trim() + " " + kind).slice(0, 60);
}
// Replace the real name and its spellings with the nickname, and the developer with "the developer",
// in every visitor-facing text.
const STOP = new Set(("about after also area based before being between both brand branded built building centre center " +
  "close company complete completed construction delivered developer development district east estate first from have " +
  "here investment just listed living located luxury main marina mixed near north office offices over phase platform " +
  "price project projects real ready resale sales sale second shopping shops site south stage still that their there " +
  "these this through units under view views west where which with within work").split(" "));
export function maskProject(p) {
  const area = new Set(words(p.district + " " + p.hood));
  const keep = (w) => w.length >= 3 && !GENERIC.has(w) && !STOP.has(w) && !area.has(w) && !/^\d+$/.test(w);
  const namePh = [p.listName, p.name, ...String(p.name).split(/[()\/–—]| - /)].map((x) => String(x || "").trim()).filter((x) => x.length >= 3);
  const devPh = String(p.dev).split(/[;,\/()]| and | with | per /).map((x) => x.replace(/\b(builder|developer|by|construction)\b.*$/i, "").trim()).filter((x) => x.length >= 3);
  const nameTok = [...new Set(words(p.listName + " " + p.name))].filter(keep);
  const devTok = devPh.map((x) => words(x)[0]).filter((w) => w && keep(w) && w.length >= 4);
  const rx = (t) => new RegExp("(?<![\\p{L}\\p{N}])" + reEsc(t) + "(?![\\p{L}\\p{N}])", "giu");
  const mask = (t) => {
    let x = String(t || "");
    for (const ph of devPh.sort((a, b) => b.length - a.length)) x = x.replace(rx(ph), "the developer");
    for (const ph of namePh.sort((a, b) => b.length - a.length)) x = x.replace(rx(ph), p.nick);
    for (const w of devTok) x = x.replace(rx(w), "the developer");
    for (const w of nameTok) if (!words(p.nick).includes(w)) x = x.replace(rx(w), "");
    return x.replace(/(the developer[\s'’s]*){2,}/giu, "the developer ").replace(/\b(a|an) the developer\b/giu, "a")
      .replace(/^the developer listed developer/i, "Listed developer").replace(/-the developer/g, "").replace(/\(\s*\)/g, "").replace(/\s+([,.;:)'’])/g, "$1").replace(/\s{2,}/g, " ").trim();
  };
  const pub = {};
  for (const k of ["desc", "prices", "pay", "priceSrc", "cit", "deed", "vat", "views", "fac", "transport", "units", "type", "from_", "delivery", "caution"]) pub[k] = mask(p[k]);
  pub.ksp = (p.ksp || []).map(mask).filter((x) => x.length > 3);
  return Object.assign(p, { real: { name: p.name, listName: p.listName, dev: p.dev, url: p.url } }, pub);
}

export function buildFromRows(research, inventory, links = [], locs = []) {
  const tierOf = new Map(inventory.map((r) => [String(r[0] || "").trim(), String(r[2] || "")]));
  const nameOf = new Map(inventory.map((r) => [String(r[0] || "").trim(), String(r[1] || "")]));
  const nickOf = new Map(inventory.map((r) => [String(r[0] || "").trim(), s(r[28], 60)]));
  const projects = [];
  const live = new Set();
  for (const row of research) {
    const o = Object.fromEntries(COLS.map((c, i) => [c, row[i] ?? ""]));
    o.id = String(o.id).trim();
    if (!o.id || !/^1/.test(tierOf.get(o.id) || "")) continue;
    if (String(o.approved).trim().toLowerCase() !== "yes") continue;
    if (["not found", "not researched", ""].includes(String(o.match_confidence).trim().toLowerCase())) continue;
    const p = toProject(o);
    p.nick = nickOf.get(o.id) || fallbackNick(p);
    projects.push(maskProject(p));
    live.add(o.id);
  }
  // tier2 entries: [id, name, district, developer, status, description] - info only, never a price.
  const infoOf = new Map(inventory.map((r) => [String(r[0] || "").trim(),
    [s(r[6], 80), s(r[19], 120), s(r[17], 60), noPrice(s(r[26], 600)).slice(0, 400)]]));
  const names = { tier1x: [], tier2: [], tier3: [] };
  for (const [id, tier] of tierOf) {
    if (!id || live.has(id)) continue;
    if (/^1/.test(tier)) names.tier1x.push([id, nameOf.get(id)]);
    else if (/^[23]/.test(tier)) names.tier2.push([id, nameOf.get(id), ...infoOf.get(id)]);
  }
  if (projects.length < 10) throw new Error("Too few approved projects in the sheet (" + projects.length + ")");
  // Locations: green pins = the approved Tier 1 projects above; grey pins = every other project we know.
  const locRows = inventory.map((r, i) => {
    const l = locs[i] || [];
    return { row: i + 2, id: String(r[0] || "").trim(), name: String(r[1] || "").trim(), tier: String(r[2] || "").charAt(0),
      link: String((links[i] || [])[0] || "").split("|")[0].trim(), lat: parseFloat(l[0]), lng: parseFloat(l[1]), acc: String(l[2] || "") };
  }).filter((x) => /^IST-/.test(x.id) && /[123]/.test(x.tier));
  const byId = new Map(projects.map((p) => [p.id, p]));
  const pins = [];
  const applyLoc = (x) => {
    if (!isFinite(x.lat) || !isFinite(x.lng)) return;
    const p = byId.get(x.id), loc = { lat: +x.lat.toFixed(6), lng: +x.lng.toFixed(6), acc: accKind(x.acc) };
    if (p) Object.assign(p, loc);
    else { const i = pins.findIndex((q) => q[0] === x.id), row = [x.id, x.name, +x.tier, loc.lat, loc.lng, loc.acc]; if (i >= 0) pins[i] = row; else pins.push(row); }
  };
  locRows.forEach(applyLoc);
  return { projects, names, pins, locRows, applyLoc, source: "sheet" };
}

export async function getData() {
  if (cache && Date.now() - cacheAt < TTL) return cache;
  let d;
  if (sheetsConfigured()) {
    try { d = await fromSheet(); }
    catch (e) { console.error("Sheet load failed, using snapshot:", e.message); d = cache || snapshot(); }
  } else d = snapshot();
  cache = d; cacheAt = Date.now();
  return d;
}

// Public view: never send internal notes to the browser.
// Public view: nickname only - no real name, developer, link or internal notes ever reach the browser.
export const publicProject = ({ caution, real, name, listName, dev, url, ...p }) => ({ ...p, name: p.nick });

// For the team (Leads / Users tabs): turn project ids into "ID Real name (shown as: Nickname)".
export async function teamLabel(list) {
  const d = await getData().catch(() => null);
  const by = new Map((d?.projects || []).map((p) => [p.id, p]));
  return (list || []).map((x) => {
    const id = (String(x).match(/IST-[AEX]-\d+/) || [])[0], p = id && by.get(id);
    return p ? `${id} ${p.real?.listName || p.listName} (shown as: ${p.nick})` : String(x);
  });
}
