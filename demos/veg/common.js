/* =========================================================
   الكود المشترك لكل النسخ: البيانات + الأسعار + الطلبات + أدوات
   EDITION بيتحدد في edition.js:  "basic" | "medium" | "full"
   ملحوظة: البيانات حالياً في المتصفح (localStorage) للتجربة،
   ووقت الرفع هتتوصل بقاعدة بيانات أونلاين.
   ========================================================= */
const ED = typeof EDITION !== "undefined" ? EDITION : "medium";
const FULL = ED === "full", BASIC = ED === "basic", ORDERS = !BASIC;
const DEMO_NAME = typeof DEMO !== "undefined" ? DEMO : "";
const DB_KEY = (DEMO_NAME || ED) + "_db_v5";

const STATUS = {
  new: { t: "جديد", i: "🆕" }, confirmed: { t: "اتأكد", i: "✅" }, preparing: { t: "بيتجهز", i: "📦" },
  out: { t: "مع الطيار", i: "🛵" }, delivered: { t: "اتسلم", i: "💰" }, returned: { t: "مرتجع", i: "↩️" }, cancelled: { t: "ملغي", i: "❌" }
};
const ACTIVE = ["new", "confirmed", "preparing", "out"];
const EDITABLE = ["new", "confirmed", "preparing"];
document.body.classList.add("ed-" + ED);

/* ---------- البيانات الأولية ---------- */
// النسخ الاستعراضية بتعرّف DEMO_SEED في seed.js (منيو المطعم / العصاير / الخضار)
function seedData() {
  const base = marketSeed();
  if (typeof DEMO_SEED !== "function") return base;
  const s = DEMO_SEED();
  return { ...base, ...s, settings: { ...base.settings, ...(s.settings || {}) }, orders: [], expenses: [], cashier: {}, nextOrderId: 1001,
    nextProductId: Math.max(...s.products.map(p => p.id)) + 1 };
}
function marketSeed() {
  // P(id, اسم, وحدة, سعر, تكلفة, قسم, أيقونة, مخزن, خصم%, خطوة الكمية, مميز, وصف)
  const P = (id, name, unit, price, cost, cat, icon, stock, pct = 0, step = 1, featured = false, desc = "") => ({
    id, name, unit, price, cost, cat, icon, image: `img/p${id}.jpg`, desc, stock, active: stock > 0, featured, step, barcode: String(6220000000000 + id),
    disc: pct ? { type: "percent", value: pct, ends: "" } : { type: "none", value: 0, ends: "" }
  });
  return {
    settings: {
      name: "ماركت النور", slogan: "كل طلبات البيت لحد باب بيتك", logo: "🛒",
      whatsapp: "201019127436", hours: "من 8 صباحاً لـ 12 بالليل", open: true,
      closedMsg: "المحل مقفول دلوقتي.. تقدر تطلب من الساعة 8 الصبح",
      deliveryFee: 10, freeDeliveryFrom: 300, minOrder: 50, lowStock: 5,
      zones: [{ name: "وسط البلد", fee: 10 }, { name: "الحي الأول", fee: 15 }, { name: "الحي التاني", fee: 20 }],
      branches: [
        { id: 1, name: "فرع التحرير", phone: "01000000001", address: "ميدان التحرير", lat: 30.0444, lng: 31.2357, radius: 5, fee: 10 },
        { id: 2, name: "فرع مدينة نصر", phone: "01000000002", address: "شارع عباس العقاد", lat: 30.0566, lng: 31.3301, radius: 6, fee: 15 }
      ],
      allowSchedule: true, instapay: "01000000000",
      offerText: "عرض الأسبوع: خصومات لحد 20% على الألبان والمنظفات", pin: "1234"
    },
    categories: [
      { id: "veg", name: "خضار وفاكهة", icon: "🥬", image: "img/p1.jpg" }, { id: "dairy", name: "ألبان وأجبان", icon: "🥛", image: "img/p7.jpg" },
      { id: "bakery", name: "مخبوزات", icon: "🍞", image: "img/p13.jpg" }, { id: "grocery", name: "بقالة", icon: "🍚", image: "img/p14.jpg" },
      { id: "drinks", name: "مشروبات", icon: "🥤", image: "img/p20.jpg" }, { id: "snacks", name: "سناكس وحلويات", icon: "🍫", image: "img/p23.jpg" },
      { id: "clean", name: "منظفات", icon: "🧼", image: "img/p26.jpg" }
    ],
    products: [
      P(1, "طماطم", "كيلو", 15, 11, "veg", "🍅", 40, 0, 0.5, true, "طماطم بلدي طازة يومياً"), P(2, "خيار", "كيلو", 18, 13, "veg", "🥒", 30, 0, 0.5),
      P(3, "بطاطس", "كيلو", 20, 15, "veg", "🥔", 50, 0, 0.5), P(4, "موز", "كيلو", 35, 27, "veg", "🍌", 20, 0, 0.5),
      P(5, "تفاح أحمر", "كيلو", 70, 55, "veg", "🍎", 15, 10, 0.5),
      P(6, "لبن كامل الدسم", "1 لتر", 45, 34, "dairy", "🥛", 24, 15, 1, true), P(7, "جبنة بيضاء", "نص كيلو", 65, 50, "dairy", "🧀", 12),
      P(8, "زبادي", "علبة", 11, 8, "dairy", "🥣", 48, 20), P(9, "بيض", "كرتونة 30", 165, 140, "dairy", "🥚", 10, 0, 1, true),
      P(10, "زبدة", "200 جم", 75, 60, "dairy", "🧈", 0),
      P(11, "عيش فينو", "كيس 5", 15, 10, "bakery", "🥖", 30), P(12, "عيش توست", "كيس", 30, 22, "bakery", "🍞", 15),
      P(13, "كرواسون", "قطعة", 12, 8, "bakery", "🥐", 20),
      P(14, "أرز مصري", "كيلو", 33, 27, "grocery", "🍚", 60), P(15, "مكرونة", "400 جم", 14, 10, "grocery", "🍝", 80),
      P(16, "زيت عباد الشمس", "1 لتر", 85, 70, "grocery", "🫒", 25), P(17, "سكر", "كيلو", 35, 29, "grocery", "🧂", 4),
      P(18, "شاي", "250 جم", 60, 47, "grocery", "🍵", 30),
      P(19, "مياه معدنية", "1.5 لتر", 8, 5, "drinks", "💧", 100), P(20, "عصير برتقال", "1 لتر", 48, 36, "drinks", "🧃", 18, 15),
      P(21, "مشروب غازي", "1 لتر", 25, 19, "drinks", "🥤", 40),
      P(22, "شيبسي", "كيس كبير", 15, 11, "snacks", "🍟", 50), P(23, "شوكولاتة", "قطعة", 20, 15, "snacks", "🍫", 35),
      P(24, "بسكويت", "علبة", 10, 7, "snacks", "🍪", 3),
      P(25, "مسحوق غسيل", "2.5 كيلو", 220, 170, "clean", "🧺", 10, 20), P(26, "سائل أطباق", "1 لتر", 45, 34, "clean", "🧽", 20),
      P(27, "صابون", "قطعة", 18, 13, "clean", "🧼", 30), P(28, "مناديل", "علبة", 25, 18, "clean", "🧻", 40)
    ],
    coupons: [{ code: "WELCOME10", type: "percent", value: 10, minOrder: 100, ends: "", active: true, uses: 0 }],
    drivers: [{ id: 1, name: "أحمد", phone: "01011111111", pin: "1111" }, { id: 2, name: "محمود", phone: "01022222222", pin: "2222" }],
    orders: [], expenses: [], cashier: {}, nextOrderId: 1001, nextProductId: 29
  };
}

