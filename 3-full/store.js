/* ===== صفحة الزبون (كل النسخ) ===== */
const K = ED + "_";
let cart = JSON.parse(localStorage.getItem(K + "cart") || "{}");
let activeCat = "all", query = "", sortBy = "", trackOpenId = null, coupon = "";
const saveCart = () => localStorage.setItem(K + "cart", JSON.stringify(cart));
const myOrders = () => JSON.parse(localStorage.getItem(K + "myorders") || "[]");

/* ---------- بيانات المحل ---------- */
function renderShop() {
  const s = DB.get().settings;
  document.title = s.name;
  $("#shopName").textContent = s.name; $("#shopSlogan").textContent = s.slogan;
  $("#shopLogo").innerHTML = s.logoImg ? `<img src="${s.logoImg}" alt="">` : LOGO_SVG;
  $("#callBtn").href = `https://wa.me/${s.whatsapp}`;
  $("#offerBanner").classList.toggle("hidden", !s.offerText); $("#offerText").textContent = s.offerText || "";
  $("#closedBanner").classList.toggle("hidden", !!s.open); $("#closedBanner").textContent = "🔒 " + (s.closedMsg || "المحل مقفول دلوقتي");
  const info = [`🕐 ${s.hours}`];
  const fees = (s.zones || []).map(z => +z.fee);
  info.push(fees.length ? `🛵 التوصيل من ${money(Math.min(...fees))}` : `🛵 التوصيل ${money(s.deliveryFee)}`);
  if (+s.freeDeliveryFrom) info.push(`🎁 توصيل مجاني فوق ${money(s.freeDeliveryFrom)}`);
  if (+s.minOrder) info.push(`أقل طلب ${money(s.minOrder)}`);
  $("#infoStrip").innerHTML = info.map(i => `<span class="chip-info">${esc(i)}</span>`).join("");
}
function renderCats() {
  const d = DB.get();
  const hasOffers = d.products.some(p => p.active && priceInfo(p).pct);
  const ALL_SVG = `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>`;
  const OFF_SVG = `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>`;
  const cats = [{ id: "all", name: "الكل", svg: ALL_SVG }, ...(hasOffers ? [{ id: "offers", name: "العروض", svg: OFF_SVG }] : []), ...d.categories];
  if (!cats.some(c => c.id === activeCat)) activeCat = "all";
  $("#cats").innerHTML = cats.map(c => `<button class="cat ${c.id === activeCat ? "active" : ""}" data-cat="${c.id}"><span class="cat-ic ${c.svg ? "ic-svg" : ""}">${c.svg || catImg(d, c)}</span><span>${esc(c.name)}</span></button>`).join("");
}

