/* ===== جريل هاوس — السفرة، وغطا الأكل اللي بيترفع عن الطبق ===== */
let tab = "all", hi = 0;

/* ---------- الطبق ---------- */
const COLD = ["caesar", "cheesecake"], HOTCATS = ["burgers", "pizza", "mains"];
const keyOf = p => (/^img\/([a-z]+)\.jpg$/.exec(p.image || "") || [])[1]; // صور المنيو الأصلية ليها نسخة مقصوصة على الطبق
const isHot = p => (keyOf(p) ? !COLD.includes(keyOf(p)) : HOTCATS.includes(p.cat));
const kindOf = p => ({ pizza: "board", burger: "dark" }[keyOf(p)] || "");
const cuts = {}; // صورة صاحب المطعم: لو خلفيتها بيضا بتتقص وتتحط على الطبق
function plate(p) {
  const k = keyOf(p), src = k ? `img/plate/${k}.webp` : cuts[p.image] || p.image;
  if (!k && p.image && !cuts[p.image]) {
    cutoutTrim(p.image, 460).then(r => {
      cuts[p.image] = r.ok ? r.canvas.toDataURL("image/webp", .9) : p.image;
      if (r.ok) $$(`img[data-cut="${p.id}"]`).forEach(i => { i.src = cuts[p.image]; i.classList.add("solo"); });
    }).catch(() => { cuts[p.image] = p.image; });
  }
  return `<span class="plate ${kindOf(p)}">${src ? `<img ${k ? "" : `data-cut="${p.id}" class="${src !== p.image ? "solo" : ""}"`} src="${esc(src)}" alt="" loading="lazy">` : ""}</span>`;
}
const SHELL = "M8 112C8 45 48 8 100 8s92 37 92 104c0 18-41 31-92 31S8 130 8 112z";
const DOME = `<svg class="dome" viewBox="0 -26 200 178" aria-hidden="true">
  <circle cx="100" cy="-11" r="10" fill="url(#dg)" stroke="#697176" stroke-width=".8"/><path d="M92-2h16l5 13H87z" fill="url(#dg)"/>
  <path d="${SHELL}" fill="url(#dg)"/><path d="${SHELL}" fill="url(#dv)"/>
  <path d="M42 92C43 59 58 36 79 26" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>
  <path d="M4 112c0 20 43 35 96 35s96-15 96-35c-6 16-44 26-96 26S10 128 4 112z" fill="#e7ebed" stroke="#7b8387" stroke-width=".8"/></svg>`;
const serve = p => `<span class="serve covered ${isHot(p) ? "hot" : ""}"><span class="tilt">${plate(p)}</span><i class="st"></i><i class="st"></i><i class="st"></i>${DOME}</span>`;
const lift = (host, ms = 420) => setTimeout(() => { const s = host.querySelector(".serve"); if (s) s.classList.remove("covered"); }, ms);

/* ---------- الصفحة ---------- */
function renderShop() {
  const d = DB.get(), s = d.settings;
  document.title = s.name; $("#shopName").textContent = $("#footName").textContent = s.name;
  $("#shopSlogan").textContent = s.slogan; $("#hours").textContent = s.hours;
  $("#branches").innerHTML = branchList(d).map(b => `<li>${esc(b.name)} · <a href="tel:${esc(b.phone)}">${esc(b.phone)}</a></li>`).join("");
}
const label = p => `${(p.sizes || []).length > 1 ? "<small>تبدأ من</small> " : ""}${priceHtml(p)}`;

// طبق النهاردة: الغطا بينزل، الطبق يتبدل، والغطا يترفع
const heroList = () => { const L = live().filter(inStock), f = L.filter(p => p.featured || p.badge || priceInfo(p).pct); return f.length ? f : L; };
let heroT = 0;
function showHero(step) {
  const L = heroList(); $(".hero").hidden = !L.length; if (!L.length) return;
  hi = (hi + step + L.length) % L.length; clearTimeout(heroT);
  const put = () => {
    const p = L[hi], h = $("#hero");
    h.innerHTML = serve(p); h.dataset.order = p.id; h.setAttribute("aria-label", pName(p));
    $("#hName").textContent = pName(p); $("#hPrice").innerHTML = label(p); lift(h, 350);
  };
  if (!step) return put();
  $("#hero .serve").classList.add("covered"); heroT = setTimeout(put, 480);
}
function dish(p) {
  const ok = inStock(p), pi = priceInfo(p);
  return `<button class="dish ${ok ? "" : "off"}" data-order="${p.id}" data-reveal>
    <span class="set"><i class="fork"></i>${plate(p)}<i class="knife"></i></span>
    <span class="card"><b>${esc(pName(p))}</b><span>${ok ? label(p) : "خلص النهاردة"}</span>${ok && (pi.pct || p.badge) ? `<em>${pi.pct ? `خصم ${pi.pct}%` : esc(p.badge)}</em>` : ""}</span></button>`;
}
function renderMenu() {
  const L = live(), C = catList();
  if (!C.some(c => c.id === tab)) tab = "all";
  $("#tabs").innerHTML = [{ id: "all", name: "كل المنيو" }, ...C].map(c => `<button class="${c.id === tab ? "on" : ""}" data-tab="${esc(c.id)}">${esc(c.name)}</button>`).join("");
  $("#menu").innerHTML = C.filter(c => tab === "all" || c.id === tab).map(c => `<h2>${esc(c.name)}</h2><div class="table">${L.filter(p => p.cat === c.id).map(dish).join("")}</div>`).join("");
  Kit.reveal();
}

/* ---------- الطلب ---------- */
Order.setup({
  addText: "أضف للشنطة", done: "في الشنطة", soldOut: "الصنف ده خلص النهاردة",
  stage: p => serve(p),
  sections: p => Order.sizes(p, "اختار الحجم") + Order.addons(p) + Order.notes(p),
  sync(p, s, what) { if (what === "open") lift($(".o-stage")); },
  flyHtml: p => plate(p)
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
  confetti: ["#1d4438", "#e3bd78", "#f7f7f4", "#a8432f"],
  thumb: p => plate(p),
  help: `<ol class="k-steps">
    <li class="done"><span></span><b>اختار الأكلة اللي نفسك فيها من المنيو</b></li>
    <li class="done"><span></span><b>دوس على الطبق.. الغطا يترفع وتشوف أكلتك</b></li>
    <li class="done"><span></span><b>اختار الحجم والإضافات، واكتب ملاحظتك للمطبخ (زي "من غير بصل")</b></li>
    <li class="done"><span></span><b>افتح الشنطة واختار توصيل أو استلام من الفرع</b></li></ol>`
});