// بيانات قديمة محفوظة في المتصفح من قبل تحديث؟ نكمّل الحاجات الجديدة من غير ما نمسح حاجة
function migrate(d) {
  const s = seedData();
  if (!Array.isArray(d.settings.branches)) d.settings.branches = s.settings.branches || [];
  d.coupons = d.coupons || [];
  d.products.forEach(p => { if (!p.notes) { const o = s.products.find(x => x.id === p.id); p.notes = o && o.notes ? o.notes : []; } });
  return d;
}
/* ---------- قاعدة البيانات ---------- */
const DB = {
  get() {
    try { const d = JSON.parse(localStorage.getItem(DB_KEY)); if (d && d.products) return migrate(d); } catch (e) {}
    const d = seedData(); localStorage.setItem(DB_KEY, JSON.stringify(d)); return d;
  },
  save(d) {
    try { localStorage.setItem(DB_KEY, JSON.stringify(d)); }
    catch (e) { toast("⚠️ المساحة امتلت.. صغّر الصور أو امسح صور قديمة", 4000); throw e; }
    DB._emit();
  },
  update(fn) { const d = DB.get(); const r = fn(d); DB.save(d); return r; },
  reset() { localStorage.removeItem(DB_KEY); DB.get(); DB._emit(); },
  _subs: [], onChange(cb) { DB._subs.push(cb); }, _emit() { DB._subs.forEach(cb => cb()); }
};
window.addEventListener("storage", e => { if (e.key === DB_KEY) DB._emit(); });

/* ---------- الأسعار والخصومات ---------- */
const r2 = n => Math.round(n * 100) / 100;
const today = () => new Date().toLocaleDateString("en-CA");
const discActive = d => d && d.type !== "none" && +d.value > 0 && (!d.ends || today() <= d.ends);
function priceInfo(p) {
  const base = +p.price; let now = base;
  if (discActive(p.disc)) {
    // بيتقرّب لأقرب نص جنيه (عشان الأسعار تبقى منطقية)
    if (p.disc.type === "percent") now = Math.round(base * (1 - Math.min(100, +p.disc.value) / 100) * 2) / 2;
    else if (+p.disc.value < base) now = +p.disc.value;
  }
  const pct = now < base ? (p.disc.type === "percent" ? Math.round(+p.disc.value) : Math.round((1 - now / base) * 100)) : 0;
  return { now, old: pct ? base : 0, pct, ends: pct ? p.disc.ends : "" };
}
const inStock = p => p.active && (!FULL || p.stock > 0);
const productById = (d, id) => d.products.find(p => p.id == id);
const stepOf = p => +p.step || 1;
const fmtQty = q => String(r2(q));

/* ---------- الكوبونات ---------- */
function checkCoupon(d, code, subtotal) {
  if (!code) return { ok: false, amount: 0 };
  const c = d.coupons.find(x => x.code.toUpperCase() === String(code).trim().toUpperCase());
  if (!c || !c.active) return { ok: false, amount: 0, msg: "الكود ده مش صحيح" };
  if (c.ends && today() > c.ends) return { ok: false, amount: 0, msg: "الكود ده انتهى" };
  if (+c.minOrder && subtotal < +c.minOrder) return { ok: false, amount: 0, msg: `الكود ده لطلبات فوق ${money(c.minOrder)}` };
  const amount = r2(Math.min(subtotal, c.type === "percent" ? subtotal * c.value / 100 : +c.value));
  return { ok: true, amount, code: c.code, label: c.type === "percent" ? `${c.value}%` : money(c.value) };
}

/* ---------- حساب الطلب ---------- */
function zoneFee(d, zone) {
  const z = (d.settings.zones || []).find(x => x.name === zone);
  return z ? +z.fee : +d.settings.deliveryFee;
}
/* ---------- الفروع ونطاق التوصيل ----------
   settings.branches = [{id, name, phone, address, lat, lng, radius(كم), fee}]
   لو فيه فروع على الخريطة: التوصيل بيتحسب من أقرب فرع الزبون جوه نطاقه */