/* ---------- المنتجات ---------- */
function productCard(p) {
  const q = cart[p.id] || 0, ok = inStock(p), pi = priceInfo(p), st = stepOf(p);
  const maxed = FULL && q + st > p.stock;
  const tag = !ok ? "" : pi.pct ? `<span class="tag">-${pi.pct}%</span>` : p.featured ? `<span class="tag feat">مميز</span>` : "";
  const action = !ok ? `<span class="sold-pill">خلصت</span>`
    : q ? `<div class="qty"><button data-plus="${p.id}" ${maxed ? "disabled" : ""}>+</button><span>${fmtQty(q)}</span><button data-minus="${p.id}">−</button></div>`
        : `<button class="add-btn" data-plus="${p.id}" title="أضف للسلة">+</button>`;
  return `<div class="product ${ok ? "" : "soldout"}">
    <div class="img" data-view="${p.id}">${pImg(p)}${tag}<div class="add-wrap">${action}</div></div>
    <div class="body">
      <div class="price-row"><span class="price">${money(pi.now)}</span>${pi.old ? `<span class="old">${money(pi.old)}</span>` : ""}</div>
      <h3>${esc(pName(p))}</h3><span class="unit">${esc(p.unit)}${st < 1 ? ` · يتباع بالـ${st === 0.5 ? "نص" : "ربع"}` : ""}</span>
      ${pi.ends ? `<span class="ends">العرض لحد ${esc(pi.ends)}</span>` : ""}
    </div></div>`;
}
function renderGrid() {
  const d = DB.get();
  let list = query ? d.products.filter(p => p.name.includes(query) || (p.desc || "").includes(query))
    : d.products.filter(p => activeCat === "offers" ? priceInfo(p).pct && p.active : (activeCat === "all" || p.cat === activeCat));
  const key = { low: p => priceInfo(p).now, high: p => -priceInfo(p).now, disc: p => -priceInfo(p).pct, "": p => (p.featured ? -2 : 0) + (inStock(p) ? 0 : 5) };
  list.sort((a, b) => key[sortBy](a) - key[sortBy](b));
  $("#resultCount").textContent = `${list.length} منتج`;
  $("#grid").innerHTML = list.length ? list.map(productCard).join("") : `<div class="empty" style="grid-column:1/-1">مفيش منتجات هنا</div>`;
  // شريط "عروض النهاردة" بيظهر في الصفحة الرئيسية بس
  const offers = d.products.filter(p => inStock(p) && priceInfo(p).pct).sort((a, b) => priceInfo(b).pct - priceInfo(a).pct);
  const home = activeCat === "all" && !query;
  $("#offersWrap").classList.toggle("hidden", !home || !offers.length);
  if (home) $("#offersRow").innerHTML = offers.slice(0, 12).map(productCard).join("");
  const cat = d.categories.find(c => c.id === activeCat);
  $("#gridTitle").textContent = query ? `نتائج البحث عن "${query}"` : activeCat === "offers" ? "كل العروض" : cat ? cat.name : "كل المنتجات";
}
function viewProduct(id) {
  const p = productById(DB.get(), id); if (!p) return;
  const pi = priceInfo(p), ok = inStock(p);
  $("#prodBody").innerHTML = `<div class="sheet-head"><h2>${esc(pName(p))}</h2><button class="close" data-close>✕</button></div>
    <div class="pd-img">${pImg(p)}</div>
    <p class="unit" style="margin-top:10px">${esc(p.unit)}</p>
    <p class="price" style="font-size:1.3rem">${money(pi.now)}${pi.old ? `<span class="old">${money(pi.old)}</span> <span class="tag" style="position:static">-${pi.pct}%</span>` : ""}</p>
    ${pi.ends ? `<p class="ends">العرض لحد ${esc(pi.ends)}</p>` : ""}
    ${p.desc ? `<p style="margin:8px 0">${esc(p.desc)}</p>` : ""}
    ${ok ? `<button class="btn btn-main btn-block" data-plus="${p.id}" data-closeafter="1" style="margin-top:12px">أضف للسلة +</button>` : `<button class="btn btn-block" disabled style="margin-top:12px">غير متاح دلوقتي</button>`}`;
  openM("#prodModal");
}

/* ---------- السلة ---------- */
let ot = null;
const otv = () => (ot ? ot.get() : { type: "delivery" });
function calc(zone = "", cp = coupon) {
  const d = DB.get(), o = otv();
  const items = Object.entries(cart).map(([id, qty]) => ({ p: productById(d, id), qty })).filter(i => i.p && inStock(i.p) && i.qty > 0);
  const lines = items.map(i => ({ price: priceInfo(i.p).now, qty: i.qty }));
  return { items, count: items.length, ...calcTotals(d, lines, { zone, coupon: cp, type: o.type, loc: o.loc }), s: d.settings, saved: r2(items.reduce((s, i) => s + ((priceInfo(i.p).old || priceInfo(i.p).now) - priceInfo(i.p).now) * i.qty, 0)) };
}
function totalsHtml(c, showDelivery = true) {
  return `<div><span>المنتجات (${c.count})</span><span>${money(c.subtotal)}</span></div>
    ${c.saved ? `<div class="save-line"><span>وفّرت من العروض</span><span>${money(c.saved)}</span></div>` : ""}
    ${c.discount ? `<div class="save-line"><span>كود الخصم ${esc(c.coupon)}</span><span>- ${money(c.discount)}</span></div>` : ""}
    ${showDelivery ? `<div><span>التوصيل</span><span>${c.delivery ? money(c.delivery) : "مجاني"}</span></div>` : ""}
    <div class="grand"><span>الإجمالي</span><span>${money(showDelivery ? c.total : c.subtotal - c.discount)}</span></div>`;
}
function changeQty(id, dir) {
  const p = productById(DB.get(), id); if (!p) return;
  const st = stepOf(p), next = r2((cart[id] || 0) + dir * st);
  if (FULL && dir > 0 && next > p.stock) { toast(`المتاح من ${p.name} ${fmtQty(p.stock)} بس`); return; }
  if (next <= 0) delete cart[id]; else cart[id] = next;
  saveCart(); refresh();
  if (dir > 0 && next === st) toast(`✅ اتضاف ${p.name}`);
}
function refresh() {
  renderGrid();
  const c = calc();
  $("#cartFab").classList.toggle("hidden", !c.count);
  $("#cartCount").textContent = c.count; $("#cartFabTotal").textContent = money(c.subtotal - c.discount);
  $("#navCartCount").textContent = c.count; $("#navCartCount").classList.toggle("hidden", !c.count);
  if (!$("#cartModal").classList.contains("hidden")) renderCart();
  if (!$("#checkoutModal").classList.contains("hidden")) renderCheckout();
  if (ORDERS && !$("#trackModal").classList.contains("hidden")) renderTrack();
}
function renderCart() {
  const c = calc();
  if (!c.items.length) {
    $("#cartList").innerHTML = `<div class="empty">السلة فاضية</div>`; $("#cartTotals").innerHTML = ""; $("#minWarn").innerHTML = "";
    $("#toCheckout").disabled = true; return;
  }
  $("#cartList").innerHTML = c.items.map(({ p, qty }) => { const pi = priceInfo(p); return `
    <div class="cart-item"><div class="ic">${pImg(p)}</div>
      <div class="nm"><b>${esc(pName(p))}</b><small>${esc(p.unit)} · ${money(pi.now)} × ${fmtQty(qty)} = ${money(pi.now * qty)}</small></div>
      <div class="qty"><button data-plus="${p.id}">+</button><span>${fmtQty(qty)}</span><button data-minus="${p.id}">−</button></div></div>`; }).join("");
  $("#cartTotals").innerHTML = totalsHtml(c, false) + `<p class="note">مصاريف التوصيل بتتحسب في الخطوة الجاية حسب منطقتك</p>`;
  const min = +c.s.minOrder, low = min && c.subtotal < min;
  $("#minWarn").innerHTML = !c.s.open ? `<div class="warn-box">🔒 ${esc(c.s.closedMsg)}</div>` : low ? `<div class="warn-box">⚠️ أقل طلب ${money(min)} — فاضلك ${money(min - c.subtotal)}</div>` : "";
  $("#toCheckout").disabled = low || !c.s.open;
}

