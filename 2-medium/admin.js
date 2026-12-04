/* ===== لوحة تحكم صاحب المحل (كل النسخ) ===== */
let tab = ORDERS ? "orders" : "products", filter = "active", range = "today", soundOn = false, pendingRender = false;
let orderQ = "", prodQ = "", prodCat = "all", custQ = "";
let knownNew = new Set(DB.get().orders.filter(o => o.status === "new").map(o => o.id));

const TABS = [
  ...(ORDERS ? [["orders", "📋 الطلبات"]] : []), ["products", "🏷️ المنتجات"], ["categories", "📂 الأقسام"], ["offers", "🔥 العروض والكوبونات"],
  ...(ORDERS ? [["customers", "👥 الزباين"], ["drivers", "🛵 الطيارين"], ["reports", "📊 الحسابات"]] : []), ["settings", "⚙️ الإعدادات"]
];

/* ---------- الرسم العام ---------- */
function render() {
  const d = DB.get();
  $("#hdrName").textContent = d.settings.name;
  const newCount = d.orders.filter(o => o.status === "new").length;
  document.title = (newCount ? `(${newCount}) ` : "") + "لوحة التحكم - " + d.settings.name;
  $("#tabs").innerHTML = TABS.map(([k, t]) => `<button data-tab="${k}" class="${k === tab ? "active" : ""}">${t}${k === "orders" && newCount ? ` <span class="badge">${newCount}</span>` : ""}</button>`).join("");
  const f = document.activeElement;
  if (f && $("#view").contains(f) && /INPUT|TEXTAREA|SELECT/.test(f.tagName)) { pendingRender = true; return; }
  pendingRender = false;
  VIEWS[tab](d);
}
document.addEventListener("focusout", () => setTimeout(() => { if (pendingRender) render(); }, 60));

