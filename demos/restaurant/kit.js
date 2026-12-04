/* =========================================================
   Kit — السلة + الطلب + التتبع + الأنيميشن المشترك للنسخ الاستعراضية
   كل نسخة بتلوّنه بمتغيرات CSS (--k-main ...) وبتنادي Kit.init(...)
   ========================================================= */
const Kit = (() => {
  const K = DEMO_NAME + "_";
  let cart = JSON.parse(localStorage.getItem(K + "cart") || "[]");
  let coupon = "", trackId = null, cfg = {};
  const save = () => localStorage.setItem(K + "cart", JSON.stringify(cart));
  const myOrders = () => JSON.parse(localStorage.getItem(K + "myorders") || "[]");
  const keyOf = it => [it.pid, it.size || "", (it.addons || []).slice().sort().join("+"), JSON.stringify(it.extra || {}), it.note || ""].join("|");

  /* ---------- أدوات أنيميشن ---------- */
  function fly(fromEl, html, opts = {}) {
    const target = document.querySelector("[data-cart-target]");
    if (!fromEl || !target) return Promise.resolve();
    const a = fromEl.getBoundingClientRect(), b = target.getBoundingClientRect();
    const el = document.createElement("div");
    el.className = "k-fly"; el.innerHTML = html;
    const size = Math.min(140, Math.max(60, a.width * .6));
    Object.assign(el.style, { left: a.left + a.width / 2 - size / 2 + "px", top: a.top + a.height / 2 - size / 2 + "px", width: size + "px", height: size + "px" });
    document.body.appendChild(el);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const anim = el.animate([
      { transform: "translate(0,0) scale(1) rotate(0)", opacity: 1 },
      { transform: `translate(${dx * .45}px, ${dy * .45 - 140}px) scale(.8) rotate(${opts.spin ? 200 : 20}deg)`, opacity: 1, offset: .5 },
      { transform: `translate(${dx}px, ${dy}px) scale(.15) rotate(${opts.spin ? 420 : 40}deg)`, opacity: .6 }
    ], { duration: 850, easing: "cubic-bezier(.45,.05,.4,1)" });
    return anim.finished.then(() => {
      el.remove();
      target.animate([{ transform: "scale(1)" }, { transform: "scale(1.35) rotate(-8deg)" }, { transform: "scale(.92) rotate(6deg)" }, { transform: "scale(1)" }], { duration: 520, easing: "ease-out" });
      burst(b.left + b.width / 2, b.top + b.height / 2);
    });
  }
  function burst(x, y, n = 12) {
    for (let i = 0; i < n; i++) {
      const p = document.createElement("i"); p.className = "k-spark";
      Object.assign(p.style, { left: x + "px", top: y + "px" });
      document.body.appendChild(p);
      const ang = (Math.PI * 2 * i) / n, d = 30 + Math.random() * 30;
      p.animate([{ transform: "translate(-50%,-50%) scale(1)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(ang) * d}px), calc(-50% + ${Math.sin(ang) * d}px)) scale(0)`, opacity: 0 }],
        { duration: 600, easing: "ease-out" }).finished.then(() => p.remove());
    }
  }
  function countUp(el, to, ms = 500) {
    const from = parseFloat(el.dataset.v || 0) || 0; el.dataset.v = to;
    const t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / ms), v = from + (to - from) * (1 - Math.pow(1 - k, 3)); el.textContent = money(Math.round(v * 2) / 2); if (k < 1) requestAnimationFrame(step); else el.textContent = money(to); };
    requestAnimationFrame(step);
  }
  function reveal(root = document) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
    root.querySelectorAll("[data-reveal]:not(.in)").forEach((el, i) => { el.style.setProperty("--d", (i % 8) * 60 + "ms"); io.observe(el); });
  }

  /* ---------- السلة ---------- */
  function add(it, fromEl, flyHtml, flyOpts) {
    const d = DB.get(), p = productById(d, it.pid);
    if (!p || !inStock(p)) { toast("المنتج ده خلص"); return; }
    if (!d.settings.open) { toast("🔒 " + d.settings.closedMsg); return; }
    const k = keyOf(it), ex = cart.find(x => x.key === k);
    if (ex) ex.qty = r2(ex.qty + (it.qty || 1)); else cart.push({ ...it, qty: it.qty || 1, key: k });
    save(); badges();
    fly(fromEl, flyHtml || pImg(p), flyOpts);
  }
  function lines() {
    const d = DB.get();
    return cart.map(c => ({ c, p: productById(d, c.pid) })).filter(x => x.p && inStock(x.p)).map(x => ({ ...x, u: unitPrice(x.p, x.c) }));
  }
  let ot = null;
  const otv = () => (ot ? ot.get() : { type: "delivery" });
  function calc(zone = "", cp = coupon) {
    const d = DB.get(), L = lines(), o = otv();
    const t = calcTotals(d, L.map(x => ({ price: x.u.price, qty: x.c.qty })), { zone, coupon: cp, type: o.type, loc: o.loc });
    return { L, count: L.reduce((s, x) => s + (x.p.step && x.p.step < 1 ? 1 : x.c.qty), 0), ...t, s: d.settings };
  }
  function badges() {
    const c = calc();
    document.querySelectorAll("[data-cart-count]").forEach(el => { el.textContent = c.count; el.classList.toggle("k-zero", !c.count); });
    document.querySelectorAll("[data-cart-total]").forEach(el => el.textContent = money(c.subtotal - c.discount));
    document.querySelectorAll("[data-cart-bar]").forEach(el => el.classList.toggle("k-show", !!c.count));
    if ($("#kCart") && !$("#kCart").classList.contains("hidden")) renderCart();
  }
  const optsLine = x => [x.u.opts, x.c.note].filter(Boolean).join(" · ");

  /* ---------- الواجهة ---------- */
  function mount() {
    const box = document.createElement("div");
    box.innerHTML = `
    <div class="k-ov hidden" id="kCart"><aside class="k-drawer">
      <div class="k-head"><h2>سلتك</h2><button class="k-x" data-kclose>✕</button></div>
      <div class="k-body" id="kCartBody"></div>
      <div class="k-foot" id="kCartFoot"></div></aside></div>
    <div class="k-ov hidden" id="kCheck"><aside class="k-drawer">
      <div class="k-head"><h2>بيانات التوصيل</h2><button class="k-x" data-kclose>✕</button></div>
      <form class="k-body" id="kForm">
        <label class="k-f"><span>الاسم *</span><input name="name" required placeholder="اسمك"></label>
        <label class="k-f"><span>رقم الموبايل *</span><input name="phone" required type="tel" inputmode="numeric" placeholder="01xxxxxxxxx"></label>
        <div class="k-f"><span>طريقة الاستلام</span><div id="kOT"></div></div>
        <label class="k-f" id="kZoneF"><span>المنطقة *</span><select name="zone" id="kZone"></select></label>
        <label class="k-f" id="kAddrF"><span>العنوان بالتفصيل *</span><textarea name="address" rows="2" placeholder="الشارع - رقم العمارة - الدور - الشقة"></textarea></label>
        <div class="k-f" id="kWhenF"><span>وقت التوصيل</span><div class="k-seg"><label><input type="radio" name="whenType" value="now" checked><b>في أسرع وقت</b></label><label><input type="radio" name="whenType" value="later"><b>أحدد معاد</b></label></div>
          <input type="time" name="whenTime" id="kTime" class="hidden"></div>
        <div class="k-f"><span>طريقة الدفع</span><div class="k-seg"><label><input type="radio" name="pay" value="cash" checked><b>كاش عند الاستلام</b></label><label><input type="radio" name="pay" value="transfer"><b>إنستاباي / فودافون كاش</b></label></div>
          <div class="k-note hidden" id="kInsta"></div></div>
        <div class="k-f"><span>كود خصم (لو معاك)</span><div class="k-row"><input name="coupon" id="kCoupon" placeholder="مثلاً: WELCOME10" style="text-transform:uppercase"><button type="button" class="k-btn k-ghost" id="kApply">تطبيق</button></div><small id="kCMsg"></small></div>
        <label class="k-f"><span>ملاحظات (اختياري)</span><input name="notes" placeholder="أي حاجة عاوز تقولها للمحل"></label>
        <div class="k-tot" id="kTot"></div>
        <button class="k-btn k-main k-block" type="submit">أكّد الطلب</button>
      </form></aside></div>
    <div class="k-ov k-center hidden" id="kTrack"><div class="k-modal">
      <div class="k-head"><h2>طلباتي</h2><button class="k-x" data-kclose>✕</button></div><div class="k-body" id="kTrackBody"></div></div></div>
    <div class="k-ov k-center hidden" id="kHelp"><div class="k-modal">
      <div class="k-head"><h2>إزاي تطلب؟</h2><button class="k-x" data-kclose>✕</button></div><div class="k-body" id="kHelpBody"></div></div></div>`;
    document.body.appendChild(box);
    $("#kHelpBody").innerHTML = cfg.help || "";
  }
  const open = id => { $(id).classList.remove("hidden"); requestAnimationFrame(() => $(id).classList.add("k-open")); };
  const close = () => document.querySelectorAll(".k-ov.k-open").forEach(o => { o.classList.remove("k-open"); setTimeout(() => o.classList.add("hidden"), 300); });

  function renderCart() {
    const c = calc();
    $("#kCartBody").innerHTML = c.L.length ? c.L.map((x, i) => `
      <div class="k-line" style="--i:${i}"><div class="k-thumb">${cfg.thumb ? cfg.thumb(x.p, x.c) : pImg(x.p)}</div>
        <div class="k-info"><b>${esc(pName(x.p))}</b>${optsLine(x) ? `<small>${esc(optsLine(x))}</small>` : ""}<span class="k-price">${money(x.u.price * x.c.qty)}</span></div>
        <div class="k-qty"><button data-kinc="${x.c.key}">+</button><span>${fmtQty(x.c.qty)}</span><button data-kdec="${x.c.key}">−</button></div></div>`).join("")
      : `<div class="k-empty">${cfg.emptyArt || ""}<p>سلتك فاضية</p><small>ضيف حاجة حلوة الأول</small></div>`;
    $("#kCartFoot").innerHTML = c.L.length ? `
      <div class="k-sum"><span>المجموع</span><b>${money(c.subtotal)}</b></div>
      ${+c.s.minOrder && c.subtotal < +c.s.minOrder ? `<div class="k-note">أقل طلب ${money(c.s.minOrder)} — فاضلك ${money(c.s.minOrder - c.subtotal)}</div>` : ""}
      <button class="k-btn k-main k-block" id="kGo" ${+c.s.minOrder && c.subtotal < +c.s.minOrder ? "disabled" : ""}>كمّل الطلب</button>` : "";
    if ($("#kGo")) $("#kGo").onclick = openCheckout;
  }
  function stepOfLine(key) { const x = cart.find(c => c.key === key), p = productById(DB.get(), x.pid); return { x, st: p ? stepOf(p) : 1 }; }

  function openCheckout() {
    const d = DB.get(), s = d.settings, f = $("#kForm"), saved = JSON.parse(localStorage.getItem(K + "customer") || "{}");
    ["name", "phone", "address"].forEach(k => { if (saved[k] && !f[k].value) f[k].value = saved[k]; });
    const zones = branchList(d).length ? [] : (s.zones || []);
    $("#kZoneF").classList.toggle("hidden", !zones.length);
    ot = OrderTypeBox($("#kOT"), { saved, onChange: () => { if (!$("#kCheck").classList.contains("hidden")) renderCheckout(); } });
    $("#kZone").innerHTML = `<option value="">— اختار منطقتك —</option>` + zones.map(z => `<option value="${esc(z.name)}" ${z.name === saved.zone ? "selected" : ""}>${esc(z.name)} — توصيل ${money(z.fee)}</option>`).join("");
    $("#kWhenF").classList.toggle("hidden", !s.allowSchedule);
    close(); setTimeout(() => { renderCheckout(); open("#kCheck"); setTimeout(() => dispatchEvent(new Event("resize")), 450); }, 280);
  }
  function renderCheckout() {
    const f = $("#kForm"), c = calc(f.zone.value), o = otv();
    $("#kAddrF").classList.toggle("hidden", o.type === "pickup");
    $("#kAddrF span").textContent = branchList(DB.get()).length ? "تفاصيل العنوان (العمارة والدور والشقة) *" : "العنوان بالتفصيل *";
    $("#kTot").innerHTML = `<div><span>المنتجات</span><span>${money(c.subtotal)}</span></div>
      ${c.discount ? `<div class="k-save"><span>كود ${esc(c.coupon)}</span><span>- ${money(c.discount)}</span></div>` : ""}
      <div><span>${o.type === "pickup" ? "استلام من الفرع" : "التوصيل"}</span><span>${o.type === "pickup" ? "من غير مصاريف" : o.quote && !o.quote.ok ? "—" : c.delivery ? money(c.delivery) : "مجاني"}</span></div>
      <div class="k-grand"><span>الإجمالي</span><span>${money(c.total)}</span></div>`;
    $("#kInsta").classList.toggle("hidden", f.pay.value !== "transfer");
    $("#kInsta").textContent = `حوّل على رقم ${c.s.instapay} وابعت صورة التحويل على واتساب المحل`;
    $("#kTime").classList.toggle("hidden", f.whenType.value !== "later");
  }
  function submit(e) {
    e.preventDefault();
    const fd = Object.fromEntries(new FormData(e.target)), s = DB.get().settings;
    fd.phone = fd.phone.replace(/\s/g, "");
    if (!/^01[0-9]{9}$/.test(fd.phone)) return toast("⚠️ رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 01");
    const o0 = otv(), branchMode = branchList(DB.get()).length;
    if (o0.type === "delivery") {
      if (branchMode && !(o0.quote && o0.quote.ok)) return toast("⚠️ " + (o0.quote ? o0.quote.msg : "حدد مكانك على الخريطة"), 3500);
      if (!branchMode && (s.zones || []).length && !fd.zone) return toast("⚠️ اختار منطقتك");
      if (!fd.address.trim()) return toast("⚠️ اكتب العنوان بالتفصيل");
    }
    if (fd.whenType === "later" && !fd.whenTime) return toast("⚠️ اختار معاد التوصيل");
    const c = calc(fd.zone);
    try {
      const o = createOrder({ customer: { name: fd.name.trim(), phone: fd.phone, address: o0.type === "pickup" ? "" : fd.address.trim() }, zone: branchMode ? "" : fd.zone, coupon,
        type: o0.type, branchId: o0.branchId, loc: o0.type === "delivery" ? o0.loc : null,
        when: fd.whenType === "later" ? fd.whenTime : "في أسرع وقت", payment: fd.pay, notes: fd.notes.trim(),
        items: c.L.map(x => ({ pid: x.c.pid, qty: x.c.qty, size: x.c.size, addons: x.c.addons, extra: x.c.extra, note: x.c.note })) });
      localStorage.setItem(K + "customer", JSON.stringify({ name: fd.name, phone: fd.phone, address: fd.address, zone: fd.zone, type: o0.type, loc: o0.loc, branchId: o0.branchId }));
      localStorage.setItem(K + "myorders", JSON.stringify([o.id, ...myOrders()].slice(0, 30)));
      cart = []; coupon = ""; save(); $("#kCoupon").value = ""; $("#kCMsg").textContent = ""; badges();
      close(); trackId = o.id;
      setTimeout(() => { renderTrack(true); open("#kTrack"); confetti(); }, 300);
    } catch (err) { toast("⚠️ " + err.message, 3500); }
  }
  function confetti() {
    const colors = cfg.confetti || ["#f43f5e", "#f59e0b", "#10b981", "#3b82f6", "#a855f7"];
    for (let i = 0; i < 70; i++) {
      const p = document.createElement("i"); p.className = "k-conf";
      p.style.background = colors[i % colors.length]; p.style.left = Math.random() * 100 + "vw";
      document.body.appendChild(p);
      p.animate([{ transform: `translateY(-20px) rotate(0)`, opacity: 1 }, { transform: `translateY(${60 + Math.random() * 50}vh) translateX(${(Math.random() - .5) * 200}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }],
        { duration: 1600 + Math.random() * 1200, delay: Math.random() * 300, easing: "cubic-bezier(.2,.6,.4,1)" }).finished.then(() => p.remove());
    }
  }

  const FLOW = ["new", "confirmed", "preparing", "out", "delivered"];
  const FT0 = { new: "الطلب وصل للمحل", confirmed: "المحل أكّد الطلب", preparing: "بيتجهز", out: "الطيار في الطريق ليك", delivered: "اتسلم.. بالهنا والشفا" };
  function renderTrack(fresh) {
    const d = DB.get(), mine = myOrders().map(id => d.orders.find(o => o.id == id)).filter(Boolean);
    if (!mine.length) { $("#kTrackBody").innerHTML = `<div class="k-empty"><p>لسه ما طلبتش حاجة</p></div>`; return; }
    const o = mine.find(x => x.id == trackId) || mine[0], idx = FLOW.indexOf(o.status);
    const FT = o.type === "pickup" ? { ...FT0, out: `جاهز.. تعالى استلمه من ${o.branchName || "الفرع"}`, delivered: "استلمته.. بالهنا والشفا" } : FT0;
    const drv = o.driverId && o.status === "out" ? d.drivers.find(x => x.id == o.driverId) : null;
    $("#kTrackBody").innerHTML = `
      ${fresh ? `<div class="k-done"><div class="k-check"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></div><h3>طلبك وصل للمحل!</h3><p>رقم الطلب #${o.id}</p></div>` : ""}
      ${mine.length > 1 ? `<div class="k-chips">${mine.slice(0, 6).map(x => `<button class="${x.id === o.id ? "on" : ""}" data-ktrack="${x.id}">#${x.id}</button>`).join("")}</div>` : ""}
      ${["returned", "cancelled"].includes(o.status) ? `<div class="k-note">الطلب ${STATUS[o.status].t}${o.reason ? " — " + esc(o.reason) : ""}</div>`
        : `<ol class="k-steps">${FLOW.map((s, i) => { const h = o.history.find(x => x.s === s); return `<li class="${i <= idx ? "done" : ""} ${i === idx ? "now" : ""}"><span></span><b>${FT[s]}</b>${h ? `<small>${fmtTime(h.at)}</small>` : ""}</li>`; }).join("")}</ol>`}
      ${drv && o.type !== "pickup" ? `<div class="k-note">الطيار: <b>${esc(drv.name)}</b> — <a href="tel:${esc(drv.phone)}">${esc(drv.phone)}</a></div>` : ""}
      ${o.type === "pickup" ? (() => { const b = branchById(d, o.branchId); return `<div class="k-note">استلام من <b>${esc(o.branchName)}</b>${b && b.lat ? ` — <a target="_blank" href="https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lng}">افتح الطريق على الخريطة</a>` : ""}</div>`; })() : ""}
      <div class="k-tot">${o.lines.map(l => `<div><span>${fmtQty(l.qty)} × ${esc(l.name)}${l.opts ? ` <small>(${esc(l.opts)})</small>` : ""}</span><span>${money(l.price * l.qty)}</span></div>`).join("")}
        <div><span>التوصيل</span><span>${o.delivery ? money(o.delivery) : "مجاني"}</span></div><div class="k-grand"><span>الإجمالي</span><span>${money(o.total)}</span></div></div>
      ${o.status === "delivered" ? (o.rating ? `<div class="k-note">تقييمك: <span class="k-stars">${stars(o.rating)}</span></div>`
        : `<div class="k-rate"><b>قيّم طلبك</b><div>${[1, 2, 3, 4, 5].map(n => `<button data-krate="${n}">☆</button>`).join("")}</div></div>`) : ""}
      <button class="k-btn k-main k-block" data-kreorder="${o.id}">اطلب نفس الطلب تاني</button>`;
  }

  function init(c) {
    cfg = c || {}; mount(); badges();
    const s = DB.get().settings;
    document.querySelectorAll("[data-closed-msg]").forEach(el => { el.textContent = s.closedMsg; el.classList.toggle("hidden", !!s.open); });
    document.addEventListener("click", e => {
      const t = e.target;
      if (t.classList.contains("k-ov") || t.closest("[data-kclose]")) return close();
      const b = t.closest("[data-kinc],[data-kdec],[data-ktrack],[data-krate],[data-kreorder],[data-open-cart],[data-open-orders],[data-open-help]");
      if (!b) return;
      const ds = b.dataset;
      if (ds.kinc || ds.kdec) {
        const { x, st } = stepOfLine(ds.kinc || ds.kdec);
        x.qty = r2(x.qty + (ds.kinc ? st : -st)); if (x.qty <= 0) cart = cart.filter(c => c !== x);
        save(); badges(); renderCart();
      }
      else if (ds.ktrack) { trackId = +ds.ktrack; renderTrack(); }
      else if (ds.krate) { rateOrder(trackId || myOrders()[0], +ds.krate); toast("شكراً على تقييمك 🌸"); renderTrack(); }
      else if (ds.kreorder) {
        const o = DB.get().orders.find(x => x.id == ds.kreorder);
        o.lines.forEach(l => { const it = { pid: l.pid, qty: l.qty, ...(l.sel || {}), note: l.note || "" }; const k = keyOf(it); if (!cart.find(c => c.key === k)) cart.push({ ...it, key: k }); });
        save(); badges(); close(); setTimeout(() => { renderCart(); open("#kCart"); }, 300);
      }
      else if ("openCart" in ds) { renderCart(); open("#kCart"); }
      else if ("openOrders" in ds) { trackId = null; renderTrack(); open("#kTrack"); }
      else if ("openHelp" in ds) open("#kHelp");
    });
    $("#kForm").onsubmit = submit;
    $("#kForm").addEventListener("change", e => { if (e.target.name !== "coupon") renderCheckout(); });
    $("#kApply").onclick = () => {
      const code = $("#kCoupon").value.trim(), cp = checkCoupon(DB.get(), code, calc().subtotal);
      if (!code) { coupon = ""; $("#kCMsg").textContent = ""; }
      else if (cp.ok) { coupon = cp.code; $("#kCMsg").innerHTML = `<span class="k-ok">✅ اتطبق خصم ${esc(cp.label)} (وفّرت ${money(cp.amount)})</span>`; }
      else { coupon = ""; $("#kCMsg").innerHTML = `<span class="k-bad">⚠️ ${esc(cp.msg)}</span>`; }
      renderCheckout();
    };
    DB.onChange(() => { badges(); promoChip(); if (!$("#kTrack").classList.contains("hidden")) renderTrack(); });
    reveal(); promoChip();
  }
  return { init, add, fly, burst, countUp, reveal, badges, confetti, open, close };
})();
