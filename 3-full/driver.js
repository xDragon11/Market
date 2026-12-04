/* ===== صفحة الطيار ===== */
const ME_KEY = ED + "_driver_me";
let me = localStorage.getItem(ME_KEY) || "", knownIds = null;
const authed = id => sessionStorage.getItem(ED + "_drv_" + id) === "ok";

function render() {
  const d = DB.get();
  $("#shopName").textContent = d.settings.name;
  if (me && (!d.drivers.some(x => x.id == me) || !authed(me))) me = "";
  $("#me").innerHTML = `<option value="">— اختار اسمك —</option>` + d.drivers.map(x => `<option value="${x.id}" ${x.id == me ? "selected" : ""}>${esc(x.name)}</option>`).join("");
  $("#logoutBtn").classList.toggle("hidden", !me);
  if (!me) { $("#stats").innerHTML = ""; $("#list").innerHTML = `<div class="card empty">اختار اسمك من فوق عشان تشوف طلباتك</div>`; return; }
  const mine = d.orders.filter(o => o.driverId == me), td = today();
  const active = mine.filter(o => ACTIVE.includes(o.status)).sort((a, b) => (b.status === "out") - (a.status === "out") || a.createdAt - b.createdAt);
  const doneToday = mine.filter(o => ["delivered", "returned"].includes(o.status) && dayKey(o.history[o.history.length - 1].at) === td);
  $("#stats").innerHTML = `
    <div class="stat purple"><small>الفلوس اللي معاك</small><b>${money(driverCash(d, me))}</b></div>
    <div class="stat blue"><small>طلبات معاك</small><b>${active.length}</b></div>
    <div class="stat green"><small>سلّمت النهاردة</small><b>${doneToday.filter(o => o.status === "delivered").length}</b></div>`;
  $("#list").innerHTML = (active.length ? active.map(o => {
    const c = o.customer, collect = o.payment === "cash" ? o.total : 0;
    const btns = o.status === "out"
      ? `<button class="btn btn-main" style="flex:2" data-done="${o.id}">✅ اتسلم${collect ? ` (خدت ${money(collect)})` : ""}</button><button class="btn btn-danger" style="flex:1" data-ret="${o.id}">↩️ مرتجع</button>`
      : `<button class="btn btn-purple btn-block" data-go="${o.id}">🛵 استلمت ومشيت</button>`;
    return `<div class="card order-card st-${o.status}">
      <div class="oc-head"><b>#${o.id} — ${esc(c.name)}</b>${o.status === "out" ? statusBadge("out") : `<span class="status s-preparing">لسه في المحل</span>`}</div>
      ${o.when && o.when !== "في أسرع وقت" ? `<div class="warn-box">معاد التوصيل: <b>${esc(o.when)}</b></div>` : ""}
      <div style="margin:10px 0;display:grid;gap:6px">
        <a class="btn btn-ghost" href="tel:${esc(c.phone)}" style="justify-content:flex-start">📞 ${esc(c.phone)}</a>
        ${o.loc ? `<a class="btn btn-main" href="${orderMap(o)}" target="_blank">📍 افتح الطريق على جوجل ماب</a>` : ""}
        <a class="btn btn-ghost" href="${orderMap(o)}" target="_blank" style="justify-content:flex-start;text-align:start">${o.zone ? `<b>${esc(o.zone)}</b> — ` : ""}${esc(c.address)}${o.km ? ` <small class="note">(${o.km} كم من ${esc(o.branchName)})</small>` : ""}</a>
      </div>
      ${o.notes ? `<div class="warn-box">📝 ${esc(o.notes)}</div>` : ""}
      <details><summary class="note" style="cursor:pointer">الطلب (${o.lines.length} منتج)</summary>
        <div class="oc-items">${o.lines.map(l => `<div><span>${fmtQty(l.qty)} × ${esc(l.name)}${optsText(l)}</span><span>${money(l.price * l.qty)}</span></div>`).join("")}</div></details>
      <div class="totals" style="margin:8px 0">${collect
        ? `<div class="grand" style="border:0;margin:0;padding:0"><span>حصّل من الزبون</span><span>${money(collect)}</span></div>`
        : `<div class="grand" style="border:0;margin:0;padding:0;color:var(--main-dark)"><span>مدفوع تحويل</span><span>ما تاخدش فلوس</span></div>`}</div>
      <div style="display:flex;gap:8px">${btns}</div></div>`;
  }).join("") : `<div class="card empty">مفيش طلبات معاك دلوقتي<br><small>أول ما المحل يديلك طلب هيظهر هنا</small></div>`)
  + (doneToday.length ? `<p class="help-sec">اللي خلصته النهاردة</p>` + doneToday.reverse().map(o =>
      `<div class="card row-between" style="padding:10px 14px"><span>#${o.id} — ${esc(o.customer.name)}</span>${statusBadge(o.status, o.type)}<b>${money(o.total)}</b></div>`).join("") : "");
  const ids = new Set(active.map(o => o.id));
  if (knownIds && [...ids].some(id => !knownIds.has(id))) { beep(2); toast("🛵 جالك طلب جديد!", 3000); }
  knownIds = ids;
}

$("#me").onchange = e => {
  const id = e.target.value;
  if (!id) { me = ""; render(); return; }
  const drv = DB.get().drivers.find(x => x.id == id);
  requirePin(() => drv.pin, ED + "_drv_" + id, `🔒 باسورد ${drv.name}`).then(() => { me = id; localStorage.setItem(ME_KEY, me); knownIds = null; render(); });
};
$("#logoutBtn").onclick = () => { sessionStorage.removeItem(ED + "_drv_" + me); me = ""; localStorage.removeItem(ME_KEY); render(); };
document.addEventListener("click", e => {
  const t = e.target.closest("[data-go],[data-done],[data-ret]");
  if (!t) return;
  if (t.dataset.go) { setStatus(t.dataset.go, "out"); toast("🛵 بالتوفيق!"); }
  else if (t.dataset.done) {
    const o = DB.get().orders.find(x => x.id == t.dataset.done);
    if (confirm(o.payment === "cash" ? `أكيد سلّمت الطلب #${o.id} وخدت ${money(o.total)}؟` : `أكيد سلّمت الطلب #${o.id}؟`)) { setStatus(o.id, "delivered"); toast("✅ عاش! الطلب اتسلم"); }
  }
  else if (t.dataset.ret) {
    const r = prompt("ليه الطلب رجع؟ (مثلاً: الزبون ما ردش / رفض يستلم)");
    if (r !== null) { setStatus(t.dataset.ret, "returned", { reason: r.trim() || "بدون سبب" }); toast("↩️ اتسجل مرتجع.. رجّع الحاجة للمحل"); }
  }
});
$("#helpBtn").onclick = () => openM("#helpModal");
DB.onChange(render);
setInterval(render, 15000);
render();