/* ---------- إتمام الطلب ---------- */
function renderCheckout() {
  const f = $("#checkoutForm"), c = calc(f.zone.value, coupon), o = otv();
  $("#addrField").classList.toggle("hidden", o.type === "pickup");
  $("#checkoutTotals").innerHTML = totalsHtml(c).replace(/<span>التوصيل<\/span><span>[^<]*<\/span>/, `<span>${o.type === "pickup" ? "استلام من الفرع" : "التوصيل"}</span><span>${o.type === "pickup" ? "من غير مصاريف" : o.quote && !o.quote.ok ? "—" : c.delivery ? money(c.delivery) : "مجاني"}</span>`);
  $("#instaBox").classList.toggle("hidden", f.pay.value !== "transfer");
  $("#instaBox").textContent = `📱 حوّل على رقم ${c.s.instapay} (إنستاباي أو فودافون كاش) وابعت صورة التحويل على واتساب المحل`;
  $("#whenTime").classList.toggle("hidden", f.whenType.value !== "later");
}
function openCheckout() {
  closeAll();
  const d = DB.get(), s = d.settings, f = $("#checkoutForm");
  const saved = JSON.parse(localStorage.getItem(K + "customer") || "{}");
  ["name", "phone", "address"].forEach(k => { if (saved[k] && !f[k].value) f[k].value = saved[k]; });
  const zones = branchList(d).length ? [] : (s.zones || []);
  $("#zoneField").classList.toggle("hidden", !zones.length);
  ot = OrderTypeBox($("#otBox"), { saved, onChange: () => { if (!$("#checkoutModal").classList.contains("hidden")) renderCheckout(); } });
  setTimeout(() => dispatchEvent(new Event("resize")), 400);
  $("#zoneSelect").innerHTML = `<option value="">— اختار منطقتك —</option>` + zones.map(z => `<option value="${esc(z.name)}" ${z.name === saved.zone ? "selected" : ""}>${esc(z.name)} — توصيل ${money(z.fee)}</option>`).join("");
  $("#whenField").classList.toggle("hidden", !s.allowSchedule);
  renderCheckout(); openM("#checkoutModal");
}
function applyCoupon() {
  const code = $("#couponInput").value.trim(), c = calc($("#checkoutForm").zone.value, code);
  const cp = checkCoupon(DB.get(), code, c.subtotal);
  if (!code) { coupon = ""; $("#couponMsg").textContent = ""; }
  else if (cp.ok) { coupon = cp.code; $("#couponMsg").innerHTML = `<span style="color:var(--main-dark)">✅ اتطبق خصم ${esc(cp.label)} (وفّرت ${money(cp.amount)})</span>`; }
  else { coupon = ""; $("#couponMsg").innerHTML = `<span style="color:var(--danger)">⚠️ ${esc(cp.msg)}</span>`; }
  renderCheckout();
}
function whatsappMessage(fd, c, when) {
  const L = [`🛒 *طلب جديد - ${c.s.name}*`, "", `👤 الاسم: ${fd.name}`, `📞 الموبايل: ${fd.phone}`];
  const o = otv();
  if (o.type === "pickup") { const b = branchById(DB.get(), o.branchId); L.push(`🛍️ استلام من: ${b ? b.name : "الفرع"}`); }
  else {
    if (fd.zone) L.push(`🗺️ المنطقة: ${fd.zone}`);
    if (o.quote && o.quote.ok) L.push(`🏪 الفرع: ${o.quote.branch.name}`);
    L.push(`📍 العنوان: ${fd.address}`);
    if (o.loc) L.push(`🗺️ اللوكيشن: https://maps.google.com/?q=${o.loc.lat},${o.loc.lng}`);
  }
  L.push(`🕐 الوقت: ${when}`, "", "*الطلبات:*",
    ...c.items.map(({ p, qty }) => `• ${fmtQty(qty)} × ${p.name} (${p.unit}) = ${money(priceInfo(p).now * qty)}`), "",
    `المنتجات: ${money(c.subtotal)}`);
  if (c.discount) L.push(`كود خصم ${c.coupon}: - ${money(c.discount)}`);
  L.push(`التوصيل: ${c.delivery ? money(c.delivery) : "مجاني"}`, `*الإجمالي: ${money(c.total)}*`, "", `💵 الدفع: ${fd.pay === "cash" ? "كاش عند الاستلام" : "تحويل (إنستاباي / فودافون كاش)"}`);
  if (fd.notes) L.push(`📝 ملاحظات: ${fd.notes}`);
  return L.join("\n");
}
$("#checkoutForm").onsubmit = e => {
  e.preventDefault();
  const fd = Object.fromEntries(new FormData(e.target)), s = DB.get().settings;
  fd.phone = fd.phone.replace(/\s/g, "");
  if (!/^01[0-9]{9}$/.test(fd.phone)) { toast("⚠️ رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 01"); return; }
  const o0 = otv(), branchMode = branchList(DB.get()).length;
  if (o0.type === "delivery") {
    if (branchMode && !(o0.quote && o0.quote.ok)) { toast("⚠️ " + (o0.quote ? o0.quote.msg : "حدد مكانك على الخريطة"), 3500); return; }
    if (!branchMode && (s.zones || []).length && !fd.zone) { toast("⚠️ اختار منطقتك"); return; }
    if (!fd.address.trim()) { toast("⚠️ اكتب العنوان بالتفصيل"); return; }
  }
  if (fd.whenType === "later" && !fd.whenTime) { toast("⚠️ اختار معاد التوصيل"); return; }
  const when = fd.whenType === "later" ? fd.whenTime : "في أسرع وقت";
  const c = calc(fd.zone, coupon);
  if (!c.items.length) { toast("السلة فاضية"); return; }
  if (!s.open) { toast("🔒 " + s.closedMsg); return; }
  localStorage.setItem(K + "customer", JSON.stringify({ name: fd.name, phone: fd.phone, address: fd.address, zone: fd.zone, type: o0.type, loc: o0.loc, branchId: o0.branchId }));
  if (BASIC) {
    const url = `https://wa.me/${s.whatsapp}?text=${encodeURIComponent(whatsappMessage(fd, c, when))}`;
    window.open(url, "_blank");
    DB.update(d => { if (c.coupon) { const cc = d.coupons.find(x => x.code === c.coupon); if (cc) cc.uses++; } });
    cart = {}; coupon = ""; $("#couponInput").value = ""; $("#couponMsg").textContent = ""; saveCart();
    closeAll(); refresh(); $("#waAgain").href = url; openM("#doneModal"); return;
  }
  try {
    const o = createOrder({
      customer: { name: fd.name.trim(), phone: fd.phone, address: o0.type === "pickup" ? "" : fd.address.trim() }, zone: branchMode ? "" : fd.zone, when, coupon,
      type: o0.type, branchId: o0.branchId, loc: o0.type === "delivery" ? o0.loc : null,
      items: c.items.map(i => ({ pid: i.p.id, qty: i.qty })), payment: fd.pay, notes: fd.notes.trim()
    });
    localStorage.setItem(K + "myorders", JSON.stringify([o.id, ...myOrders()].slice(0, 30)));
    cart = {}; coupon = ""; $("#couponInput").value = ""; $("#couponMsg").textContent = ""; saveCart();
    closeAll(); refresh(); trackOpenId = o.id; renderTrack(); openM("#trackModal");
    toast(`✅ طلبك رقم ${o.id} وصل للمحل`, 3000);
  } catch (err) { toast("⚠️ " + err.message, 3500); refresh(); }
};