const branchList = d => (d.settings.branches || []).filter(b => b.active !== false && b.lat);
function distKm(a, b) {
  const R = 6371, t = x => x * Math.PI / 180, dLat = t(b.lat - a.lat), dLng = t(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(t(a.lat)) * Math.cos(t(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
function deliveryQuote(d, loc) {
  const bs = branchList(d);
  if (!bs.length) return null; // مفيش فروع على الخريطة → نظام المناطق القديم
  if (!loc || !loc.lat) return { ok: false, msg: "حدد مكانك على الخريطة" };
  const r = bs.map(b => ({ b, km: distKm(b, loc) })).sort((x, y) => x.km - y.km);
  const inR = r.find(x => x.km <= +x.b.radius);
  if (!inR) return { ok: false, msg: `للأسف مكانك بره نطاق التوصيل (أقرب فرع على بعد ${r[0].km.toFixed(1)} كم)`, km: r[0].km };
  return { ok: true, branch: inR.b, km: r2(inR.km), fee: +inR.b.fee };
}
const branchById = (d, id) => (d.settings.branches || []).find(b => b.id == id);
function calcTotals(d, lines, opt = {}) {
  const subtotal = r2(lines.reduce((s, l) => s + l.price * l.qty, 0));
  const s = d.settings;
  let delivery = 0;
  if (lines.length && opt.type !== "pickup") {
    const q = deliveryQuote(d, opt.loc);
    delivery = q ? (q.ok ? q.fee : 0) : zoneFee(d, opt.zone);
  }
  if (+s.freeDeliveryFrom && subtotal >= +s.freeDeliveryFrom) delivery = 0;
  const cp = checkCoupon(d, opt.coupon, subtotal);
  const discount = cp.ok ? cp.amount : 0;
  return { subtotal, delivery, discount, coupon: cp.ok ? cp.code : "", couponMsg: cp.msg || "", total: r2(subtotal - discount + delivery) };
}
// سعر القطعة بالحجم والإضافات: it = {size, addons:[...], extra:{...}}
// p.sizes = [{n:"صغير", p:30}]  p.addons = [{n:"جبنة زيادة", p:10}]
function unitPrice(p, it = {}) {
  const pi = priceInfo(p), ratio = pi.old ? pi.now / pi.old : 1, opts = [];
  let base = +p.price;
  const sz = (p.sizes || []).find(s => s.n === it.size) || (p.sizes || [])[0];
  if (sz) { base = +sz.p || +p.price; if ((p.sizes || []).length > 1) opts.push(sz.n); }
  let price = ratio < 1 ? Math.round(base * ratio * 2) / 2 : base;
  (it.addons || []).forEach(a => { const x = (p.addons || []).find(y => y.n === a); if (x) { price += +x.p; base += +x.p; opts.push("+ " + x.n); } });
  Object.values(it.extra || {}).forEach(v => v && opts.push(v));
  return { price: r2(price), base: r2(base), opts: opts.join(" · ") };
}
// نص الخيارات تحت اسم الصنف
const optsText = l => (l.opts ? ` <small class="note">(${esc(l.opts)})</small>` : "") + (l.note ? ` <small class="note">— ${esc(l.note)}</small>` : "");
function buildLines(d, items, checkStock = true) {
  const lines = [];
  for (const it of items) {
    const p = productById(d, it.pid);
    if (!p || !inStock(p)) throw new Error(`المنتج "${p ? p.name : ""}" خلص`);
    if (FULL && checkStock && p.stock < it.qty) throw new Error(`المتاح من "${p.name}" ${fmtQty(p.stock)} بس`);
    const u = unitPrice(p, it);
    lines.push({ pid: p.id, name: p.name, unit: p.unit, icon: p.icon, price: u.price, base: u.base, cost: +p.cost || 0, qty: r2(it.qty), opts: u.opts, note: it.note || "",
      sel: { size: it.size, addons: it.addons, extra: it.extra } });
  }
  if (!lines.length) throw new Error("السلة فاضية");
  return lines;
}

// channel = "online" (من المتجر) أو "pos" (الكاشير)
function createOrder({ customer, items, payment, notes, channel = "online", discount = 0, coupon = "", zone = "", when = "", type = "delivery", branchId = null, loc = null }) {
  return DB.update(d => {
    if (channel === "online" && !d.settings.open) throw new Error(d.settings.closedMsg || "المحل مقفول دلوقتي");
    let branch = null, km = null;
    if (channel === "online" && type === "pickup") {
      branch = branchById(d, branchId) || (d.settings.branches || [])[0] || null;
      if ((d.settings.branches || []).length && !branch) throw new Error("اختار الفرع اللي هتستلم منه");
    } else if (channel === "online") {
      const q = deliveryQuote(d, loc);
      if (q && !q.ok) throw new Error(q.msg);
      if (q) { branch = q.branch; km = q.km; }
    }
    const lines = buildLines(d, items);
    if (FULL) lines.forEach(l => { productById(d, l.pid).stock = r2(productById(d, l.pid).stock - l.qty); });
    let t;
    if (channel === "pos") { const sub = r2(lines.reduce((s, l) => s + l.price * l.qty, 0)); t = { subtotal: sub, delivery: 0, discount: Math.min(sub, discount), coupon: "", total: r2(sub - Math.min(sub, discount)) }; }
    else {
      t = calcTotals(d, lines, { zone, coupon, type, loc });
      if (+d.settings.minOrder && t.subtotal < +d.settings.minOrder) throw new Error(`أقل طلب ${money(d.settings.minOrder)}`);
      if (coupon && !t.coupon) throw new Error(t.couponMsg || "الكود مش صحيح");
      if (t.coupon) d.coupons.find(c => c.code === t.coupon).uses++;
    }
    delete t.couponMsg;
    const now = Date.now(), status = channel === "pos" ? "delivered" : "new";
    const o = {
      id: d.nextOrderId++, channel, createdAt: now, customer: customer || {}, notes: notes || "", zone, when,
      type: channel === "pos" ? "pos" : type, branchId: branch ? branch.id : null, branchName: branch ? branch.name : "", loc: loc && loc.lat ? { lat: +(+loc.lat).toFixed(6), lng: +(+loc.lng).toFixed(6) } : null, km,
      payment: payment || "cash", lines, ...t, status, driverId: null, history: [{ s: status, at: now }],
      stockOut: FULL, settled: channel === "pos", deliveredAt: status === "delivered" ? now : null
    };
    d.orders.push(o);
    return o;
  });
}

function setStatus(id, status, extra = {}) {
  return DB.update(d => {
    const o = d.orders.find(x => x.id == id);
    if (!o || o.status === status) return o;
    const closed = ["delivered", "returned", "cancelled"].includes(o.status);
    if (closed && !(extra.force && o.status === "delivered" && status === "returned")) return o;
    delete extra.force;
    o.status = status; o.history.push({ s: status, at: Date.now() });
    Object.assign(o, extra);
    if (status === "delivered") o.deliveredAt = Date.now();
    if ((status === "returned" || status === "cancelled") && o.stockOut) {
      o.lines.forEach(l => { const p = productById(d, l.pid); if (p) p.stock = r2(p.stock + l.qty); });
      o.stockOut = false;
    }
    return o;
  });
}

// تعديل طلب (قبل ما يخرج): qtys = {رقم السطر: كمية} — الكمية 0 = شيل المنتج
function editOrder(id, qtys) {
  return DB.update(d => {
    const o = d.orders.find(x => x.id == id);
    if (!o || !EDITABLE.includes(o.status)) throw new Error("الطلب ده ما ينفعش يتعدل دلوقتي");
    const newQ = o.lines.map((l, i) => r2(qtys[i] ?? l.qty));
    if (!newQ.some(q => q > 0)) throw new Error("لو هتشيل كل المنتجات، الغي الطلب أحسن");
    if (FULL) o.lines.forEach((l, i) => {
      const p = productById(d, l.pid), diff = newQ[i] - l.qty;
      if (p && diff > 0 && p.stock < diff) throw new Error(`المتاح من "${p.name}" ${fmtQty(p.stock)} بس`);
    });
    if (FULL) o.lines.forEach((l, i) => { const p = productById(d, l.pid); if (p) p.stock = r2(p.stock + l.qty - newQ[i]); });
    const lines = o.lines.map((l, i) => ({ ...l, qty: newQ[i] })).filter(l => l.qty > 0);
    o.lines = lines;
    const t = calcTotals(d, lines, { zone: o.zone, type: o.type, loc: o.loc });
    o.subtotal = t.subtotal; o.delivery = t.delivery;
    if (o.coupon) { const cp = checkCoupon({ ...d, coupons: d.coupons.map(c => ({ ...c, active: true, ends: "" })) }, o.coupon, t.subtotal); o.discount = cp.ok ? cp.amount : 0; if (!cp.ok) o.coupon = ""; }
    o.total = r2(o.subtotal - (o.discount || 0) + o.delivery);
    o.edited = true;
    return o;
  });
}

function assignDriver(id, driverId) { DB.update(d => { const o = d.orders.find(x => x.id == id); if (o) o.driverId = driverId ? +driverId : null; }); }
function driverCash(d, driverId) {
  return r2(d.orders.filter(o => o.driverId == driverId && o.status === "delivered" && !o.settled && o.payment === "cash").reduce((s, o) => s + o.total, 0));
}
function settleDriver(driverId) {
  return DB.update(d => { d.orders.forEach(o => { if (o.driverId == driverId && o.status === "delivered" && !o.settled) { o.settled = true; o.settledAt = Date.now(); } }); });
}
function rateOrder(id, rating, review) { DB.update(d => { const o = d.orders.find(x => x.id == id); if (o) { o.rating = rating; o.review = review || ""; } }); }

/* ---------- أدوات ---------- */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const money = n => `${r2(+n || 0)} ج`;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const dayKey = t => new Date(t).toLocaleDateString("en-CA");
const LOCALE = window.UI_LANG === "en" ? "en-GB" : "ar-EG";
const fmtTime = t => new Date(t).toLocaleTimeString(LOCALE, { hour: "numeric", minute: "2-digit" });
const fmtDate = t => new Date(t).toLocaleDateString(LOCALE, { weekday: "short", day: "numeric", month: "short" });
const payText = p => p === "cash" ? "💵 كاش" : "📱 تحويل";
// اسم الحالة: في الاستلام من الفرع "مع الطيار" = "جاهز للاستلام"
const stText = (s, type) => type === "pickup" && s === "out" ? "جاهز للاستلام" : type === "pickup" && s === "delivered" ? "الزبون استلم" : STATUS[s].t;
const statusBadge = (s, type) => `<span class="status s-${s}">${STATUS[s].i} ${stText(s, type)}</span>`;
// لينك الخريطة للطيار: بالإحداثيات لو الزبون حدد مكانه، وإلا بالعنوان
const orderMap = o => o.loc ? `https://www.google.com/maps/dir/?api=1&destination=${o.loc.lat},${o.loc.lng}` : mapLink(((o.zone ? o.zone + " - " : "") + (o.customer || {}).address) || "");
const waLink = (phone, text = "") => `https://wa.me/${String(phone).replace(/^0/, "20")}${text ? "?text=" + encodeURIComponent(text) : ""}`;
const mapLink = addr => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr)}`;
const stars = n => "★".repeat(n || 0) + "☆".repeat(5 - (n || 0));
// صورة المنتج: لو فيه صورة حقيقية تظهر، لو مفيش يظهر الإيموجي
// اسم المنتج حسب اللغة (لو صاحب المحل كتب اسم إنجليزي)
const pName = p => (window.UI_LANG === "en" && p.nameEn) ? p.nameEn : p.name;
// صورة المنتج: لو مفيش صورة يظهر شكل علبة بسيط
const PH_SVG = `<svg class="ph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg>`;
const pImg = p => p.image ? `<img src="${p.image}" alt="" loading="lazy">` : typeof DEMO_ICON === "function" ? DEMO_ICON(p) : PH_SVG;
// صورة القسم: صورته لو موجودة، أو صورة أول منتج فيه
const catImg = (d, c) => { const src = c.image || (d.products.find(p => p.cat === c.id && p.image) || {}).image; return src ? `<img src="${src}" alt="" loading="lazy">` : PH_SVG; };
const LOGO_SVG = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/></svg>`;

function toast(msg, ms = 2200) {
  const t = document.createElement("div"); t.className = "toast"; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), ms);
}
function openM(id) { $(id).classList.remove("hidden"); }
function closeAll() { $$(".overlay:not(.locked)").forEach(o => o.classList.add("hidden")); }
document.addEventListener("click", e => {
  if ((e.target.classList.contains("overlay") && !e.target.classList.contains("locked")) || e.target.closest("[data-close]")) closeAll();
});

let audioCtx;
function beep(times = 3) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    for (let i = 0; i < times; i++) {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.frequency.value = i % 2 ? 660 : 880; o.connect(g); g.connect(audioCtx.destination);
      const st = audioCtx.currentTime + i * 0.35;
      g.gain.setValueAtTime(0.3, st); g.gain.exponentialRampToValueAtTime(0.001, st + 0.3); o.start(st); o.stop(st + 0.3);
    }
  } catch (e) {}
}

// تصغير الصورة قبل الحفظ (عشان المساحة)
function compressImage(file, max = 480, q = 0.72) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        res(c.toDataURL("image/jpeg", q));
      };
      img.onerror = rej; img.src = fr.result;
    };
    fr.onerror = rej; fr.readAsDataURL(file);
  });
}

function downloadFile(name, content, type = "text/csv;charset=utf-8") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([type.startsWith("text/csv") ? "﻿" + content : content], { type }));
  a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const csv = rows => rows.map(r => r.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");

// قفل الصفحة بباسورد
function requirePin(getPin, key, title = "🔒 ادخل الباسورد") {
  if (sessionStorage.getItem(key) === "ok") return Promise.resolve();
  return new Promise(res => {
    const ov = document.createElement("div");
    ov.className = "overlay center locked";
    ov.innerHTML = `<div class="sheet" style="max-width:360px;text-align:center"><h2 style="margin-bottom:6px">${title}</h2>
      <p class="note" style="margin-bottom:12px">للتجربة: الباسورد <b>${esc(getPin())}</b></p>
      <form><input type="password" inputmode="numeric" class="pin-input" autofocus placeholder="••••">
      <button class="btn btn-main btn-block" style="margin-top:10px">دخول</button></form></div>`;
    document.body.appendChild(ov);
    ov.querySelector("form").onsubmit = e => {
      e.preventDefault();
      if (ov.querySelector("input").value === String(getPin())) { sessionStorage.setItem(key, "ok"); ov.remove(); res(); }
      else { toast("⚠️ الباسورد غلط"); ov.querySelector("input").value = ""; }
    };
  });
}

/* =========================================================
   الخريطة (Leaflet + OpenStreetMap — مجاني ومن غير مفتاح)
   ========================================================= */
let _leaf;
function loadLeaflet() {
  if (window.L && L.map) return Promise.resolve(L);
  if (_leaf) return _leaf;
  _leaf = new Promise((res, rej) => {
    const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"; document.head.appendChild(css);
    const s = document.createElement("script"); s.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    s.onload = () => res(L); s.onerror = () => { _leaf = null; rej(); }; document.head.appendChild(s);
  });
  return _leaf;
}
function makeMap(el, center, zoom = 12) {
  return loadLeaflet().then(L => {
    const m = L.map(el, { zoomControl: true, attributionControl: true }).setView(center, zoom);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(m);
    setTimeout(() => m.invalidateSize(), 200);
    return m;
  });
}
const mainColor = () => (getComputedStyle(document.documentElement).getPropertyValue("--k-main") || getComputedStyle(document.documentElement).getPropertyValue("--main") || "#2563eb").trim() || "#2563eb";
const pinIcon = () => L.divIcon({ className: "ot-pin", html: "<i></i>", iconSize: [30, 30], iconAnchor: [15, 30] });
const shopIcon = (label) => L.divIcon({ className: "ot-shop", html: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><path d="M3 9l1.5-5h15L21 9M4 9v11h16V9M3 9h18M9 20v-6h6v6"/></svg>${label ? `<span>${esc(label)}</span>` : ""}`, iconSize: [34, 34], iconAnchor: [17, 17] });
function injectOnce(id, css) { if (document.getElementById(id)) return; const s = document.createElement("style"); s.id = id; s.textContent = css; document.head.appendChild(s); }
const OT_CSS = `
.ot-seg{display:flex;gap:8px;margin-bottom:10px}.ot-seg label{flex:1;cursor:pointer}.ot-seg input{display:none}
.ot-seg b{display:block;text-align:center;padding:11px 6px;border-radius:14px;border:1.5px solid var(--k-line,var(--line,#ddd));font-size:.9rem;transition:.2s}
.ot-seg input:checked+b{border-color:var(--k-main,var(--main));background:color-mix(in srgb,var(--k-main,var(--main)) 13%,transparent);color:var(--k-main,var(--main))}
.ot-seg input:disabled+b{opacity:.35;cursor:not-allowed}
.ot-map{height:240px;border-radius:16px;overflow:hidden;border:1.5px solid var(--k-line,var(--line,#ddd));margin-bottom:8px;position:relative;z-index:0;background:#e5e7eb}
.ot-bar{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.ot-bar small{opacity:.7}
.ot-me{padding:9px 14px;border-radius:12px;border:0;background:var(--k-main,var(--main));color:#fff;font-weight:800;cursor:pointer;font-family:inherit}
.ot-msg{margin-top:8px;font-weight:700;font-size:.88rem}.ot-ok{color:#16a34a}.ot-bad{color:#dc2626}.ot-warn{color:#b45309}
.ot-br{display:flex;gap:10px;align-items:center;padding:10px 12px;border:1.5px solid var(--k-line,var(--line,#ddd));border-radius:14px;margin-bottom:8px;cursor:pointer}
.ot-br input{accent-color:var(--k-main,var(--main))}.ot-br span{flex:1;display:flex;flex-direction:column}.ot-br small{opacity:.7;font-size:.8rem}
.ot-br a{font-size:.8rem;font-weight:800;color:var(--k-main,var(--main))}.ot-br:has(input:checked){border-color:var(--k-main,var(--main))}
.ot-pin i{display:block;width:30px;height:30px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:var(--k-main,var(--main,#2563eb));border:3px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,.35)}
.ot-shop{display:flex!important;align-items:center;justify-content:center;background:#111827;border:3px solid #fff;border-radius:50%;box-shadow:0 4px 10px rgba(0,0,0,.35)}
.ot-shop span{position:absolute;top:36px;white-space:nowrap;background:#111827;color:#fff;font:700 11px Cairo,sans-serif;padding:1px 8px;border-radius:99px}
.ot-nomap{display:grid;place-items:center;height:100%;font-weight:700;opacity:.7;padding:10px;text-align:center}
.leaflet-container{font-family:inherit}
.ot-big-btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:13px;margin-bottom:10px;border-radius:14px;border:2px dashed var(--k-main,var(--main));background:color-mix(in srgb,var(--k-main,var(--main)) 8%,transparent);color:var(--k-main,var(--main));font:800 .95rem Cairo,sans-serif;cursor:pointer}
.ot-big{position:fixed;inset:0;z-index:200;background:#e5e7eb;font-family:Cairo,sans-serif}
.ot-big-map{position:absolute;inset:0}
.ot-big .leaflet-top{top:72px}.ot-big .leaflet-bottom{bottom:150px}
.ot-big-pin{position:absolute;left:50%;top:50%;z-index:500;pointer-events:none;transform:translate(-50%,-100%);transition:transform .2s}
.ot-big-pin i{display:block;width:40px;height:40px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:var(--k-main,var(--main,#2563eb));border:4px solid #fff;box-shadow:0 6px 14px rgba(0,0,0,.35)}
.ot-big.moving .ot-big-pin{transform:translate(-50%,-125%)}
.ot-big-top{position:absolute;top:12px;left:12px;right:12px;z-index:600;display:flex;flex-direction:column;gap:8px;background:#fff;color:#111;border-radius:16px;padding:10px 12px;box-shadow:0 8px 24px rgba(0,0,0,.18)}
.ot-big-row1{display:flex;gap:10px;align-items:center}
.ot-big-top b{font-size:.85rem;line-height:1.4}
.ot-big .leaflet-top{top:72px!important}
.ms{position:relative;display:flex;align-items:center}
.ms svg{position:absolute;inset-inline-start:12px;color:#888;pointer-events:none}
.ms input{width:100%;padding:11px 12px;padding-inline-start:38px;border-radius:12px;border:1.5px solid var(--k-line,var(--line,#ddd));background:var(--k-card,var(--input,#f7f7f7));color:inherit;font:600 .92rem Cairo,sans-serif;outline:none}
.ms input:focus{border-color:var(--k-main,var(--main))}
.ms-res{position:absolute;top:calc(100% + 6px);left:0;right:0;z-index:1000;background:#fff;color:#111;border-radius:14px;box-shadow:0 14px 34px rgba(0,0,0,.2);max-height:280px;overflow-y:auto;padding:4px}
.ms-res button{display:block;width:100%;text-align:start;padding:9px 12px;border:0;background:none;border-radius:10px;cursor:pointer;font-family:Cairo,sans-serif;color:#111}
.ms-res button:hover{background:#f3f4f6}
.ms-res b{display:block;font-size:.9rem}.ms-res small{display:block;font-size:.75rem;color:#777;line-height:1.4}
.ms-st{padding:12px;font-size:.85rem;color:#777;text-align:center}
.ot-search{margin-bottom:8px}
.ot-big-x{width:36px;height:36px;border-radius:50%;border:0;background:#f1f1f1;cursor:pointer;flex:0 0 auto;font-size:1rem}
.ot-big-bot{position:absolute;left:12px;right:12px;bottom:14px;z-index:600;background:#fff;color:#111;border-radius:20px;padding:14px;box-shadow:0 -6px 24px rgba(0,0,0,.18)}
.ot-big-msg{font-weight:700;font-size:.9rem;margin-bottom:10px;min-height:1.4em}
.ot-big-row{display:flex;gap:8px}
.ot-big-row button{flex:1;padding:13px;border-radius:14px;border:0;font:800 1rem Cairo,sans-serif;cursor:pointer}
.ot-big-me{background:#f1f1f1;color:#111}
.ot-big-ok{background:var(--k-main,var(--main,#2563eb));color:#fff}
.ot-big-ok:disabled{opacity:.4;cursor:not-allowed}
.promo-chip{position:fixed;top:86px;left:12px;z-index:25;display:flex;flex-direction:column;gap:2px;background:#fff;color:#111;border:2px dashed var(--k-main,var(--main,#2563eb));border-radius:14px;padding:7px 12px;font:600 12.5px Cairo,sans-serif;box-shadow:0 8px 20px rgba(0,0,0,.15);cursor:pointer}
.promo-chip b{color:var(--k-main,var(--main,#2563eb))}`;

