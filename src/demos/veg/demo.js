/* ===== فكهاني الخير — السبورة والصناديق والميزان ===== */
let tab = "all", cur = null, w = 1;
const QUICK = [[.25, "ربع"], [.5, "نص كيلو"], [1, "كيلو"], [2, "2 كيلو"], [3, "3 كيلو"], [5, "5 كيلو"]];
const trend = p => { const now = priceInfo(p).now; return now < p.yday ? ["down", "نزل"] : now > p.yday ? ["up", "طلع"] : ["same", "زي امبارح"]; };
const kgText = x => x === .25 ? "ربع كيلو" : x === .5 ? "نص كيلو" : x === .75 ? "تلت ارباع كيلو" : x < 1 ? `${Math.round(x * 1000)} جرام`
  : x === 1 ? "كيلو" : x === 1.5 ? "كيلو ونص" : `${fmtQty(x)} كيلو`;

function renderShop() {
  const d = DB.get(), s = d.settings;
  document.title = s.name;
  $("#shopName").textContent = s.name; $("#shopSlogan").textContent = s.slogan; $("#hours").textContent = s.hours;
  $("#today").textContent = new Date().toLocaleDateString(LOCALE, { weekday: "long", day: "numeric", month: "long" });
  $("#freeDel").textContent = +s.freeDeliveryFrom ? `توصيل مجاني فوق ${money(s.freeDeliveryFrom)}` : "";
  $("#boardNote").textContent = s.offerText || "";
  renderBoard(true);
}
// السبورة بصفحات
let page = 0;
const PER = 6;
function boardList() {
  return DB.get().products.filter(p => p.active).sort((a, b) => (b.featured - a.featured) || ((b.yday - priceInfo(b).now) - (a.yday - priceInfo(a).now)));
}
function renderBoard(first) {
  const all = boardList(), pages = Math.max(1, Math.ceil(all.length / PER));
  page = (page + pages) % pages;
  const items = all.slice(page * PER, page * PER + PER), d0 = first ? 1.1 : .1;
  $("#board").innerHTML = items.map((p, i) => { const [c, t] = trend(p); return `<li data-weigh="${p.id}" style="animation-delay:${d0 + i * (first ? .28 : .12)}s">${esc(pName(p))}<span class="dots"></span><b>${money(priceInfo(p).now)}</b><em class="${c}">${t}</em></li>`; }).join("");
  $("#pager").innerHTML = pages > 1 ? `<button data-pg="-1" aria-label="السابق">‹</button>${Array.from({ length: pages }, (_, k) => `<i class="${k === page ? "on" : ""}" data-pgto="${k}">${k + 1}</i>`).join("")}<button data-pg="1" aria-label="التالي">›</button>` : "";
}
function flipBoard(to) {
  const ul = $("#board"); ul.classList.add("wipe");
  setTimeout(() => { page = to; ul.classList.remove("wipe"); renderBoard(false); }, 350);
}
function crate(p, i) {
  const pi = priceInfo(p), [c, t] = trend(p), ok = inStock(p);
  return `<div class="crate ${ok ? "" : "off"}" data-weigh="${p.id}" data-reveal>
    <div class="tag"><small>الكيلو</small><b>${money(pi.now)}</b>${pi.pct ? `<s>${money(pi.old)}</s>` : ""}</div>
    ${c !== "same" ? `<span class="trend ${c}">${t}</span>` : ""}
    <div class="bin"><div class="produce"><img src="${p.image}" alt="" loading="lazy"></div><div class="front"><span>${esc(pName(p))}</span></div></div></div>`;
}
function renderMain() {
  const d = DB.get();
  $("#tabs").innerHTML = [{ id: "all", name: "الكل" }, ...d.categories].map(c => `<button class="${c.id === tab ? "on" : ""}" data-tab="${c.id}">${esc(c.name)}</button>`).join("");
  $("#shop").innerHTML = d.categories.filter(c => tab === "all" || c.id === tab).map(c =>
    `<div class="shelf-t"><h2>${esc(c.name)}</h2></div><div class="crates">${d.products.filter(p => p.cat === c.id).map(crate).join("")}</div>`).join("");
  Kit.reveal();
}

