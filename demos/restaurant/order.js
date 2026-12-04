/* =========================================================
   Order — شاشة الطلب المشتركة (حجم، إضافات، ملاحظات، كمية)
   كل محل بيحط فيها الحاجة بتاعته: غطا الأكل / حنفية العصير / المازورة
   ========================================================= */
const tr = s => (window.T ? T(s) : s);
const find = id => productById(DB.get(), id);
const live = () => { const d = DB.get(); return d.categories.flatMap(c => d.products.filter(p => p.active && p.cat === c.id)); };
const catList = () => { const L = live(); return DB.get().categories.filter(c => L.some(p => p.cat === c.id)); };
const priceHtml = (p, sel) => { const u = unitPrice(p, sel); return `${u.base > u.price ? `<s>${money(u.base)}</s>` : ""}${money(u.price)}`; };

const Order = (() => {
  let cfg = {}, p = null, s = null, box, hideT = 0, back = null;
  const el = q => box.querySelector(q);
  // c = {init(p), stage(p,s), sections(p,s), sync(p,s,what), valid(p,s), flyHtml(p,s), addText, done, soldOut}
  function setup(c) {
    cfg = c; box = document.createElement("div"); box.className = "o-ov hidden";
    box.innerHTML = `<div class="o-panel" role="dialog" aria-modal="true"><button class="k-x o-x" aria-label="إغلاق">✕</button><div class="o-stage"></div><div class="o-info"></div><div class="o-foot"></div></div>`;
    document.body.appendChild(box);
    box.addEventListener("click", click);
    addEventListener("keydown", e => { if (e.key === "Escape") close(); });
    document.addEventListener("click", e => { const b = e.target.closest("[data-order]"); if (b) open(+b.dataset.order); });
  }
  function open(id) {
    const x = find(id); if (!x || !inStock(x)) return toast(cfg.soldOut || "خلص النهاردة");
    p = x; back = document.activeElement; clearTimeout(hideT);
    s = { pid: id, size: ((p.sizes || [])[0] || {}).n || "", addons: [], notes: [], extra: {}, qty: 1, ...(cfg.init ? cfg.init(p) : {}) };
    el(".o-stage").innerHTML = cfg.stage(p, s);
    el(".o-info").innerHTML = `<div class="o-head"><h2>${esc(pName(p))}</h2><span class="o-price"></span></div><p class="o-desc">${esc(p.desc)}</p>${cfg.sections(p, s)}`;
    el(".o-foot").innerHTML = `<div class="o-qty"><button data-q="1" aria-label="زوّد">+</button><b></b><button data-q="-1" aria-label="قلّل">−</button></div><button class="o-buy"><span>${cfg.addText}</span><b></b></button>`;
    el(".o-info").scrollTop = 0; box.classList.remove("hidden"); document.documentElement.style.overflow = "hidden";
    void box.offsetWidth; box.classList.add("show"); el(".o-x").focus({ preventScroll: true });
    sync("open");
  }
  function close() {
    if (!p) return; p = null; box.classList.remove("show"); document.documentElement.style.overflow = "";
    hideT = setTimeout(() => box.classList.add("hidden"), 330); if (back && back.focus) back.focus({ preventScroll: true });
  }
  function sync(what, val) {
    const mark = (q, on) => box.querySelectorAll(q).forEach(b => { const v = on(b.dataset); b.classList.toggle("on", v); b.setAttribute("aria-pressed", v); });
    mark("[data-size]", d => d.size === s.size); mark("[data-addon]", d => s.addons.includes(d.addon)); mark("[data-note]", d => s.notes.includes(d.note)); mark("[data-extra]", d => s.extra[d.extra] === d.v);
    el(".o-head .o-price").innerHTML = priceHtml(p, { size: s.size });
    el(".o-qty b").textContent = s.qty; el(".o-buy b").textContent = money(unitPrice(p, s).price * s.qty);
    if (cfg.sync) cfg.sync(p, s, what, val);
  }
  const flip = (a, v) => { const i = a.indexOf(v); i < 0 ? a.push(v) : a.splice(i, 1); return i < 0; };
  function click(e) {
    if (e.target === box || e.target.closest(".o-x")) return close();
    const b = e.target.closest("button"); if (!b || !p) return; const d = b.dataset;
    if (d.size !== undefined) { s.size = d.size; sync("size", d.size); }
    else if (d.addon) sync("addon", flip(s.addons, d.addon) ? d.addon : "");
    else if (d.note) { flip(s.notes, d.note); sync("note"); }
    else if (d.extra) { s.extra[d.extra] = d.v; sync(d.extra, d.v); }
    else if (d.q) { s.qty = Math.max(1, Math.min(50, s.qty + +d.q)); sync("qty"); }
    else if (b.classList.contains("o-buy")) {
      if (cfg.valid && !cfg.valid(p, s)) return;
      if (!DB.get().settings.open) return toast(DB.get().settings.closedMsg);
      const it = { pid: p.id, size: s.size, addons: s.addons, note: s.notes.join("، "), qty: s.qty }; if (Object.keys(s.extra).length) it.extra = s.extra;
      Kit.add(it, b, cfg.flyHtml(p, s)); toast(`${tr(pName(p))} ${tr(cfg.done)}`); close();
    }
  }
  const btn = (attr, v, small = "") => `<button data-${attr}="${esc(v)}">${esc(v)}${small ? `<small>${small}</small>` : ""}</button>`;
  const grp = (label, body, cls = "") => `<div class="o-grp ${cls}"><div class="o-lab"><span>${label}</span><b></b></div>${body}</div>`;
  return {
    setup, open, close, grp, pick(size) { if (p) { s.size = size; sync("size", size); } },
    sizes: (x, t = "الحجم") => (x.sizes || []).length > 1 ? grp(t, `<div class="o-opts">${x.sizes.map(z => btn("size", z.n, money(unitPrice(x, { size: z.n }).price))).join("")}</div>`) : "",
    addons: (x, t = "إضافات") => (x.addons || []).length ? grp(t, `<div class="o-opts">${x.addons.map(a => btn("addon", a.n, +a.p ? `+${money(a.p)}` : "")).join("")}</div>`) : "",
    notes: (x, t = "ملاحظة للمطبخ") => (x.notes || []).length ? grp(t, `<div class="o-opts">${x.notes.map(n => btn("note", n)).join("")}</div>`) : ""
  };
})();