/* منيو العصاير — كل عصير ليه لونه (liq = لون العصير، bg = لون الخلفية) */
function DEMO_SEED() {
  const SZ = (s, m, l) => [{ n: "صغير", p: s }, { n: "وسط", p: m }, { n: "كبير", p: l }];
  const ADD = [{ n: "آيس كريم", p: 15 }, { n: "مكسرات", p: 15 }, { n: "عسل", p: 10 }, { n: "قشطة", p: 10 }];
  const P = (id, name, nameEn, cat, liq, bg1, bg2, sizes, desc, o = {}) => ({
    id, name, nameEn, unit: "كوباية", price: sizes[0].p, cost: Math.round(sizes[0].p * .4), cat, icon: "", image: "", desc,
    stock: 999, active: true, featured: !!o.f, step: 1, barcode: "", sizes, addons: o.addons || ADD, liq, bg: [bg1, bg2], slice: o.slice || liq,
    disc: o.pct ? { type: "percent", value: o.pct, ends: "" } : { type: "none", value: 0, ends: "" }, badge: o.badge || ""
  });
  return {
    settings: {
      name: "فريش بار", slogan: "عصير فريش بيتعصر قدامك", hours: "من 10 الصبح لـ 2 بالليل",
      offerText: "اشتري 2 كبير واخد خصم 20% بكود FRESH20", deliveryFee: 10, freeDeliveryFrom: 150, minOrder: 40,
      closedMsg: "إحنا قافلين دلوقتي.. بنفتح الساعة 10 الصبح",
      zones: [{ name: "وسط البلد", fee: 10 }, { name: "الحي الأول", fee: 15 }, { name: "الحي التاني", fee: 20 }],
      branches: [
        { id: 3, name: "فرع زهراء مدينة نصر", phone: "01000000023", address: "شارع فاطمة الزهراء - زهراء مدينة نصر", lat: 30.0477, lng: 31.3900, radius: 5, fee: 15 },
        { id: 1, name: "فرع وسط البلد", phone: "01000000021", address: "شارع طلعت حرب", lat: 30.0478, lng: 31.2394, radius: 4, fee: 15 },
        { id: 2, name: "فرع المعادي", phone: "01000000022", address: "شارع 9 - المعادي", lat: 29.9602, lng: 31.2569, radius: 5, fee: 15 }
      ]
    },
    categories: [{ id: "fresh", name: "فريش", icon: "" }, { id: "cocktail", name: "كوكتيلات", icon: "" }, { id: "shake", name: "ميلك شيك", icon: "" }, { id: "smoothie", name: "سموذي", icon: "" }],
    products: [
      P(1, "مانجا", "Mango", "fresh", "#ffb30f", "#ffd166", "#ff8c00", SZ(30, 40, 50), "مانجا عويس سكري متعصرة طازة", { f: 1, badge: "الأكثر طلباً" }),
      P(2, "برتقال", "Orange", "fresh", "#ff8a00", "#ffb347", "#ff5e00", SZ(20, 28, 35), "برتقال بلدي فريش 100% من غير مية", { addons: [{ n: "جنزبيل", p: 5 }, { n: "عسل", p: 10 }] }),
      P(3, "فراولة", "Strawberry", "fresh", "#ff2e55", "#ff8fa3", "#d90429", SZ(30, 40, 50), "فراولة طازة باللبن أو من غيره", { f: 1 }),
      P(4, "جوافة", "Guava", "fresh", "#ff8fa3", "#ffc2cc", "#ff5d8f", SZ(25, 35, 45), "جوافة بلدي ناعمة وسقعة"),
      P(5, "ليمون نعناع", "Lemon Mint", "fresh", "#a3e635", "#d9f99d", "#4d7c0f", SZ(20, 25, 32), "ليمون فريش بالنعناع والتلج المجروش", { addons: [{ n: "سكر زيادة", p: 0 }, { n: "زنجبيل", p: 5 }], slice: "#facc15" }),
      P(6, "بطيخ", "Watermelon", "fresh", "#ff3355", "#ff8a9a", "#c9184a", SZ(25, 35, 45), "بطيخ سقع ومنعش في الحر", { pct: 15 }),
      P(7, "كوكتيل فواكه", "Fruit Cocktail", "cocktail", "#ff6f3c", "#ffb199", "#ff0844", SZ(35, 45, 60), "مانجا وفراولة وموز وجوافة طبقات", { f: 1, badge: "سبيشال" }),
      P(8, "أفوكادو بالعسل", "Avocado & Honey", "cocktail", "#8db600", "#d4f28a", "#3f6212", SZ(45, 60, 75), "أفوكادو كريمي بالعسل والمكسرات", { badge: "جديد" }),
      P(9, "ميلك شيك شوكولاتة", "Chocolate Shake", "shake", "#7b4a2e", "#c8946b", "#4a2511", SZ(40, 50, 60), "آيس كريم شوكولاتة ولبن وصوص شوكولاتة"),
      P(10, "ميلك شيك فانيليا", "Vanilla Shake", "shake", "#f3dfb3", "#fff1cc", "#d4a373", SZ(40, 50, 60), "آيس كريم فانيليا ولبن كامل الدسم", { slice: "#f59e0b" }),
      P(11, "سموذي توت", "Berry Smoothie", "smoothie", "#8e24aa", "#d6a4ff", "#5b0e91", SZ(45, 55, 70), "توت مشكل وزبادي وعسل", { pct: 10 }),
      P(12, "سموذي موز وتمر", "Banana Date Smoothie", "smoothie", "#e9c46a", "#fde68a", "#b7791f", SZ(40, 50, 60), "موز وتمر ولبن.. وجبة كاملة")
    ],
    coupons: [{ code: "FRESH20", type: "percent", value: 20, minOrder: 80, ends: "", active: true, uses: 0 }, { code: "WELCOME10", type: "percent", value: 10, minOrder: 50, ends: "", active: true, uses: 0 }]
  };
}