/* ---------- الميزان ---------- */
(() => {
  let h = "";
  for (let k = 0; k <= 20; k++) {
    const a = (-135 + k / 20 * 270) * Math.PI / 180, big = k % 4 === 0, r1 = big ? 70 : 76, r2 = 84;
    h += `<line x1="${100 + Math.sin(a) * r1}" y1="${100 - Math.cos(a) * r1}" x2="${100 + Math.sin(a) * r2}" y2="${100 - Math.cos(a) * r2}" style="stroke-width:${big ? 3 : 1.5}"/>`;
    if (big) h += `<text x="${100 + Math.sin(a) * 57}" y="${100 - Math.cos(a) * 57 + 5}">${k / 4}</text>`;
  }
  $("#ticks").innerHTML = h;
})();
function openScale(id) {
  const p = productById(DB.get(), id); if (!p || !inStock(p)) return toast("الصنف ده خلص النهاردة");
  cur = p; w = 0;
  const pile = $("#pile"); pile.classList.remove("drop"); pile.innerHTML = `<img src="${p.image}" alt="">`;
  setNeedle();
  const ov = $("#scaleOv"); ov.classList.remove("hidden"); requestAnimationFrame(() => ov.classList.add("show"));
  renderInfo(true);
  setTimeout(() => { void pile.offsetWidth; pile.classList.add("drop"); }, 250);
  setTimeout(() => setW(1), 700);
}
function setNeedle() {
  $("#needle").style.transform = `rotate(${-135 + Math.min(w, 5) / 5 * 270}deg)`;
  $("#panWrap").style.setProperty("--dip", Math.min(w, 5) * 7 + "px");
  $("#kg").textContent = fmtQty(w);
}
function setW(x, typed) {
  w = Math.max(.05, Math.min(25, Math.round((+x || 0) * 100) / 100));
  if (!typed) { const inp = $("#wIn"); if (inp) inp.value = w; }
  setNeedle(); renderInfo();
}
function renderInfo(first) {
  const p = cur, pi = priceInfo(p), [c, t] = trend(p);
  if (first) $("#sInfo").innerHTML = `
    <h2>${esc(pName(p))}</h2><div class="meta">${esc(p.desc)} · ${esc(p.origin)}</div>
    <div class="per">الكيلو بـ ${money(pi.now)}${pi.pct ? `<s>${money(pi.old)}</s>` : ""} · <span class="${c}" style="padding:1px 8px;border-radius:99px">${t}</span></div>
    <div class="quick">${QUICK.map(([v, l]) => `<button data-w="${v}">${l}</button>`).join("")}</div>
    <div class="calc">
      <div class="fine"><button data-dw="0.25">+</button><label class="typew"><input id="wIn" type="number" min="0.05" max="25" step="0.05" inputmode="decimal" value="1"><span>كيلو</span></label><button data-dw="-0.25">−</button></div>
      <div class="total"><span>الحساب<small class="wtxt" id="wTxt"></small></span><b id="tot">0 ج</b></div>
    </div>
    <button class="addbag" id="addBag">حطّه في الشنطة</button>`;
  $$(".quick button").forEach(b => b.classList.toggle("on", +b.dataset.w === w));
  $("#wTxt").textContent = w ? kgText(w) : "—";
  Kit.countUp($("#tot"), r2(pi.now * w), 600);
}
function closeScale() { const ov = $("#scaleOv"); ov.classList.remove("show"); setTimeout(() => ov.classList.add("hidden"), 400); }

document.addEventListener("click", e => {
  const t = e.target;
  const tb = t.closest("[data-tab]");
  if (tb) { tab = tb.dataset.tab; renderMain(); return; }
  const wg = t.closest("[data-weigh]");
  if (wg) return openScale(+wg.dataset.weigh);
  if (t.id === "scaleOv" || t.closest("#sClose")) return closeScale();
  const b = t.closest("[data-w],[data-dw],#addBag");
  if (!b || !cur) return;
  if (b.dataset.w) setW(+b.dataset.w);
  else if (b.dataset.dw) setW(w + +b.dataset.dw);
  else if (b.id === "addBag") {
    Kit.add({ pid: cur.id, qty: w }, $("#pile"), `<img src="${cur.image}">`);
    toast(`✅ ${kgText(w)} ${pName(cur)} في الشنطة`); closeScale();
  }
});
addEventListener("keydown", e => { if (e.key === "Escape") closeScale(); });
// الزبون بيكتب الكمية بنفسه (1.5 = كيلو ونص، 0.25 = ربع)
document.addEventListener("input", e => { if (e.target.id === "wIn" && +e.target.value > 0) setW(e.target.value, true); });
document.addEventListener("click", e => {
  const b = e.target.closest("[data-pg],[data-pgto]"); if (!b) return;
  e.stopPropagation();
  flipBoard(b.dataset.pgto !== undefined ? +b.dataset.pgto : page + +b.dataset.pg);
}, true);

DB.onChange(() => { renderShop(); renderMain(); });
renderShop(); renderMain();
Kit.init({
  confetti: ["#2f6b2f", "#c62828", "#f59e0b", "#4c9a2a", "#fffdf5"],
  thumb: p => `<img src="${p.image}">`,
  help: `<ol class="k-steps">
    <li class="done"><span></span><b>دوس على أي صندوق أو على السعر في السبورة</b></li>
    <li class="done"><span></span><b>المنتج بينزل على الميزان.. اختار ربع أو نص أو كيلو أو أكتر، وشوف المؤشر بيتحرك والحساب بيتحسب</b></li>
    <li class="done"><span></span><b>دوس "حطّه في الشنطة".. والشنطة تحت فيها طلبك</b></li>
    <li class="done"><span></span><b>افتح الشنطة وكمّل الطلب بعنوانك</b></li></ol>
    <div class="k-note">تقدر تكتب الكمية بنفسك (مثلاً 1.5 = كيلو ونص) · علامة "نزل" يعني السعر أرخص من امبارح</div>`
});