/* ---------- تتبع الطلب + التقييم + اطلب تاني ---------- */
const FLOW = ["new", "confirmed", "preparing", "out", "delivered"];
const FLOW_TXT = { new: "الطلب وصل للمحل", confirmed: "المحل أكّد الطلب", preparing: "بيتجهز", out: "الطيار في الطريق ليك", delivered: "اتسلم.. بالهنا والشفا" };
function renderTrack() {
  const d = DB.get();
  const mine = myOrders().map(id => d.orders.find(o => o.id == id)).filter(Boolean).sort((a, b) => b.createdAt - a.createdAt);
  if (!mine.length) { $("#trackBody").innerHTML = `<div class="empty">لسه ما طلبتش حاجة</div>`; return; }
  const o = mine.find(x => x.id == trackOpenId) || mine[0], idx = FLOW.indexOf(o.status);
  const steps = ["returned", "cancelled"].includes(o.status)
    ? `<div class="warn-box">الطلب ${STATUS[o.status].t}${o.reason ? " — " + esc(o.reason) : ""}</div>`
    : `<ul class="track">${FLOW.map((s, i) => { const h = o.history.find(x => x.s === s);
        return `<li class="${i <= idx ? "done" : ""} ${i === idx ? "now" : ""}">${o.type === "pickup" && s === "out" ? `جاهز.. تعالى استلمه من ${esc(o.branchName || "الفرع")}` : o.type === "pickup" && s === "delivered" ? "استلمته.. بالهنا والشفا" : FLOW_TXT[s]}${h ? `<small class="note"> · ${fmtTime(h.at)}</small>` : ""}</li>`; }).join("")}</ul>`;
  const driver = o.driverId && o.status === "out" ? d.drivers.find(x => x.id == o.driverId) : null;
  const rate = o.status !== "delivered" ? "" : o.rating
    ? `<div class="card soft-card">تقييمك: <span class="stars">${stars(o.rating)}</span>${o.review ? `<br><small>${esc(o.review)}</small>` : ""}</div>`
    : `<div class="card soft-card"><b>قيّم طلبك</b><div class="stars rate" style="font-size:1.8rem;margin:6px 0">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-rate="${n}">☆</button>`).join("")}</div>
       <input id="reviewText" class="inline-input" style="width:100%" placeholder="رأيك (اختياري)"></div>`;
  $("#trackBody").innerHTML = `
    ${mine.length > 1 ? `<div class="filters">${mine.slice(0, 8).map(x => `<button class="${x.id === o.id ? "active" : ""}" data-track="${x.id}">#${x.id}</button>`).join("")}</div>` : ""}
    <div class="row-between"><b>طلب رقم #${o.id}</b>${statusBadge(o.status, o.type)}</div>
    <p class="note">${fmtDate(o.createdAt)} - ${fmtTime(o.createdAt)}${o.when ? ` · التوصيل: ${esc(o.when)}` : ""}</p>
    ${o.edited ? `<div class="warn-box">المحل عدّل في طلبك (ممكن منتج كان خلص)</div>` : ""}
    ${steps}
    ${o.type === "pickup" ? `<div class="card soft-card">استلام من <b>${esc(o.branchName || "الفرع")}</b></div>` : ""}
    ${driver && o.type !== "pickup" ? `<div class="card soft-card">الطيار: <b>${esc(driver.name)}</b> — <a href="tel:${esc(driver.phone)}">${esc(driver.phone)}</a></div>` : ""}
    <div class="oc-items">${o.lines.map(l => `<div><span>${fmtQty(l.qty)} × ${esc(l.name)}${optsText(l)}</span><span>${money(l.price * l.qty)}</span></div>`).join("")}</div>
    <div class="totals">${o.discount ? `<div class="save-line"><span>خصم ${esc(o.coupon || "")}</span><span>- ${money(o.discount)}</span></div>` : ""}
      <div><span>التوصيل</span><span>${o.delivery ? money(o.delivery) : "مجاني"}</span></div>
      <div class="grand"><span>الإجمالي</span><span>${money(o.total)}</span></div><div><span>الدفع</span><span>${payText(o.payment)}</span></div></div>
    ${rate}
    <div style="display:grid;gap:8px"><button class="btn btn-main btn-block" data-reorder="${o.id}">🔁 اطلب نفس الطلب تاني</button>
    <a class="btn btn-wa btn-block" target="_blank" href="${waLink(d.settings.whatsapp.replace(/^20/, "0"), `بخصوص طلبي رقم ${o.id}`)}">💬 كلّم المحل على واتساب</a></div>`;
}

/* ---------- الأحداث ---------- */
document.addEventListener("click", e => {
  const nav = e.target.closest("[data-nav]");
  if (nav) {
    $$(".nav-item").forEach(n => n.classList.toggle("active", n === nav && ["home", "cats"].includes(nav.dataset.nav)));
    const k = nav.dataset.nav;
    if (k === "home") { activeCat = "all"; query = ""; $("#search").value = ""; renderCats(); renderGrid(); scrollTo({ top: 0, behavior: "smooth" }); }
    else if (k === "cats") $("#catsTitle").scrollIntoView({ behavior: "smooth", block: "start" });
    else if (k === "cart") { renderCart(); openM("#cartModal"); }
    else if (k === "orders") $("#myOrdersBtn").click();
    else if (k === "help") openM("#helpModal");
    return;
  }
  const t = e.target.closest("[data-plus],[data-minus],[data-cat],[data-track],[data-view],[data-rate],[data-reorder]");
  if (!t) return;
  // الضغط جوه زرار الإضافة ما يفتحش تفاصيل المنتج
  if (t.dataset.view && e.target.closest(".add-wrap")) return;
  if (t.dataset.cat && t.closest("#offersWrap")) { activeCat = "offers"; renderCats(); renderGrid(); $("#allProducts").scrollIntoView({ behavior: "smooth" }); return; }
  if (t.dataset.plus) { changeQty(t.dataset.plus, 1); if (t.dataset.closeafter) closeAll(); }
  else if (t.dataset.minus) changeQty(t.dataset.minus, -1);
  else if (t.dataset.cat) { activeCat = t.dataset.cat; query = ""; $("#search").value = ""; renderCats(); renderGrid(); }
  else if (t.dataset.view) viewProduct(t.dataset.view);
  else if (t.dataset.track) { trackOpenId = +t.dataset.track; renderTrack(); }
  else if (t.dataset.rate) { rateOrder(trackOpenId || myOrders()[0], +t.dataset.rate, ($("#reviewText") || {}).value); toast("شكراً على تقييمك 🌸"); }
  else if (t.dataset.reorder) {
    const d = DB.get(), o = d.orders.find(x => x.id == t.dataset.reorder); let miss = 0;
    o.lines.forEach(l => { const p = productById(d, l.pid); if (p && inStock(p)) cart[l.pid] = l.qty; else miss++; });
    saveCart(); closeAll(); refresh(); renderCart(); openM("#cartModal");
    toast(miss ? `اتضاف الطلب للسلة (${miss} منتج مش متاح)` : "✅ اتضاف الطلب للسلة");
  }
});
$("#search").addEventListener("input", e => { query = e.target.value.trim(); renderGrid(); });
$("#sort").onchange = e => { sortBy = e.target.value; renderGrid(); };
$("#cartFab").onclick = () => { renderCart(); openM("#cartModal"); };
$("#helpBtn").onclick = () => openM("#helpModal");
$("#myOrdersBtn").onclick = () => { trackOpenId = null; renderTrack(); openM("#trackModal"); };
$("#clearCart").onclick = () => { if (confirm("متأكد إنك عاوز تفضّي السلة؟")) { cart = {}; saveCart(); refresh(); closeAll(); } };
$("#toCheckout").onclick = openCheckout;
$("#applyCoupon").onclick = applyCoupon;
$("#checkoutForm").addEventListener("change", e => { if (e.target.name !== "coupon") renderCheckout(); });
$("#submitBtn").textContent = BASIC ? "💬 ابعت الطلب على واتساب" : "✅ أكّد الطلب";
$("#submitBtn").classList.toggle("btn-wa", BASIC);

DB.onChange(() => { renderShop(); renderCats(); refresh(); });
renderShop(); renderCats(); refresh(); promoChip();
DB.onChange(promoChip);
