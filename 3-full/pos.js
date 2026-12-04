/* ===== شاشة الكاشير (النسخة الكاملة) ===== */
let cart = {}, cat = "all", query = "", lastOrder = null;

function render() {
  const d = DB.get();
  $("#shopName").textContent = d.settings.name;
  const todays = d.orders.filter(o => o.channel === "pos" && dayKey(o.createdAt) === today());
  const sold = todays.filter(o => o.status === "delivered");
  $("#todaySum").textContent = `النهاردة: ${money(sold.reduce((s, o) => s + o.total, 0))} (${sold.length} فاتورة)`;
  $("#cats").innerHTML = [{ id: "all", name: "الكل", icon: "🏪" }, ...d.categories].map(c => `<button class="cat ${c.id === cat ? "active" : ""}" data-cat="${c.id}">${c.icon} ${esc(c.name)}</button>`).join("");
  const low = +d.settings.lowStock || 5;
  let list = d.products.filter(p => p.active && (query ? p.name.includes(query) || p.barcode === query : cat === "all" || p.cat === cat));
  $("#grid").innerHTML = list.map(p => { const pi = priceInfo(p); return `<button class="pos-item ${p.stock <= low ? "low" : ""}" data-add="${p.id}" ${p.stock <= 0 ? "disabled" : ""}>
      <div class="e">${pImg(p)}</div><b>${esc(pName(p))}</b><small>${money(pi.now)}${pi.pct ? ` <span class="tag" style="position:static">-${pi.pct}%</span>` : ""}</small><br><small class="stk note">متاح: ${fmtQty(p.stock)}</small></button>`; }).join("") || `<p class="note">مفيش منتجات</p>`;
  renderCart(d);
  $("#recent").innerHTML = todays.slice(-6).reverse().map(o => `<div class="row-between recent-row"><span>#${o.id} · ${fmtTime(o.createdAt)}</span>
      <b class="${o.status === "returned" ? "struck" : ""}">${money(o.total)}</b>
      <span>${o.status === "returned" ? `<small class="note">مرتجع</small>` : `<button class="btn btn-sm btn-ghost" data-reprint="${o.id}">🖨️</button> <button class="btn btn-sm btn-ghost" data-refund="${o.id}">↩️ إرجاع</button>`}</span></div>`).join("") || "لسه مفيش فواتير النهاردة";
}

function renderCart(d = DB.get()) {
  const items = Object.entries(cart).map(([id, q]) => ({ p: productById(d, id), q })).filter(i => i.p);
  const sub = r2(items.reduce((s, i) => s + priceInfo(i.p).now * i.q, 0));
  const disc = Math.min(sub, Math.max(0, +$("#discount").value || 0)), total = r2(sub - disc), paid = +$("#paid").value || 0;
  $("#cartList").innerHTML = items.length ? items.map(({ p, q }) => { const pr = priceInfo(p).now; return `<div class="cart-item"><div class="ic">${pImg(p)}</div>
      <div class="nm"><b>${esc(pName(p))}</b><small>${money(pr)} × ${fmtQty(q)} = ${money(pr * q)}</small></div>
      <div class="qty" style="width:110px"><button data-add="${p.id}">+</button><span>${fmtQty(q)}</span><button data-sub="${p.id}">−</button></div></div>`; }).join("")
    : `<div class="empty">دوس على أي منتج عشان يتضاف</div>`;
  $("#totals").innerHTML = `<div><span>المنتجات</span><span>${money(sub)}</span></div>${disc ? `<div><span>خصم</span><span>- ${money(disc)}</span></div>` : ""}
    <div class="grand"><span>المطلوب</span><span>${money(total)}</span></div>`;
  $("#change").innerHTML = paid ? (paid >= total ? `الباقي للزبون: <b style="color:var(--main-dark);font-size:1.2rem">${money(paid - total)}</b>` : `<span style="color:var(--danger)">⚠️ ناقص ${money(total - paid)}</span>`) : "";
  $("#sellBtn").disabled = !items.length;
  return { items, total, disc, paid };
}
function addItem(id, dir = 1) {
  const p = productById(DB.get(), id); if (!p) return;
  const st = stepOf(p), next = r2((cart[id] || 0) + dir * st);
  if (dir > 0 && next > p.stock) { toast(`المتاح من ${p.name} ${fmtQty(p.stock)} بس`); return; }
  if (next <= 0) delete cart[id]; else cart[id] = next;
  renderCart();
}

document.addEventListener("click", e => {
  const t = e.target.closest("[data-add],[data-sub],[data-cat],[data-reprint],[data-refund]");
  if (!t) return;
  const ds = t.dataset;
  if (ds.cat) { cat = ds.cat; query = ""; $("#search").value = ""; render(); }
  else if (ds.reprint) { const d = DB.get(); printReceipt(d.orders.find(o => o.id == ds.reprint), d.settings.name); }
  else if (ds.refund) {
    const o = DB.get().orders.find(x => x.id == ds.refund);
    if (confirm(`إرجاع الفاتورة #${o.id} بـ ${money(o.total)}؟ البضاعة هترجع المخزن.`)) { setStatus(o.id, "returned", { force: true, reason: "مرتجع كاشير" }); toast("↩️ الفاتورة اترجعت"); }
  }
  else if (ds.add) addItem(ds.add, 1);
  else if (ds.sub) addItem(ds.sub, -1);
});
// الباركود: الجهاز بيكتب الرقم ويدوس Enter
$("#search").addEventListener("keydown", e => {
  if (e.key !== "Enter") return;
  const v = e.target.value.trim(), d = DB.get();
  const p = d.products.find(x => x.barcode && x.barcode === v) || (d.products.filter(x => x.active && x.name.includes(v)).length === 1 ? d.products.find(x => x.active && x.name.includes(v)) : null);
  if (p) { addItem(p.id, 1); e.target.value = ""; query = ""; render(); toast(`✅ ${p.name}`); } else toast("⚠️ مفيش منتج بالباركود ده");
});
$("#search").addEventListener("input", e => { query = e.target.value.trim(); render(); });
$("#discount").addEventListener("input", () => renderCart());
$("#paid").addEventListener("input", () => renderCart());
$("#clearBtn").onclick = () => { cart = {}; $("#discount").value = 0; $("#paid").value = ""; renderCart(); };
$("#sellBtn").onclick = () => {
  const c = renderCart();
  if (c.paid && c.paid < c.total) { toast("⚠️ المبلغ المدفوع أقل من المطلوب"); return; }
  try {
    lastOrder = createOrder({ channel: "pos", items: c.items.map(i => ({ pid: i.p.id, qty: i.q })), payment: document.querySelector("[name=pay]:checked").value, discount: c.disc });
    $("#doneTitle").textContent = `اتباع بـ ${money(lastOrder.total)} — فاتورة #${lastOrder.id}`;
    $("#doneChange").innerHTML = c.paid ? `الباقي: <b>${money(c.paid - lastOrder.total)}</b>` : "";
    cart = {}; $("#discount").value = 0; $("#paid").value = "";
    openM("#doneModal"); render();
  } catch (err) { toast("⚠️ " + err.message, 3000); render(); }
};
$("#printBtn").onclick = () => { if (lastOrder) printReceipt(lastOrder, DB.get().settings.name); };
$("#helpBtn").onclick = () => openM("#helpModal");
requirePin(() => DB.get().settings.pin, ED + "_admin", "🔒 الكاشير").then(() => {
  DB.onChange(() => { if (!/INPUT/.test((document.activeElement || {}).tagName)) render(); else renderCart(); });
  render();
});
