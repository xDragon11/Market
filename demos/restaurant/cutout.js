const clamp01 = v => Math.max(0, Math.min(1, v));
/* قص خلفية الصورة الفاتحة تلقائي: بيبدأ من حواف الصورة ويمشي على اللون الفاتح بس،
   فاللون الأبيض اللي جوه المنتج نفسه بيفضل. لو الخلفية مش فاتحة بيرجّع ok:false */
const _cut = {};
// min/tol: أغمق درجة وأقصى لون تتحسب خلفية (بنوسّعها عشان نشيل ضل المنتج كمان)
function cutout(src, max = 420, min = 196, tol = 26) {
  const key = [src, max, min, tol].join("|");
  if (_cut[key]) return _cut[key];
  return (_cut[key] = new Promise((res, rej) => {
    const im = new Image();
    im.onerror = rej;
    im.onload = () => {
      const k = Math.min(1, max / Math.max(im.width, im.height)), w = Math.round(im.width * k), h = Math.round(im.height * k);
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h);
      const id = x.getImageData(0, 0, w, h), d = id.data, n = w * h, bg = new Uint8Array(n), q = new Int32Array(n);
      let qs = 0, qe = 0, light = 0, edge = 0;
      const isBg = i => { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], mn = Math.min(r, g, b), mx = Math.max(r, g, b); return mn > min && mx - mn < tol; };
      const push = i => { edge++; if (isBg(i)) { light++; if (!bg[i]) { bg[i] = 1; q[qe++] = i; } } };
      for (let i = 0; i < w; i++) { push(i); push((h - 1) * w + i); }
      for (let j = 0; j < h; j++) { push(j * w); push(j * w + w - 1); }
      if (light / edge < .55) return res({ canvas: c, ok: false, box: [0, 0, w, h] });
      while (qs < qe) {
        const i = q[qs++], px = i % w;
        if (px > 0 && !bg[i - 1] && isBg(i - 1)) { bg[i - 1] = 1; q[qe++] = i - 1; }
        if (px < w - 1 && !bg[i + 1] && isBg(i + 1)) { bg[i + 1] = 1; q[qe++] = i + 1; }
        if (i >= w && !bg[i - w] && isBg(i - w)) { bg[i - w] = 1; q[qe++] = i - w; }
        if (i < n - w && !bg[i + w] && isBg(i + w)) { bg[i + w] = 1; q[qe++] = i + w; }
      }
      let x1 = w, y1 = h, x2 = 0, y2 = 0;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const p = j * w + i; let s = 0, m = 0;
        for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const X = i + a, Y = j + b; if (X >= 0 && Y >= 0 && X < w && Y < h) { s += bg[Y * w + X]; m++; } }
        const a = bg[p] ? 0 : clamp01(1 - (s / m) * 1.5); // حافة ناعمة ومن غير هالة بيضا
        d[p * 4 + 3] = Math.round(a * 255);
        if (a > .5) { if (i < x1) x1 = i; if (i > x2) x2 = i; if (j < y1) y1 = j; if (j > y2) y2 = j; }
      }
      x.putImageData(id, 0, 0);
      if (x2 <= x1) return res({ canvas: c, ok: false, box: [0, 0, w, h] });
      res({ canvas: c, ok: true, box: [x1, y1, x2 - x1 + 1, y2 - y1 + 1] });
    };
    im.src = src;
  }));
}
// الجزء المقصوص بس (من غير الفراغ اللي حواليه)
async function cutoutTrim(src, max, min, tol) {
  const r = await cutout(src, max, min, tol), [x, y, w, h] = r.box;
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  c.getContext("2d").drawImage(r.canvas, x, y, w, h, 0, 0, w, h);
  return { canvas: c, ok: r.ok };
}
