/* بضاعة محل الملابس — cut = شكل القطعة، colors = الألوان، والمقاسات بنفس السعر */
function DEMO_SEED() {
  const SZ = ["S", "M", "L", "XL"].map(n => ({ n })); // من غير سعر = بسعر المنتج
  const C = { ecru: ["سكري", "#ece5d6"], black: ["أسود", "#26262a"], navy: ["كحلي", "#26344f"], sky: ["لبني", "#9fb6c9"], olive: ["زيتي", "#66705a"], camel: ["جملي", "#a98257"],
    wine: ["نبيتي", "#6b2432"], grey: ["رمادي", "#8d9196"], brown: ["بني", "#65503c"], brick: ["طوبي", "#a4573f"], sand: ["بيج", "#c6b79c"], denim: ["جينز غامق", "#34486a"], wash: ["جينز فاتح", "#7f9cba"] };
  const P = (id, name, nameEn, cat, cut, price, colors, desc, o = {}) => ({
    id, name, nameEn, unit: "قطعة", price, cost: Math.round(price * .55), cat, icon: "", image: "", desc, cut, pat: o.pat || "",
    colors: colors.map(k => ({ n: C[k][0], hex: C[k][1] })), sizes: SZ, addons: [], notes: [], stock: 999, active: true, featured: !!o.f, step: 1, barcode: "", badge: o.badge || "",
    disc: o.pct ? { type: "percent", value: o.pct, ends: "" } : { type: "none", value: 0, ends: "" }
  });
  return {
    settings: {
      name: "خيط", slogan: "هدوم متفصّلة على مهل", hours: "من 11 الصبح لـ 11 بالليل", offerText: "", deliveryFee: 60, freeDeliveryFrom: 2500, minOrder: 0, allowSchedule: false,
      closedMsg: "المحل قافل دلوقتي.. بنفتح الساعة 11 الصبح", zones: [],
      branches: [
        { id: 1, name: "فرع زهراء مدينة نصر", phone: "01000000041", address: "شارع فاطمة الزهراء - زهراء مدينة نصر", lat: 30.0477, lng: 31.39, radius: 5, fee: 60 },
        { id: 2, name: "فرع الدقي", phone: "01000000042", address: "شارع التحرير - الدقي", lat: 30.0384, lng: 31.212, radius: 5, fee: 60 }
      ]
    },
    categories: [{ id: "tops", name: "تيشيرتات وقمصان", icon: "" }, { id: "warm", name: "الشتوي", icon: "" }, { id: "bottoms", name: "بناطيل وجيب", icon: "" }, { id: "dresses", name: "فساتين", icon: "" }],
    products: [
      P(1, "تيشيرت قطن تقيل", "Heavy Cotton Tee", "tops", "tee", 450, ["ecru", "black", "olive", "wine"], "قطن 240 جرام، قصة واسعة وكتف نازل"),
      P(2, "تيشيرت مقلّم", "Striped Tee", "tops", "tee", 490, ["ecru", "sand"], "قطن مغسول، الخطوط منسوجة مش مطبوعة", { pat: "stripe" }),
      P(3, "قميص كتان", "Linen Shirt", "tops", "shirt", 850, ["sky", "ecru", "olive"], "كتان مغسول خفيف، بجيب وزراير غامقة", { f: 1 }),
      P(4, "بلوفر تريكو", "Knit Sweater", "warm", "knit", 990, ["camel", "navy", "ecru"], "تريكو قطن وصوف، وسط وأكمام مضلّعة", { f: 1 }),
      P(5, "هودي سادة", "Plain Hoodie", "warm", "hoodie", 950, ["olive", "grey", "black"], "ميلتون مبطّن من جوه، كابيشو دبل وجيب كنجر", { pct: 15 }),
      P(6, "قميص جاكيت", "Overshirt", "warm", "overshirt", 1250, ["brown", "olive", "navy"], "جبردين قطن، بجيبين على الصدر"),
      P(7, "جاكيت قصير", "Short Jacket", "warm", "jacket", 1490, ["navy", "wine", "black"], "جبردين مبطّن، وسط وأكمام مضلّعة"),
      P(8, "بالطو صوف", "Wool Coat", "warm", "coat", 2650, ["camel", "black", "grey"], "صوف مخلوط، ياقة عريضة وطول تحت الركبة", { badge: "قطعة الموسم" }),
      P(9, "بنطلون واسع", "Wide Trousers", "bottoms", "wide", 890, ["black", "sand", "brown"], "قصة واسعة بكسرة من قدام ووسط عالي", { f: 1 }),
      P(10, "جينز مستقيم", "Straight Jeans", "bottoms", "straight", 950, ["denim", "wash", "black"], "دينيم قطن 100%، رجل مستقيمة"),
      P(11, "جيبة كلوش", "A-line Skirt", "bottoms", "skirt", 790, ["sand", "wine", "black"], "كتان بكسرات ناعمة ووسط عالي"),
      P(12, "فستان كتان", "Linen Dress", "dresses", "dress", 1350, ["brick", "navy", "ecru"], "كتان مغسول، وسط محدد وتنورة واسعة", { badge: "جديد" })
    ],
    coupons: [{ code: "KHEIT10", type: "percent", value: 10, minOrder: 800, ends: "", active: true, show: false, uses: 0 }]
  };
}
// رسمة بسيطة للقطعة في لوحة التحكم (لو مفيش صورة مرفوعة)
function DEMO_ICON(p) {
  const c = /^#[0-9a-f]{6}$/i.test(((p.colors || [])[0] || {}).hex) ? p.colors[0].hex : "#8d9196";
  const d = { wide: "M8 3h8l3 18h-6l-1-11-1 11H5z", straight: "M8 3h8l1 18h-4l-1-11-1 11H7z", skirt: "M8 4h8l5 16H3z", dress: "M9 3l3 2 3-2 3 4-2 2v3l4 9H4l4-9V9L6 7z", coat: "M9 2l3 3 3-3 5 4-1 9h-2v7H7v-7H5L4 6z" }[p.cut] || "M8.5 4l3.500 2 3.500-2 5.500 4-2.500 4-1.500-1v9h-10v-9l-1.500 1L3 8z";
  return `<svg viewBox="0 0 24 24" width="70%" height="70%" style="display:block;margin:auto" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width=".7" stroke-linejoin="round"><path d="${d}"/></svg>`;
}
