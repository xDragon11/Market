/* ===== خيط — هدوم على الشماعة، تيكت السعر، والمازورة اللي بتختار منها المقاس ===== */
let tab = "all", li = 0, lookSize = "", lookAsk = false;

/* ---------- القطعة ----------
   الصور بيضا وفيها الضل بس، واللون بيتحط بالـ CSS. الأرقام بالسنتيمتر جوه صورة 112×132 */
const BOX = { tee: [17, 8, 95, 82], shirt: [20, 1, 92, 86], knit: [20, 8, 92, 78], hoodie: [19, 0, 93, 79], overshirt: [18, 1, 94, 86], jacket: [18, 1, 94, 79], coat: [18, 1, 94, 123], dress: [13, 8, 99, 125], wide: [25, 5, 87, 110], straight: [30, 5, 82, 109], skirt: [15, 5, 97, 86] };
const KIND = { overshirt: "outer", jacket: "outer", coat: "outer", wide: "bottom", straight: "bottom", skirt: "bottom", dress: "full" };
const cutOf = p => (BOX[p.cut] ? p.cut : "tee");
const kindOf = p => KIND[cutOf(p)] || "top";
const colorsOf = p => (p.colors || []).filter(c => c && c.n);
const okHex = h => (/^#[0-9a-f]{6}$/i.test(h || "") ? h : "#8d9196");
const hexOf = (p, n) => okHex((colorsOf(p).find(c => c.n === n) || colorsOf(p)[0] || {}).hex);
const photo = {}; // صورة صاحب المحل: لو خلفيتها فاتحة بتتقص وتتعلق زي باقي القطع
function cloth(p, { color, side = "", full = false } = {}) {
  const cut = cutOf(p), [x1, y1, x2, y2] = full ? [0, 0, 112, 132] : BOX[cut];
  if (p.image) {
    const src = photo[p.image] || p.image;
    if (!photo[p.image]) cutoutTrim(p.image, 640).then(r => { photo[p.image] = r.ok ? r.canvas.toDataURL("image/webp", .9) : p.image; $$(`img[data-ph="${p.id}"]`).forEach(i => { i.src = photo[p.image]; }); }).catch(() => { photo[p.image] = p.image; });
    const [a, b, c, d] = BOX[cut];
    return full ? `<span class="cl" style="--w:112;--h:132"><img data-ph="${p.id}" src="${esc(src)}" alt="" style="left:${a / 1.12}%;top:${b / 1.32}%;width:${(c - a) / 1.12}%;height:${(d - b) / 1.32}%"></span>`
      : `<span class="cl" style="--w:${x2 - x1};--h:${y2 - y1}"><img data-ph="${p.id}" src="${esc(src)}" alt=""></span>`;
  }
  const file = cut + (p.pat === "stripe" && cut === "tee" ? "-stripe" : "") + side;
  return `<span class="cl" style="--w:${x2 - x1};--h:${y2 - y1};--x:${x1};--y:${y1}"><i class="fab" style="--img:url(img/g/${file}.webp);background-color:${hexOf(p, color)}"></i></span>`;
}
const HOOK = `<svg class="hanger" viewBox="-24 -3 48 26" aria-hidden="true"><path d="M0 13V8.500C0 6 5 5.500 5 1.500A5 4.600 0 0 0-5 1" fill="none" stroke="#8d9498" stroke-width=".9" stroke-linecap="round"/><path d="M-19 20C-12 17-5 16.500 0 13.500 5 16.500 12 17 19 20" fill="none" stroke="#b98554" stroke-width="2.400" stroke-linecap="round"/></svg>`;
const CLIP = `<svg class="hanger" viewBox="-24 -3 48 26" aria-hidden="true"><path d="M0 12V8.500C0 6 5 5.500 5 1.500A5 4.600 0 0 0-5 1M-17 12h34" fill="none" stroke="#8d9498" stroke-width=".9" stroke-linecap="round"/><path d="M-14 10.500h3v6h-3zM11 10.500h3v6h-3z" fill="#70787c"/></svg>`;
const hung = (p, o) => `<span class="hung ${kindOf(p) === "bottom" ? "clip" : ""}" style="--top:${kindOf(p) === "bottom" ? 13 : 5 + BOX[cutOf(p)][1]}">${kindOf(p) === "bottom" ? CLIP : HOOK}<span class="body">${cloth(p, o)}</span></span>`;

/* ---------- الصفحة ---------- */
function renderShop() {
  const d = DB.get(), s = d.settings;
  document.title = s.name; $("#shopName").textContent = $("#footName").textContent = s.name;
  $("#shopSlogan").textContent = s.slogan; $("#hours").textContent = s.hours;
  $("#branches").innerHTML = branchList(d).map(b => `<li>${esc(b.name)} · <a href="tel:${esc(b.phone)}">${esc(b.phone)}</a></li>`).join("");
}
function hangCard(p) {
  const ok = inStock(p), pi = priceInfo(p), note = !ok ? "خلصت" : pi.pct ? `خصم ${pi.pct}%` : p.badge;
  return `<button class="hang ${ok ? "" : "off"}" data-order="${p.id}">${hung(p)}
    <span class="ptag">${note ? `<em>${esc(note)}</em>` : ""}<b>${priceHtml(p)}</b></span>
    <span class="nm">${esc(pName(p))}</span><span class="dots">${colorsOf(p).map(c => `<i style="background:${okHex(c.hex)}"></i>`).join("")}</span></button>`;
}
function renderMenu() {
  const L = live(), C = catList();
  if (!C.some(c => c.id === tab)) tab = "all";
  $("#tabs").innerHTML = [{ id: "all", name: "الكل" }, ...C].map(c => `<button class="${c.id === tab ? "on" : ""}" data-tab="${esc(c.id)}">${esc(c.name)}</button>`).join("");
  $("#menu").innerHTML = C.filter(c => tab === "all" || c.id === tab).map(c => `<h2>${esc(c.name)}</h2><div class="rail">${L.filter(p => p.cat === c.id).map(hangCard).join("")}</div>`).join("");
}

/* ---------- الطقم اللي على المراية ---------- */
function looks() {
  const L = live().filter(inStock), by = k => L.filter(p => kindOf(p) === k), T = by("top"), B = by("bottom"), O = by("outer"), F = by("full"), out = [];
  const n = T.length && B.length ? Math.max(T.length, B.length, O.length) : 0;
  for (let i = 0; i < n; i++) { const o = O.length && i % 2 === 0 ? O[(i / 2 + O.length - 1) % O.length] : null; out.push([o, T[i % T.length], B[i % B.length]].filter(Boolean)); }
  F.forEach((f, i) => out.splice(2 + i * 2, 0, [f]));
  return out;
}
function showLook(step) {
  const A = looks(); $("#look").hidden = !A.length; if (!A.length) return;
  li = (li + step + A.length) % A.length;
  const L = A[li], outer = L.find(p => kindOf(p) === "outer");
  $("#outfit").innerHTML = [...L].reverse().map(p => `<span class="layer ${kindOf(p)} ${outer && p !== outer && kindOf(p) === "top" ? "under" : ""}">${cloth(p, { full: true, side: p === outer ? "-o" : "" })}</span>`).join("");
  $("#pieces").innerHTML = L.map(p => `<li><button data-order="${p.id}"><span>${esc(pName(p))}</span><b>${priceHtml(p)}</b></button></li>`).join("");
  // المقاسات المشتركة بين كل القطع
  const many = L.filter(p => (p.sizes || []).length > 1), common = many.length ? many[0].sizes.map(z => z.n).filter(n => many.every(p => p.sizes.some(z => z.n === n))) : [];
  if (!common.includes(lookSize)) lookSize = "";
  $(".set-size").hidden = !common.length; $(".set-size").classList.toggle("ask", lookAsk && !lookSize); $("#setLab").textContent = lookAsk && !lookSize ? "اختار مقاسك الأول" : "مقاسك";
  $("#setSizes").innerHTML = common.map(n => `<button class="${n === lookSize ? "on" : ""}" data-set="${esc(n)}" aria-pressed="${n === lookSize}">${esc(n)}</button>`).join("");
  $("#setTotal").textContent = money(L.reduce((t, p) => t + unitPrice(p, { size: lookSize }).price, 0));
  $("#take").hidden = many.length > 0 && !common.length;
}
function takeLook() {
  const L = looks()[li];
  if (!$(".set-size").hidden && !lookSize) { lookAsk = true; return showLook(0); }
  if (!DB.get().settings.open) return toast(DB.get().settings.closedMsg);
  L.forEach((p, i) => {
    const c = (colorsOf(p)[0] || {}).n, it = { pid: p.id, qty: 1, size: (p.sizes || []).length > 1 ? lookSize : ((p.sizes || [])[0] || {}).n || "", addons: [], note: "" };
    if (c) it.extra = { color: c }; Kit.add(it, i ? null : $("#take"), thumb(p));
  });
  toast("الطقم كله في السلة");
}

/* ---------- الطلب: القطعة والتيكت والمازورة ---------- */
const thumb = (p, color) => { const [a, b, c, d] = BOX[cutOf(p)]; return `<span class="th" style="--u:${(48 / Math.max(c - a, d - b)).toFixed(3)}px">${cloth(p, { color })}</span>`; };
function tape(p) {
  const z = p.sizes || []; if (z.length < 2) return "";
  return Order.grp("المقاس", `<div class="tape-w"><div class="tape" id="tape" dir="ltr"><span class="tip"><i></i></span>${z.map(x => `<button data-size="${esc(x.n)}">${esc(x.n)}</button>`).join("")}<span class="end"></span></div><i class="ptr"></i></div>`, "sz");
}
// المقاس بيتغير مع الحركة بس لو الزبون هو اللي ساحب بإيده (مش وهي بتتحرك لوحدها بعد ما داس)
let tapeT = 0, byHand = false, fromScroll = false;
const pickNear = b => { if (!b || !b.dataset.size) return; fromScroll = true; Order.pick(b.dataset.size); fromScroll = false; };
function bindTape() {
  const t = $("#tape"); if (!t) return;
  const near = () => { const m = t.getBoundingClientRect(), c = m.left + m.width / 2; return [...t.querySelectorAll(".tip,button")].reduce((a, b) => { const r = b.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - c); return d < a.d ? { d, b } : a; }, { d: 1e9 }).b; };
  t.addEventListener("scroll", () => { clearTimeout(tapeT); tapeT = setTimeout(() => { if (byHand && t.isConnected) pickNear(near()); }, 140); }, { passive: true });
  ["touchmove", "wheel"].forEach(k => t.addEventListener(k, () => { byHand = true; }, { passive: true }));
  // سحب بالماوس على الكمبيوتر
  let x0 = null, s0 = 0;
  t.addEventListener("pointerdown", e => { if (e.pointerType === "mouse") { x0 = e.clientX; s0 = t.scrollLeft; } });
  t.addEventListener("pointermove", e => { if (x0 !== null && Math.abs(e.clientX - x0) > 4) { byHand = true; t.classList.add("drag"); t.scrollLeft = s0 - (e.clientX - x0); } });
  ["pointerup", "pointerleave"].forEach(k => t.addEventListener(k, () => { if (x0 === null) return; x0 = null; if (t.classList.contains("drag")) { const b = near(); t.classList.remove("drag"); pickNear(b); } }));
}
function toSize(n) {
  const t = $("#tape"), b = t && [...t.querySelectorAll("button")].find(x => x.dataset.size === n); if (!b) return;
  byHand = false;
  t.scrollTo({ left: b.offsetLeft + b.offsetWidth / 2 - t.clientWidth / 2, behavior: "smooth" });
}
let rear = false;
function drawStage(p, s, anim) {
  const host = $(".o-stage"), [a, b, c, d] = BOX[cutOf(p)], el = host.querySelector(".hung .body");
  host.querySelector(".hung").style.setProperty("--u", Math.min((host.clientHeight - 44) / (d - b + 18), (host.clientWidth - 60) / (c - a), 4.2).toFixed(3) + "px");
  const put = () => { el.innerHTML = cloth(p, { color: s.extra.color, side: rear ? "-b" : "" }); };
  if (!anim) return put();
  el.classList.add("turn"); setTimeout(() => { put(); el.classList.remove("turn"); }, 190);
}
Order.setup({
  addText: "ضيفه للسلة", done: "في السلة", soldOut: "القطعة دي خلصت",
  init: p => { rear = false; return { size: (p.sizes || []).length === 1 ? p.sizes[0].n : "", extra: colorsOf(p).length ? { color: colorsOf(p)[0].n } : {} }; },
  stage: p => `${hung(p)}${p.image ? "" : `<button class="flip" id="flip"><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"/></svg><span>شوف الضهر</span></button>`}`,
  sections: p => (colorsOf(p).length ? Order.grp("اللون", `<div class="swatches">${colorsOf(p).map(c => `<button data-extra="color" data-v="${esc(c.n)}" style="--c:${okHex(c.hex)}" aria-label="${esc(c.n)}"></button>`).join("")}</div>`, "clr") : "") + tape(p) + Order.addons(p) + Order.notes(p, "ملاحظات"),
  sync(p, s, what) {
    const lab = (q, v) => { const e = $(`.o-info ${q} .o-lab b`); if (e) e.textContent = v; };
    lab(".clr", s.extra.color || ""); lab(".sz", s.size || "اسحب المازورة أو دوس على مقاسك");
    if (what === "open") { byHand = false; clearTimeout(tapeT); bindTape(); drawStage(p, s); }
    if (what === "color") { const f = $(".o-stage .fab"); if (f) f.style.backgroundColor = hexOf(p, s.extra.color); }
    if (what === "size") { $(".o-info .sz").classList.remove("o-ask"); if (!fromScroll) toSize(s.size); }
    const fl = $("#flip"); if (fl) fl.onclick = e => { e.stopPropagation(); rear = !rear; fl.querySelector("span").textContent = rear ? "شوف الوش" : "شوف الضهر"; drawStage(p, s, true); };
  },
  valid(p, s) {
    if ((p.sizes || []).length < 2 || s.size) return true;
    const g = $(".o-info .sz"); g.classList.add("o-ask"); g.querySelector(".o-lab b").textContent = "اختار مقاسك الأول"; g.scrollIntoView({ block: "nearest" }); return false;
  },
  flyHtml: (p, s) => thumb(p, s.extra.color)
});
document.addEventListener("click", e => {
  const b = e.target.closest("[data-tab],[data-look],[data-set],#take"); if (!b) return;
  const d = b.dataset;
  if (b.id === "take") return takeLook();
  if (d.look) return showLook(+d.look);
  if (d.set) { lookSize = d.set; return showLook(0); }
  tab = d.tab; renderMenu();
  const bar = $("#tabs"), on = bar.querySelector(".on"), top = $("#menu").getBoundingClientRect().top + scrollY - bar.offsetHeight;
  on.scrollIntoView({ inline: "center", block: "nearest" }); if (scrollY > top) scrollTo({ top });
});

DB.onChange(() => { renderShop(); renderMenu(); showLook(0); });
renderShop(); renderMenu(); showLook(0);
Kit.init({
  confetti: ["#6b2432", "#cfd2cf", "#a98257", "#26344f", "#ece5d6"],
  thumb: (p, c) => thumb(p, ((c || {}).extra || {}).color),
  help: `<ol class="k-steps">
    <li class="done"><span></span><b>دوس على القطعة اللي عجباك واختار لونها</b></li>
    <li class="done"><span></span><b>اسحب المازورة لحد مقاسك، أو دوس عليه</b></li>
    <li class="done"><span></span><b>دوس "شوف الضهر" عشان تشوفها من ورا</b></li>
    <li class="done"><span></span><b>عاوز طقم جاهز؟ قلّب في المراية اللي فوق وخده كله مرة واحدة</b></li></ol>`
});
