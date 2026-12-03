/* Foresight area guide: why each district, what it is best for, and why a project fits a buyer's goal.
   Used by the advisor (chat.html) and the neighbourhood map (explore.html), and mirrored in the design draft.
   Short points only. A district's "best for" tags also get "citizenship" automatically when one of its
   available projects is priced at citizenship level. */
(function (root) {
  // f: three short points (codes from F below), g: goals it suits best
  const D = {
    "Adalar":        {f:["coast","quiet","summer"],     g:["living"]},
    "Arnavutköy":    {f:["airport","growth","newbuild"], g:["investment"]},
    "Ataşehir":      {f:["finance","families","malls"], g:["living","investment","rental"]},
    "Avcılar":       {f:["students","value","coast"],   g:["rental","investment"]},
    "Bağcılar":      {f:["metro","value","newbuild"],   g:["investment","rental"]},
    "Bahçelievler":  {f:["metro","central","value"],    g:["rental","living"]},
    "Bakırköy":      {f:["coast","metro","malls"],      g:["living","rental"]},
    "Başakşehir":    {f:["families","green","hospital"],g:["living","investment"]},
    "Bayrampaşa":    {f:["metro","central","value"],    g:["rental"]},
    "Beşiktaş":      {f:["prestige","bosphorus","metro"],g:["living","rental"]},
    "Beykoz":        {f:["green","bosphorus","quiet"],  g:["living"]},
    "Beylikdüzü":    {f:["value","newbuild","coast"],   g:["investment","living"]},
    "Beyoğlu":       {f:["tourists","central","history"],g:["rental","investment"]},
    "Büyükçekmece":  {f:["coast","value","quiet"],      g:["living","investment"]},
    "Çatalca":       {f:["green","summer","value"],     g:["living"]},
    "Çekmeköy":      {f:["green","families","metro"],   g:["living"]},
    "Esenler":       {f:["metro","value","central"],    g:["rental"]},
    "Esenyurt":      {f:["value","newbuild","rentdemand"],g:["investment","rental"]},
    "Eyüpsultan":    {f:["newbuild","green","business"],g:["living","investment"]},
    "Fatih":         {f:["history","tourists","central"],g:["rental"]},
    "Gaziosmanpaşa": {f:["newbuild","value","metro"],   g:["investment"]},
    "Güngören":      {f:["central","value","metro"],    g:["rental"]},
    "Kadıköy":       {f:["central","ferry","malls"],    g:["living","rental"]},
    "Kağıthane":     {f:["business","newbuild","metro"],g:["investment","rental"]},
    "Kartal":        {f:["coast","metro","newbuild"],   g:["living","investment"]},
    "Küçükçekmece":  {f:["coast","metro","newbuild"],   g:["investment","living"]},
    "Maltepe":       {f:["coast","metro","families"],   g:["living"]},
    "Pendik":        {f:["sabiha","coast","newbuild"],  g:["investment","living"]},
    "Sancaktepe":    {f:["growth","value","newbuild"],  g:["investment"]},
    "Sarıyer":       {f:["prestige","bosphorus","green"],g:["living"]},
    "Silivri":       {f:["summer","coast","value"],     g:["living"]},
    "Sultanbeyli":   {f:["value","growth","quiet"],     g:["investment"]},
    "Sultangazi":    {f:["value","growth","newbuild"],  g:["investment"]},
    "Şile":          {f:["summer","coast","green"],     g:["living"]},
    "Şişli":         {f:["central","business","metro"], g:["rental","investment"]},
    "Tuzla":         {f:["coast","students","sabiha"],  g:["living","investment"]},
    "Ümraniye":      {f:["business","metro","families"],g:["living","investment"]},
    "Üsküdar":       {f:["bosphorus","ferry","history"],g:["living","rental"]},
    "Zeytinburnu":   {f:["coast","central","metro"],    g:["rental","investment"]}
  };
  const F = {
    en:{metro:"Metro close by",bosphorus:"Bosphorus and sea views",coast:"By the sea",families:"Popular with families",green:"Green and leafy",quiet:"Calm and quiet",business:"Near the business districts",finance:"Next to the Finance Center",airport:"Close to Istanbul Airport",sabiha:"Close to Sabiha Gökçen Airport",value:"Good value for money",newbuild:"Lots of new projects",central:"Central, close to everything",prestige:"A prestige address",tourists:"Strong short-stay demand",students:"Universities nearby",history:"Historic old city",malls:"Big malls and shops",hospital:"Big city hospital",summer:"Summer homes and nature",ferry:"Ferries across the Bosphorus",growth:"Fast-growing area",rentdemand:"Steady demand from tenants"},
    tr:{metro:"Metroya yakın",bosphorus:"Boğaz ve deniz manzarası",coast:"Deniz kenarında",families:"Ailelerin tercihi",green:"Yeşil ve ağaçlık",quiet:"Sakin ve huzurlu",business:"İş merkezlerine yakın",finance:"Finans Merkezi'nin yanında",airport:"İstanbul Havalimanı'na yakın",sabiha:"Sabiha Gökçen'e yakın",value:"Fiyatına göre iyi",newbuild:"Çok sayıda yeni proje",central:"Merkezi, her yere yakın",prestige:"Prestijli bir adres",tourists:"Kısa dönem kiralamaya talep yüksek",students:"Üniversitelere yakın",history:"Tarihi yarımada",malls:"Büyük AVM'ler ve mağazalar",hospital:"Şehir hastanesi yakında",summer:"Yazlıklar ve doğa",ferry:"Boğaz'da vapur bağlantısı",growth:"Hızla büyüyen bölge",rentdemand:"Kiracı talebi sürekli"},
    ar:{metro:"قريب من المترو",bosphorus:"إطلالة على البوسفور والبحر",coast:"على البحر",families:"مفضّل لدى العائلات",green:"أخضر ومليء بالأشجار",quiet:"هادئ ومريح",business:"قريب من مراكز الأعمال",finance:"بجوار مركز إسطنبول المالي",airport:"قريب من مطار إسطنبول",sabiha:"قريب من مطار صبيحة كوكجن",value:"سعر جيد مقابل ما تحصل عليه",newbuild:"مشاريع جديدة كثيرة",central:"في الوسط، قريب من كل شيء",prestige:"عنوان راقٍ",tourists:"طلب قوي على الإيجار القصير",students:"قريب من الجامعات",history:"المدينة القديمة التاريخية",malls:"مولات ومتاجر كبيرة",hospital:"مستشفى المدينة الكبير",summer:"بيوت صيفية وطبيعة",ferry:"عبّارات عبر البوسفور",growth:"منطقة تنمو بسرعة",rentdemand:"طلب ثابت من المستأجرين"},
    fa:{metro:"نزدیک مترو",bosphorus:"منظرهٔ بسفر و دریا",coast:"کنار دریا",families:"محبوب خانواده‌ها",green:"سرسبز و پردرخت",quiet:"آرام و بی‌سروصدا",business:"نزدیک مراکز تجاری",finance:"کنار مرکز مالی استانبول",airport:"نزدیک فرودگاه استانبول",sabiha:"نزدیک فرودگاه صبیحه گوکچن",value:"قیمت مناسب نسبت به کیفیت",newbuild:"پروژه‌های نوساز زیاد",central:"مرکزی، نزدیک همه‌جا",prestige:"آدرسی معتبر و شیک",tourists:"تقاضای بالا برای اجارهٔ کوتاه‌مدت",students:"نزدیک دانشگاه‌ها",history:"شهر قدیمی و تاریخی",malls:"مراکز خرید بزرگ",hospital:"بیمارستان بزرگ شهری",summer:"خانه‌های ییلاقی و طبیعت",ferry:"کشتی‌های عبور از بسفر",growth:"منطقه‌ای که سریع رشد می‌کند",rentdemand:"تقاضای ثابت مستأجر"},
    ru:{metro:"Рядом метро",bosphorus:"Виды на Босфор и море",coast:"У моря",families:"Популярен у семей",green:"Много зелени",quiet:"Тихо и спокойно",business:"Рядом деловые районы",finance:"Рядом Финансовый центр",airport:"Близко к аэропорту Стамбула",sabiha:"Близко к аэропорту Сабиха Гёкчен",value:"Хорошая цена",newbuild:"Много новых проектов",central:"Центр, всё рядом",prestige:"Престижный адрес",tourists:"Высокий спрос на краткую аренду",students:"Рядом университеты",history:"Исторический центр",malls:"Крупные ТЦ и магазины",hospital:"Большая городская больница",summer:"Дачи и природа",ferry:"Паромы через Босфор",growth:"Быстро растущий район",rentdemand:"Стабильный спрос арендаторов"}
  };
  const G = {
    en:{living:"Living",investment:"Investment",rental:"Rental income",citizenship:"Citizenship",best:"Best for"},
    tr:{living:"Oturmak",investment:"Yatırım",rental:"Kira geliri",citizenship:"Vatandaşlık",best:"En uygun"},
    ar:{living:"السكن",investment:"الاستثمار",rental:"دخل الإيجار",citizenship:"الجنسية",best:"الأنسب لـ"},
    fa:{living:"سکونت",investment:"سرمایه‌گذاری",rental:"درآمد اجاره",citizenship:"شهروندی",best:"مناسب برای"},
    ru:{living:"Жить",investment:"Инвестиции",rental:"Доход от аренды",citizenship:"Гражданство",best:"Подходит для"}
  };
  // Why a project fits (one short line on the card)
  const W = {
    en:{cit:"Priced for citizenship",ready:"Ready to move in",metro:"Close to the metro",view:"Sea or Bosphorus views",family:"Good for families",rental:"Good rental demand",invest:"Good investment pick",short:"Suits short-term rental",green:"Green setting",fac:"Pool and gym",value:"Good starting price",plan:"Payment plan available"},
    tr:{cit:"Vatandaşlığa uygun fiyat",ready:"Hemen taşınmaya hazır",metro:"Metroya yakın",view:"Deniz veya Boğaz manzarası",family:"Aileler için uygun",rental:"Kiracı talebi iyi",invest:"Yatırım için iyi bir seçim",short:"Kısa dönem kiralamaya uygun",green:"Yeşil bir çevre",fac:"Havuz ve spor salonu",value:"Uygun başlangıç fiyatı",plan:"Taksit imkânı var"},
    ar:{cit:"سعره مناسب للجنسية",ready:"جاهز للسكن فورًا",metro:"قريب من المترو",view:"إطلالة على البحر أو البوسفور",family:"مناسب للعائلات",rental:"طلب جيد على الإيجار",invest:"خيار جيد للاستثمار",short:"مناسب للإيجار القصير",green:"محيط أخضر",fac:"مسبح وصالة رياضية",value:"سعر بداية جيد",plan:"خطة تقسيط متاحة"},
    fa:{cit:"قیمت مناسب برای شهروندی",ready:"آمادهٔ سکونت",metro:"نزدیک مترو",view:"منظرهٔ دریا یا بسفر",family:"مناسب خانواده",rental:"تقاضای خوب برای اجاره",invest:"انتخاب خوب برای سرمایه‌گذاری",short:"مناسب اجارهٔ کوتاه‌مدت",green:"محیط سرسبز",fac:"استخر و باشگاه",value:"قیمت شروع مناسب",plan:"امکان پرداخت اقساطی"},
    ru:{cit:"Цена подходит для гражданства",ready:"Можно въезжать сразу",metro:"Рядом метро",view:"Вид на море или Босфор",family:"Хорошо для семьи",rental:"Хороший спрос на аренду",invest:"Хороший вариант для инвестиций",short:"Подходит для краткой аренды",green:"Зелёное окружение",fac:"Бассейн и спортзал",value:"Хорошая стартовая цена",plan:"Есть рассрочка"}
  };
  const norm = s => String(s || "").toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const KEYS = Object.keys(D), NK = KEYS.map(k => [norm(k), k]);
  const lang = l => (F[l] ? l : "en");
  // Find the district named in any text ("Eyüpsultan", "BEYLİKDÜZÜ", "Kadıköy, Moda" ...)
  function find(name) {
    const n = norm(name); if (!n) return null;
    let best = null, at = 1e9;
    for (const [k, key] of NK) { const i = (" " + n + " ").indexOf(" " + k + " "); if (i >= 0 && i < at) { at = i; best = key; } }
    if (best) return best;
    for (const [k, key] of NK) if (n.includes(k)) return key;
    return null;
  }
  const isCit = p => /^yes/i.test(String(p && p.cit || ""));
  function points(name, l) { const k = find(name); if (!k) return []; const T = F[lang(l)]; return D[k].f.map(c => T[c] || F.en[c]); }
  function goals(name, projects) {
    const k = find(name); const g = k ? D[k].g.slice() : [];
    if ((projects || []).some(isCit) && !g.includes("citizenship")) g.push("citizenship");
    return g;
  }
  const goalLabel = (g, l) => (G[lang(l)][g] || G.en[g] || g);
  // Map the buyer's purpose to the area tags
  const GOALMAP = {living:"living", residence:"living", holiday:"living", investment:"investment", rental:"rental", citizenship:"citizenship"};
  function goalScore(name, goal, projects) { const want = GOALMAP[goal]; if (!want) return 0; return goals(name, projects).includes(want) ? 1 : 0; }
  // One or two reasons a project fits the buyer's purpose
  function projectWhy(p, goal, l, max) {
    const T = W[lang(l)], out = [];
    const txt = [p.desc, p.views, p.fac, p.transport, p.district, p.hood].join(" ").toLowerCase();
    const bf = (p.bestFor || []).join(" ").toLowerCase();
    const ready = /ready|delivered|completed/i.test((p.status || "") + " " + (p.delivery || ""));
    const add = c => { if (T[c] && !out.includes(T[c])) out.push(T[c]); };
    if (goal === "citizenship" && isCit(p)) add("cit");
    if ((goal === "living" || goal === "residence") && ready) add("ready");
    if (goal === "living" || goal === "residence") { if (/family/.test(bf) || /school|park/.test(txt)) add("family"); }
    if (goal === "rental") { if (/airbnb|tourist|short/.test(txt)) add("short"); else if (/rental/.test(bf) || /metro|university/.test(txt)) add("rental"); }
    if (goal === "investment") { if (/investment/.test(bf)) add("invest"); if (/instal|plan|month/i.test(p.pay || "")) add("plan"); }
    if (/metro|marmaray|metrobus|tram/.test(txt)) add("metro");
    if (/sea|bosphorus|deniz|boğaz/.test(txt)) add("view");
    if (ready) add("ready");
    if (/forest|park|garden|green/.test(txt)) add("green");
    if (/pool|gym|fitness/.test(txt)) add("fac");
    return out.slice(0, max || 2);
  }
  root.AREAS = {find, points, goals, goalLabel, goalScore, projectWhy, list: KEYS};
})(typeof window !== "undefined" ? window : globalThis);
