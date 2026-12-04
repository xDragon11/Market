/* =========================================================
   الخياط — بيفصّل القطع بالكود (من غير صور ومن غير حقوق)
   كل الأرقام بالسنتيمتر. كل قطعة بترجّع:
   - maskF / maskB : شكل الوش والضهر
   - H : سُمك القطعة (عشان تبقى مجسّمة)   - albedo : الخياطة والتفاصيل بالرمادي (بيتضرب في اللون)
   - normal : ثنيات القماش وخامته
   ========================================================= */
const Garments = (() => {
  const S = 3, CW = 112, CH = 132, W = CW * S, H = CH * S, K = 2; // S = بكسل لكل سم
  const NY = 8; // ارتفاع نقطة الكتف
  const cache = {};
  const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const ctxOf = (c, k = S) => { const x = c.getContext("2d", { willReadFrequently: true }); x.setTransform(k, 0, 0, k, c.width / 2, 0); x.lineJoin = x.lineCap = "round"; return x; };
  const rng = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  /* ---------- أدوات الصورة ---------- */
  // بيرسم نص القطعة اليمين وبعدين يعكسه
  const both = (x, fn) => { for (const s of [1, -1]) { x.save(); x.scale(s, 1); x.beginPath(); fn(x, s); x.restore(); } };
  function raster(draw) {
    const c = canvas(W, H), x = ctxOf(c); x.fillStyle = "#000"; draw(x);
    const d = x.getImageData(0, 0, W, H).data, a = new Float32Array(W * H);
    for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255;
    return { a, c };
  }
  function blur(src, r) {
    let a = src; const n = Math.max(1, Math.round(r)), win = 2 * n + 1;
    for (let pass = 0; pass < 2; pass++) {
      const b = new Float32Array(W * H), c = new Float32Array(W * H);
      for (let y = 0; y < H; y++) { let s = 0; const o = y * W; for (let x = -n; x <= n; x++) s += x >= 0 && x < W ? a[o + x] : 0;
        for (let x = 0; x < W; x++) { b[o + x] = s / win; s += (x + n + 1 < W ? a[o + x + n + 1] : 0) - (x - n >= 0 ? a[o + x - n] : 0); } }
      for (let x = 0; x < W; x++) { let s = 0; for (let y = 0; y <= n; y++) s += b[y * W + x];
        for (let y = 0; y < H; y++) { c[y * W + x] = s / win; s += (y + n + 1 < H ? b[(y + n + 1) * W + x] : 0) - (y - n >= 0 ? b[(y - n) * W + x] : 0); } }
      a = c;
    }
    return a;
  }
  // نفخ الشكل: الحواف صفر والنص أعلى حاجة
  function inflate(mask, r, t) {
    const b = blur(mask, r * S), o = new Float32Array(W * H);
    for (let i = 0; i < o.length; i++) { const k = Math.max(0, Math.min(1, (b[i] - .46) * 1.95)); o[i] = mask[i] * t * Math.sqrt(1 - (1 - k) * (1 - k)); }
    return o;
  }
  // ثنية قماش على خط منحني، بتبدأ وتخلص بنعومة
  function fold(D, x1, y1, cx, cy, x2, y2, wide, amp) {
    const sg = wide * S * .5, len = Math.hypot(x2 - x1, y2 - y1) * S, n = Math.max(4, Math.ceil(len / (sg * .7))), R = Math.ceil(sg * 2.6);
    const g = amp * (len / n) / (sg * 2.5066);
    for (let k = 0; k <= n; k++) {
      const t = k / n, u = 1 - t, px = (u * u * x1 + 2 * u * t * cx + t * t * x2 + CW / 2) * S, py = (u * u * y1 + 2 * u * t * cy + t * t * y2) * S, a = g * Math.sin(Math.PI * t);
      for (let y = Math.max(0, py - R | 0); y < Math.min(H, py + R); y++) for (let x = Math.max(0, px - R | 0); x < Math.min(W, px + R); x++) {
        const q = ((x - px) ** 2 + (y - py) ** 2) / (2 * sg * sg); if (q < 3.6) D[y * W + x] += a * Math.exp(-q);
      }
    }
  }

  /* ---------- الباترونات ---------- */
  const arm = o => NY + o.dr + o.ah; // ارتفاع تحت الباط
  const body = (o, nd) => c => {
    c.moveTo(-.3, NY + nd); c.bezierCurveTo(o.nk * .62, NY + nd, o.nk * .95, NY + nd * .55, o.nk, NY);
    c.lineTo(o.sh, NY + o.dr);
    c.bezierCurveTo(o.sh - 1.6, NY + o.dr + 8, o.sh - .6, arm(o) - 5, o.ch, arm(o));
    if (o.wa) { c.bezierCurveTo(o.ch - 1, arm(o) + 7, o.wa, o.wy - 8, o.wa, o.wy); c.bezierCurveTo(o.wa + .5, o.wy + 12, o.hm - 4, o.len - 30, o.hm, o.len); }
    else c.bezierCurveTo(o.ch - .8, arm(o) + 14, o.hm + .6, o.len - 18, o.hm, o.len);
    c.quadraticCurveTo(o.hm * .55, o.len + (o.dip ?? 1.2), -.3, o.len + (o.dip ?? 1.2)); c.closePath();
  };
  const sleeve = o => c => {
    const y0 = NY + o.dr, a = arm(o);
    c.moveTo(o.sh - 2.5, y0 - .4);
    if (o.sl === "short") { c.bezierCurveTo(o.sh + 3.5, y0 + 1, o.sh + 11, y0 + 9, o.sh + 16, y0 + 18.5); c.lineTo(o.ch + 4.6, a + 8.5); c.quadraticCurveTo(o.ch + 1, a + 4, o.ch - 2, a - 2); }
    else {
      const L = y0 + o.sl, cu = o.cu;
      c.bezierCurveTo(o.sh + 5.5, y0 + 1.5, o.sh + 10.5, y0 + 13, o.sh + 12.5, y0 + 30);
      c.bezierCurveTo(o.sh + 13.8, y0 + 42, o.sh + 13.2, L - 10, o.sh + 12.6, L);
      c.quadraticCurveTo(o.sh + 12.6 - cu / 2, L + 1.4, o.sh + 12.6 - cu, L + .6);
      c.bezierCurveTo(o.sh + 1.2, L - 12, o.ch + 3.2, a + 22, o.ch - 2, a - 2);
    }
    c.lineTo(o.sh - 4, a - 8); c.closePath();
  };
  // فتحة الجاكيت من قدام
  const gap = (top, mid, bot, len) => c => { c.moveTo(-.2, 0); c.lineTo(top, 0); c.lineTo(top, NY - .5); c.bezierCurveTo(top - .4, NY + 12, mid, NY + 24, mid, NY + 36); c.lineTo(bot, len + 4); c.lineTo(-.2, len + 4); c.closePath(); };
  const rect = (x, y, w, h, r = 1) => c => c.roundRect(x, y, w, h, r);

  const TOP = { nk: 8.6, sh: 22.5, dr: 4.6, ah: 20, ch: 27.5, hm: 27, len: 78 };
  const CUTS = {
    tee: { o: { ...TOP, sl: "short", nd: 8.8, len: 80 }, fab: "jersey", neckRib: 2.2 },
    shirt: { o: { ...TOP, sl: 58, cu: 10.5, nd: 7.5, hm: 27.5, len: 83, dip: 3 }, fab: "linen", collar: 1, placket: 1, pocket: 1, cuff: 5.5 },
    knit: { o: { ...TOP, sl: 57, cu: 9, nd: 7.2, hm: 25, len: 76 }, fab: "knit", neckRib: 3, rib: 6, soft: 1.25 },
    hoodie: { o: { ...TOP, sh: 23.5, ch: 29, sl: 57, cu: 8.6, nd: 8, hm: 26, len: 77 }, fab: "fleece", hood: 1, kanga: 1, rib: 6, soft: 1.3 },
    overshirt: { o: { ...TOP, sh: 24, ch: 30, sl: 59, cu: 11, nd: 7, hm: 30, len: 84 }, fab: "twill", open: [5.6, 3.6, 4.6], collar: 1, chest: 2, cuff: 5.5, edge: 1, out: 1 },
    jacket: { o: { ...TOP, sh: 24, ch: 30.5, sl: 58, cu: 9.4, nd: 7, hm: 27, len: 77 }, fab: "twill", open: [5.4, 3.2, 3.8], stand: 1, welt: 1, rib: 6.5, edge: 1, out: 1, soft: 1.15 },
    coat: { o: { ...TOP, sh: 24, ch: 31, sl: 60, cu: 13, nd: 7, hm: 35, len: 121 }, fab: "wool", open: [5.6, 4.6, 6.2], lapel: 1, flap: 1, out: 1, soft: 1.15 },
    dress: { o: { ...TOP, nk: 9.5, sh: 20, ch: 23.5, wa: 20, wy: 56, sl: "short", nd: 10, hm: 43, len: 122, dip: 2.4 }, fab: "linen", waist: 56, flare: 1, full: 1 },
    wide: { leg: { w: 21, hip: 26.5, kn: 15.5, hemIn: 3, hemOut: 31, len: 109 }, fab: "twill", crease: 1 },
    straight: { leg: { w: 20.5, hip: 25, kn: 12.6, hemIn: 4.5, hemOut: 24.5, len: 108 }, fab: "denim", jean: 1 },
    skirt: { sk: { w: 18.5, hem: 41, len: 82 }, fab: "linen", flare: 1 }
  };
  const legs = g => c => {
    c.moveTo(-.3, 5); c.lineTo(g.w, 5); c.bezierCurveTo(g.w + 2, 12, g.hip, 20, g.hip, 31);
    c.bezierCurveTo(g.hip + .6, 55, g.hemOut - .6, 84, g.hemOut, g.len); c.quadraticCurveTo((g.hemOut + g.hemIn) / 2, g.len + 1.5, g.hemIn, g.len + .6);
    c.bezierCurveTo(g.hemIn - 1.4, 80, 1.6, 50, .5, 37); c.lineTo(-.3, 37); c.closePath();
  };
  const skirt = g => c => { c.moveTo(-.3, 5); c.lineTo(g.w, 5); c.bezierCurveTo(g.w + 5, 24, g.hem - 5, 50, g.hem, g.len); c.quadraticCurveTo(g.hem * .5, g.len + 4, -.3, g.len + 4); c.closePath(); };
  const collarLeaf = o => c => { c.moveTo(.5, NY + 6.6); c.bezierCurveTo(3.5, NY + 3, 6.4, NY - .5, o.nk - .8, NY - 4.4); c.quadraticCurveTo(o.nk + 2.2, NY - 2.5, o.nk + 3, NY + 1.4); c.quadraticCurveTo(o.nk + 1, NY + 7.4, 7.8, NY + 12.8); c.quadraticCurveTo(4, NY + 10.4, .5, NY + 6.6); c.closePath(); };
  const openCollar = o => c => { c.moveTo(5.6, NY + 9); c.bezierCurveTo(5.8, NY + 4, 6.4, NY - 1, o.nk - 1.2, NY - 4.6); c.quadraticCurveTo(o.nk + 2.6, NY - 2.6, o.nk + 4.4, NY + 1.6); c.quadraticCurveTo(o.nk + 5, NY + 7.5, 13.4, NY + 12.4); c.closePath(); };
  const lapel = o => c => { c.moveTo(5.8, NY + 2); c.lineTo(o.nk - .6, NY - 4.4); c.quadraticCurveTo(o.nk + 4, NY - 2, o.nk + 6.4, NY + 4); c.lineTo(17.2, NY + 15.5); c.lineTo(13.6, NY + 18.6); c.lineTo(18.6, NY + 21.4); c.bezierCurveTo(17, NY + 30, 11, NY + 43, 6.6, NY + 52); c.lineTo(6.6, NY + 34); c.closePath(); };
  const stand = o => c => { c.moveTo(5.2, NY + 9.5); c.bezierCurveTo(5.4, NY + 3, 6, NY - 2, o.nk - 1.4, NY - 5); c.quadraticCurveTo(o.nk + 1.4, NY - 3, o.nk + 1.6, NY); c.bezierCurveTo(o.nk + .6, NY + 5, 8, NY + 9, 6.6, NY + 14); c.closePath(); };
  const hood = o => c => { c.moveTo(-.3, NY + 17); c.bezierCurveTo(6, NY + 15.5, 12.5, NY + 9, o.nk + 6.5, NY + 1.5); c.bezierCurveTo(o.nk + 5.5, NY - 4.5, o.nk + 1.5, NY - 7.2, 8, NY - 6.9); c.quadraticCurveTo(5.4, NY - 6.6, 5.5, NY - 3.6); c.bezierCurveTo(5.7, NY + 1, 4, NY + 6, -.3, NY + 10.5); c.closePath(); };

  /* ---------- التفصيل ---------- */
  function build(cut, pat = "") {
    const id = cut + pat; if (cache[id]) return cache[id];
    const g = CUTS[cut] || CUTS.tee, o = g.o, R = rng(cut.length * 977 + cut.charCodeAt(0) * 31), rr = (a, b) => a + R() * (b - a);
    const parts = [], raise = [];
    const neckBack = c => { g.hood ? c.ellipse(0, NY - 2.4, 9.6, 5.4, 0, 0, 7) : c.ellipse(0, NY - 1, o.nk + .5, 5.4, 0, 0, 7); };
    if (o) {
      const longer = { ...o, len: o.len + 18, hm: o.hm + (g.full ? 5 : 0) }; // الديل والأكمام مفتوحة من تحت فمش بتتقفل
      parts.push({ f: body(o, g.hood ? 12 : o.nd), b: body(o, 1.8), x: body(longer, 1.8), r: g.full ? 9 : 10, t: 8.2 * (g.soft || 1) });
      const y0 = NY + o.dr, a0 = arm(o);
      parts.push({ f: sleeve(o), b: sleeve(o), r: 5, t: 4.7 * (g.soft || 1), x: c => {
        if (o.sl === "short") { sleeve(o)(c); c.moveTo(o.sh + 15, y0 + 17); c.lineTo(o.sh + 22, y0 + 28); c.lineTo(o.ch + 11, a0 + 18); c.lineTo(o.ch + 3.6, a0 + 7); c.closePath(); } else sleeve({ ...o, sl: o.sl + 14 })(c);
        c.moveTo(o.sh + 1, y0 - 1); c.lineTo(o.sh - 12, y0 - 3.4); c.lineTo(o.sh - 11, a0); c.lineTo(o.ch, a0); c.closePath(); } });
      if (g.collar) raise.push([g.open ? openCollar(o) : collarLeaf(o), .75, 1]);
      if (g.stand) raise.push([stand(o), .8, 1]);
      if (g.lapel) raise.push([lapel(o), .7, 1]);
      if (g.hood) raise.push([hood(o), 2.6, 1]);
      if (g.kanga) raise.push([c => { c.moveTo(-.3, o.len - 25); c.lineTo(9, o.len - 25); c.lineTo(16.5, o.len - 12); c.lineTo(16.5, o.len - 6.4); c.lineTo(-.3, o.len - 6.4); c.closePath(); }, .55]);
      if (g.placket) raise.push([c => c.rect(-1.7, NY + o.nd - 1, 3.4, o.len - NY - o.nd + 3), .28]);
      if (g.welt) raise.push([c => { c.save(); c.translate(17, o.len - 27); c.rotate(.32); c.rect(-1.2, -8, 2.4, 16); c.restore(); }, .4]);
      if (g.flap) raise.push([rect(12, 76, 14, 6.4, 1), .5]);
      if (g.chest) raise.push([rect(10.6, NY + 24, 12, 14, 1.2), .36], [rect(10.2, NY + 23.2, 12.8, 5, .8), .36]);
    } else if (g.leg) {
      parts.push({ f: legs(g.leg), b: legs(g.leg), x: legs({ ...g.leg, len: g.leg.len + 16 }), r: 6.5, t: 7 });
      raise.push([c => c.rect(-.3, 5, g.leg.w + .3, 4), .4]);
      if (g.jean) raise.push([c => c.rect(-1.6, 9, 3.2, 14), .25]);
    } else { parts.push({ f: skirt(g.sk), b: skirt(g.sk), x: skirt({ ...g.sk, len: g.sk.len + 20, hem: g.sk.hem + 5 }), r: 10, t: 9 }); raise.push([c => c.rect(-.3, 5, g.sk.w + .3, 3.6), .4]); }

    // 1) الشكل والسُمك
    const gapFn = g.open && gap(...g.open, o.len), noGap = x => { if (!gapFn) return; x.globalCompositeOperation = "destination-out"; both(x, c => { gapFn(c); c.fill(); }); x.globalCompositeOperation = "source-over"; };
    const addOns = x => raise.forEach(([fn, , grow]) => grow && both(x, c => { fn(c); c.fill(); }));
    const front = raster(x => { parts.forEach(p => both(x, c => { p.f(c); c.fill(); })); noGap(x); addOns(x); });
    const back = raster(x => { parts.forEach(p => both(x, c => { p.b(c); c.fill(); })); if (o && (g.collar || g.lapel || g.stand || g.hood)) { x.beginPath(); neckBack(x); x.fill(); addOns(x); } });
    let Hm = new Float32Array(W * H);
    parts.forEach(p => { const h = inflate(raster(x => both(x, c => { p.x(c); c.fill("nonzero"); })).a, p.r, p.t); for (let i = 0; i < Hm.length; i++) if (h[i] > Hm[i]) Hm[i] = h[i]; });
    Hm = blur(Hm, 2.2);
    if (g.hood) { const h = inflate(raster(x => both(x, c => { hood(o)(c); c.fill(); })).a, 4, 4.6); for (let i = 0; i < Hm.length; i++) Hm[i] = Math.max(Hm[i], Hm[i] * .75 + h[i]); }

    // 2) الثنيات
    const D = new Float32Array(W * H), soft = g.fab === "wool" || g.fab === "fleece" || g.fab === "knit" ? 1.25 : 1;
    if (o) {
      const a = arm(o), bot = o.len;
      for (let i = 0; i < 9; i++) { const x = rr(-22, 22), y = rr(a - 4, a + 16); fold(D, x, y, x + rr(-3, 3), (y + bot) / 2, x + rr(-5, 5) * (g.full ? 2 : 1), bot + 2, rr(2.6, 5.2) * soft, rr(.28, .75) * (i % 2 ? 1 : -1)); }
      for (const s of [1, -1]) {
        for (let i = 0; i < 4; i++) { const y = a - 3 + i * 3.4; fold(D, s * (o.ch - 1), y, s * rr(16, 20), y + rr(0, 4), s * rr(6, 13), y + rr(5, 15), rr(1.7, 2.9) * soft, rr(.3, .72) * (i % 2 ? -1 : 1)); }
        fold(D, s * (o.nk + 1), NY + 4, s * 13, NY + 16, s * 15, a + 6, 4 * soft, .42);
        fold(D, s * (o.sh - 1.4), NY + o.dr, s * (o.sh - 2.6), a - 9, s * (o.ch - 1.4), a, .9, -.34); // خياطة الكم
        if (o.sl !== "short") for (let i = 0; i < 9; i++) { const y = NY + o.dr + 12 + i * (o.sl - 16) / 9, xo = o.sh + 12.5, xi = xo - o.cu - 2 * (1 - i / 9); fold(D, s * xi, y + rr(-2, 2), s * (xi + xo) / 2, y + rr(-1, 5), s * xo, y + rr(-3, 4), rr(1.3, 2.5) * soft, rr(.22, .62) * (i % 2 ? 1 : -1)); }
        else for (let i = 0; i < 3; i++) fold(D, s * (o.sh + 1), NY + o.dr + 5 + i * 5, s * (o.sh + 5), NY + o.dr + 11 + i * 4, s * (o.sh + 8 + i), NY + o.dr + 22 + i * 2, 2.1, rr(.25, .55) * (i % 2 ? -1 : 1));
      }
      if (g.waist) for (let i = 0; i < 15; i++) { const x = -19 + i * 2.7; fold(D, x, g.waist, x * 1.3, g.waist + 25, x * 2.1, bot + 3, rr(2, 3.4), rr(.5, 1) * (i % 2 ? 1 : -1)); fold(D, x, g.waist - 1, x, g.waist - 6, x * 1.05, g.waist - 14, 1.4, .3 * (i % 2 ? 1 : -1)); }
    } else if (g.leg) {
      const L = g.leg;
      for (const s of [1, -1]) {
        const cx = (L.hemIn + L.hemOut) / 2;
        if (g.crease) fold(D, s * 11.5, 10, s * (cx - 1), 55, s * cx, L.len + 6, 1.1, 1.1);
        for (let i = 0; i < 5; i++) fold(D, s * 1, 30 + i * 2.4, s * 9, 28 + i * 3, s * rr(15, 22), 24 + i * 5, rr(1.6, 2.6), rr(.3, .7) * (i % 2 ? 1 : -1));
        for (let i = 0; i < 6; i++) { const y = 58 + i * 8; fold(D, s * (L.hemIn + 1), y, s * cx, y + rr(-2, 4), s * (L.hip - 2), y + rr(-3, 3), rr(1.8, 3.2), rr(.2, .55) * (i % 2 ? 1 : -1)); }
        for (let i = 0; i < 3; i++) { const x = s * rr(L.hemIn + 2, L.hemOut - 2); fold(D, x, 62, x + rr(-1, 1), 85, x + rr(-2, 2), L.len + 4, rr(2.6, 4.2), rr(.3, .7) * (i % 2 ? 1 : -1)); }
      }
      fold(D, 0, 9, .6, 22, 0, 38, .8, -.8);
    } else for (let i = 0; i < 15; i++) { const x = -17 + i * 2.45; fold(D, x, 7, x * 1.4, 35, x * 2.35, g.sk.len + 6, rr(2.2, 3.8), rr(.55, 1.05) * (i % 2 ? 1 : -1)); }
    const DB_ = D.slice(); // الضهر: نفس ثنيات القماش من غير جيوب وزراير
    if (g.hood) { const m = blur(raster(x => { x.ellipse(0, NY + 8, 13.5, 14, 0, 0, 7); x.fill(); }).a, 3); for (let i = 0; i < D.length; i++) DB_[i] += m[i] * 2.2; }
    raise.forEach(([fn, amt]) => { const m = blur(raster(x => both(x, c => { fn(c); c.fill(); })).a, 1); for (let i = 0; i < D.length; i++) D[i] += m[i] * amt; });

    // 3) الضلع (كم ووسط ورقبة)
    const ribM = (g.rib || g.neckRib) && raster(x => {
      if (g.rib) { x.fillRect(-60, o.len - g.rib, 120, 12); both(x, c => { c.rect(o.ch + 2.2, NY + o.dr + o.sl - g.rib + .6, 20, 12); c.fill(); }); }
      if (g.neckRib) { x.globalCompositeOperation = "source-over"; x.lineWidth = g.neckRib * 2; both(x, c => { c.moveTo(-.3, NY + o.nd); c.bezierCurveTo(o.nk * .62, NY + o.nd, o.nk * .95, NY + o.nd * .55, o.nk, NY); c.stroke(); }); }
    }).a;

    // 4) الظلال جوه الثنيات + التفاصيل والخياطة
    function paint(D, rear, K) {
    const Db = blur(D, 5 * S / 2), low = canvas(W, H), lx = low.getContext("2d"), li = lx.createImageData(W, H);
    for (let i = 0; i < D.length; i++) { const v = 243 + Math.max(-92, Math.min(10, (D[i] - Db[i]) * 78)); li.data[i * 4] = li.data[i * 4 + 1] = li.data[i * 4 + 2] = v; li.data[i * 4 + 3] = 255; }
    lx.putImageData(li, 0, 0);
    const alb = canvas(W * K, H * K), ax = ctxOf(alb, S * K);
    ax.imageSmoothingQuality = "high"; ax.drawImage(low, -CW / 2, 0, CW, CH);
    const line = (fn, col = "rgba(0,0,0,.34)", lw = .22, dash = []) => { ax.strokeStyle = col; ax.lineWidth = lw; ax.setLineDash(dash); both(ax, c => { fn(c); c.stroke(); }); ax.setLineDash([]); };
    const stitch = fn => line(fn, g.jean ? "rgba(255,190,110,.9)" : "rgba(0,0,0,.26)", .2, [.55, .4]);
    const btn = (x, y, r = .62) => { ax.fillStyle = "rgba(38,30,22,.82)"; ax.beginPath(); ax.arc(x, y, r, 0, 7); ax.fill(); ax.fillStyle = "rgba(255,255,255,.28)"; ax.beginPath(); ax.arc(x - r * .25, y - r * .3, r * .45, 0, 7); ax.fill(); };
    if (pat === "stripe" && o) { // خطوط الجسم بالعرض، وخطوط الكم ماشية مع ميله
      const ink = "rgba(26,36,60,.84)";
      both(ax, c => { body(o, 1.8)(c); c.clip(); c.beginPath(); for (let y = NY + 17; y < 100; y += 5.4) { c.moveTo(-1, y + .8); c.quadraticCurveTo(16, y + .6, 32, y); c.lineTo(32, y + 1.9); c.quadraticCurveTo(16, y + 2.5, -1, y + 2.7); c.closePath(); } c.fillStyle = ink; c.fill(); });
      both(ax, c => { sleeve(o)(c); c.clip(); c.beginPath(); body(o, 1.8)(c); c.rect(60, -5, -125, 150); c.clip("evenodd"); c.translate(o.sh, NY + o.dr); c.rotate(-.5); c.beginPath(); for (let y = 4; y < 34; y += 5.4) c.rect(-24, y, 60, 1.9); c.fillStyle = ink; c.fill(); });
    }
    if (o) {
      line(c => { c.moveTo(o.sh, NY + o.dr); c.bezierCurveTo(o.sh - 1.6, NY + o.dr + 8, o.sh - .6, arm(o) - 5, o.ch, arm(o)); });
      if (!rear) raise.forEach(([fn]) => line(fn, "rgba(0,0,0,.3)", .3));
      else {
        if (g.collar || g.chest) line(c => { c.moveTo(0, NY + 13); c.quadraticCurveTo(12, NY + 13.4, o.sh - 1.2, NY + o.dr + 8); });
        line(c => { c.moveTo(0, NY + 3.4); c.quadraticCurveTo(o.nk * .8, NY + 3.2, o.nk + 1.4, NY + .4); });
        if (g.hood) { ax.strokeStyle = "rgba(0,0,0,.34)"; ax.lineWidth = .4; ax.beginPath(); ax.ellipse(0, NY + 8, 13.5, 14, 0, 0, Math.PI); ax.moveTo(0, NY - 3); ax.lineTo(0, NY + 22); ax.stroke(); }
      }
      if (!g.rib) stitch(c => { c.moveTo(0, o.len - 1.2 + (o.dip ?? 1.2)); c.quadraticCurveTo(o.hm * .55, o.len - 1.2 + (o.dip ?? 1.2), o.hm - .4, o.len - 2); });
      if (g.rib) { ax.strokeStyle = "rgba(0,0,0,.28)"; ax.lineWidth = .3; ax.beginPath(); ax.moveTo(-34, o.len - g.rib); ax.lineTo(34, o.len - g.rib); ax.stroke(); line(c => { c.moveTo(o.ch + 3, NY + o.dr + o.sl - g.rib + .6); c.lineTo(o.sh + 14, NY + o.dr + o.sl - g.rib + .6); }, "rgba(0,0,0,.28)", .3); }
      if (g.neckRib && !rear) line(c => { c.moveTo(0, NY + o.nd + g.neckRib); c.bezierCurveTo(o.nk * .8, NY + o.nd + g.neckRib, o.nk + 1.4, NY + o.nd * .6, o.nk + g.neckRib, NY + .5); });
      if (g.cuff) line(c => { c.moveTo(o.sh + 12.6 - o.cu - .4, NY + o.dr + o.sl - g.cuff); c.lineTo(o.sh + 13, NY + o.dr + o.sl - g.cuff); });
      if (g.placket && !rear) { for (let y = NY + o.nd + 2.4; y < o.len - 6; y += 10) btn(0, y); btn(2.4, NY + 9.6, .4); btn(-2.4, NY + 9.6, .4); }
      if (g.pocket && !rear) { const p = c => { c.moveTo(10.5, NY + 25); c.lineTo(21.5, NY + 25); c.lineTo(21.5, NY + 36); c.lineTo(16, NY + 39); c.lineTo(10.5, NY + 36); c.closePath(); }; ax.save(); ax.strokeStyle = "rgba(0,0,0,.32)"; ax.lineWidth = .26; ax.beginPath(); p(ax); ax.stroke(); ax.restore(); }
      if (g.chest && !rear) { btn(16.6, NY + 26.6); btn(-16.6, NY + 26.6); }
      if (g.edge && !rear) stitch(c => { c.moveTo(g.open[1] + 2.4, NY + 34); c.lineTo(g.open[2] + 2.2, o.len); });
      if (g.out && !g.stand && !rear) for (let y = NY + 44; y < Math.min(o.len - 8, 92); y += 11) btn(g.open[1] + 2.6, y, g.lapel ? 1 : .66);
      if (g.stand && !rear) line(c => { c.moveTo(g.open[1] + .5, NY + 22); c.lineTo(g.open[2] + .5, o.len - 1); }, "rgba(0,0,0,.6)", .7);
      if (g.kanga && !rear) stitch(c => { c.moveTo(8.6, o.len - 24.2); c.lineTo(15.8, o.len - 12); });
      if (g.hood && !rear) { ax.strokeStyle = "rgba(245,240,230,.95)"; ax.lineWidth = .62; for (const s of [1, -1]) { ax.beginPath(); ax.moveTo(s * 3, NY + 14.2); ax.bezierCurveTo(s * 3.6, NY + 22, s * 2.5, NY + 27, s * 3.4, NY + (s > 0 ? 34 : 32)); ax.stroke(); } }
      if (g.waist) line(c => { c.moveTo(0, g.waist + .8); c.quadraticCurveTo(10, g.waist + .8, o.wa, g.waist); }, "rgba(0,0,0,.32)", .35);
    } else {
      const wb = g.leg ? g.leg.w : g.sk.w; line(c => { c.moveTo(0, 9); c.lineTo(wb + 1, 9); }, "rgba(0,0,0,.38)", .3); if (!rear) btn(0, 7, .75);
      if (g.leg) {
        const st = g.jean ? stitch : fn => line(fn, "rgba(0,0,0,.36)", .28);
        if (rear) { st(c => { c.moveTo(0, 16); c.lineTo(g.leg.hip - 2, 12.5); }); st(c => { c.moveTo(6, 19); c.lineTo(18, 18); c.lineTo(18, 31); c.lineTo(12, 34); c.lineTo(6, 32); c.closePath(); }); }
        else st(c => { c.moveTo(11, 9.4); c.bezierCurveTo(12, 15, 16, 19, g.leg.hip - 2, 20); });
        st(c => { c.moveTo(g.leg.hemIn + .2, g.leg.len - 2); c.lineTo(g.leg.hemOut - .2, g.leg.len - 2.4); });
        if (g.jean && !rear) { ax.setLineDash([.55, .4]); ax.strokeStyle = "rgba(255,190,110,.9)"; ax.lineWidth = .2; ax.beginPath(); ax.moveTo(3, 9.5); ax.bezierCurveTo(3.4, 18, 3, 23, .2, 26); ax.stroke(); ax.setLineDash([]);
          both(ax, c => { const gr = c.createRadialGradient(13, 45, 1, 13, 45, 17); gr.addColorStop(0, "rgba(255,255,255,.4)"); gr.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gr; c.rect(0, 22, 30, 52); c.fill(); }); }
        both(ax, c => { for (const x of [7, 17]) c.rect(x, 4.4, 1.2, 5.4); c.strokeStyle = "rgba(0,0,0,.3)"; c.lineWidth = .22; c.stroke(); });
      }
    }

    // 5) خامة القماش (حبيبات خفيفة في اللون + نتوءات في الـ normal)
    const w2 = W * K, h2 = H * K, aid = ax.getImageData(0, 0, w2, h2), A = aid.data, hi = new Float32Array(w2 * h2), q = S * K;
    const grain = { jersey: .03, linen: .085, knit: .05, fleece: .05, twill: .05, wool: .13, denim: .12 }[g.fab];
    for (let y = 0; y < h2; y++) {
      const fy = y / K, y0 = Math.min(H - 2, fy | 0), ty = fy - y0;
      for (let x = 0; x < w2; x++) {
        const fx = x / K, x0 = Math.min(W - 2, fx | 0), tx = fx - x0, j = y0 * W + x0, i = y * w2 + x, n = R() - .5;
        let v = (D[j] * (1 - tx) + D[j + 1] * tx) * (1 - ty) + (D[j + W] * (1 - tx) + D[j + W + 1] * tx) * ty, sh = n * grain * 255;
        const cx = x / q, cy = y / q, rib = ribM && !(rear && cy < 30) ? ribM[j] : 0;
        if (rib > .5) { const s = Math.sin(cx * 7.6); v += s * .05; sh += s * 9; }
        else if (g.fab === "knit") { const a = Math.abs(((cx / 1.5) % 1 + 1) % 1 - .5) * 2, s = Math.sin((cy + a * .8) * 6.6), e = Math.sin(a * Math.PI); v += (s * .5 + .5) * e * .085; sh += (s * e - .3) * 12; }
        else if (g.fab === "twill" || g.fab === "denim") { const s = Math.sin((cx + cy) * 11); v += s * .006; sh += s * (g.fab === "denim" ? 9 : 4); }
        else if (g.fab === "linen") { const s = Math.sin(cx * 16 + n) * Math.sin(cy * 16 + n); v += n * .016; sh += s * 5; }
        else v += n * (g.fab === "wool" ? .035 : g.fab === "fleece" ? .02 : .008);
        hi[i] = v;
        A[i * 4] += sh; A[i * 4 + 1] += sh; A[i * 4 + 2] += sh;
      }
    }
    ax.putImageData(aid, 0, 0);
    const nor = canvas(w2, h2), nx = nor.getContext("2d"), nid = nx.createImageData(w2, h2), N = nid.data;
    for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) {
      const i = y * w2 + x, dx = (hi[y * w2 + Math.min(w2 - 1, x + 1)] - hi[y * w2 + Math.max(0, x - 1)]) * q * .5, dy = (hi[Math.min(h2 - 1, y + 1) * w2 + x] - hi[Math.max(0, y - 1) * w2 + x]) * q * .5;
      const l = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      N[i * 4] = (-dx * l * .5 + .5) * 255; N[i * 4 + 1] = (dy * l * .5 + .5) * 255; N[i * 4 + 2] = (l * .5 + .5) * 255; N[i * 4 + 3] = 255;
    }
    nx.putImageData(nid, 0, 0);
    return { alb, nor };
    }
    const { alb, nor } = paint(D, false, K), rearArt = () => paint(DB_, true, 1);
    return (cache[id] = { W, H, CW, CH, maskF: front.c, maskB: back.c, a: front.a, b: back.a, H_: Hm, D, albedo: alb, normal: nor, rear: rearArt, open: !!g.open, kind: g.leg || g.sk ? "bottom" : g.out ? "outer" : g.full ? "full" : "top", hang: o ? "hanger" : "clip", fab: g.fab });
  }

  // صورة صغيرة بالقطعة واللون (للسلة والقايمة)
  const thumbs = {};
  function thumb(cut, hex, pat = "") {
    const id = cut + pat + hex; if (thumbs[id]) return thumbs[id];
    const g = build(cut, pat), c = canvas(W, H), x = c.getContext("2d"), n = parseInt(hex.slice(1), 16), rgb = [n >> 16, n >> 8 & 255, n & 255];
    x.drawImage(g.albedo, 0, 0, W, H);
    const id2 = x.getImageData(0, 0, W, H), d = id2.data, T = g.H_; let x1 = W, x2 = 0, y1 = H, y2 = 0;
    for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) {
      const i = y * W + X, f = g.a[i], b = g.b[i];
      if (!f && !b) { d[i * 4 + 3] = 0; continue; }
      if (X < x1) x1 = X; if (X > x2) x2 = X; if (y < y1) y1 = y; if (y > y2) y2 = y;
      const xl = Math.max(0, X - 1), xr = Math.min(W - 1, X + 1), yu = Math.max(0, y - 1) * W, yd = Math.min(H - 1, y + 1) * W;
      const dx = ((T[y * W + xr] - T[y * W + xl]) * .55 + (g.D[y * W + xr] - g.D[y * W + xl])) * S * .5, dy = ((T[yd + X] - T[yu + X]) * .55 + (g.D[yd + X] - g.D[yu + X])) * S * .5;
      const l = 1 / Math.sqrt(dx * dx + dy * dy + 1), lit = Math.max(.2, Math.min(1.2, .34 + .8 * Math.max(0, (dx * .42 + dy * .46 + .78) * l)));
      for (let k = 0; k < 3; k++) { const base = rgb[k] * d[i * 4 + k] / 255 * lit + 8 * lit; d[i * 4 + k] = f > .5 ? base : rgb[k] * .34; }
      d[i * 4 + 3] = Math.max(f, b) * 255;
    }
    x.putImageData(id2, 0, 0);
    const o = canvas(x2 - x1 + 1, y2 - y1 + 1); o.getContext("2d").drawImage(c, -x1, -y1);
    return (thumbs[id] = o.toDataURL("image/png"));
  }
  return { build, thumb, CUTS, W, H, CW, CH, NY };
})();
