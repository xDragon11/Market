/* ===== فريش بار — رف البرطمانات، والحنفية اللي بتملى الكوباية ===== */
const SUGAR = ["من غير سكر", "سكر قليل", "سكر عادي", "سكر زيادة"], SUGAR_S = ["من غير", "قليل", "عادي", "زيادة"];
let tab = "all", hi = 0;
const liq = p => (/^#[0-9a-f]{6}$/i.test(p.liq || "") ? p.liq : "#ffb30f");

/* ---------- البرطمان والكوباية ---------- */
const jar = p => `<span class="jar" style="--liq:${liq(p)}"><svg viewBox="0 0 140 182" aria-hidden="true">
  <path d="M54 4q16-8 32 0v5H54z" fill="url(#steel)"/><rect x="31" y="8" width="78" height="15" rx="4" fill="url(#steel)"/>
  <g clip-path="url(#body)"><path d="M0 20h140v135H0z" fill="#eef7f4" opacity=".75"/><path class="jl" d="M0 46h140v110H0z"/><path d="M0 46h140v110H0z" fill="url(#deep)"/><ellipse class="jt" cx="70" cy="46" rx="57" ry="5.500"/><path d="M0 20h140v135H0z" fill="url(#glass)"/></g>
  <path d="M36 22h68q3 14 14 19 8 5 8 16v81q0 12-12 12H26q-12 0-12-12V57q0-11 8-16 11-5 14-19z" fill="none" stroke="#9db5ac" stroke-width="1.600"/>
  <path d="M23 58v66" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/>
  <circle cx="70" cy="140" r="8.500" fill="url(#steel)" stroke="#7c878c" stroke-width=".7"/><path d="M64 143h12v13l-2 24h-8l-2-24z" fill="url(#steel)" stroke="#7c878c" stroke-width=".7"/><path class="lever" d="M67 128h6l2 12H65zM60 123h20v6H60z" fill="#2b3432"/></svg>
  <span class="lbl ${p.image ? "pic" : ""}">${p.image ? `<img src="${esc(p.image)}" alt="">` : ""}<b>${esc(pName(p))}</b></span></span>`;
const WAVE = `<svg viewBox="0 0 1200 40" preserveAspectRatio="none"><path d="M0 20 Q 75 0 150 20 T 300 20 T 450 20 T 600 20 T 750 20 T 900 20 T 1050 20 T 1200 20 V40 H0z"/></svg>`;
const cup = p => `<span class="cup" style="--liq:${liq(p)}"><span class="glass"><span class="liquid drain"><span class="wave">${WAVE}</span></span><i class="shine"></i></span><i class="rim"></i><span class="tops"></span></span>`;
const rig = p => `${jar(p)}<i class="stream" style="--liq:${liq(p)}"></i>${cup(p)}`;

// الحنفية بتتفتح، والكوباية بتتملى
let pourT = [];
function pour(host, wait = 350) {
  pourT.forEach(clearTimeout);
  const L = host.querySelector(".liquid"), S = host.querySelector(".stream"); if (!L) return;
  host.classList.remove("pouring"); L.classList.add("drain"); void L.offsetWidth;
  pourT = [setTimeout(() => { host.classList.add("pouring"); void S.offsetWidth; L.classList.remove("drain"); }, wait), setTimeout(() => host.classList.remove("pouring"), wait + 1250)];
}

/* ---------- الصفحة ---------- */
function renderShop() {
  const d = DB.get(), s = d.settings;
  document.title = s.name; $("#shopName").textContent = $("#footName").textContent = s.name;
  $("#shopSlogan").textContent = s.slogan; $("#hours").textContent = s.hours;
  $("#branches").innerHTML = branchList(d).map(b => `<li>${esc(b.name)} · <a href="tel:${esc(b.phone)}">${esc(b.phone)}</a></li>`).join("");
}
const label = p => `${(p.sizes || []).length > 1 ? "<small>تبدأ من</small> " : ""}${priceHtml(p)}`;
const heroList = () => { const L = live().filter(inStock), f = L.filter(p => p.featured || p.badge || priceInfo(p).pct); return f.length ? f : L; };
function showHero(step) {
  const L = heroList(); $(".hero").hidden = !L.length; if (!L.length) return;
  hi = (hi + step + L.length) % L.length;
  const p = L[hi], h = $("#hero");
  h.innerHTML = rig(p); h.dataset.order = p.id; h.setAttribute("aria-label", pName(p));
  $("#hName").textContent = pName(p); $("#hPrice").innerHTML = label(p);
  if (!$(".o-ov.show")) pour(h, step ? 250 : 700);
}
function shelfItem(p) {
  const ok = inStock(p), pi = priceInfo(p), note = !ok ? "خلص النهاردة" : pi.pct ? `خصم ${pi.pct}%` : p.badge;
  return `<button class="slot ${ok ? "" : "off"}" data-order="${p.id}">${jar(p)}<span class="edge"><span class="tick">${note ? `<em>${esc(note)}</em>` : ""}<b>${label(p)}</b></span></span></button>`;
}
function renderMenu() {
  const L = live(), C = catList();
  if (!C.some(c => c.id === tab)) tab = "all";
  $("#tabs").innerHTML = [{ id: "all", name: "الكل" }, ...C].map(c => `<button class="${c.id === tab ? "on" : ""}" data-tab="${esc(c.id)}">${esc(c.name)}</button>`).join("");
  $("#menu").innerHTML = C.filter(c => tab === "all" || c.id === tab).map(c => `<h2>${esc(c.name)}</h2><div class="shelf">${L.filter(p => p.cat === c.id).map(shelfItem).join("")}</div>`).join("");
}

/* ---------- الطلب ---------- */
const TOPS = ["قشطة", "آيس كريم", "مكسرات", "عسل"];
function drawTops(host, adds, fresh) {
  const dc = n => (n === fresh ? " drop" : ""), has = n => adds.includes(n);
  host.querySelector(".tops").innerHTML = (has(TOPS[0]) ? `<i class="top cream${dc(TOPS[0])}"></i>` : "") + (has(TOPS[1]) ? `<i class="top scoop${dc(TOPS[1])}"></i>` : "")
    + (has(TOPS[2]) ? `<span class="top nuts${dc(TOPS[2])}">${[4, 18, 31, 45, 58, 71, 84].map((l, i) => `<i style="left:${l}%;top:${(i * 37) % 50}%;transform:rotate(${i * 50}deg)"></i>`).join("")}</span>` : "")
    + (has(TOPS[3]) ? `<span class="top honey${dc(TOPS[3])}"><i></i><i></i><i></i></span>` : "");
}
function cubes(host, n) {
  const c = host.querySelector(".cup"); c.querySelectorAll(".cube").forEach(x => x.remove());
  for (let i = 0; i < n; i++) { const e = document.createElement("i"); e.className = "cube"; e.style.left = 32 + i * 14 + "%"; e.style.animationDelay = i * .13 + "s"; c.appendChild(e); }
}
const CUBE = n => `<i class="cbs">${"<i></i>".repeat(n) || "<u></u>"}</i>`;
Order.setup({
  addText: "ضيفه للسلة", done: "في السلة", soldOut: "العصير ده خلص النهاردة",
  init: p => ({ size: ((p.sizes || [])[1] || (p.sizes || [])[0] || {}).n || "", extra: { sugar: SUGAR[2] } }),
  stage: p => `<div class="rig">${rig(p)}</div><div class="counter"></div>`,
  sections: p => Order.sizes(p, "الحجم") + Order.grp("السكر", `<div class="o-opts sugar">${SUGAR.map((s, n) => `<button data-extra="sugar" data-v="${s}">${CUBE(n)}${SUGAR_S[n]}</button>`).join("")}</div>`) + Order.addons(p, "زوّد عليه"),
  sync(p, s, what, val) {
    const host = $(".o-stage .rig"), k = (p.sizes || []).findIndex(z => z.n === s.size), n = (p.sizes || []).length;
    host.querySelector(".cup").style.setProperty("--s", n > 1 && k >= 0 ? .76 + .24 * k / (n - 1) : 1);
    if (what === "open" || what === "size") { $("#hero").classList.remove("pouring"); pour(host, what === "open" ? 450 : 200); }
    if (what === "sugar") cubes(host, SUGAR.indexOf(val));
    if (what === "addon") drawTops(host, s.addons, val);
  },
  flyHtml: p => `<span class="mini" style="--liq:${liq(p)}"></span>`
});
document.addEventListener("click", e => {
  const b = e.target.closest("[data-tab],[data-hero]"); if (!b) return;
  if (b.dataset.hero) return showHero(+b.dataset.hero);
  tab = b.dataset.tab; renderMenu();
  const bar = $("#tabs"), on = bar.querySelector(".on"), top = $("#menu").getBoundingClientRect().top + scrollY - bar.offsetHeight;
  on.scrollIntoView({ inline: "center", block: "nearest" }); if (scrollY > top) scrollTo({ top });
});

DB.onChange(() => { renderShop(); renderMenu(); showHero(0); });
renderShop(); renderMenu(); showHero(0);
Kit.init({
  confetti: ["#1f5a3c", "#ffa51f", "#f0455f", "#9bc53d"],
  thumb: p => `<span class="mini" style="--liq:${liq(p)}"></span>`,
  help: `<ol class="k-steps">
    <li class="done"><span></span><b>دوس على برطمان العصير اللي نفسك فيه</b></li>
    <li class="done"><span></span><b>الحنفية بتتفتح والكوباية بتتملى.. اختار الحجم والسكر</b></li>
    <li class="done"><span></span><b>زوّد آيس كريم أو مكسرات أو عسل وشوفهم في الكوباية</b></li>
    <li class="done"><span></span><b>دوس "ضيفه للسلة" وكمّل الطلب: توصيل أو استلام من الفرع</b></li></ol>`
});