/* =================== الطلبات =================== */
const FILTERS = [["active", "⏳ الشغالة"], ["new", "جديد"], ["confirmed", "اتأكد"], ["preparing", "بيتجهز"], ["out", "مع الطيار"], ["delivered", "اتسلم"], ["returned", "مرتجع"], ["cancelled", "ملغي"], ["all", "الكل"]];
function viewOrders(d) {
  const online = d.orders.filter(o => o.channel === "online");
  const cnt = s => s === "active" ? online.filter(o => ACTIVE.includes(o.status)).length : s === "all" ? online.length : online.filter(o => o.status === s).length;
  $("#view").innerHTML = `
    <div class="toolbar"><input id="orderSearch" class="inline-input grow" placeholder="🔍 دوّر برقم الطلب أو اسم الزبون أو رقمه" value="${esc(orderQ)}"></div>
    <div class="filters">${FILTERS.map(([k, t]) => `<button data-filter="${k}" class="${k === filter ? "active" : ""}">${t} (${cnt(k)})</button>`).join("")}</div>
    <div id="orderList"></div>`;
  listOrders(d);
}
function listOrders(d = DB.get()) {
  let list = d.orders.filter(o => o.channel === "online");
  if (orderQ) { const q = orderQ.trim(); list = list.filter(o => String(o.id).includes(q) || o.customer.name.includes(q) || o.customer.phone.includes(q)); }
  else list = filter === "active" ? list.filter(o => ACTIVE.includes(o.status)) : filter === "all" ? list : list.filter(o => o.status === filter);
  list.sort((a, b) => filter === "active" && !orderQ ? ((b.status === "new") - (a.status === "new")) || a.createdAt - b.createdAt : b.createdAt - a.createdAt);
  $("#orderList").innerHTML = list.length ? list.slice(0, 100).map(o => orderCard(o, d)).join("") : `<div class="empty card">مفيش طلبات هنا دلوقتي<br><small>الطلبات الجديدة هتظهر هنا لوحدها</small></div>`;
}
function waTemplate(o, d) {
  const n = o.customer.name, s = d.settings.name, drv = d.drivers.find(x => x.id == o.driverId);
  return {
    new: `أهلاً ${n} 👋 استلمنا طلبك رقم ${o.id} من ${s} وهنأكده حالاً. الإجمالي ${money(o.total)}`,
    confirmed: `أهلاً ${n}، طلبك رقم ${o.id} من ${s} اتأكد ✅ وبنجهزه دلوقتي. الإجمالي ${money(o.total)}`,
    preparing: `أهلاً ${n}، طلبك رقم ${o.id} بيتجهز دلوقتي 📦 وهيخرج قريب`,
    out: `أهلاً ${n}، طلبك رقم ${o.id} خرج مع الطيار ${drv ? drv.name + " " + drv.phone : ""} 🛵 وهيوصلك قريب. المطلوب ${o.payment === "cash" ? money(o.total) : "مدفوع"}`,
    delivered: `شكراً يا ${n} على طلبك من ${s} 🌸 نتمنى يكون عجبك، ومستنيين تقييمك`,
    returned: `أهلاً ${n}، بخصوص طلبك رقم ${o.id} من ${s}`, cancelled: `أهلاً ${n}، للأسف طلبك رقم ${o.id} اتلغى${o.reason ? ": " + o.reason : ""}. نعتذر جداً`
  }[o.status];
}
function orderCard(o, d) {
  const drv = d.drivers.find(x => x.id == o.driverId), c = o.customer;
  const sel = `<select data-driver="${o.id}"><option value="">— اختار الطيار —</option>${d.drivers.map(x => `<option value="${x.id}" ${x.id == o.driverId ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select>`;
  const B = (st, cls, txt) => `<button class="btn ${cls} btn-sm" data-st="${st}" data-id="${o.id}">${txt}</button>`;
  const edit = EDITABLE.includes(o.status) ? `<button class="btn btn-sm btn-ghost" data-editorder="${o.id}">✏️ تعديل</button>` : "";
  const pick = o.type === "pickup";
  const actions = (pick ? {
    new: B("confirmed", "btn-main", "✅ تأكيد") + edit + B("cancelled", "btn-danger", "❌ إلغاء"),
    confirmed: B("preparing", "btn-orange", "📦 بدء التجهيز") + edit + B("cancelled", "", "إلغاء"),
    preparing: B("out", "btn-purple", "🛍️ جاهز للاستلام") + edit + B("cancelled", "", "إلغاء"),
    out: B("delivered", "btn-main", "🤝 الزبون استلم") + B("returned", "", "↩️ ما جاش")
  } : {
    new: B("confirmed", "btn-main", "✅ تأكيد") + edit + B("cancelled", "btn-danger", "❌ إلغاء"),
    confirmed: B("preparing", "btn-orange", "📦 بدء التجهيز") + sel + edit + B("cancelled", "", "إلغاء"),
    preparing: sel + B("out", "btn-purple", "🛵 خرج مع الطيار") + edit + B("cancelled", "", "إلغاء"),
    out: sel + B("delivered", "btn-main", "💰 اتسلم") + B("returned", "", "↩️ مرتجع")
  })[o.status] || "";
  return `<div class="card order-card st-${o.status}">
    <div class="oc-head"><b>#${o.id} — ${esc(c.name)}</b>${statusBadge(o.status, o.type)}</div>
    <div class="oc-meta">🕐 ${fmtDate(o.createdAt)} ${fmtTime(o.createdAt)} · 📞 <a href="tel:${esc(c.phone)}">${esc(c.phone)}</a> · ${payText(o.payment)}
      ${o.when && o.when !== "في أسرع وقت" ? ` · <b>معاد التوصيل ${esc(o.when)}</b>` : ""}${drv ? ` · 🛵 ${esc(drv.name)}` : ""}${o.settled && o.status === "delivered" ? " · ✔️ اتسوّى" : ""}</div>
    ${pick ? `<div class="oc-meta type-tag pick">🛍️ استلام من الفرع: <b>${esc(o.branchName || "—")}</b></div>`
      : `<div class="oc-meta">${o.branchName ? `<span class="type-tag">🛵 توصيل من ${esc(o.branchName)}${o.km ? ` (${o.km} كم)` : ""}</span> · ` : ""}📍 ${o.zone ? `<b>${esc(o.zone)}</b> — ` : ""}<a href="${orderMap(o)}" target="_blank">${esc(c.address)}${o.loc ? " (الموقع على الخريطة)" : ""}</a></div>`}
    ${o.notes ? `<div class="warn-box">📝 ${esc(o.notes)}</div>` : ""}${o.reason ? `<div class="warn-box">السبب: ${esc(o.reason)}</div>` : ""}
    ${o.rating ? `<div class="oc-meta">تقييم الزبون: <span class="stars">${stars(o.rating)}</span> ${esc(o.review || "")}</div>` : ""}
    <div class="oc-items">${o.lines.map(l => `<div><span>${fmtQty(l.qty)} × ${esc(l.name)}${l.opts || l.note ? optsText(l) : ` <small class="note">(${esc(l.unit)})</small>`}</span><span>${money(l.price * l.qty)}</span></div>`).join("")}
      <div class="sum"><span>توصيل ${money(o.delivery)}${o.discount ? ` · خصم ${o.coupon ? esc(o.coupon) : ""} ${money(o.discount)}` : ""}${o.edited ? " · (اتعدّل)" : ""}</span><b>الإجمالي ${money(o.total)}</b></div></div>
    <div class="oc-actions">${actions}
      <a class="btn btn-wa btn-sm" target="_blank" href="${waLink(c.phone, waTemplate(o, d))}">💬 واتساب</a>
      <button class="btn btn-sm btn-ghost" data-print="${o.id}">🖨️ طباعة</button></div></div>`;
}
function openEditOrder(id) {
  const o = DB.get().orders.find(x => x.id == id);
  $("#editBody").innerHTML = `<div class="sheet-head"><h2>✏️ تعديل الطلب #${o.id}</h2><button class="close" data-close>✕</button></div>
    <p class="note" style="margin-bottom:8px">غيّر الكمية أو خليها 0 عشان تشيل المنتج. الحساب والمخزن بيتظبطوا لوحدهم.</p>
    <form id="editForm">${o.lines.map((l, i) => `<div class="cart-item"><div class="nm"><b>${esc(l.name)}</b>${optsText(l)}<br><small>${money(l.price)} / ${esc(l.unit)}</small></div>
      <input type="number" class="inline-input" min="0" step="0.25" name="${i}" value="${l.qty}"></div>`).join("")}
    <button class="btn btn-main btn-block" style="margin-top:12px">💾 حفظ التعديل</button></form>`;
  $("#editForm").onsubmit = e => {
    e.preventDefault();
    const q = {}; new FormData(e.target).forEach((v, k) => q[k] = +v || 0);
    try { const r = editOrder(id, q); closeAll(); toast(`✅ اتعدّل.. الإجمالي الجديد ${money(r.total)}`); } catch (err) { toast("⚠️ " + err.message, 3500); }
  };
  openM("#editModal");
}

/* =================== المنتجات =================== */
function viewProducts(d) {
  const low = +d.settings.lowStock || 5;
  $("#view").innerHTML = `
    <div class="toolbar">
      <input id="prodSearch" class="inline-input grow" placeholder="🔍 دوّر على منتج" value="${esc(prodQ)}">
      <select id="prodCatFilter" class="inline-input" style="width:auto"><option value="all">كل الأقسام</option>${d.categories.map(c => `<option value="${c.id}" ${c.id === prodCat ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select>
      <button class="btn btn-main" data-addprod="1">➕ منتج جديد</button>
    </div>
    <p class="note" style="margin-bottom:8px">${d.products.length} منتج · عدّل السعر${FULL ? " أو المخزن" : ""} مباشرة واضغط برّه الخانة عشان يتحفظ · دوس ✏️ للصورة والخصم والتفاصيل</p>
    <div class="table-wrap"><table><thead><tr><th></th><th>المنتج</th><th>السعر</th><th>الخصم</th>${FULL ? "<th>المخزن</th>" : ""}<th>متاح</th><th>مميز</th><th></th></tr></thead><tbody id="prodRows"></tbody></table></div>`;
  listProducts(d, low);
}
function listProducts(d = DB.get(), low = +d.settings.lowStock || 5) {
  let list = d.products.filter(p => (prodCat === "all" || p.cat === prodCat) && (!prodQ || p.name.includes(prodQ)));
  $("#prodRows").innerHTML = list.map(p => {
    const pi = priceInfo(p), cat = d.categories.find(c => c.id === p.cat);
    return `<tr class="${FULL && p.stock <= low ? "low-row" : ""}">
      <td><div class="thumb">${pImg(p)}</div></td>
      <td><b>${esc(p.name)}</b><br><small class="note">${esc(p.unit)} · ${esc(cat ? cat.name : "بدون قسم")}${stepOf(p) < 1 ? ` · بالـ${fmtQty(stepOf(p))}` : ""}</small></td>
      <td><input class="inline-input" type="number" min="0" step="0.25" value="${p.price}" data-pf="price" data-pid="${p.id}"></td>
      <td>${pi.pct ? `<span class="tag" style="position:static">-${pi.pct}%</span> <b>${money(pi.now)}</b>${pi.ends ? `<br><small class="note">لحد ${esc(pi.ends)}</small>` : ""}` : `<small class="note">—</small>`}</td>
      ${FULL ? `<td><input class="inline-input" type="number" min="0" step="0.25" value="${p.stock}" data-pf="stock" data-pid="${p.id}" style="width:72px">${p.stock <= low ? `<br><small style="color:var(--danger);font-weight:600">${p.stock > 0 ? "قرب يخلص" : "خلص"}</small>` : ""}</td>` : ""}
      <td><label class="switch"><input type="checkbox" data-active="${p.id}" ${p.active ? "checked" : ""}><span></span></label></td>
      <td><button class="star-btn ${p.featured ? "on" : ""}" data-feat="${p.id}" title="مميز">★</button></td>
      <td style="white-space:nowrap"><button class="btn btn-sm btn-ghost" data-edit="${p.id}">✏️</button> <button class="btn btn-sm btn-ghost" data-del="${p.id}">🗑️</button></td></tr>`;
  }).join("") || `<tr><td colspan="9" class="empty">مفيش منتجات</td></tr>`;
}
function openProd(p) {
  const d = DB.get(), f = $("#prodForm");
  $("#catSelect").innerHTML = d.categories.map(c => `<option value="${c.id}">${c.icon} ${esc(c.name)}</option>`).join("");
  $("#prodTitle").textContent = p ? "✏️ تعديل منتج" : "➕ منتج جديد";
  f.reset();
  const v = p || { id: "", name: "", price: "", cost: "", unit: "قطعة", stock: 10, cat: prodCat !== "all" ? prodCat : d.categories[0].id, icon: "📦", image: "", desc: "", step: 1, barcode: "", active: true, featured: false, disc: { type: "none", value: "", ends: "" } };
  ["id", "name", "nameEn", "price", "cost", "unit", "stock", "cat", "icon", "image", "desc", "step", "barcode"].forEach(k => f[k].value = v[k] ?? "");
  f.discType.value = v.disc.type; f.discValue.value = v.disc.type === "none" ? "" : v.disc.value; f.discEnds.value = v.disc.ends || "";
  f.active.checked = v.active; f.featured.checked = v.featured;
  f.sizes.value = (v.sizes || []).map(x => x.p ? `${x.n} = ${x.p}` : x.n).join("\n");
  f.colorsOpts.value = (v.colors || []).map(x => `${x.n} = ${x.hex}`).join("\n"); f.cut.value = v.cut || "tee"; f.pat.value = v.pat || ""; f.liq.value = v.liq || "#ffb30f";
  f.addons.value = (v.addons || []).map(x => `${x.n} = ${x.p}`).join("\n");
  f.notesOpts.value = (v.notes || []).join("\n");
  updProdPreview(); openM("#prodModal");
}
function updProdPreview() {
  const f = $("#prodForm");
  $("#imgPrev").innerHTML = f.image.value ? `<img src="${f.image.value}">` : PH_SVG;
  $("#discLabel").textContent = f.discType.value === "percent" ? "النسبة %" : f.discType.value === "price" ? "السعر بعد الخصم" : "القيمة";
  f.discValue.readOnly = f.discEnds.readOnly = f.discType.value === "none";
  f.discValue.closest(".form-grid").style.opacity = f.discType.value === "none" ? .5 : 1;
  const pi = priceInfo({ price: +f.price.value || 0, disc: { type: f.discType.value, value: +f.discValue.value || 0, ends: f.discEnds.value } });
  $("#discPreview").innerHTML = f.discType.value === "none" ? "" : pi.pct
    ? `✅ الزبون هيشوف: <b>${money(pi.now)}</b> بدل <s>${money(pi.old)}</s> — <b style="color:var(--accent)">خصم ${pi.pct}%</b>${f.cost && +f.cost.value && FULL ? ` · مكسبك في القطعة ${money(pi.now - f.cost.value)}` : ""}`
    : `<span style="color:var(--danger)">⚠️ الخصم مش صحيح أو تاريخه عدّى</span>`;
}
// "صغير = 30" → [{n:"صغير", p:30}]
const parseOpts = t => String(t || "").split("\n").map(l => l.split(/[=:]/)).filter(x => x[0].trim() && x.length > 1).map(([n, p]) => ({ n: n.trim(), p: +String(p).replace(/[^\d.]/g, "") || 0 }));
// المقاس ممكن يتكتب من غير سعر (يبقى بسعر المنتج)
const parseSizes = t => String(t || "").split("\n").filter(l => l.trim()).map(l => { const [n, p] = l.split(/[=:]/); return { n: n.trim(), p: +String(p || "").replace(/[^\d.]/g, "") || 0 }; }).filter(x => x.n);
// "كحلي = #1f2a44" → [{n, hex}]
const parseColors = t => String(t || "").split("\n").map(l => l.split(/[=:]/)).filter(x => x[0].trim()).map(([n, h]) => { const m = /#?([0-9a-f]{6})/i.exec(h || ""); return { n: n.trim(), hex: m ? "#" + m[1].toLowerCase() : "#8d9196" }; });
const CLOTHES = DEMO_NAME === "clothes", JUICE = DEMO_NAME === "juice";
$$(".only-juice").forEach(el => el.classList.toggle("hidden", !JUICE));
$$(".only-clothes").forEach(el => el.classList.toggle("hidden", !CLOTHES));
$("#addColor").onclick = () => {
  const n = $("#colorName").value.trim(), ta = $("#prodForm").colorsOpts;
  if (!n) return toast("⚠️ اكتب اسم اللون الأول");
  ta.value = (ta.value.trim() ? ta.value.trim() + "\n" : "") + `${n} = ${$("#colorPick").value}`; $("#colorName").value = "";
};
$("#prodForm").addEventListener("input", updProdPreview);
$("#prodForm").addEventListener("change", updProdPreview);
$("#imgFile").onchange = async e => {
  const file = e.target.files[0]; if (!file) return;
  try { $("#prodForm").image.value = await compressImage(file); updProdPreview(); toast("✅ الصورة اترفعت"); } catch (err) { toast("⚠️ الصورة دي مش شغالة"); }
  e.target.value = "";
};
$("#imgRemove").onclick = () => { $("#prodForm").image.value = ""; updProdPreview(); };
$("#prodForm").onsubmit = e => {
  e.preventDefault();
  const f = e.target, v = Object.fromEntries(new FormData(f));
  if (v.discType === "percent" && !(+v.discValue > 0 && +v.discValue < 100)) { toast("⚠️ اكتب نسبة الخصم (من 1 لـ 99)"); return; }
  if (v.discType === "price" && !(+v.discValue > 0 && +v.discValue < +v.price)) { toast("⚠️ اكتب السعر بعد الخصم (لازم يكون أقل من الأصلي)"); return; }
  const data = {
    name: v.name.trim(), nameEn: (v.nameEn || "").trim(), price: +v.price, cost: +v.cost || 0, unit: v.unit.trim() || "قطعة", cat: v.cat, icon: v.icon || "📦", image: v.image || "",
    desc: v.desc.trim(), step: +v.step || 1, barcode: (v.barcode || "").trim(), active: f.active.checked, featured: f.featured.checked,
    disc: { type: v.discType, value: v.discType === "none" ? 0 : +v.discValue, ends: v.discType === "none" ? "" : v.discEnds },
    sizes: parseSizes(v.sizes), addons: parseOpts(v.addons),
    notes: String(v.notesOpts || "").split("\n").map(s => s.trim()).filter(Boolean)
  };
  if (data.sizes.length && data.sizes[0].p) data.price = data.sizes[0].p;
  if (JUICE) data.liq = v.liq;
  if (CLOTHES) Object.assign(data, { colors: parseColors(v.colorsOpts), cut: v.cut, pat: v.pat });
  if (FULL) data.stock = Math.max(0, +v.stock || 0);
  try {
    DB.update(d => {
      if (v.id) Object.assign(productById(d, v.id), data);
      else d.products.unshift({ id: d.nextProductId++, stock: FULL ? data.stock : 0, ...data });
    });
    closeAll(); toast("✅ المنتج اتحفظ");
  } catch (err) {}
};

/* =================== الأقسام =================== */
function viewCategories(d) {
  $("#view").innerHTML = `
    <div class="card"><b>➕ قسم جديد</b>
      <form id="catForm" class="toolbar" style="margin-top:8px"><input name="icon" class="inline-input" style="width:64px" placeholder="🍎" maxlength="4"><input name="name" required class="inline-input grow" placeholder="اسم القسم"><button class="btn btn-main">إضافة</button></form></div>
    <div class="table-wrap"><table><tr><th>الترتيب</th><th>أيقونة</th><th>الاسم</th><th>المنتجات</th><th></th></tr>
    ${d.categories.map((c, i) => `<tr><td style="white-space:nowrap"><button class="btn btn-sm btn-ghost" data-catup="${i}" ${i ? "" : "disabled"}>▲</button> <button class="btn btn-sm btn-ghost" data-catdown="${i}" ${i < d.categories.length - 1 ? "" : "disabled"}>▼</button></td>
      <td><input class="inline-input" style="width:60px" value="${esc(c.icon)}" data-catf="icon" data-cid="${c.id}"></td>
      <td><input class="inline-input" style="width:180px" value="${esc(c.name)}" data-catf="name" data-cid="${c.id}"></td>
      <td>${d.products.filter(p => p.cat === c.id).length}</td>
      <td><button class="btn btn-sm btn-ghost" data-delcat="${c.id}">🗑️</button></td></tr>`).join("")}</table></div>`;
  $("#catForm").onsubmit = e => {
    e.preventDefault(); const v = Object.fromEntries(new FormData(e.target));
    DB.update(d => d.categories.push({ id: "c" + Date.now(), name: v.name.trim(), icon: v.icon || "📦" })); toast("✅ القسم اتضاف");
  };
}

/* =================== العروض والكوبونات =================== */
function viewOffers(d) {
  const offers = d.products.filter(p => priceInfo(p).pct);
  $("#view").innerHTML = `
    <div class="card"><b>🔥 خصم على قسم كامل مرة واحدة</b>
      <form id="bulkForm" class="toolbar" style="margin-top:8px">
        <select name="cat" class="inline-input" style="width:auto"><option value="all">كل المنتجات</option>${d.categories.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join("")}</select>
        <input name="pct" type="number" min="1" max="99" required class="inline-input" placeholder="النسبة %">
        <label class="note">لحد يوم <input name="ends" type="date" class="inline-input" style="width:auto"></label>
        <button class="btn btn-orange">طبّق الخصم</button>
        <button type="button" class="btn btn-ghost" id="bulkClear">شيل الخصم من القسم ده</button>
      </form></div>
    <div class="card"><b>🏷️ المنتجات اللي عليها عرض دلوقتي (${offers.length})</b>
      ${offers.length ? `<div class="table-wrap" style="margin-top:8px"><table><tr><th>المنتج</th><th>قبل</th><th>بعد</th><th>الخصم</th><th>لحد</th><th></th></tr>
      ${offers.map(p => { const pi = priceInfo(p); return `<tr><td>${esc(p.name)}</td><td><s>${money(pi.old)}</s></td><td><b>${money(pi.now)}</b></td><td><span class="tag" style="position:static">-${pi.pct}%</span></td><td>${esc(pi.ends || "مفتوح")}</td>
        <td><button class="btn btn-sm btn-ghost" data-edit="${p.id}">✏️</button> <button class="btn btn-sm btn-ghost" data-nodisc="${p.id}">شيل العرض</button></td></tr>`; }).join("")}</table></div>` : `<p class="note">مفيش عروض دلوقتي</p>`}</div>
    <div class="card"><b>🎟️ أكواد الخصم (كوبونات)</b><p class="note">الزبون يكتب الكود وهو بيطلب وياخد الخصم. الأكواد <b>مخفية</b> عن الزباين، إلا اللي تفعّل له "يظهر للزباين" (بيظهر في ركن صغير فوق في الموقع).. يعني تقدر تعمل كود توزّعه في الفرع بس.</p>
      <form id="cpForm" class="toolbar" style="margin-top:8px">
        <input name="code" required class="inline-input" placeholder="الكود (مثلاً RAMADAN)" style="width:150px;text-transform:uppercase">
        <select name="type" class="inline-input" style="width:auto"><option value="percent">نسبة %</option><option value="fixed">مبلغ ثابت</option></select>
        <input name="value" type="number" min="1" required class="inline-input" placeholder="القيمة">
        <input name="minOrder" type="number" min="0" class="inline-input" placeholder="أقل طلب">
        <label class="note">لحد <input name="ends" type="date" class="inline-input" style="width:auto"></label>
        <button class="btn btn-main">إضافة كود</button></form>
      <div class="table-wrap" style="margin-top:10px"><table><tr><th>الكود</th><th>الخصم</th><th>أقل طلب</th><th>لحد</th><th>اتستخدم</th><th>شغال</th><th>يظهر للزباين</th><th></th></tr>
      ${d.coupons.map((c, i) => `<tr><td><b>${esc(c.code)}</b></td><td>${c.type === "percent" ? c.value + "%" : money(c.value)}</td><td>${+c.minOrder ? money(c.minOrder) : "—"}</td>
        <td>${esc(c.ends || "مفتوح")}</td><td>${c.uses} مرة</td><td><label class="switch"><input type="checkbox" data-cpactive="${i}" ${c.active ? "checked" : ""}><span></span></label></td>
        <td><label class="switch"><input type="checkbox" data-cpshow="${i}" ${c.show ? "checked" : ""}><span></span></label></td>
        <td><button class="btn btn-sm btn-ghost" data-delcp="${i}">🗑️</button></td></tr>`).join("") || `<tr><td colspan="7" class="note">مفيش أكواد</td></tr>`}</table></div></div>
    <div class="card"><b>📢 جملة العرض اللي بتظهر فوق في المتجر</b>
      <form id="bannerForm" class="toolbar" style="margin-top:8px"><input name="offerText" class="inline-input grow" value="${esc(d.settings.offerText)}" placeholder="سيبها فاضية لو مفيش عرض"><button class="btn btn-main">حفظ</button></form></div>`;
  const bf = $("#bulkForm");
  bf.onsubmit = e => {
    e.preventDefault(); const v = Object.fromEntries(new FormData(bf));
    const n = DB.update(d => { const ps = d.products.filter(p => v.cat === "all" || p.cat === v.cat); ps.forEach(p => p.disc = { type: "percent", value: +v.pct, ends: v.ends }); return ps.length; });
    toast(`✅ خصم ${v.pct}% على ${n} منتج`);
  };
  $("#bulkClear").onclick = () => {
    const cat = bf.cat.value;
    if (!confirm("هتشيل الخصم من كل منتجات القسم ده. متأكد؟")) return;
    DB.update(d => d.products.filter(p => cat === "all" || p.cat === cat).forEach(p => p.disc = { type: "none", value: 0, ends: "" })); toast("اتشال الخصم");
  };
  $("#cpForm").onsubmit = e => {
    e.preventDefault(); const v = Object.fromEntries(new FormData(e.target)), code = v.code.trim().toUpperCase();
    if (DB.get().coupons.some(c => c.code === code)) { toast("⚠️ الكود ده موجود"); return; }
    if (v.type === "percent" && +v.value >= 100) { toast("⚠️ النسبة لازم تبقى أقل من 100"); return; }
    DB.update(d => d.coupons.push({ code, type: v.type, value: +v.value, minOrder: +v.minOrder || 0, ends: v.ends, active: true, uses: 0 })); toast("✅ الكود اتعمل");
  };
  $("#bannerForm").onsubmit = e => { e.preventDefault(); const t = e.target.offerText.value.trim(); DB.update(d => d.settings.offerText = t); toast("✅ اتحفظ"); };
}

/* =================== الزباين =================== */
function customersList(d) {
  const map = {};
  d.orders.filter(o => o.channel === "online").forEach(o => {
    const k = o.customer.phone, c = map[k] || (map[k] = { name: o.customer.name, phone: k, address: o.customer.address, zone: o.zone, orders: 0, spent: 0, last: 0, returned: 0 });
    if (o.createdAt >= c.last) { c.last = o.createdAt; c.name = o.customer.name; c.address = o.customer.address; c.zone = o.zone; }
    if (o.status === "delivered") { c.orders++; c.spent += o.total; }
    if (o.status === "returned") c.returned++;
  });
  return Object.values(map).sort((a, b) => b.spent - a.spent);
}
function viewCustomers(d) {
  const all = customersList(d);
  const list = custQ ? all.filter(c => c.name.includes(custQ) || c.phone.includes(custQ)) : all;
  $("#view").innerHTML = `
    <div class="toolbar"><input id="custSearch" class="inline-input grow" placeholder="🔍 دوّر بالاسم أو الرقم" value="${esc(custQ)}">
      <button class="btn btn-ghost" id="custCsv">⬇️ تنزيل Excel</button></div>
    <p class="note" style="margin-bottom:8px">${all.length} زبون · مترتبين من الأكتر شراءً · استخدم واتساب عشان تبعتلهم العروض</p>
    <div class="table-wrap"><table><tr><th>الزبون</th><th>المنطقة</th><th>طلبات اتسلمت</th><th>اشترى بـ</th><th>مرتجع</th><th>آخر طلب</th><th></th></tr>
    ${list.map(c => `<tr><td><b>${esc(c.name)}</b><br><small class="note">${esc(c.phone)}</small></td><td>${esc(c.zone || "—")}</td><td>${c.orders}</td><td><b>${money(c.spent)}</b></td>
      <td>${c.returned ? `<span style="color:var(--danger)">${c.returned}</span>` : 0}</td><td>${fmtDate(c.last)}</td>
      <td><a class="btn btn-sm btn-wa" target="_blank" href="${waLink(c.phone, `أهلاً ${c.name} 👋 عندنا عروض جديدة في ${d.settings.name}`)}">💬</a> <a class="btn btn-sm btn-ghost" href="tel:${esc(c.phone)}">📞</a></td></tr>`).join("") || `<tr><td colspan="7" class="empty">لسه مفيش زباين</td></tr>`}</table></div>`;
  $("#custCsv").onclick = () => downloadFile("customers.csv", csv([["الاسم", "الموبايل", "المنطقة", "العنوان", "طلبات", "اشترى بـ", "مرتجع", "آخر طلب"],
    ...all.map(c => [c.name, c.phone, c.zone, c.address, c.orders, r2(c.spent), c.returned, dayKey(c.last)])]));
}

/* =================== الطيارين =================== */
function viewDrivers(d) {
  $("#view").innerHTML = `
    <div class="card"><b>➕ إضافة طيار</b>
      <form id="drvForm" class="toolbar" style="margin-top:8px">
        <input name="name" required placeholder="الاسم" class="inline-input grow"><input name="phone" required placeholder="رقم الموبايل" class="inline-input grow" inputmode="numeric">
        <input name="pin" required placeholder="باسورد (4 أرقام)" class="inline-input" inputmode="numeric" maxlength="6"><button class="btn btn-main">إضافة</button></form></div>
    ${d.drivers.map(x => {
      const active = d.orders.filter(o => o.driverId == x.id && ACTIVE.includes(o.status)).length, cash = driverCash(d, x.id);
      return `<div class="card row-between"><div><b>🛵 ${esc(x.name)}</b> — <a href="tel:${esc(x.phone)}">${esc(x.phone)}</a> · <small class="note">الباسورد: ${esc(x.pin)}</small>
        <div class="note">معاه دلوقتي ${active} طلب · الفلوس اللي معاه: <b style="color:var(--purple)">${money(cash)}</b></div></div>
        <div class="oc-actions">${cash ? `<button class="btn btn-main btn-sm" data-settle="${x.id}">✔️ استلمت الفلوس</button>` : ""}
        <button class="btn btn-sm btn-ghost" data-drvpin="${x.id}">🔑 غيّر الباسورد</button><button class="btn btn-sm btn-ghost" data-deldrv="${x.id}">🗑️</button></div></div>`;
    }).join("") || `<div class="empty card">مفيش طيارين.. ضيف واحد من فوق</div>`}
    <p class="note">كل طيار يفتح <b>صفحة الطيار</b> من موبايله ويختار اسمه ويكتب الباسورد بتاعه.</p>`;
  $("#drvForm").onsubmit = e => {
    e.preventDefault(); const v = Object.fromEntries(new FormData(e.target));
    DB.update(d => d.drivers.push({ id: Math.max(0, ...d.drivers.map(x => x.id)) + 1, name: v.name.trim(), phone: v.phone.trim(), pin: v.pin.trim() })); toast("✅ اتضاف الطيار");
  };
}

/* =================== الحسابات =================== */
function rangeBounds() {
  const st = new Date(); st.setHours(0, 0, 0, 0); const s = st.getTime(), day = 86400000;
  return { today: [s, s + day], yesterday: [s - day, s], week: [s - 6 * day, s + day], month: [s - 29 * day, s + day], all: [0, s + day] }[range];
}
function viewReports(d) {
  const [from, to] = rangeBounds(), inR = t => t >= from && t < to;
  const online = d.orders.filter(o => o.channel === "online");
  const delivered = online.filter(o => o.status === "delivered" && inR(o.deliveredAt));
  const onlineSales = delivered.reduce((s, o) => s + o.total, 0), deliveryFees = delivered.reduce((s, o) => s + o.delivery, 0);
  const couponDisc = delivered.reduce((s, o) => s + (o.discount || 0), 0);
  const created = online.filter(o => inR(o.createdAt));
  const returned = created.filter(o => o.status === "returned"), cancelled = created.filter(o => o.status === "cancelled");
  const pending = online.filter(o => ACTIVE.includes(o.status));
  const posOrders = d.orders.filter(o => o.channel === "pos" && o.status === "delivered" && inR(o.createdAt));
  const shopSales = FULL ? posOrders.reduce((s, o) => s + o.total, 0)
    : Object.entries(d.cashier).filter(([k]) => inR(new Date(k + "T12:00").getTime())).reduce((s, [, v]) => s + +v, 0);
  const R = [["today", "النهاردة"], ["yesterday", "امبارح"], ["week", "آخر 7 أيام"], ["month", "آخر 30 يوم"], ["all", "من الأول"]];
  const avg = delivered.length ? onlineSales / delivered.length : 0;

  let profit = "";
  if (FULL) {
    const sold = [...delivered, ...posOrders];
    const revenue = sold.reduce((s, o) => s + o.subtotal - (o.discount || 0), 0);
    const cogs = sold.reduce((s, o) => s + o.lines.reduce((a, l) => a + l.cost * l.qty, 0), 0);
    const exps = d.expenses.filter(x => inR(x.at)), expTotal = exps.reduce((s, x) => s + +x.amount, 0);
    const agg = {};
    sold.forEach(o => o.lines.forEach(l => { const a = agg[l.name] || (agg[l.name] = { q: 0, v: 0, p: 0 }); a.q += l.qty; a.v += l.qty * l.price; a.p += l.qty * (l.price - l.cost); }));
    const top = Object.entries(agg).sort((a, b) => b[1].v - a[1].v).slice(0, 10);
    const low = d.products.filter(p => p.stock <= (+d.settings.lowStock || 5));
    profit = `
      <div class="stats">
        <div class="stat"><small>💵 المبيعات (من غير التوصيل)</small><b>${money(revenue)}</b></div>
        <div class="stat orange"><small>📦 تكلفة البضاعة</small><b>${money(cogs)}</b></div>
        <div class="stat blue"><small>📈 مكسب البضاعة</small><b>${money(revenue - cogs)}</b><small>${revenue ? Math.round((revenue - cogs) / revenue * 100) : 0}% من المبيعات</small></div>
        <div class="stat red"><small>🧾 المصاريف</small><b>${money(expTotal)}</b></div>
        <div class="stat green"><small>✅ صافي المكسب</small><b>${money(revenue - cogs - expTotal)}</b></div>
      </div>
      <div class="card"><b>🧾 المصاريف (إيجار، كهربا، مرتبات...)</b>
        <form id="expForm" class="toolbar" style="margin-top:8px"><input name="desc" required class="inline-input grow" placeholder="البند (مثلاً: كهربا)">
          <input name="amount" type="number" min="1" required class="inline-input" placeholder="المبلغ"><input name="day" type="date" value="${today()}" class="inline-input" style="width:auto"><button class="btn btn-main">إضافة</button></form>
        ${exps.length ? `<div class="table-wrap" style="margin-top:8px"><table><tr><th>البند</th><th>المبلغ</th><th>اليوم</th><th></th></tr>
          ${exps.map(x => `<tr><td>${esc(x.desc)}</td><td>${money(x.amount)}</td><td>${dayKey(x.at)}</td><td><button class="btn btn-sm btn-ghost" data-delexp="${x.id}">🗑️</button></td></tr>`).join("")}</table></div>` : `<p class="note">مفيش مصاريف في الفترة دي</p>`}</div>
      <div class="card"><b>🏆 أكتر المنتجات مبيعاً</b>${top.length ? `<div class="table-wrap" style="margin-top:8px"><table><tr><th>المنتج</th><th>الكمية</th><th>المبيعات</th><th>المكسب</th></tr>
        ${top.map(([n, a]) => `<tr><td>${esc(n)}</td><td>${fmtQty(a.q)}</td><td>${money(a.v)}</td><td>${money(a.p)}</td></tr>`).join("")}</table></div>` : `<p class="note">لسه مفيش مبيعات في الفترة دي</p>`}</div>
      <div class="card"><b>⚠️ منتجات قربت تخلص (${low.length})</b><p class="note" style="margin-top:6px">${low.map(p => `${esc(p.name)}: <b style="color:var(--danger)">${fmtQty(p.stock)}</b>`).join(" · ") || "كله تمام"}</p></div>`;
  }

  $("#view").innerHTML = `
    <div class="row-between"><div class="filters">${R.map(([k, t]) => `<button data-range="${k}" class="${k === range ? "active" : ""}">${t}</button>`).join("")}</div>
      <button class="btn btn-ghost btn-sm" id="ordersCsv">⬇️ تنزيل الطلبات Excel</button></div>
    <div class="stats">
      <div class="stat green"><small>💰 إجمالي المبيعات</small><b>${money(onlineSales + shopSales)}</b></div>
      <div class="stat blue"><small>📱 مبيعات الأونلاين (اتسلمت)</small><b>${money(onlineSales)}</b><small>${delivered.length} طلب · منها توصيل ${money(deliveryFees)}</small></div>
      <div class="stat orange"><small>🏪 مبيعات المحل (الكاشير)</small><b>${money(shopSales)}</b>${FULL ? `<small>${posOrders.length} فاتورة</small>` : ""}</div>
      <div class="stat"><small>🧮 متوسط الطلب</small><b>${money(avg)}</b><small>خصومات الأكواد ${money(couponDisc)}</small></div>
      <div class="stat purple"><small>⏳ طلبات لسه شغالة</small><b>${pending.length}</b><small>${money(pending.reduce((s, o) => s + o.total, 0))} (مش محسوبة لسه)</small></div>
      <div class="stat red"><small>↩️ مرتجع / ❌ ملغي</small><b>${returned.length} / ${cancelled.length}</b><small>مش محسوبين في الفلوس</small></div>
    </div>
    ${FULL ? profit : `<div class="card"><b>🏪 سجّل مبيعات الكاشير (المحل)</b><p class="note">اكتب إجمالي اللي اتباع في المحل نفسه آخر اليوم عشان الحساب يبقى كامل.</p>
      <form id="cashForm" class="toolbar" style="margin-top:8px"><input type="date" name="day" value="${today()}" class="inline-input" style="width:auto">
        <input type="number" name="amount" min="0" placeholder="المبلغ" class="inline-input" value="${d.cashier[today()] || ""}"><button class="btn btn-main">💾 حفظ</button></form></div>`}
    <div class="card"><b>🛵 حساب الطيارين</b><div class="table-wrap" style="margin-top:8px"><table>
      <tr><th>الطيار</th><th>سلّم</th><th>مرتجع</th><th>حصّل كاش</th><th>معاه دلوقتي</th><th></th></tr>
      ${d.drivers.map(x => {
        const del = delivered.filter(o => o.driverId == x.id), ret = returned.filter(o => o.driverId == x.id), cash = driverCash(d, x.id);
        return `<tr><td>${esc(x.name)}</td><td>${del.length}</td><td>${ret.length}</td><td>${money(del.filter(o => o.payment === "cash").reduce((s, o) => s + o.total, 0))}</td>
          <td><b style="color:var(--purple)">${money(cash)}</b></td><td>${cash ? `<button class="btn btn-main btn-sm" data-settle="${x.id}">✔️ استلمت</button>` : "✔️"}</td></tr>`;
      }).join("")}</table></div>
      <p class="note" style="margin-top:6px">"معاه دلوقتي" = فلوس كاش حصّلها من الزباين ولسه ما سلّمهاش. لما يسلّمك دوس "استلمت".</p></div>`;
  const cf = $("#cashForm");
  if (cf) cf.onsubmit = e => { e.preventDefault(); const v = Object.fromEntries(new FormData(cf)); DB.update(d => { d.cashier[v.day] = +v.amount || 0; }); toast("✅ اتسجّل"); };
  const ef = $("#expForm");
  if (ef) ef.onsubmit = e => { e.preventDefault(); const v = Object.fromEntries(new FormData(ef)); DB.update(d => d.expenses.push({ id: Date.now(), desc: v.desc.trim(), amount: +v.amount, at: new Date(v.day + "T12:00").getTime() })); toast("✅ المصروف اتسجّل"); };
  $("#ordersCsv").onclick = () => {
    const rows = d.orders.filter(o => inR(o.createdAt)).map(o => [o.id, o.channel === "pos" ? "كاشير" : "أونلاين", dayKey(o.createdAt), fmtTime(o.createdAt), o.customer.name || "", o.customer.phone || "", o.zone || "",
      STATUS[o.status].t, o.payment === "cash" ? "كاش" : "تحويل", o.subtotal, o.delivery, o.discount || 0, o.coupon || "", o.total, (d.drivers.find(x => x.id == o.driverId) || {}).name || "",
      o.lines.map(l => `${fmtQty(l.qty)}× ${l.name}${l.opts ? " (" + l.opts + ")" : ""}`).join(" | ")]);
    downloadFile(`orders-${range}.csv`, csv([["رقم", "النوع", "اليوم", "الساعة", "الزبون", "الموبايل", "المنطقة", "الحالة", "الدفع", "المنتجات", "التوصيل", "الخصم", "الكود", "الإجمالي", "الطيار", "التفاصيل"], ...rows]));
  };
}

/* ---------- خريطة الفروع ---------- */
let addingBranch = false, brView = null;
function branchesMap(d) {
  injectOnce("otCss", OT_CSS);
  const bs = (d.settings.branches || []).filter(b => b.lat);
  const center = brView ? brView.c : bs.length ? [bs[0].lat, bs[0].lng] : [30.0444, 31.2357];
  makeMap($("#brMap"), center, brView ? brView.z : 11).then(m => {
    const c = mainColor();
    m.on("moveend", () => { brView = { c: [m.getCenter().lat, m.getCenter().lng], z: m.getZoom() }; });
    bs.forEach(b => {
      const circle = L.circle([b.lat, b.lng], { radius: b.radius * 1000, color: c, weight: 2, fillOpacity: .08 }).addTo(m);
      const mk = L.marker([b.lat, b.lng], { icon: shopIcon(b.name), draggable: true }).addTo(m);
      mk.on("drag", () => circle.setLatLng(mk.getLatLng()));
      mk.on("dragend", () => { const p = mk.getLatLng(); DB.update(d => { const x = branchById(d, b.id); x.lat = +p.lat.toFixed(6); x.lng = +p.lng.toFixed(6); }); toast("✅ مكان الفرع اتحفظ"); });
    });
    $("#brMap").classList.toggle("adding", addingBranch);    m.on("click", e => {
      if (!addingBranch) return;
      addingBranch = false;
      DB.update(d => { d.settings.branches = d.settings.branches || []; const id = Math.max(0, ...d.settings.branches.map(x => x.id)) + 1;
        d.settings.branches.push({ id, name: `فرع ${id}`, phone: "", address: "", lat: +e.latlng.lat.toFixed(6), lng: +e.latlng.lng.toFixed(6), radius: 5, fee: +d.settings.deliveryFee || 10 }); });
      toast("✅ الفرع اتضاف.. اكتب اسمه وعنوانه في الجدول");
    });
  }).catch(() => { $("#brMap").innerHTML = `<div class="ot-nomap">الخريطة محتاجة إنترنت</div>`; });
  $("#addBranch").onclick = () => { addingBranch = true; $("#brMap").classList.add("adding"); toast("👆 دوس على الخريطة مكان الفرع الجديد", 3000); };
}

/* =================== الإعدادات =================== */
function viewSettings(d) {
  const s = d.settings;
  const F = (k, label, type = "text", hint = "") => `<div class="field"><label>${label}</label><input name="${k}" type="${type}" value="${esc(s[k])}">${hint ? `<small class="note">${hint}</small>` : ""}</div>`;
  $("#view").innerHTML = `
    <div class="card row-between ${s.open ? "" : "closed-card"}"><div><b>${s.open ? "🟢 المحل بيستقبل طلبات" : "🔴 استقبال الطلبات متوقف"}</b><div class="note">لما تقفل، الزباين هيشوفوا رسالة إن المحل مقفول</div></div>
      <button class="btn ${s.open ? "btn-danger" : "btn-main"}" id="toggleOpen">${s.open ? "⏸️ وقّف استقبال الطلبات" : "▶️ افتح استقبال الطلبات"}</button></div>
    <div class="card"><form id="setForm">
      <div class="form-grid">
        ${F("name", "اسم المحل")}${F("slogan", "جملة تحت الاسم")}${F("hours", "مواعيد العمل")}
        <div class="field"><label>لوجو المحل</label><div class="toolbar" style="margin:0"><span class="thumb" id="logoPrev">${s.logoImg ? `<img src="${s.logoImg}">` : LOGO_SVG}</span>
          <label class="btn btn-ghost btn-sm" style="cursor:pointer">ارفع لوجو<input type="file" accept="image/*" id="logoFile" hidden></label>
          ${s.logoImg ? `<button type="button" class="btn btn-sm" id="logoRemove">شيله</button>` : ""}</div></div>
        ${F("whatsapp", "رقم واتساب المحل", "text", "بالصيغة الدولية: 2010xxxxxxxx")}${F("instapay", "رقم التحويل (إنستاباي / فودافون كاش)")}
        ${F("deliveryFee", "مصاريف التوصيل (لو مفيش مناطق)", "number")}${F("freeDeliveryFrom", "توصيل مجاني فوق", "number", "0 = مفيش")}
        ${F("minOrder", "أقل طلب", "number")}${FULL ? F("lowStock", "تنبيه لما المخزن يقل عن", "number") : ""}
        ${F("pin", "باسورد لوحة التحكم" + (FULL ? " والكاشير" : ""), "text")}
      </div>
      <div class="field"><label>رسالة المحل مقفول</label><input name="closedMsg" value="${esc(s.closedMsg)}"></div>
      <div class="field"><label>مناطق التوصيل بالاسم (بتشتغل بس لو مفيش فروع على الخريطة)</label>
        <textarea name="zones" rows="3" placeholder="وسط البلد = 10">${esc((s.zones || []).map(z => `${z.name} = ${z.fee}`).join("\n"))}</textarea>
        <small class="note">كل منطقة في سطر: اسم المنطقة = السعر</small></div>
      <label class="chk" style="margin-bottom:12px"><input type="checkbox" name="allowSchedule" ${s.allowSchedule ? "checked" : ""}> الزبون يقدر يحدد معاد التوصيل</label>
      <button class="btn btn-main btn-block">💾 حفظ الإعدادات</button></form></div>
    <div class="card"><div class="row-between"><b>🏪 الفروع ونطاق التوصيل</b><button class="btn btn-main btn-sm" id="addBranch">➕ إضافة فرع</button></div>
      <p class="note" style="margin-top:6px">دوس <b>"إضافة فرع"</b> وبعدين دوس على الخريطة مكان الفرع. <b>الدايرة</b> حوالين كل فرع هي المسافة اللي بيوصلها.. غيّر المسافة وسعر التوصيل من الجدول، واسحب الفرع على الخريطة لو عاوز تحركه. الزبون هيحدد مكانه وهيتوصله أقرب فرع.</p>
      <div id="brMap" class="br-map"></div>
      <div class="table-wrap"><table><tr><th>الفرع</th><th>العنوان</th><th>التليفون</th><th>بيوصّل لحد (كم)</th><th>سعر التوصيل</th><th></th></tr>
      ${(s.branches || []).map(b => `<tr><td><input class="inline-input" style="width:140px" value="${esc(b.name)}" data-brf="name" data-bid="${b.id}"></td>
        <td><input class="inline-input" style="width:160px" value="${esc(b.address || "")}" data-brf="address" data-bid="${b.id}"></td>
        <td><input class="inline-input" style="width:120px" value="${esc(b.phone || "")}" data-brf="phone" data-bid="${b.id}" inputmode="numeric"></td>
        <td><input class="inline-input" style="width:70px" type="number" min="0.5" step="0.5" value="${b.radius}" data-brf="radius" data-bid="${b.id}"></td>
        <td><input class="inline-input" style="width:70px" type="number" min="0" value="${b.fee}" data-brf="fee" data-bid="${b.id}"></td>
        <td><button class="btn btn-sm btn-ghost" data-delbr="${b.id}">🗑️</button></td></tr>`).join("") || `<tr><td colspan="6" class="note">مفيش فروع.. التوصيل شغال بالمناطق اللي فوق</td></tr>`}</table></div></div>
    <div class="card"><b>💾 نسخة احتياطية</b><p class="note">نزّل نسخة من كل بياناتك (المنتجات والطلبات والحسابات) واحتفظ بيها، وتقدر ترجّعها في أي وقت.</p>
      <div class="toolbar" style="margin-top:8px"><button class="btn btn-blue" id="backupBtn">⬇️ نزّل نسخة احتياطية</button>
      <label class="btn btn-ghost" style="cursor:pointer">⬆️ رجّع نسخة<input type="file" accept=".json" id="restoreFile" hidden></label></div></div>
    <div class="card"><b>🧪 للتجربة والعرض على العملاء</b>
      <div class="toolbar" style="margin-top:8px">${ORDERS ? `<button class="btn btn-blue" id="demoBtn">➕ اعمل 3 طلبات تجريبية</button>` : ""}
      <button class="btn btn-danger" id="resetBtn">♻️ مسح كل البيانات والبدء من جديد</button></div></div>`;
  $("#logoFile").onchange = async e => {
    const file = e.target.files[0]; if (!file) return;
    try { const img = await compressImage(file, 256, 0.85); DB.update(d => d.settings.logoImg = img); toast("✅ اللوجو اترفع"); } catch (err) { toast("⚠️ الصورة دي مش شغالة"); }
  };
  if ($("#logoRemove")) $("#logoRemove").onclick = () => DB.update(d => d.settings.logoImg = "");
  branchesMap(d);
  $("#toggleOpen").onclick = () => { DB.update(d => d.settings.open = !d.settings.open); toast(DB.get().settings.open ? "🟢 المحل فتح" : "🔴 وقفت استقبال الطلبات"); };
  $("#setForm").onsubmit = e => {
    e.preventDefault(); const v = Object.fromEntries(new FormData(e.target));
    ["deliveryFee", "freeDeliveryFrom", "minOrder", "lowStock"].forEach(k => { if (k in v) v[k] = +v[k] || 0; });
    v.zones = v.zones.split("\n").map(l => l.split(/[=:]/)).filter(p => p[0].trim()).map(([n, f]) => ({ name: n.trim(), fee: +String(f || "").replace(/[^\d.]/g, "") || 0 }));
    v.allowSchedule = e.target.allowSchedule.checked;
    if (!String(v.pin).trim()) { toast("⚠️ لازم تكتب باسورد"); return; }
    DB.update(d => Object.assign(d.settings, v)); toast("✅ اتحفظت الإعدادات");
  };
  $("#backupBtn").onclick = () => downloadFile(`backup-${ED}-${today()}.json`, JSON.stringify(DB.get()), "application/json");
  $("#restoreFile").onchange = e => {
    const file = e.target.files[0]; if (!file) return;
    const fr = new FileReader();
    fr.onload = () => { try { const data = JSON.parse(fr.result); if (!data.products || !data.settings) throw 0; if (confirm("هترجع النسخة دي مكان البيانات الحالية. متأكد؟")) { DB.save(data); toast("✅ النسخة رجعت"); } } catch (err) { toast("⚠️ الملف ده مش نسخة صحيحة"); } };
    fr.readAsText(file); e.target.value = "";
  };
  const demo = $("#demoBtn");
  if (demo) demo.onclick = () => {
    const names = [["أحمد محمد", "01012345678", "شارع النيل - عمارة 5 - الدور 3"], ["منى علي", "01122334455", "شارع التحرير - برج الأمل - شقة 12"], ["كريم حسن", "01234567890", "المنطقة الرابعة - فيلا 20"], ["سارة إبراهيم", "01555666777", "شارع المدارس - عمارة 9"]];
    let made = 0;
    for (let i = 0; i < 3; i++) {
      const d = DB.get(), avail = d.products.filter(p => inStock(p) && (!FULL || p.stock >= 2));
      const items = [...avail].sort(() => Math.random() - .5).slice(0, 2 + Math.floor(Math.random() * 3)).map(p => ({ pid: p.id, qty: stepOf(p) * (1 + Math.floor(Math.random() * 2)) }));
      const [name, phone, address] = names[Math.floor(Math.random() * names.length)], zones = d.settings.zones || [];
      try { createOrder({ customer: { name, phone, address }, items, zone: zones.length ? zones[i % zones.length].name : "", when: "في أسرع وقت", payment: Math.random() > .3 ? "cash" : "transfer" }); made++; } catch (e) {}
    }
    toast(made ? `✅ اتعمل ${made} طلب.. روح على تاب الطلبات` : "⚠️ ما اتعملش طلبات (المحل مقفول أو الطلب أقل من الحد الأدنى)");
  };
  $("#resetBtn").onclick = () => { if (confirm("هيتمسح كل الطلبات والتعديلات وترجع البيانات الأصلية. متأكد؟")) { DB.reset(); knownNew = new Set(); toast("♻️ اتمسح كل حاجة"); } };
}

const VIEWS = { orders: viewOrders, products: viewProducts, categories: viewCategories, offers: viewOffers, customers: viewCustomers, drivers: viewDrivers, reports: viewReports, settings: viewSettings };

/* ---------- الأحداث ---------- */
document.addEventListener("click", e => {
  const t = e.target.closest("[data-tab],[data-filter],[data-st],[data-print],[data-settle],[data-deldrv],[data-drvpin],[data-range],[data-edit],[data-del],[data-addprod],[data-feat],[data-editorder],[data-catup],[data-catdown],[data-delcat],[data-nodisc],[data-delcp],[data-delexp],[data-delbr]");
  if (!t) return;
  const ds = t.dataset;
  if (ds.tab) { tab = ds.tab; render(); }
  else if (ds.filter) { filter = ds.filter; orderQ = ""; render(); }
  else if (ds.range) { range = ds.range; render(); }
  else if (ds.st) {
    const st = ds.st, o = DB.get().orders.find(x => x.id == ds.id);
    if (st === "out" && !o.driverId && o.type !== "pickup") { toast("⚠️ اختار الطيار الأول"); return; }
    const extra = {};
    if (st === "cancelled" || st === "returned") {
      const r = prompt(st === "cancelled" ? "سبب الإلغاء؟ (اختياري)" : "سبب المرتجع؟ (مثلاً: الزبون ما ردش)"); if (r === null) return; extra.reason = r.trim();
    }
    setStatus(o.id, st, extra); toast(`الطلب #${o.id}: ${STATUS[st].t}`);
  }
  else if (ds.editorder) openEditOrder(+ds.editorder);
  else if (ds.print) { const d = DB.get(); printReceipt(d.orders.find(x => x.id == ds.print), d.settings.name); }
  else if (ds.settle) {
    const d = DB.get(), x = d.drivers.find(v => v.id == ds.settle);
    if (confirm(`استلمت ${money(driverCash(d, x.id))} من ${x.name}؟`)) { settleDriver(x.id); toast(`✔️ اتسوّى حساب ${x.name}`); }
  }
  else if (ds.drvpin) { const p = prompt("الباسورد الجديد للطيار:"); if (p && p.trim()) { DB.update(d => d.drivers.find(x => x.id == ds.drvpin).pin = p.trim()); toast("✅ الباسورد اتغيّر"); } }
  else if (ds.deldrv) {
    const d = DB.get(), id = +ds.deldrv;
    if (d.orders.some(o => o.driverId == id && ACTIVE.includes(o.status)) || driverCash(d, id)) { toast("⚠️ الطيار ده معاه طلبات أو فلوس لسه.. سوّي حسابه الأول"); return; }
    if (confirm("حذف الطيار؟")) DB.update(d => { d.drivers = d.drivers.filter(x => x.id !== id); });
  }
  else if (ds.edit) openProd(productById(DB.get(), ds.edit));
  else if (ds.addprod) openProd(null);
  else if (ds.del) { if (confirm("حذف المنتج نهائياً؟")) DB.update(d => { d.products = d.products.filter(p => p.id != ds.del); }); }
  else if (ds.feat) DB.update(d => { const p = productById(d, ds.feat); p.featured = !p.featured; });
  else if (ds.nodisc) DB.update(d => { productById(d, ds.nodisc).disc = { type: "none", value: 0, ends: "" }; });
  else if (ds.catup || ds.catdown) DB.update(d => { const i = +(ds.catup ?? ds.catdown), j = ds.catup ? i - 1 : i + 1; [d.categories[i], d.categories[j]] = [d.categories[j], d.categories[i]]; });
  else if (ds.delcat) {
    const d = DB.get(), n = d.products.filter(p => p.cat === ds.delcat).length;
    if (n) { toast(`⚠️ القسم ده فيه ${n} منتج.. انقلهم لقسم تاني الأول`); return; }
    if (confirm("حذف القسم؟")) DB.update(d => { d.categories = d.categories.filter(c => c.id !== ds.delcat); });
  }
  else if (ds.delcp) { if (confirm("حذف الكود؟")) DB.update(d => d.coupons.splice(+ds.delcp, 1)); }
  else if (ds.delbr) { if (confirm("حذف الفرع ده؟")) DB.update(d => { d.settings.branches = d.settings.branches.filter(b => b.id != ds.delbr); }); }
  else if (ds.delexp) DB.update(d => { d.expenses = d.expenses.filter(x => x.id != ds.delexp); });
});
document.addEventListener("change", e => {
  const t = e.target, ds = t.dataset;
  if (ds.driver) { assignDriver(ds.driver, t.value); toast(t.value ? "🛵 اتحدد الطيار" : "اتشال الطيار"); }
  else if (ds.active) DB.update(d => { productById(d, ds.active).active = t.checked; });
  else if (ds.pf) DB.update(d => { productById(d, ds.pid)[ds.pf] = Math.max(0, +t.value || 0); });
  else if (ds.catf) DB.update(d => { d.categories.find(c => c.id === ds.cid)[ds.catf] = t.value.trim(); });
  else if (ds.cpactive) DB.update(d => { d.coupons[+ds.cpactive].active = t.checked; });
  else if (ds.cpshow) DB.update(d => { d.coupons[+ds.cpshow].show = t.checked; });
  else if (ds.brf) DB.update(d => { const b = branchById(d, ds.bid); b[ds.brf] = ["radius", "fee"].includes(ds.brf) ? Math.max(0, +t.value || 0) : t.value.trim(); });
  else if (t.id === "prodCatFilter") { prodCat = t.value; listProducts(); }
});
document.addEventListener("input", e => {
  const t = e.target;
  if (t.id === "orderSearch") { orderQ = t.value; listOrders(); }
  else if (t.id === "prodSearch") { prodQ = t.value.trim(); listProducts(); }
  else if (t.id === "custSearch") { custQ = t.value.trim(); const pos = t.selectionStart; viewCustomers(DB.get()); const n = $("#custSearch"); n.focus(); n.setSelectionRange(pos, pos); }
});
$("#soundBtn").onclick = () => { soundOn = !soundOn; $("#soundBtn").textContent = soundOn ? "🔔 الصوت شغال" : "🔕 شغّل الصوت"; if (soundOn) beep(1); };
$("#helpBtn").onclick = () => openM("#helpModal");
$("#logoutBtn").onclick = () => { sessionStorage.removeItem(ED + "_admin"); location.reload(); };

/* ---------- تنبيه الطلبات الجديدة ---------- */
function checkNew() {
  const now = DB.get().orders.filter(o => o.status === "new"), fresh = now.filter(o => !knownNew.has(o.id));
  if (fresh.length) { if (soundOn) beep(3); toast(`🔔 وصل ${fresh.length} طلب جديد!`, 3500); }
  knownNew = new Set(now.map(o => o.id));
}
requirePin(() => DB.get().settings.pin, ED + "_admin", "🔒 لوحة التحكم").then(() => {
  DB.onChange(() => { if (ORDERS) checkNew(); render(); });
  if (ORDERS) setInterval(checkNew, 5000);
  render();
});
