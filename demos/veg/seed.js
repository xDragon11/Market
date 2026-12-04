/* خضار وفاكهة — بالكيلو (ربع/نص/كيلو) + سعر امبارح عشان سهم نزل/طلع */
function DEMO_SEED() {
  const P = (id, name, nameEn, cat, img, price, yday, o = {}) => ({
    id, name, nameEn, unit: "كيلو", price, yday, cost: Math.round(price * .7), cat, icon: "", image: `img/${img}.jpg`, desc: o.desc || "",
    stock: 999, active: o.off ? false : true, featured: !!o.f, step: .25, barcode: "", origin: o.origin || "بلدي",
    disc: o.pct ? { type: "percent", value: o.pct, ends: "" } : { type: "none", value: 0, ends: "" }
  });
  return {
    settings: {
      name: "فكهاني الخير", slogan: "خضار وفاكهة طازة من الغيط لبيتك", hours: "من 7 الصبح لـ 12 بالليل",
      offerText: "الطماطم نزلت النهاردة! والفراولة عليها خصم 10%", deliveryFee: 10, freeDeliveryFrom: 200, minOrder: 50,
      closedMsg: "المحل قافل دلوقتي.. بنفتح 7 الصبح",
      zones: [{ name: "وسط البلد", fee: 10 }, { name: "الحي الأول", fee: 15 }, { name: "الحي التاني", fee: 20 }],
      branches: [
        { id: 3, name: "فرع زهراء مدينة نصر", phone: "01000000033", address: "شارع فاطمة الزهراء - زهراء مدينة نصر", lat: 30.0477, lng: 31.3900, radius: 5, fee: 10 },
        { id: 1, name: "الفرع الرئيسي - السيدة زينب", phone: "01000000031", address: "سوق السيدة زينب", lat: 30.0291, lng: 31.2366, radius: 4, fee: 10 },
        { id: 2, name: "فرع شبرا", phone: "01000000032", address: "شارع شبرا", lat: 30.0789, lng: 31.2450, radius: 4, fee: 10 }
      ]
    },
    categories: [{ id: "veg", name: "خضار", icon: "" }, { id: "fruit", name: "فاكهة", icon: "" }],
    products: [
      P(1, "طماطم", "Tomatoes", "veg", "tomato", 15, 18, { f: 1, desc: "طماطم بلدي حمرا ومستوية" }),
      P(2, "خيار", "Cucumbers", "veg", "cucumber", 18, 18, { desc: "خيار بلدي صغير ومقرمش" }),
      P(3, "بطاطس", "Potatoes", "veg", "potato", 20, 19, { desc: "بطاطس تحمير وطبيخ" }),
      P(4, "بصل", "Onions", "veg", "onion", 22, 22, { desc: "بصل أحمر بلدي" }),
      P(5, "جزر", "Carrots", "veg", "carrot", 16, 18, { desc: "جزر طازة بالعرش" }),
      P(6, "فلفل رومي", "Bell Peppers", "veg", "pepper", 30, 28, { desc: "فلفل رومي أخضر كبير" }),
      P(7, "باذنجان", "Eggplant", "veg", "eggplant", 18, 20, { desc: "باذنجان رومي للمسقعة" }),
      P(8, "كوسة", "Zucchini", "veg", "zucchini", 20, 20, { desc: "كوسة صغيرة للمحشي" }),
      P(9, "ليمون", "Lemons", "veg", "lemon", 40, 35, { desc: "ليمون بنزهير مليان عصير" }),
      P(10, "توم", "Garlic", "veg", "garlic", 60, 60, { desc: "توم بلدي ريحته حلوة", origin: "صيني" }),
      P(11, "موز", "Bananas", "fruit", "banana", 35, 35, { f: 1, desc: "موز بلدي مستوي" }),
      P(12, "تفاح", "Apples", "fruit", "apple", 70, 75, { origin: "مستورد", desc: "تفاح أحمر سكري" }),
      P(13, "برتقال", "Oranges", "fruit", "orange", 25, 22, { desc: "برتقال أبو سرة للعصير والأكل" }),
      P(14, "فراولة", "Strawberries", "fruit", "strawberry", 50, 50, { pct: 10, f: 1, desc: "فراولة طازة من الغيط" }),
      P(15, "مانجا", "Mangoes", "fruit", "mango", 60, 65, { desc: "مانجا عويس سكري" }),
      P(16, "عنب", "Grapes", "fruit", "grapes", 45, 45, { desc: "عنب بناتي من غير بذر" }),
      P(17, "جوافة", "Guava", "fruit", "guava", 30, 28, { desc: "جوافة بلدي ريحتها فواحة" }),
      P(18, "رمان", "Pomegranate", "fruit", "pomegranate", 40, 40, { desc: "رمان منفلوطي", off: 0 })
    ],
    coupons: [{ code: "KHAIR15", type: "percent", value: 15, minOrder: 150, ends: "", active: true, uses: 0 }, { code: "WELCOME10", type: "percent", value: 10, minOrder: 50, ends: "", active: true, uses: 0 }]
  };
}