// بحث في الخريطة (اسم شارع / منطقة / مكان معروف) — من OpenStreetMap
function mapSearch(host, onPick) {
  injectOnce("otCss", OT_CSS);
  host.innerHTML = `<div class="ms"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
    <input type="search" enterkeyhint="search" placeholder="دوّر على شارع أو منطقة أو مكان معروف..."><div class="ms-res hidden"></div></div>`;
  const inp = host.querySelector("input"), res = host.querySelector(".ms-res");
  let t, ctl, list = [];
  const run = async q => {
    if (q.trim().length < 3) { res.classList.add("hidden"); return; }
    res.innerHTML = `<div class="ms-st">بندوّر...</div>`; res.classList.remove("hidden");
    try {
      if (ctl) ctl.abort(); ctl = new AbortController();
      // النتايج القريبة من فروع المحل تطلع الأول
      const bs = branchList(DB.get());
      let vb = "";
      if (bs.length) {
        const la = bs.map(b => b.lat), ln = bs.map(b => b.lng), pad = .12;
        vb = `&viewbox=${Math.min(...ln) - pad},${Math.max(...la) + pad},${Math.max(...ln) + pad},${Math.min(...la) - pad}`;
      }
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&countrycodes=eg&accept-language=ar${vb}&q=${encodeURIComponent(q.trim())}`, { signal: ctl.signal });
      list = await r.json();
      res.innerHTML = list.length ? list.map((x, i) => `<button type="button" data-i="${i}"><b>${esc(x.name || x.display_name.split(",")[0])}</b><small>${esc(x.display_name.split(",").slice(1, 4).join("،"))}</small></button>`).join("")
        : `<div class="ms-st">مفيش نتايج.. جرّب تكتبها بطريقة تانية</div>`;
    } catch (e) { if (e.name !== "AbortError") res.innerHTML = `<div class="ms-st">البحث محتاج إنترنت</div>`; }
  };
  res.addEventListener("click", e => {
    const b = e.target.closest("[data-i]"); if (!b) return;
    const x = list[+b.dataset.i]; res.classList.add("hidden"); inp.value = x.name || x.display_name.split(",")[0];
    onPick({ lat: +x.lat, lng: +x.lon });
  });
  inp.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => run(inp.value), 650); });
  inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); clearTimeout(t); run(inp.value); } });
  inp.addEventListener("blur", () => setTimeout(() => res.classList.add("hidden"), 250));
  inp.addEventListener("focus", () => { if (list.length && inp.value.trim().length >= 3) res.classList.remove("hidden"); });
}

// اختيار: توصيل (بخريطة) أو استلام من الفرع — بيتحط في صفحة إتمام الطلب
function OrderTypeBox(box, { onChange = () => {}, saved = {} } = {}) {
  injectOnce("otCss", OT_CSS);
  const d = DB.get(), bs = branchList(d), allB = d.settings.branches || [];
  const st = { type: saved.type === "pickup" && allB.length ? "pickup" : "delivery", loc: saved.loc || null, branchId: saved.branchId || (allB[0] || {}).id || null };
  box.innerHTML = `
    <div class="ot-seg"><label><input type="radio" name="otype" value="delivery"><b>توصيل للبيت</b></label>
      ${allB.length ? `<label><input type="radio" name="otype" value="pickup"><b>استلام من الفرع</b></label>` : ""}</div>
    <div class="ot-del">${bs.length ? `<button type="button" class="ot-big-btn"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg><span>حدد مكانك بالظبط على الخريطة</span></button>
      <div class="ot-map"></div><div class="ot-bar"><button type="button" class="ot-me">حدد موقعي</button><small>أو دوس على الخريطة مكان بيتك</small></div><div class="ot-msg"></div>` : ""}</div>
    <div class="ot-pick hidden">${allB.map(b => `<label class="ot-br"><input type="radio" name="obranch" value="${b.id}"><span><b>${esc(b.name)}</b><small>${esc(b.address || "")}${b.phone ? " · " + esc(b.phone) : ""}</small></span>${b.lat ? `<a target="_blank" href="https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lng}">الخريطة</a>` : ""}</label>`).join("")}</div>`;
  let map, marker;
  const api = { get: () => ({ type: st.type, loc: st.loc, branchId: st.branchId, quote: st.type === "delivery" ? deliveryQuote(DB.get(), st.loc) : null }) };
  function setLoc(ll, pan) {
    st.loc = { lat: +ll.lat, lng: +ll.lng };
    if (map) {
      if (!marker) { marker = L.marker([st.loc.lat, st.loc.lng], { draggable: true, icon: pinIcon() }).addTo(map); marker.on("dragend", () => setLoc(marker.getLatLng())); }
      else marker.setLatLng([st.loc.lat, st.loc.lng]);
      if (pan) map.setView([st.loc.lat, st.loc.lng], 15);
    }
    update();
  }
  function update() {
    box.querySelector(".ot-del").classList.toggle("hidden", st.type !== "delivery");
    box.querySelector(".ot-pick").classList.toggle("hidden", st.type !== "pickup");
    const q = deliveryQuote(DB.get(), st.loc), m = box.querySelector(".ot-msg");
    if (m) m.innerHTML = !q ? "" : !st.loc ? `<span class="ot-warn">حدد مكانك علشان نعرف أقرب فرع ومصاريف التوصيل</span>`
      : q.ok ? `<span class="ot-ok">✅ هيوصلك من ${esc(q.branch.name)} (${q.km} كم) — التوصيل ${money(q.fee)}</span>` : `<span class="ot-bad">⚠️ ${esc(q.msg)}</span>`;
    if (map && st.type === "delivery") setTimeout(() => map.invalidateSize(), 60);
    onChange(api.get());
  }
  box.querySelectorAll("[name=otype]").forEach(r => { r.checked = r.value === st.type; r.onchange = () => { st.type = r.value; update(); }; });
  box.querySelectorAll("[name=obranch]").forEach(r => { r.checked = r.value == st.branchId; r.onchange = () => { st.branchId = +r.value; update(); }; });
  // خريطة بملء الشاشة: الدبوس ثابت في النص والزبون بيحرك الخريطة تحته (زي تطبيقات التوصيل)
  const bigBtn = box.querySelector(".ot-big-btn");
  if (bigBtn) bigBtn.onclick = () => {
    const ov = document.createElement("div"); ov.className = "ot-big";
    ov.innerHTML = `<div class="ot-big-map"></div><div class="ot-big-pin"><i></i></div>
      <div class="ot-big-top"><div class="ot-big-row1"><button type="button" class="ot-big-x">✕</button><b>حرّك الخريطة لحد ما الدبوس ييجي على بيتك بالظبط</b></div></div>
      <div class="ot-big-bot"><div class="ot-big-msg"></div><div class="ot-big-row"><button type="button" class="ot-big-me">حدد موقعي</button><button type="button" class="ot-big-ok">تأكيد المكان</button></div></div>`;
    document.body.appendChild(ov);
    const start = st.loc ? [st.loc.lat, st.loc.lng] : [bs[0].lat, bs[0].lng];
    makeMap(ov.querySelector(".ot-big-map"), start, st.loc ? 17 : 13).then(m => {
      const c = mainColor();
      bs.forEach(b => { L.circle([b.lat, b.lng], { radius: b.radius * 1000, color: c, weight: 1.5, fillOpacity: .06 }).addTo(m); L.marker([b.lat, b.lng], { icon: shopIcon(b.name) }).addTo(m); });
      const upd = () => {
        const ctr = m.getCenter(), q = deliveryQuote(DB.get(), { lat: ctr.lat, lng: ctr.lng });
        ov.querySelector(".ot-big-msg").innerHTML = q.ok ? `<span class="ot-ok">✅ ${esc(q.branch.name)} · ${q.km} كم · التوصيل ${money(q.fee)}</span>` : `<span class="ot-bad">⚠️ ${esc(q.msg)}</span>`;
        ov.querySelector(".ot-big-ok").disabled = !q.ok;
      };
      m.on("movestart", () => ov.classList.add("moving")); m.on("moveend", () => { ov.classList.remove("moving"); upd(); }); upd();
      ov.querySelector(".ot-big-ok").onclick = () => { const ctr = m.getCenter(); m.remove(); ov.remove(); setLoc({ lat: ctr.lat, lng: ctr.lng }, true); };
      ov.querySelector(".ot-big-me").onclick = () => navigator.geolocation && navigator.geolocation.getCurrentPosition(p => m.setView([p.coords.latitude, p.coords.longitude], 17),
        () => toast(isSecureContext ? "⚠️ اسمح للموقع يعرف مكانك" : "⚠️ تحديد المكان التلقائي بيشتغل بعد رفع الموقع.. حرّك الخريطة بإيدك", 4000), { enableHighAccuracy: true, timeout: 10000 });
    }).catch(() => { ov.querySelector(".ot-big-map").innerHTML = `<div class="ot-nomap">الخريطة محتاجة إنترنت</div>`; });
    ov.querySelector(".ot-big-x").onclick = () => ov.remove();
  };
  const me = box.querySelector(".ot-me");
  if (me) me.onclick = () => {
    const reset = () => { me.disabled = false; me.textContent = "حدد موقعي"; };
    if (!navigator.geolocation) return toast("الجهاز ده مش بيدعم تحديد المكان.. دوس على الخريطة");
    me.disabled = true; me.textContent = "بندوّر على مكانك...";
    navigator.geolocation.getCurrentPosition(p => { reset(); setLoc({ lat: p.coords.latitude, lng: p.coords.longitude }, true); },
      () => { reset(); toast(isSecureContext ? "⚠️ اسمح للموقع يعرف مكانك، أو دوس على الخريطة مكانك" : "⚠️ تحديد المكان التلقائي بيشتغل بعد رفع الموقع.. دوس على الخريطة مكانك", 4500); },
      { enableHighAccuracy: true, timeout: 10000 });
  };
  if (bs.length) makeMap(box.querySelector(".ot-map"), st.loc ? [st.loc.lat, st.loc.lng] : [bs[0].lat, bs[0].lng], st.loc ? 15 : 12).then(m => {
    map = m; const c = mainColor();
    bs.forEach(b => { L.circle([b.lat, b.lng], { radius: b.radius * 1000, color: c, weight: 1.5, fillOpacity: .07 }).addTo(m); L.marker([b.lat, b.lng], { icon: shopIcon(b.name) }).addTo(m); });
    m.on("click", e => setLoc(e.latlng));
    if (st.loc) setLoc(st.loc);  }).catch(() => { const el = box.querySelector(".ot-map"); if (el) el.innerHTML = `<div class="ot-nomap">الخريطة محتاجة إنترنت.. استخدم "حدد موقعي"</div>`; });
  update();
  return api;
}

// الكوبونات اللي صاحب المحل مختار يظهرها بس (ركن صغير فوق)
function promoChip() {
  const cs = DB.get().coupons.filter(c => c.active && c.show && (!c.ends || today() <= c.ends));
  let el = document.getElementById("promoChip");
  if (!cs.length) { if (el) el.remove(); return; }
  injectOnce("otCss", OT_CSS);
  if (!el) { el = document.createElement("button"); el.id = "promoChip"; el.className = "promo-chip"; document.body.appendChild(el); }
  el.innerHTML = cs.slice(0, 2).map(c => `<span>كود <b>${esc(c.code)}</b> · خصم ${c.type === "percent" ? c.value + "%" : money(c.value)}</span>`).join("");
  el.onclick = () => { try { navigator.clipboard.writeText(cs[0].code); } catch (e) {} toast(`✅ اتنسخ الكود ${cs[0].code}`); };
}

function printReceipt(o, shopName) {
  let area = $("#printArea");
  if (!area) { area = document.createElement("div"); area.id = "printArea"; document.body.appendChild(area); }
  area.innerHTML = `<div style="text-align:center"><h3>${esc(shopName)}</h3><div>فاتورة رقم ${o.id}</div><div>${fmtDate(o.createdAt)} - ${fmtTime(o.createdAt)}</div></div><hr>
    ${o.customer.name ? `<div>العميل: ${esc(o.customer.name)} - ${esc(o.customer.phone)}</div><div>العنوان: ${esc(o.customer.address)}</div><hr>` : ""}
    ${o.lines.map(l => `<div style="display:flex;justify-content:space-between"><span>${fmtQty(l.qty)} × ${esc(l.name)}${l.opts ? ` (${esc(l.opts)})` : ""}</span><span>${money(l.price * l.qty)}</span></div>`).join("")}
    <hr><div>المنتجات: ${money(o.subtotal)}</div>${o.delivery ? `<div>التوصيل: ${money(o.delivery)}</div>` : ""}
    ${o.discount ? `<div>خصم: ${money(o.discount)}${o.coupon ? ` (${esc(o.coupon)})` : ""}</div>` : ""}<b>الإجمالي: ${money(o.total)}</b><div>الدفع: ${payText(o.payment)}</div>
    <hr><div style="text-align:center">شكراً لزيارتكم</div>`;
  window.print();
}
