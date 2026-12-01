// Name lookup for the chat page: visitors can type a real project name, but the answer only carries
// the nickname (Tier 1) or basic info (Tier 2). Real Tier 1 names never reach the browser.
import { getData } from "../lib/data.js";
import { lookupName } from "./chat.js";
import { json, ip, limited } from "../lib/http.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return json(res, 405, { error: "method" });
  if (limited("find:" + ip(req), 60, 10 * 60 * 1000)) return json(res, 429, { error: "rate_limited" });
  const sp = new URL(req.url, "http://x").searchParams;
  const d = await getData();
  let q = String(sp.get("q") || "").slice(0, sp.get("text") ? 300 : 120);
  if (sp.get("text")) q = scan(d, q);
  const hits = (q ? lookupName(d, q) : []).map((h) => h.tier === 1 ? { tier: 1, id: h.id, name: h.nickname, q }
    : { tier: 2, id: h.id, name: h.name, district: h.district || "", status: h.status || "", q });
  return json(res, 200, { hits }, { "cache-control": "no-store" });
}

// Find the longest run of words in a free-text message that matches a project name.
const GENERIC = new Set("istanbul residence residences residential park city tower towers evleri evler konutlari konaklari villa villas villalari project projects apartment apartments home homes house houses sea view new with near what price prices about tell more the and for".split(" "));
const norm = (s) => String(s || "").toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/[^a-z0-9]+/g, " ").trim();
function scan(d, text) {
  const words = norm(text).split(" ").filter(Boolean);
  for (let n = Math.min(4, words.length); n >= 1; n--)
    for (let i = 0; i + n <= words.length; i++) {
      const ws = words.slice(i, i + n), q = ws.join(" ");
      if (q.length < 4 || ws.every((w) => GENERIC.has(w) || w.length < 3)) continue;
      if (n === 1 && q.length < 5) continue;
      if (lookupName(d, q).length) return q;
    }
  return "";
}
