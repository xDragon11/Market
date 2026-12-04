/* =========================================================
   اللغة (عربي / English) + الثيم (لايت / دارك)
   الملف ده بيتحط في <head> في كل الصفحات.
   الترجمة بتشتغل لوحدها على أي كلام بيظهر في الصفحة.
   ========================================================= */
(function () {
  const LS_LANG = "ui_lang", LS_THEME = "ui_theme";
  const lang = localStorage.getItem(LS_LANG) || "ar";
  const sysDark = window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches;
  let theme = localStorage.getItem(LS_THEME) || (sysDark ? "dark" : "light");
  const root = document.documentElement;
  root.lang = lang; root.dir = lang === "en" ? "ltr" : "rtl";
  root.dataset.theme = theme;
  window.UI_LANG = lang;

  /* ---------- القاموس (الأطول الأول تلقائياً) ---------- */
  const EN = {
    // المحل
    "ماركت النور": "Al Nour Market", "كل طلبات البيت لحد باب بيتك": "Everything your home needs, delivered to your door",
    "من 8 صباحاً لـ 12 بالليل": "8 AM – 12 AM", "شارع الجمهورية - بجوار الصيدلية": "El Gomhoreya St. – next to the pharmacy",
    "عرض الأسبوع: خصومات لحد ": "Weekly offer: up to ", " على الألبان والمنظفات": " off dairy & cleaning products",
    // الأقسام
    "الكل": "All", "العروض": "Offers", "خضار وفاكهة": "Fruits & Vegetables", "ألبان وأجبان": "Dairy & Cheese", "مخبوزات": "Bakery",
    "بقالة": "Grocery", "مشروبات": "Drinks", "سناكس وحلويات": "Snacks & Sweets", "منظفات": "Cleaning",
    // المنتجات
    "طماطم": "Tomatoes", "خيار": "Cucumbers", "بطاطس": "Potatoes", "موز": "Bananas", "تفاح أحمر": "Red Apples",
    "لبن كامل الدسم": "Full Cream Milk", "جبنة بيضاء": "White Cheese", "زبادي": "Yogurt", "بيض": "Eggs", "زبدة": "Butter",
    "عيش فينو": "Fino Bread", "عيش توست": "Toast Bread", "كرواسون": "Croissant", "أرز مصري": "Egyptian Rice", "مكرونة": "Pasta",
    "زيت عباد الشمس": "Sunflower Oil", "سكر": "Sugar", "شاي": "Tea", "مياه معدنية": "Mineral Water", "عصير برتقال": "Orange Juice",
    "مشروب غازي": "Soft Drink", "شيبسي": "Chips", "شوكولاتة": "Chocolate", "بسكويت": "Biscuits", "مسحوق غسيل": "Laundry Powder",
    "سائل أطباق": "Dish Soap", "صابون": "Soap", "مناديل": "Tissues",
    // الوحدات
    "كرتونة 30": "Tray of 30", "نص كيلو": "Half kg", "كيس كبير": "Large bag", "كيس 5": "Bag of 5", "2.5 كيلو": "2.5 kg",
    "1.5 لتر": "1.5 L", "1 لتر": "1 L", "200 جم": "200 g", "400 جم": "400 g", "250 جم": "250 g",
    "كيلو": "kg", "علبة": "Box", "قطعة": "Piece", "كيس": "Bag",
    // المتجر
    "دوّر على منتج... (مثلاً: لبن)": "Search for a product... (e.g. milk)", "كلّمنا": "Contact us", "طلباتي": "My orders",
    "طريقة الاستخدام": "How to use", "السلة": "Cart", "سلة المشتريات": "Shopping cart", "كمّل الطلب ←": "Continue →",
    "فضّي السلة": "Empty cart", "بيانات التوصيل": "Delivery details", "الاسم *": "Name *", "اسمك": "Your name",
    "رقم الموبايل *": "Mobile number *", "العنوان بالتفصيل *": "Full address *",
    "الشارع - رقم العمارة - الدور - الشقة - علامة مميزة": "Street – building – floor – apartment – landmark",
    "طريقة الدفع": "Payment method", "كاش عند الاستلام": "Cash on delivery", "إنستاباي / فودافون كاش": "InstaPay / Vodafone Cash",
    "كاش": "Cash", "تحويل": "Transfer", "ملاحظات (اختياري)": "Notes (optional)", "مثلاً: الطماطم تكون مستوية": "e.g. ripe tomatoes please",
    "ابعت الطلب على واتساب": "Send order on WhatsApp", "هيفتحلك واتساب والطلب مكتوب جاهز.. دوس \"إرسال\" بس": "WhatsApp will open with your order ready — just tap \"Send\"",
    "تمام! الطلب اتجهز": "Done! Your order is ready", "لو واتساب ما فتحش، دوس على الزرار تاني.": "If WhatsApp didn't open, tap the button again.",
    "افتح واتساب تاني": "Open WhatsApp again", "طلب جديد": "New order", "أكّد الطلب": "Confirm order",
    "أضف للسلة +": "Add to cart +", "غير متاح": "Unavailable", "خلصت": "Sold out", "عرض": "Offer",
    "مفيش منتجات بالاسم ده": "No products found", "مفيش منتجات هنا": "No products here", "السلة فاضية": "Your cart is empty",
    "المنتجات": "Products", "التوصيل": "Delivery", "الإجمالي": "Total", "مجاني": "Free", "توصيل مجاني فوق": "Free delivery over",
    "أقل طلب": "Minimum order", "فاضلك": "you need", "متأكد إنك عاوز تفضّي السلة؟": "Empty your cart?",
    "رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 01": "Mobile number must be 11 digits starting with 01",
    "اتضاف": "Added", "طلبك رقم": "Your order #", "وصل للمحل": "was received", "المتاح من": "Available stock of", "بس": "only",
    "لسه ما طلبتش حاجة": "You haven't ordered yet", "طلب رقم": "Order", "الطلب وصل للمحل": "Order received",
    "المحل أكّد الطلب": "Store confirmed", "الطيار في الطريق ليك": "Driver on the way", "اتسلم.. بالهنا والشفا": "Delivered — enjoy!",
    "كلّم المحل على واتساب": "Message the store on WhatsApp", "بخصوص طلبي رقم": "About my order #", "الطيار:": "Driver:",
    "الدفع": "Payment", "الطلب": "Order",
    // الحالات
    "جديد": "New", "اتأكد": "Confirmed", "بيتجهز": "Preparing", "مع الطيار": "Out for delivery", "اتسلم": "Delivered",
    "مرتجع": "Returned", "ملغي": "Cancelled",
    // الشرح
    "إزاي تطلب؟": "How to order", "فهمت": "Got it", "معلومات مهمة": "Good to know", "مهم": "Important",
    "اختار القسم اللي عاوزه من فوق، أو اكتب اسم المنتج في خانة البحث": "Pick a category at the top, or type a product name in the search box",
    "اختار القسم من فوق، أو اكتب اسم المنتج في خانة البحث": "Pick a category at the top, or type a product name in the search box",
    "دوس ": "Tap ", "على أي منتج، واستخدم ": "on any product, and use ", "عشان تزوّد أو تقلل الكمية": "to change the quantity",
    "، واستخدم ": ", and use ", "عشان تغيّر الكمية": "to change the quantity", " و ": " and ",
    "لما تخلص، دوس على زرار ": "When you're done, tap the ", " اللي تحت": " button below", "دوس على زرار ": "Tap the ",
    " اللي تحت وراجع طلبك": " button below and review your order", "راجع طلبك ودوس ": "Review your order and tap ",
    "اكتب اسمك ورقمك وعنوانك بالتفصيل": "Enter your name, number and full address",
    " واكتب اسمك ورقمك وعنوانك": " and enter your name, number and address",
    ".. هيفتح واتساب والطلب مكتوب، دوس ": " — WhatsApp opens with your order written, tap ", " وخلاص": " and you're done",
    ".. الطلب بيوصل للمحل على طول": " — the order reaches the store instantly",
    "تقدر تتابع طلبك في أي وقت من زرار ": "Track your order anytime from the ", " اللي فوق.. هتشوف هو اتأكد ولا بيتجهز ولا مع الطيار": " button at the top — see if it's confirmed, being prepared or on its way",
    "• المنتجات اللي مكتوب عليها ": "• Products marked ", " مش متاحة دلوقتي.": " aren't available right now.",
    "• المنتجات اللي عليها ": "• Products marked ", " سعرها مخفّض.": " are discounted.", "• سلتك بتتحفظ حتى لو قفلت الصفحة.": "• Your cart is saved even if you close the page.",
    "• بياناتك بتتحفظ على موبايلك عشان المرة الجاية ما تكتبهاش تاني.": "• Your details are saved on your phone for next time.",
    "• لو اخترت ": "• If you choose ", "، المحل هيكلمك يقولك على الرقم اللي تحوّل عليه.": ", the store will call you with the number to transfer to.",
    // لوحة التحكم
    "لوحة التحكم": "Dashboard", "لوحة تحكم صاحب المحل": "Store owner dashboard", "لوحة تحكم المحل": "Store dashboard",
    "شغّل الصوت": "Enable sound", "الصوت شغال": "Sound on", "الكاشير": "Cashier", "المتجر": "Store", "الطيار": "Driver",
    "الطلبات": "Orders", "الطيارين": "Drivers", "الحسابات": "Accounts", "الإعدادات": "Settings",
    "الشغالة": "Active", "مفيش طلبات هنا دلوقتي": "No orders here right now", "الطلبات الجديدة هتظهر هنا لوحدها": "New orders will appear here automatically",
    "اختار الطيار": "Choose driver", "تأكيد": "Confirm", "إلغاء": "Cancel", "بدء التجهيز": "Start preparing", "خرج مع الطيار": "Sent with driver",
    "واتساب": "WhatsApp", "طباعة": "Print", "اتسوّى": "Settled", "توصيل": "Delivery", "سبب": "Reason:",
    "اختار الطيار الأول": "Choose a driver first", "اتحدد الطيار": "Driver assigned", "اتشال الطيار": "Driver removed",
    "سبب الإلغاء؟ (اختياري)": "Cancellation reason? (optional)", "سبب المرتجع؟ (مثلاً: الزبون ما ردش)": "Return reason? (e.g. customer didn't answer)",
    "الطلب": "Order", "أهلاً": "Hello", "بخصوص طلبك رقم": "regarding your order #",
    "اقفل الزرار جنب المنتج اللي خلص • عدّل السعر واضغط برّه الخانة عشان يتحفظ.": "Switch off sold-out products • Edit a price and click outside to save.",
    "عدّل السعر أو الكمية واضغط برّه الخانة عشان تتحفظ.": "Edit price or quantity and click outside to save.",
    "منتج جديد": "New product", "المنتج": "Product", "السعر": "Price", "قبل الخصم": "Before discount", "المخزن": "Stock", "متاح؟": "Available?",
    "قرب يخلص": "Low stock", "خلص": "Out of stock", "تعديل منتج": "Edit product", "اسم المنتج *": "Product name *", "السعر *": "Price *",
    "السعر قبل الخصم": "Price before discount", "فاضي = مفيش عرض": "Empty = no offer", "الوحدة": "Unit", "كيلو / علبة / قطعة": "kg / box / piece",
    "الكمية في المخزن": "Quantity in stock", "القسم": "Category", "أيقونة (إيموجي)": "Icon (emoji)", "حفظ": "Save", "اتحفظ": "Saved",
    "حذف المنتج نهائياً؟": "Delete this product permanently?",
    "إضافة طيار": "Add driver", "الاسم": "Name", "رقم الموبايل": "Mobile number", "إضافة": "Add", "حذف": "Delete",
    "معاه دلوقتي": "Currently has", "طلب · عهدة (فلوس معاه):": "orders · Cash in hand:", "استلمت الفلوس": "Cash received",
    "مفيش طيارين.. ضيف واحد من فوق": "No drivers yet — add one above", "اتضاف الطيار": "Driver added", "حذف الطيار؟": "Delete driver?",
    "كل طيار يفتح لينك ": "Each driver opens the ", "صفحة الطيار": "Driver page", " من موبايله ويختار اسمه، وهيلاقي الطلبات اللي معاه.": " link on their phone, picks their name and sees their orders.",
    "الطيار ده معاه طلبات أو فلوس لسه.. سوّي حسابه الأول": "This driver still has orders or cash — settle first",
    "استلمت": "Received", "اتسوّى حساب": "Settled account of",
    "النهاردة": "Today", "امبارح": "Yesterday", "آخر 7 أيام": "Last 7 days", "آخر 30 يوم": "Last 30 days",
    "إجمالي المبيعات": "Total sales", "مبيعات الأونلاين (اتسلمت)": "Online sales (delivered)", "طلب · منها توصيل": "orders · incl. delivery",
    "مبيعات المحل (الكاشير)": "In-store sales (cashier)", "فاتورة": "receipts", "طلبات لسه شغالة": "Orders in progress", "(مش محسوبة لسه)": "(not counted yet)",
    "مرتجع / ": "Returned / ", "مش محسوبين في الفلوس": "Not counted in sales",
    "سجّل مبيعات الكاشير (المحل)": "Record in-store (cashier) sales", "اكتب إجمالي اللي اتباع في المحل نفسه آخر اليوم عشان الحساب يبقى كامل.": "Enter the day's total in-store sales so the accounts are complete.",
    "المبلغ": "Amount", "اتسجّل": "Recorded", "حساب الطيارين": "Driver accounts", "سلّم": "Delivered", "حصّل كاش": "Cash collected",
    "\"معاه دلوقتي\" = فلوس كاش حصّلها من الزباين ولسه ما سلّمهاش. لما يسلّمك دوس \"استلمت\".": "\"Currently has\" = cash collected from customers not yet handed over. Tap \"Received\" when they hand it in.",
    "أكتر المنتجات مبيعاً": "Best sellers", "الكمية": "Qty", "لسه مفيش مبيعات في الفترة دي": "No sales in this period yet",
    "منتجات قربت تخلص": "Low-stock products", "كله تمام": "All good",
    "اسم المحل": "Store name", "جملة تحت الاسم": "Tagline", "لوجو (إيموجي)": "Logo (emoji)", "رقم واتساب المحل": "Store WhatsApp number",
    "بالصيغة الدولية: 2010xxxxxxxx": "International format: 2010xxxxxxxx", "مواعيد العمل": "Opening hours", "مصاريف التوصيل": "Delivery fee",
    "0 = مفيش": "0 = none", "تنبيه لما المخزن يقل عن": "Low-stock alert below", "نص العرض اللي فوق": "Offer banner text",
    "سيبه فاضي لو مفيش عرض": "Leave empty for no offer", "حفظ الإعدادات": "Save settings", "اتحفظت الإعدادات": "Settings saved",
    "للتجربة والعرض على العملاء": "For testing & client demos", "اعمل طلبات وهمية عشان تشوف النظام شغال.": "Create sample orders to see the system in action.",
    "اعمل 3 طلبات تجريبية": "Create 3 sample orders", "مسح كل البيانات والبدء من جديد": "Reset all data",
    "هيتمسح كل الطلبات والتعديلات وترجع البيانات الأصلية. متأكد؟": "All orders and changes will be erased. Are you sure?",
    "اتمسح كل حاجة": "Everything was reset", "اتعمل": "Created", "طلب.. روح على تاب الطلبات": "orders — check the Orders tab",
    "وصل": "Received", "طلب جديد!": "new order(s)!",
    "إزاي تستخدم لوحة التحكم؟": "How to use the dashboard",
    "أول ما تفتح الصفحة دوس ": "When you open the page, tap ", " عشان يرن لما يجي طلب جديد": " so it rings when a new order arrives",
    "الطلب الجديد بيظهر ": "New orders appear ", "باللون الأحمر": "highlighted in red", ". دوس ": ". Tap ", " لو هتنفذه، أو ": " to accept it, or ", " لو مش هينفع": " if you can't",
    " وإنت بتجهز الطلب": " while you prepare the order", "اختار ": "Choose ", "من القايمة، ولما يمشي دوس ": "from the list, and when they leave tap ",
    "الطيار هو اللي بيدوس ": "The driver taps ", " من موبايله لما يسلّم.. وساعتها بس الفلوس بتتحسب": " on their phone after delivery — only then is the money counted",
    "لو الزبون ما استلمش، الطيار بيدوس ": "If the customer doesn't accept it, the driver taps ", "، والطلب ": ", and the order is ", "ما بيتحسبش": "not counted", " في الفلوس": " in sales",
    "• اقفل الزرار جنب أي منتج ": "• Switch off any product that is ", "، فالزبون ما يقدرش يطلبه.": ", so customers can't order it.",
    "• غيّر السعر واكتب \"السعر قبل الخصم\" لو عاوز تعمله ": "• Change the price and fill \"Price before discount\" to make it an ",
    "الطيارين و ": "Drivers & ", "• ضيف الطيارين بالاسم والرقم. كل طيار يفتح صفحة ": "• Add drivers by name and number. Each driver opens the ",
    " من موبايله ويختار اسمه.": " page on their phone and picks their name.", "• في ": "• In ",
    " هتلاقي فلوس الأونلاين لوحدها وفلوس المحل لوحدها، والمبلغ اللي مع كل طيار.": " you'll see online and in-store money separately, plus the cash each driver holds.",
    "• آخر اليوم الطيار يسلّمك الفلوس، دوس ": "• At the end of the day the driver hands you the cash — tap ", " قدام اسمه.": " next to their name.",
    "الكاشير والمخزن": "Cashier & stock", " فوق عشان تبيع للزباين اللي في المحل.. البيع بيتحسب لوحده وبيتخصم من المخزن.": " at the top to sell to walk-in customers — sales are recorded and deducted from stock automatically.",
    "• في المنتجات تقدر تضيف منتج جديد وتعدّل الكمية. المنتج اللي قرب يخلص بيظهر ": "• In Products you can add items and edit stock. Low-stock items show ", "بالأحمر": "in red",
    "• دوس ": "• Tap ",
    // الطيار
    "اختار اسمك": "Choose your name", "اختار اسمك من فوق عشان تشوف طلباتك": "Choose your name above to see your orders",
    "الفلوس اللي معاك": "Cash in hand", "طلبات معاك": "Your orders", "سلّمت النهاردة": "Delivered today",
    "لسه في المحل": "Still at the store", "قطعة)": "items)", "حصّل من الزبون": "Collect from customer", "مدفوع تحويل": "Paid by transfer",
    "ما تاخدش فلوس": "Don't collect cash", "استلمت ومشيت": "Picked up — on my way", "خدت": "collected",
    "مفيش طلبات معاك دلوقتي": "No orders assigned right now", "أول ما المحل يديلك طلب هيظهر هنا": "Orders assigned to you will appear here",
    "اللي خلصته النهاردة": "Completed today", "بالتوفيق!": "Good luck!", "عاش! الطلب اتسلم": "Great! Order delivered",
    "أكيد سلّمت الطلب": "Confirm you delivered order", "وخدت": "and collected", "ليه الطلب رجع؟ (مثلاً: الزبون ما ردش / رفض يستلم)": "Why was it returned? (e.g. no answer / refused)",
    "اتسجل مرتجع.. رجّع الحاجة للمحل": "Marked as returned — bring the items back to the store", "بدون سبب": "No reason", "جالك طلب جديد!": "You have a new order!",
    "إزاي تستخدم صفحة الطيار؟": "How to use the driver page",
    " من القايمة اللي فوق (مرة واحدة بس، الموبايل هيفتكره)": " from the list at the top (only once — your phone remembers)",
    "الطلبات اللي المحل اداهالك هتظهر هنا لوحدها": "Orders the store assigns to you appear here automatically",
    "لما تاخد الطلب من المحل وتمشي، دوس ": "When you pick up the order and leave, tap ", "على ": "on ", "العنوان": "the address",
    " يفتحلك الخريطة، ودوس على ": " to open the map, and tap ", "الرقم": "the number", " عشان تتصل بالزبون": " to call the customer",
    "لما تسلّم الطلب وتاخد الفلوس دوس ": "After delivering and collecting payment, tap ",
    "لو الزبون ما استلمش أو ما ردش دوس ": "If the customer doesn't accept or answer, tap ", " واكتب السبب، وارجع الحاجة للمحل": ", write the reason and return the items",
    "الفلوس": "Money", "• فوق هتلاقي ": "• At the top you'll find ", " = الكاش اللي حصّلته ولسه ما سلّمتوش للمحل.": " = cash you collected and haven't handed over yet.",
    "• الطلب المكتوب عليه ": "• Orders marked ", " الزبون دافعه خلاص، ما تاخدش منه فلوس.": " are already paid — don't collect cash.",
    "• آخر الوردية سلّم الفلوس لصاحب المحل وهو هيسجّل إنه استلمها.": "• At the end of your shift, hand the cash to the owner, who will record it.",
    // الكاشير
    "اكتب اسم المنتج...": "Type a product name...", "الفاتورة": "Receipt", "مسح": "Clear", "خصم": "Discount", "الزبون دفع": "Customer paid",
    "إتمام البيع": "Complete sale", "آخر الفواتير": "Recent receipts", "متاح:": "Stock:", "مفيش منتجات": "No products",
    "دوس على أي منتج عشان يتضاف": "Tap any product to add it", "المطلوب": "Amount due", "الباقي للزبون:": "Change due:", "الباقي:": "Change:",
    "ناقص": "Short by", "المبلغ المدفوع أقل من المطلوب": "Amount paid is less than the total", "اتباع بـ": "Sold for", "— فاتورة": "— receipt",
    "اطبع الفاتورة": "Print receipt", "فاتورة جديدة": "New sale", "لسه مفيش فواتير النهاردة": "No receipts yet today", "النهاردة:": "Today:",
    "إزاي تستخدم الكاشير؟": "How to use the cashier",
    "دوس على المنتج اللي الزبون عاوزه.. كل دوسة بتزوّد واحد": "Tap the product the customer wants — each tap adds one",
    "تقدر تدوّر بالاسم من خانة البحث، أو تختار القسم": "Search by name, or pick a category",
    "في الفاتورة على الجنب استخدم ": "In the receipt panel use ", " لتعديل الكمية": " to adjust quantity", "لو فيه خصم اكتبه في خانة ": "For a discount, enter it in the ",
    "اكتب المبلغ اللي الزبون دفعه، وهيحسبلك ": "Enter the amount the customer paid and it calculates the ", "الباقي": "change", " لوحده": " automatically",
    ".. وتقدر تطبع الفاتورة": " — and you can print the receipt", "• كل بيعة بتتخصم من ": "• Every sale is deducted from ", "، وبتتحسب في ": ", and counted in ",
    "مبيعات المحل": "In-store sales", " في الحسابات.": " in Accounts.", "• الرقم الصغير تحت كل منتج هو الكمية الموجودة. لو ": "• The small number under each product is the stock. If it's ",
    "أحمر": "red", " يبقى قرب يخلص.": ", it's running low.", "فاتورة رقم": "Receipt #", "العميل:": "Customer:", "العنوان:": "Address:",
    "المنتجات:": "Products:", "التوصيل:": "Delivery:", "خصم:": "Discount:", "الإجمالي:": "Total:", "الدفع:": "Payment:", "شكراً لزيارتكم": "Thank you for shopping with us",
    "\"أضف للسلة\"": "\"Add to cart\"", "كمّل الطلب": "Continue", "إرسال": "Send", "منتج": "Product",
    " لوحدها، وبتتحسب في ": " automatically, and counted in ", "أحمد": "Ahmed", "محمود": "Mahmoud",
    "لوجو المحل": "Store logo", "ارفع لوجو": "Upload logo", "شيله": "Remove", "اللوجو اترفع": "Logo uploaded",
    "صوّر المنتج على خلفية فاتحة عشان يبان أحلى": "Photograph products on a light background for the best look",
    "حدد مكانك بالظبط على الخريطة": "Pin your exact location on the map", "حرّك الخريطة لحد ما الدبوس ييجي على بيتك بالظبط": "Move the map until the pin is exactly on your home",
    "تأكيد المكان": "Confirm location", "أو دوس على الخريطة مكان بيتك": "or tap your home on the map", "ملاحظات الزبون يقدر يختارها (اختياري)": "Customer notes options (optional)",
    "كل ملاحظة في سطر · بتظهر للزبون كاختيارات (زي \"من غير بصل\") · سيبها فاضية لو الصنف ده مالوش ملاحظات": "One note per line · shown to customers as options (like \"no onions\") · leave empty if none",
    "حط الماوس على أي طبق.. وشوف الدخان طالع منه سخن": "Hover over any dish… and watch the steam rise", "تحديد المكان التلقائي بيشتغل بعد رفع الموقع.. حرّك الخريطة بإيدك": "Auto-location works once the site is online — move the map by hand",
    "اسمح للموقع يعرف مكانك": "Allow location access",
    "دوّر على شارع أو منطقة أو مكان معروف...": "Search a street, area or landmark...", "بندوّر...": "Searching...",
    "مفيش نتايج.. جرّب تكتبها بطريقة تانية": "No results — try another spelling", "البحث محتاج إنترنت": "Search needs internet",
    "دوس على الخريطة مكان الفرع بالظبط": "Tap the exact branch location on the map", "فرع زهراء مدينة نصر": "Zahraa Nasr City Branch",
    // ===== الفروع والخريطة والاستلام =====
    "طريقة الاستلام": "Order type", "توصيل للبيت": "Home delivery", "استلام من الفرع": "Pick up from branch", "حدد موقعي": "Use my location",
    "أو دوس على الخريطة مكان بيتك بالظبط": "or tap your exact location on the map", "حدد مكانك علشان نعرف أقرب فرع ومصاريف التوصيل": "Set your location to find the nearest branch and delivery fee",
    "هيوصلك من": "Delivered from", "كم": "km", "للأسف مكانك بره نطاق التوصيل (أقرب فرع على بعد": "Sorry, you're outside our delivery area (nearest branch is",
    "حدد مكانك على الخريطة": "Set your location on the map", "الخريطة": "Map", "بندوّر على مكانك...": "Finding your location...",
    "الجهاز ده مش بيدعم تحديد المكان.. دوس على الخريطة": "This device can't detect location — tap the map", "اسمح للموقع يعرف مكانك، أو دوس على الخريطة مكانك": "Allow location access, or tap your location on the map",
    "تحديد المكان التلقائي بيشتغل بعد رفع الموقع.. دوس على الخريطة مكانك": "Auto-location works once the site is online — tap your location on the map",
    "الخريطة محتاجة إنترنت.. استخدم \"حدد موقعي\"": "The map needs internet — use \"Use my location\"", "الخريطة محتاجة إنترنت": "The map needs internet",
    "من غير مصاريف": "Free", "تفاصيل العنوان (العمارة والدور والشقة) *": "Address details (building, floor, apartment) *", "اكتب العنوان بالتفصيل": "Enter your full address",
    "اختار الفرع اللي هتستلم منه": "Choose the branch to pick up from", "جاهز للاستلام": "Ready for pickup", "الزبون استلم": "Picked up",
    "جاهز.. تعالى استلمه من": "Ready — pick it up from", "استلمته.. بالهنا والشفا": "Picked up — enjoy!", "استلام من": "Pick up from", "افتح الطريق على الخريطة": "Get directions",
    "اتنسخ الكود": "Code copied", "استلام من الفرع:": "Pickup from branch:", "توصيل من": "Delivery from", "(الموقع على الخريطة)": "(location on map)", "ما جاش": "Didn't come",
    "يظهر للزباين": "Visible to customers", "الفروع ونطاق التوصيل": "Branches & delivery area", "إضافة فرع": "Add branch",
    "الفرع": "Branch", "التليفون": "Phone", "بيوصّل لحد (كم)": "Delivers up to (km)", "سعر التوصيل": "Delivery fee", "مفيش فروع.. التوصيل شغال بالمناطق اللي فوق": "No branches — delivery uses the named areas above",
    "مناطق التوصيل بالاسم (بتشتغل بس لو مفيش فروع على الخريطة)": "Named delivery areas (used only if there are no branches on the map)", "كل منطقة في سطر: اسم المنطقة = السعر": "One area per line: Area name = fee",
    "مكان الفرع اتحفظ": "Branch location saved", "الفرع اتضاف.. اكتب اسمه وعنوانه في الجدول": "Branch added — fill in its name and address in the table",
    "دوس على الخريطة مكان الفرع الجديد": "Tap the map where the new branch is", "حذف الفرع ده؟": "Delete this branch?", "افتح الطريق على جوجل ماب": "Open directions in Google Maps", "كم من": "km from",
    "دوس ": "Tap ", "وبعدين دوس على الخريطة مكان الفرع. ": "then tap the map where the branch is. ", "الدايرة": "The circle",
    " حوالين كل فرع هي المسافة اللي بيوصلها.. غيّر المسافة وسعر التوصيل من الجدول، واسحب الفرع على الخريطة لو عاوز تحركه. الزبون هيحدد مكانه وهيتوصله أقرب فرع.": " around each branch is its delivery range — change the range and fee in the table, and drag a branch to move it. Customers set their location and the nearest branch delivers.",
    "الزبون يكتب الكود وهو بيطلب وياخد الخصم. الأكواد ": "Customers enter the code at checkout. Codes are ", "مخفية": "hidden",
    " عن الزباين، إلا اللي تفعّل له \"يظهر للزباين\" (بيظهر في ركن صغير فوق في الموقع).. يعني تقدر تعمل كود توزّعه في الفرع بس.": " from customers unless you turn on \"Visible to customers\" (shown in a small corner tag) — so you can make codes only for in-store customers.",
    "فرع التحرير": "Tahrir Branch", "فرع مدينة نصر": "Nasr City Branch", "فرع الدقي": "Dokki Branch", "فرع وسط البلد": "Downtown Branch", "فرع المعادي": "Maadi Branch",
    "الفرع الرئيسي - السيدة زينب": "Main Branch – Sayeda Zeinab", "فرع شبرا": "Shubra Branch",
    "اختار توصيل (وحدد مكانك على الخريطة) أو استلام من الفرع.. وتابع طلبك لحد ما يوصلك سخن": "Choose delivery (set your location on the map) or branch pickup — then track your order",
    "جرّب تحط الماوس على أي طبق.. بس حاسب، سخن": "Try hovering over any dish… careful, it's hot", "سخن!! ابعد إيدك": "Hot!! Move away",
    "عصير فريش 100%": "100% fresh juice", "بيتعصر": "Squeezed", "وقت ما تطلبه.": "when you order.",
    "فاكهة طازة من غير مية ولا سكر صناعي. اختار عصيرك وظبطه زي ما تحب: الحجم والسكر والإضافات.": "Fresh fruit, no water or artificial sugar. Pick your juice and make it your way: size, sugar and extras.",
    "فاكهة فريش": "fresh fruit", "مية مضافة": "added water", "المنيو": "Menu", "العصير ده خلص النهاردة": "This juice is sold out today", "من غير": "None",
    "دوس على العصير اللي نفسك فيه": "Tap the juice you want", "اختار الحجم (الكوباية بتكبر قدامك) ودرجة السكر": "Choose a size (the cup grows) and sugar level",
    "زوّد آيس كريم أو مكسرات أو عسل وشوفهم في الكوباية": "Add ice cream, nuts or honey and watch them in the cup", "دوس \"ضيفه للسلة\" وكمّل الطلب: توصيل أو استلام من الفرع": "Tap \"Add to cart\" and check out: delivery or branch pickup",
    "كيلو ونص": "1.5 kg", "تلت ارباع كيلو": "0.75 kg", "جرام": "g",
    "تقدر تكتب الكمية بنفسك (مثلاً 1.5 = كيلو ونص) · علامة \"نزل\" يعني السعر أرخص من امبارح": "You can type any amount (e.g. 1.5 kg) · \"Down\" means cheaper than yesterday",
    // ===== النسخ الاستعراضية: الهدوم والسفرة والعصير =====
    "لون العصير": "Juice colour", "لون العصير في البرطمان والكوباية": "Colour of the juice in the jar and cup", "طقم جاهز": "Ready-made look", "خد الطقم": "Get the look", "مقاسك": "Your size", "شوف الضهر": "See the back", "شوف الوش": "See the front", "اسحب المازورة أو دوس على مقاسك": "Slide the tape or tap your size", "ملاحظات": "Notes",
    "دوس على القطعة اللي عجباك واختار لونها": "Tap a piece you like and choose its colour", "اسحب المازورة لحد مقاسك، أو دوس عليه": "Slide the tape measure to your size, or tap it", "دوس \"شوف الضهر\" عشان تشوفها من ورا": "Tap \"See the back\" to view it from behind",
    "عاوز طقم جاهز؟ قلّب في المراية اللي فوق وخده كله مرة واحدة": "Want a full outfit? Browse the mirror at the top and add it all at once", "دوس على الطبق.. الغطا يترفع وتشوف أكلتك": "Tap a dish — the cloche lifts to reveal your meal",
    "العصير ده خلص النهاردة": "This juice is sold out today", "دوس على برطمان العصير اللي نفسك فيه": "Tap the juice jar you want", "الحنفية بتتفتح والكوباية بتتملى.. اختار الحجم والسكر": "The tap opens and fills the cup — choose size and sugar",
    "زوّد آيس كريم أو مكسرات أو عسل وشوفهم في الكوباية": "Add ice cream, nuts or honey and see them in the cup", "دوس \"ضيفه للسلة\" وكمّل الطلب: توصيل أو استلام من الفرع": "Tap \"Add to cart\" and check out: delivery or branch pickup",
    "الزبون يطلب من محلك بضغطة": "Let customers order from your store in a tap", "4 مواقع شغالة وجاهزة للتجربة. الزبون بيختار ويطلب من موبايله، وإنت بتتابع طلباتك وطيارينك وحساباتك من لوحة تحكم واحدة.": "4 working sites to try. Customers choose and order from their phones while you manage orders, drivers and accounts from one dashboard.",
    "هدوم متعلقة بتيكت السعر، والمقاس بتختاره من المازورة. وفيه طقم جاهز على المراية تاخده كله مرة واحدة.": "Clothes on hangers with price tags, sizes picked on a tape measure, and ready-made looks in the mirror.",
    "أطباق مرصوصة على السفرة واسم كل طبق تحته. دوس على الطبق، الغطا يترفع والبخار يطلع.": "Dishes set out on the table with their names below. Tap one and the cloche lifts with a puff of steam.",
    "أسعار النهاردة على السبورة، والخضار في الصناديق. حط اللي يعجبك على الميزان بالكيلو أو بالجرام.": "Today's prices on the board and fresh produce in crates. Put what you like on the scale, by the kilo or gram.",
    "برطمانات عصير على الرف. اختار واحد، والكوباية تتملى من الحنفية بالحجم والسكر اللي تحبهم.": "Juice jars on the shelf. Pick one and the tap fills your cup, with the size and sugar you like.",
    "خيط": "Kheit", "هدوم متفصّلة على مهل": "Clothes made with care", "من 11 الصبح لـ 11 بالليل": "11 AM – 11 PM", "المحل قافل دلوقتي.. بنفتح الساعة 11 الصبح": "We're closed — we open at 11 AM",
    "تيشيرتات وقمصان": "Tees & Shirts", "الشتوي": "Winter", "بناطيل وجيب": "Trousers & Skirts", "فساتين": "Dresses", "أوضة القياس": "Fitting room", "ارجع للمحل": "Back to the store", "المقاس واللون": "Size & colour",
    "اختار وضيف": "Choose & add", "خلصت": "Sold out", "خلص": "Sold out", "خلص النهاردة": "Sold out today", "القطعة دي خلصت": "This piece is sold out", "اسحب القطعة ولفّها وشوف ضهرها": "Drag to turn it around",
    "بنرتّب الحامل..": "Arranging the rail…", "بنفرش السفرة..": "Setting the table…", "السوق بيفتح": "Opening the market", "اختار مقاسك الأول": "Choose your size first", "المقاس": "Size", "اللون": "Colour", "الألوان": "Colours",
    "جرّبه في أوضة القياس": "Try it in the fitting room", "في السلة": "added to cart", "من غير جاكيت": "No jacket", "قلّب وجرّب واحد": "Browse to try one on", "ضيف الطقم كله": "Add the full outfit", "اختار مقاس كل قطعة الأول": "Choose a size for each piece first", "الطقم كله في السلة": "Full outfit added to cart",
    "سكري": "Ecru", "أسود": "Black", "كحلي": "Navy", "لبني": "Light blue", "زيتي": "Olive", "جملي": "Camel", "نبيتي": "Burgundy", "رمادي": "Grey", "بني": "Brown", "طوبي": "Brick", "بيج": "Beige", "جينز غامق": "Dark denim", "جينز فاتح": "Light denim",
    "قطن 240 جرام، قصة واسعة وكتف نازل": "240 gsm cotton, relaxed fit with dropped shoulders", "قطن مغسول، الخطوط منسوجة مش مطبوعة": "Washed cotton with woven stripes", "كتان مغسول خفيف، بجيب وزراير غامقة": "Light washed linen with a pocket and dark buttons",
    "تريكو قطن وصوف، وسط وأكمام مضلّعة": "Cotton-wool knit with ribbed cuffs and hem", "ميلتون مبطّن من جوه، كابيشو دبل وجيب كنجر": "Brushed fleece, double hood and kangaroo pocket", "جبردين قطن، بجيبين على الصدر": "Cotton twill with two chest pockets",
    "جبردين مبطّن، وسط وأكمام مضلّعة": "Lined twill with ribbed cuffs and hem", "صوف مخلوط، ياقة عريضة وطول تحت الركبة": "Wool blend, wide lapels, below the knee", "قصة واسعة بكسرة من قدام ووسط عالي": "Wide leg with a front crease and high waist",
    "دينيم قطن 100%، رجل مستقيمة": "100% cotton denim, straight leg", "كتان بكسرات ناعمة ووسط عالي": "Softly pleated linen with a high waist", "كتان مغسول، وسط محدد وتنورة واسعة": "Washed linen, defined waist, full skirt", "قطعة الموسم": "Piece of the season",
    "اسحب لفوق أو بالجنب وإنت ماشي جنب الحامل": "Scroll or drag to walk along the rail", "دوس على القطعة أو على التيكت بتاعها واختار اللون والمقاس": "Tap a piece or its tag to choose colour and size", "اسحب القطعة يمين وشمال عشان تشوف ضهرها": "Drag a piece sideways to see its back",
    "ادخل أوضة القياس وركّب طقم كامل وضيفه مرة واحدة": "Build a full outfit in the fitting room and add it in one go", "مستعجل؟ دوس \"قايمة\" وشوف كل القطع قدامك": "In a hurry? Tap \"List\" to see every piece",
    "اطلب الطبق ده": "Order this dish", "استوا ويل دن": "Well done", "من غير كول سلو": "No coleslaw", "ثومية على جنب": "Garlic sauce on the side", "عجينة رفيعة": "Thin crust", "مقطعة 8 قطع": "Cut into 8", "من غير زيتون": "No olives", "من غير طحينة": "No tahini", "عيش زيادة": "Extra bread",
    "الدقة على جنب": "Garlic vinegar on the side", "صلصة حارة": "Spicy sauce", "من غير تقلية": "No fried onions", "سخن جداً": "Extra hot", "الصوص على جنب": "Sauce on the side", "من غير خبز محمص": "No croutons", "ملح قليل": "Less salt", "مقرمشة زيادة": "Extra crispy", "حار جداً": "Extra spicy", "قشطة زيادة": "Extra cream", "الشربات على جنب": "Syrup on the side",
    "اسحب لفوق أو بالجنب وعدّي على الأطباق اللي على السفرة": "Scroll or drag to move along the table", "دوس على الطبق.. هيقرب منك ويطلعلك بون المطبخ": "Tap a dish — it comes closer and prints a kitchen ticket", "اختار الحجم والإضافات والملاحظات، وكله بيتكتب في البون بسعره": "Choose size, add-ons and notes — the ticket updates with prices",
    "افتح الشنطة واختار توصيل أو استلام من الفرع": "Open the bag and choose delivery or branch pickup", "مستعجل؟ دوس \"قايمة\" وشوف المنيو كله قدامك": "In a hurry? Tap \"List\" to see the full menu",
    "حطّه على الميزان": "Weigh it", "ادخل السوق واسحب لفوق.. الخضار والفاكهة على يمينك وشمالك": "Enter the market and scroll — produce is on both sides", "دوس على أي قفص أو على السعر في السبورة": "Tap any crate or a price on the board",
    "تقدر تكتب الكمية بنفسك (مثلاً 1.5 = كيلو ونص) · علامة \"نزل\" يعني السعر أرخص من امبارح": "You can type the weight yourself (1.5 = one and a half kilos) · \"Down\" means cheaper than yesterday",
    "الزبون يدخل موقعك كأنه دخل محلك": "Your website, like walking into your store", "4 نماذج شغالة وجاهزة للتجربة. الزبون بيتمشى ويختار ويطلب، وإنت بتتابع طلباتك وطيارينك وحساباتك من لوحة تحكم واحدة.": "4 working demos to try. Customers walk around, choose and order while you manage orders, drivers and accounts from one dashboard.",
    "محل هدوم": "Clothing store", "مطعم": "Restaurant", "عصاير": "Juice bar", "امشي جنب حامل الهدوم، واختار اللون والمقاس من تيكت القطعة، وادخل أوضة القياس وركّب طقم كامل.": "Walk along the rail, choose colour and size on the tag, then build an outfit in the fitting room.",
    "اقعد على السفرة والأطباق قدامك واسم كل طبق تحته. اختار طبقك، وطلبك بيتكتب في بون المطبخ.": "Take a seat with the dishes laid out and named in front of you. Pick one and your order is written on the kitchen ticket.",
    "اتمشى في السوق والأقفاص على يمينك وشمالك، وحط اللي يعجبك على الميزان بالكيلو أو بالجرام.": "Walk through the market with crates on both sides and weigh what you like, by the kilo or gram.",
    "شكل القطعة": "Garment shape", "لو رفعت صورة بخلفية بيضا، هي اللي هتتعلق على الشماعة (واختار هنا أقرب شكل ليها)": "If you upload a photo on a white background, that photo goes on the hanger (pick the closest shape here)",
    "النقشة": "Pattern", "سادة": "Plain", "مقلّم": "Striped", "اسم اللون": "Colour name", "ضيف اللون": "Add colour", "كل لون في سطر · اختار اللون من المربع واكتب اسمه ودوس \"ضيف اللون\"": "One colour per line · pick a colour, type its name and tap \"Add colour\"",
    "لو كل المقاسات بنفس السعر اكتب المقاس بس (S أو M)": "if all sizes cost the same, just type the size (S or M)", "اكتب اسم اللون الأول": "Type the colour name first",
    "تيشيرت": "T-shirt", "قميص": "Shirt", "بلوفر": "Sweater", "هودي": "Hoodie", "قميص جاكيت": "Overshirt", "جاكيت": "Jacket", "بالطو": "Coat", "فستان": "Dress", "بنطلون واسع": "Wide trousers", "بنطلون جينز": "Jeans", "جيبة": "Skirt",
    "تيشيرت قطن تقيل": "Heavy Cotton Tee", "تيشيرت مقلّم": "Striped Tee", "قميص كتان": "Linen Shirt", "بلوفر تريكو": "Knit Sweater", "هودي سادة": "Plain Hoodie", "جاكيت قصير": "Short Jacket", "بالطو صوف": "Wool Coat", "جينز مستقيم": "Straight Jeans", "جيبة كلوش": "A-line Skirt", "فستان كتان": "Linen Dress",
    // ===== النسخ الاستعراضية: مشترك =====
    "سلتك": "Your cart", "سلتك فاضية": "Your cart is empty", "ضيف حاجة حلوة الأول": "Add something tasty first", "المجموع": "Subtotal",
    "الشارع - رقم العمارة - الدور - الشقة": "Street – building – floor – apartment", "أي حاجة عاوز تقولها للمحل": "Anything you'd like to tell the store",
    "حوّل على رقم": "Transfer to", "وابعت صورة التحويل على واتساب المحل": "and send the receipt to the store's WhatsApp",
    "طلبك وصل للمحل!": "Your order was received!", "رقم الطلب": "Order", "تقييمك:": "Your rating:", "كود": "Code", "إزاي تطلب؟": "How to order",
    "شنطتك": "Your bag", "المطبخ قافل دلوقتي.. بنفتح الساعة 12 الضهر": "The kitchen is closed — we open at 12 PM",
    "إحنا قافلين دلوقتي.. بنفتح الساعة 10 الصبح": "We're closed — we open at 10 AM", "المحل قافل دلوقتي.. بنفتح 7 الصبح": "The store is closed — we open at 7 AM",
    // المطعم
    "جريل هاوس": "Grill House", "مشويات وبرجر على الفحم": "Charcoal grills & burgers", "من 12 الضهر لـ 2 بالليل": "12 PM – 2 AM",
    "مشويات على الفحم · من 12 الضهر لـ 2 بالليل": "Charcoal grills · 12 PM – 2 AM", "طعم النار": "The taste of fire", "على باب بيتك": "at your door",
    "لحمة بلدي، فحم طبيعي، وصوصات من مطبخنا. اطلب دلوقتي ويوصلك سخن في 30 دقيقة.": "Local beef, natural charcoal and sauces from our kitchen. Order now — it arrives hot in 30 minutes.",
    "شوف المنيو": "See the menu", "تقييم الزباين": "Customer rating", "دقيقة توصيل": "min delivery", "صنف على الفحم": "charcoal dishes",
    "كل المنيو": "Full menu", "برجر وساندوتشات": "Burgers & Sandwiches", "أطباق رئيسية": "Main Dishes", "سلطات ومقبلات": "Salads & Sides", "حلويات": "Desserts", "بيتزا": "Pizza",
    "تبدأ من": "from", "اختار الحجم": "Choose size", "إضافات": "Add-ons", "(اختياري)": "(optional)", "ملاحظة للمطبخ": "Note for the kitchen",
    "من غير بصل": "No onions", "حار": "Spicy", "صوص زيادة": "Extra sauce", "من غير مخلل": "No pickles", "أضف للشنطة": "Add to bag", "في الشنطة": "added to bag",
    "الصنف ده خلص النهاردة": "This item is sold out today", "فحم طبيعي": "Natural charcoal", "كل حاجة بتتشوي قدامك على الفحم": "Everything is grilled on charcoal",
    "30 دقيقة": "30 minutes", "من المطبخ لباب بيتك وهو سخن": "From our kitchen to your door, hot", "تتبع طلبك": "Track your order", "اعرف طلبك فين لحظة بلحظة": "Know where your order is, live",
    "خصم 15% على البيتزا طول الأسبوع": "15% off pizza all week", "مشوي على الفحم قدامك": "Grilled on charcoal", "شارع الجمهورية": "El Gomhoreya St.",
    "الأكثر طلباً": "Best seller", "جديد": "New", "سخنة": "Hot", "سبيشال": "Special",
    "برجر الفحم الكلاسيك": "Classic Charcoal Burger", "كرسبي تشيكن": "Crispy Chicken", "شاورما فراخ": "Chicken Shawarma", "بيتزا مارجريتا": "Margherita Pizza",
    "فرخة مشوية على الفحم": "Charcoal Grilled Chicken", "كشري مصري": "Egyptian Koshari", "مكرونة بشاميل": "Pasta Béchamel", "سلطة سيزر": "Caesar Salad",
    "بطاطس محمرة": "French Fries", "أجنحة باربيكيو": "BBQ Wings", "كنافة بالقشطة": "Kunafa with Cream", "تشيز كيك فراولة": "Strawberry Cheesecake",
    "سنجل": "Single", "دبل": "Double", "سندوتش": "Sandwich", "وجبة بالبطاطس": "Meal with fries", "صغير": "Small", "وسط": "Medium", "كبير": "Large",
    "نص فرخة": "Half chicken", "فرخة كاملة": "Whole chicken", "طاجن صغير": "Small tray", "طاجن كبير": "Large tray", "طبق": "Plate", "6 قطع": "6 pcs", "12 قطعة": "12 pcs",
    "جبنة شيدر": "Cheddar", "بيكون بيف": "Beef bacon", "هالبينو": "Jalapeño", "صوص سبيشال": "Special sauce", "صوص رانش": "Ranch sauce", "ثومية زيادة": "Extra garlic sauce",
    "مخلل زيادة": "Extra pickles", "جبنة موتزاريلا": "Mozzarella", "موتزاريلا زيادة": "Extra mozzarella", "زيتون": "Olives", "مشروم": "Mushrooms", "رز بسمتي": "Basmati rice",
    "طحينة": "Tahini", "تقلية زيادة": "Extra fried onions", "صلصة زيادة": "Extra sauce", "دقة زيادة": "Extra garlic vinegar", "فراخ جريل": "Grilled chicken",
    "بارميزان زيادة": "Extra parmesan", "جبنة سايحة": "Melted cheese", "صوص باربيكيو": "BBQ sauce", "صوص حار": "Hot sauce", "مكسرات": "Nuts", "آيس كريم": "Ice cream",
    "لحمة بلدي 150 جرام مشوية على الفحم، خس، طماطم، مخلل وصوص البيت": "150g local beef grilled on charcoal, lettuce, tomato, pickles & house sauce",
    "صدور فراخ متبلة ومقرمشة مع كول سلو وصوص الثوم": "Crispy marinated chicken breast with coleslaw & garlic sauce",
    "شاورما فراخ على الصاج مع ثومية ومخلل": "Chicken shawarma on saj bread with garlic sauce & pickles",
    "عجينة إيطالي مخمرة 24 ساعة، صلصة طماطم، موتزاريلا وريحان": "24-hour Italian dough, tomato sauce, mozzarella & basil",
    "متبلة بخلطة البيت ومشوية على الفحم، معاها سلطة وعيش": "House-marinated and charcoal grilled, with salad & bread",
    "رز وعدس ومكرونة وحمص وتقلية مقرمشة وصلصة البيت": "Rice, lentils, pasta, chickpeas, crispy onions & house sauce",
    "مكرونة باللحمة المفرومة وصوص البشاميل في الفرن": "Baked pasta with minced beef & béchamel", "خس روماني، خبز محمص، بارميزان وصوص سيزر": "Romaine, croutons, parmesan & Caesar dressing",
    "بطاطس طازة مقرمشة بالملح والبابريكا": "Fresh crispy fries with salt & paprika", "أجنحة متبلة ومشوية بصوص الباربيكيو المدخن": "Marinated wings with smoky BBQ sauce",
    "كنافة سخنة بالقشطة والشربات": "Warm kunafa with cream & syrup", "تشيز كيك كريمي بصوص الفراولة": "Creamy cheesecake with strawberry sauce",
    "اختار الأكلة اللي نفسك فيها من المنيو": "Pick what you're craving from the menu", "اختار الحجم والإضافات، واكتب ملاحظتك للمطبخ (زي \"من غير بصل\")": "Choose size and add-ons, and add a note for the kitchen (like \"no onions\")",
    "دوس \"أضف للشنطة\".. وكمّل من زرار الشنطة اللي فوق": "Tap \"Add to bag\" — then continue from the bag button at the top", "اكتب عنوانك وأكّد.. وتابع طلبك لحد ما يوصلك سخن": "Enter your address and confirm — then track it until it arrives hot",
    "جرّب كود": "Try code", "لخصم 20% على الطلبات فوق 200 ج": "for 20% off orders over 200 EGP",
    // العصاير
    "فريش بار": "Fresh Bar", "عصير فريش بيتعصر قدامك": "Fresh juice squeezed in front of you", "من 10 الصبح لـ 2 بالليل": "10 AM – 2 AM",
    "اشتري 2 كبير واخد خصم 20% بكود FRESH20": "Buy 2 large and get 20% off with code FRESH20", "الحجم": "Size", "السكر": "Sugar", "زوّد عليه": "Add extras", "ضيفه للسلة": "Add to cart",
    "من غير سكر": "No sugar", "سكر قليل": "Less sugar", "سكر عادي": "Normal sugar", "سكر زيادة": "Extra sugar", "قليل": "Less", "عادي": "Normal", "زيادة": "Extra",
    "مودك": "your mood", " النهاردة": " today", "فريش": "Fresh", "كوكتيلات": "Cocktails", "ميلك شيك": "Milkshakes", "سموذي": "Smoothies",
    "مانجا": "Mango", "برتقال": "Orange", "فراولة": "Strawberry", "جوافة": "Guava", "ليمون نعناع": "Lemon Mint", "بطيخ": "Watermelon", "كوكتيل فواكه": "Fruit Cocktail",
    "أفوكادو بالعسل": "Avocado & Honey", "ميلك شيك شوكولاتة": "Chocolate Shake", "ميلك شيك فانيليا": "Vanilla Shake", "سموذي توت": "Berry Smoothie", "سموذي موز وتمر": "Banana Date Smoothie",
    "عسل": "Honey", "قشطة": "Cream", "جنزبيل": "Ginger", "زنجبيل": "Ginger", "كوباية": "cup",
    "مانجا عويس سكري متعصرة طازة": "Sweet Ewais mango, freshly squeezed", "برتقال بلدي فريش 100% من غير مية": "100% fresh local orange, no water added", "فراولة طازة باللبن أو من غيره": "Fresh strawberry, with or without milk",
    "جوافة بلدي ناعمة وسقعة": "Smooth, chilled local guava", "ليمون فريش بالنعناع والتلج المجروش": "Fresh lemon with mint & crushed ice", "بطيخ سقع ومنعش في الحر": "Chilled, refreshing watermelon",
    "مانجا وفراولة وموز وجوافة طبقات": "Layers of mango, strawberry, banana & guava", "أفوكادو كريمي بالعسل والمكسرات": "Creamy avocado with honey & nuts",
    "آيس كريم شوكولاتة ولبن وصوص شوكولاتة": "Chocolate ice cream, milk & chocolate sauce", "آيس كريم فانيليا ولبن كامل الدسم": "Vanilla ice cream & full-cream milk",
    "توت مشكل وزبادي وعسل": "Mixed berries, yogurt & honey", "موز وتمر ولبن.. وجبة كاملة": "Banana, dates & milk — a full meal",
    "قلّب بين العصاير بالأسهم أو اسحب الكوباية يمين وشمال": "Browse juices with the arrows or swipe the cup left and right", "اختار الحجم.. الكوباية بتكبر قدامك": "Choose a size — the cup grows in front of you",
    "اختار السكر وزوّد آيس كريم أو مكسرات وشوفهم بينزلوا في الكوباية": "Choose sugar and add ice cream or nuts — watch them drop into the cup", "دوس \"ضيفه للسلة\" وكمّل الطلب من السلة": "Tap \"Add to cart\" and check out from the cart",
    "بيديك خصم 20% على الطلبات فوق 80 ج": "gives 20% off orders over 80 EGP",
    // الخضار
    "فكهاني الخير": "Al Khair Greengrocer", "خضار وفاكهة طازة من الغيط لبيتك": "Fresh fruit & veg from the farm to your home", "من 7 الصبح لـ 12 بالليل": "7 AM – 12 AM",
    "أسعار النهاردة": "Today's prices", "طازة من": "Fresh from", "الغيط": "the farm", "لباب بيتك": "to your door",
    "اختار اللي محتاجه بالكيلو أو بالربع.. حطه على الميزان وشوف سعره قدامك.": "Buy by the kilo or quarter — put it on the scale and see the price instantly.",
    "يلا نتسوق": "Let's shop", "بيتجاب كل يوم الفجر": "Delivered fresh every dawn", "وزن مظبوط": "Accurate weight", "خضار": "Vegetables", "فاكهة": "Fruits",
    "الكيلو": "per kg", "نزل": "Down", "طلع": "Up", "زي امبارح": "Same", "الكيلو بـ": "Price per kg:", "ربع": "Quarter", "نص كيلو": "Half kg", "2 كيلو": "2 kg", "3 كيلو": "3 kg", "5 كيلو": "5 kg",
    "ربع كيلو": "Quarter kg", "تلت ارباع": "Three quarters", "الحساب": "Total", "حطّه في الشنطة": "Put it in the bag", "الطماطم نزلت النهاردة! والفراولة عليها خصم 10%": "Tomatoes are cheaper today! And 10% off strawberries",
    "طماطم": "Tomatoes", "خيار": "Cucumbers", "بطاطس": "Potatoes", "بصل": "Onions", "جزر": "Carrots", "فلفل رومي": "Bell peppers", "باذنجان": "Eggplant", "كوسة": "Zucchini",
    "ليمون": "Lemons", "توم": "Garlic", "موز": "Bananas", "تفاح": "Apples", "عنب": "Grapes", "رمان": "Pomegranate", "بلدي": "Local", "مستورد": "Imported", "صيني": "Chinese",
    "طماطم بلدي حمرا ومستوية": "Ripe red local tomatoes", "خيار بلدي صغير ومقرمش": "Small crunchy local cucumbers", "بطاطس تحمير وطبيخ": "Potatoes for frying and cooking",
    "بصل أحمر بلدي": "Local red onions", "جزر طازة بالعرش": "Fresh carrots with tops", "فلفل رومي أخضر كبير": "Large green bell peppers", "باذنجان رومي للمسقعة": "Eggplant for moussaka",
    "كوسة صغيرة للمحشي": "Small zucchini for stuffing", "ليمون بنزهير مليان عصير": "Juicy lemons", "توم بلدي ريحته حلوة": "Fragrant garlic", "موز بلدي مستوي": "Ripe local bananas",
    "تفاح أحمر سكري": "Sweet red apples", "برتقال أبو سرة للعصير والأكل": "Navel oranges for juice and eating", "فراولة طازة من الغيط": "Fresh strawberries from the farm",
    "مانجا عويس سكري": "Sweet Ewais mangoes", "عنب بناتي من غير بذر": "Seedless grapes", "جوافة بلدي ريحتها فواحة": "Fragrant local guava", "رمان منفلوطي": "Manfalouty pomegranate",
    "دوس على أي صندوق أو على السعر في السبورة": "Tap any crate or a price on the board", "المنتج بينزل على الميزان.. اختار ربع أو نص أو كيلو أو أكتر، وشوف المؤشر بيتحرك والحساب بيتحسب": "It drops onto the scale — choose a quarter, half, a kilo or more and watch the needle and total move",
    "دوس \"حطّه في الشنطة\".. والشنطة تحت فيها طلبك": "Tap \"Put it in the bag\" — your bag is at the bottom", "افتح الشنطة وكمّل الطلب بعنوانك": "Open the bag and check out with your address",
    "السهم الأخضر \"نزل\" يعني السعر أرخص من امبارح": "The green \"Down\" tag means cheaper than yesterday", "خصم 15% فوق 150 ج": "15% off over 150 EGP",
    // الصفحة الرئيسية
    "مواقع المحلات": "Store Websites", "مواقع وأنظمة طلبات للمحلات": "Websites & ordering systems for stores", "محلك يستاهل": "Your store deserves", "موقع يبهر": "a stunning website", "زباينه": "for its customers",
    "3 نماذج حقيقية شغالة.. الزبون يطلب، الطلب يوصل لوحة التحكم بصوت، الطيار يستلم من موبايله، وإنت تعرف حساباتك بالمليم.": "3 real working demos — customers order, the dashboard rings, drivers pick up from their phones, and you know every pound.",
    "مطاعم وكافيهات": "Restaurants & cafés", "منيو ليلي فخم بشرار نار.. الطبق بيطير ويلف قدامك لما تختاره.": "A luxurious night-time menu with flying embers — the plate flies and spins when you pick it.",
    "أحجام وإضافات وملاحظات للمطبخ (\"من غير بصل\")": "Sizes, add-ons and kitchen notes (\"no onions\")", "الأكل بيطير لشنطة الدليفري": "Food flies into the delivery bag", "تتبع الطلب لحظة بلحظة": "Live order tracking",
    "افتح الموقع": "Open website", "محلات عصير": "Juice bars", "الكوباية بتتملى قدامك، والموقع كله بيتلوّن بلون العصير اللي تختاره.": "The cup fills up before your eyes, and the whole site takes the color of your juice.",
    "الكوباية بتكبر مع الحجم": "The cup grows with the size", "الآيس كريم والمكسرات بينزلوا جوه الكوباية": "Ice cream and nuts drop into the cup", "درجة السكر لكل عصير": "Sugar level for each juice",
    "خضار وفاكهة": "Fruit & vegetables", "سوق شعبي حقيقي: تندة، سبورة أسعار، صناديق خشب، وميزان بيوزن قدامك.": "A real market feel: awning, price board, wooden crates and a scale that weighs in front of you.",
    "البيع بالربع والنص والكيلو": "Sell by quarter, half and kilo", "سهم \"نزل / طلع\" مقارنة بسعر امبارح": "\"Down / Up\" tags vs. yesterday's price", "المنتج بينزل على الميزان والمؤشر بيتحرك": "Produce drops onto the scale and the needle moves",
    "النسخ الأساسية (سوبر ماركت):": "Base editions (supermarket):", "بسيطة": "Basic", "متوسطة": "Standard", "كاملة": "Complete",
    "الأحجام (اختياري)": "Sizes (optional)", "كل حجم في سطر · لو فيه أحجام، السعر بيتاخد منها": "One size per line · if set, prices come from sizes",
    "الإضافات (اختياري)": "Add-ons (optional)", "كل إضافة في سطر بسعرها": "One add-on per line with its price",
    // ===== التصميم الجديد =====
    "عرض خاص": "Special offer", "اطلب دلوقتي": "Order now", "عروض النهاردة": "Today's offers", "شوف الكل": "See all", "عرض السلة": "View cart",
    "الرئيسية": "Home", "مساعدة": "Help", "نتائج البحث عن": "Results for", "كل العروض": "All offers",
    // ===== المميزات الجديدة =====
    "عرض الأسبوع: خصومات لحد 20% على الألبان والمنظفات": "Weekly offer: up to 20% off dairy & cleaning products",
    "المحل مقفول دلوقتي.. تقدر تطلب من الساعة 8 الصبح": "The store is closed now — you can order from 8 AM", "المحل مقفول دلوقتي": "The store is closed now",
    "وسط البلد": "Downtown", "الحي الأول": "District 1", "الحي التاني": "District 2", "وسط البلد = 10": "Downtown = 10",
    "خروج": "Log out", "ادخل الباسورد": "Enter password", "للتجربة: الباسورد": "Demo password:", "دخول": "Log in", "الباسورد غلط": "Wrong password",
    // المتجر
    "ترتيب: المميز الأول": "Sort: featured first", "السعر: من الأقل": "Price: low to high", "السعر: من الأعلى": "Price: high to low", "أكبر خصم": "Biggest discount",
    "منتج": "products", "منتج)": "items)", "التوصيل من": "Delivery from", "العرض لحد": "Offer ends", "غير متاح دلوقتي": "Unavailable right now",
    "يتباع بالـنص": "sold by the half", "يتباع بالـربع": "sold by the quarter", "بالـ": "by ",
    "المنطقة *": "Area *", "اختار منطقتك": "Choose your area", "وقت التوصيل": "Delivery time", "في أسرع وقت": "As soon as possible", "أحدد معاد": "Schedule",
    "كود خصم (لو معاك)": "Discount code (if you have one)", "مثلاً: WELCOME10": "e.g. WELCOME10", "تطبيق": "Apply",
    "وفّرت من العروض": "You saved on offers", "كود الخصم": "Discount code", "مصاريف التوصيل بتتحسب في الخطوة الجاية حسب منطقتك": "Delivery fee is calculated in the next step based on your area",
    "حوّل على رقم": "Transfer to", "(إنستاباي أو فودافون كاش) وابعت صورة التحويل على واتساب المحل": "(InstaPay or Vodafone Cash) and send the receipt to the store's WhatsApp",
    "اتطبق خصم": "Discount applied:", "وفّرت": "you saved", "الكود ده مش صحيح": "Invalid code", "الكود ده انتهى": "This code has expired", "الكود ده لطلبات فوق": "This code is for orders over",
    "اختار معاد التوصيل": "Choose a delivery time", "الكود مش صحيح": "Invalid code",
    "المحل عدّل في طلبك (ممكن منتج كان خلص)": "The store edited your order (an item may have run out)", "قيّم طلبك": "Rate your order", "رأيك (اختياري)": "Your feedback (optional)",
    "تقييمك:": "Your rating:", "اطلب نفس الطلب تاني": "Order the same again", "شكراً على تقييمك": "Thanks for your rating", "اتضاف الطلب للسلة": "Order added to cart", "منتج مش متاح": "items unavailable",
    "دوس على صورة أي منتج عشان تشوف تفاصيله": "Tap any product photo to see its details", " واكتب اسمك ورقمك ومنطقتك وعنوانك": " and enter your name, number, area and address",
    "تابع طلبك من زرار ": "Track your order from the ", " اللي فوق.. وبعد ما يوصلك قيّم الطلب": " button at the top — and rate it after delivery",
    "نسبة خصم": "a discount %", " سعرها مخفّض، والسعر القديم متشطب عليه.": " are reduced, with the old price crossed out.", "• لو معاك ": "• If you have a ",
    " اكتبه في صفحة بيانات التوصيل ودوس \"تطبيق\".": " enter it on the delivery page and tap \"Apply\".", "• مصاريف التوصيل بتختلف حسب ": "• Delivery fees depend on your ",
    "• الخضار والفاكهة تقدر تطلب منها ": "• Fruits & vegetables can be ordered by the ",
    // لوحة التحكم - المنتجات
    "الاسم بالإنجليزي (اختياري)": "English name (optional)", "ارفع صورة المنتج": "Upload product photo", "شيل الصورة": "Remove photo", "لو مفيش صورة هيظهر الإيموجي": "Without a photo, the emoji is shown",
    "السعر الأصلي *": "Original price *", "سعر التكلفة (الشراء)": "Cost price (purchase)", "بيتباع بـ": "Sold by", "واحدة واحدة": "Whole units", "نص (0.5)": "Halves (0.5)", "ربع (0.25)": "Quarters (0.25)",
    "الباركود": "Barcode", "اختياري": "optional", "وصف (اختياري)": "Description (optional)", "مثلاً: بلدي طازة يومياً": "e.g. fresh, local, daily", "الخصم": "Discount", "نوع الخصم": "Discount type",
    "مفيش خصم": "No discount", "نسبة %": "Percentage %", "سعر جديد": "New price", "القيمة": "Value", "الخصم لحد يوم (اختياري)": "Discount ends on (optional)", "متاح للبيع": "Available for sale",
    "منتج مميز (يظهر الأول)": "Featured product (shown first)", "حفظ المنتج": "Save product", "دوّر على منتج": "Search products", "كل الأقسام": "All categories",
    "منتج · عدّل السعر أو المخزن مباشرة واضغط برّه الخانة عشان يتحفظ · دوس للصورة والخصم والتفاصيل": "products · Edit price or stock directly and click outside to save · Use the pencil for photo, discount & details",
    "منتج · عدّل السعر مباشرة واضغط برّه الخانة عشان يتحفظ · دوس للصورة والخصم والتفاصيل": "products · Edit the price directly and click outside to save · Use the pencil for photo, discount & details",
    "متاح": "Available", "مميز": "Featured", "بدون قسم": "No category", "الزبون هيشوف:": "Customers will see:", "بدل": "instead of", "مكسبك في القطعة": "your profit per unit",
    "الخصم مش صحيح أو تاريخه عدّى": "Invalid discount or its date has passed", "النسبة %": "Percentage %", "السعر بعد الخصم": "Price after discount",
    "الصورة اترفعت": "Photo uploaded", "الصورة دي مش شغالة": "This image can't be used", "اكتب نسبة الخصم (من 1 لـ 99)": "Enter a discount percentage (1–99)",
    "اكتب السعر بعد الخصم (لازم يكون أقل من الأصلي)": "Enter the discounted price (lower than the original)", "المنتج اتحفظ": "Product saved",
    "المساحة امتلت.. صغّر الصور أو امسح صور قديمة": "Storage is full — use smaller photos or remove old ones",
    // الأقسام
    "الأقسام": "Categories", "قسم جديد": "New category", "اسم القسم": "Category name", "الترتيب": "Order", "أيقونة": "Icon", "القسم اتضاف": "Category added",
    "القسم ده فيه": "This category has", "منتج.. انقلهم لقسم تاني الأول": "products — move them to another category first", "حذف القسم؟": "Delete this category?",
    // العروض
    "العروض والكوبونات": "Offers & Coupons", "خصم على قسم كامل مرة واحدة": "Discount a whole category at once", "كل المنتجات": "All products", "لحد يوم": "Until",
    "طبّق الخصم": "Apply discount", "شيل الخصم من القسم ده": "Remove discount from this category", "المنتجات اللي عليها عرض دلوقتي": "Products on offer now",
    "قبل": "Before", "بعد": "After", "لحد": "Until", "مفتوح": "Open-ended", "شيل العرض": "Remove offer", "مفيش عروض دلوقتي": "No offers right now",
    "أكواد الخصم (كوبونات)": "Discount codes (coupons)", "الزبون يكتب الكود وهو بيطلب وياخد الخصم.": "Customers enter the code at checkout to get the discount.",
    "الكود (مثلاً RAMADAN)": "Code (e.g. RAMADAN)", "مبلغ ثابت": "Fixed amount", "إضافة كود": "Add code", "الكود": "Code", "اتستخدم": "Used", "مرة": "times", "شغال": "Active",
    "مفيش أكواد": "No codes", "جملة العرض اللي بتظهر فوق في المتجر": "Offer text shown at the top of the store", "سيبها فاضية لو مفيش عرض": "Leave empty for no offer",
    "هتشيل الخصم من كل منتجات القسم ده. متأكد؟": "Remove the discount from all products in this category?", "اتشال الخصم": "Discount removed",
    "الكود ده موجود": "This code already exists", "النسبة لازم تبقى أقل من 100": "Percentage must be below 100", "الكود اتعمل": "Code created", "حذف الكود؟": "Delete this code?",
    "خصم على": "Discount on",
    // الطلبات
    "دوّر برقم الطلب أو اسم الزبون أو رقمه": "Search by order number, customer name or phone", "معاد التوصيل": "Delivery time", "معاد التوصيل:": "Delivery time:",
    "تقييم الزبون:": "Customer rating:", "السبب:": "Reason:", "(اتعدّل)": "(edited)", "تعديل": "Edit", "تعديل الطلب": "Edit order",
    "غيّر الكمية أو خليها 0 عشان تشيل المنتج. الحساب والمخزن بيتظبطوا لوحدهم.": "Change quantities, or set 0 to remove an item. Totals and stock update automatically.",
    "حفظ التعديل": "Save changes", "اتعدّل.. الإجمالي الجديد": "Updated — new total", "الطلب ده ما ينفعش يتعدل دلوقتي": "This order can't be edited now",
    "لو هتشيل كل المنتجات، الغي الطلب أحسن": "To remove all items, cancel the order instead",
    // الزباين
    "الزباين": "Customers", "دوّر بالاسم أو الرقم": "Search by name or number", "تنزيل Excel": "Download Excel",
    "زبون · مترتبين من الأكتر شراءً · استخدم واتساب عشان تبعتلهم العروض": "customers · sorted by spending · use WhatsApp to send them offers",
    "الزبون": "Customer", "المنطقة": "Area", "طلبات اتسلمت": "Delivered orders", "اشترى بـ": "Spent", "آخر طلب": "Last order", "لسه مفيش زباين": "No customers yet",
    // الطيارين
    "باسورد (4 أرقام)": "Password (4 digits)", "الباسورد:": "Password:", "طلب · الفلوس اللي معاه:": "orders · Cash in hand:", "غيّر الباسورد": "Change password",
    "كل طيار يفتح ": "Each driver opens the ", " من موبايله ويختار اسمه ويكتب الباسورد بتاعه.": " on their phone, picks their name and enters their password.",
    "الباسورد الجديد للطيار:": "New driver password:", "الباسورد اتغيّر": "Password changed", "باسورد": "password",
    // الحسابات
    "من الأول": "All time", "تنزيل الطلبات Excel": "Download orders (Excel)", "متوسط الطلب": "Average order", "خصومات الأكواد": "Coupon discounts",
    "المبيعات (من غير التوصيل)": "Sales (excl. delivery)", "تكلفة البضاعة": "Cost of goods", "مكسب البضاعة": "Gross profit", "من المبيعات": "of sales",
    "المصاريف (إيجار، كهربا، مرتبات...)": "Expenses (rent, electricity, salaries...)", "البند (مثلاً: كهربا)": "Item (e.g. electricity)", "البند": "Item", "اليوم": "Day",
    "مفيش مصاريف في الفترة دي": "No expenses in this period", "المبيعات": "Sales", "المكسب": "Profit", "المصاريف": "Expenses", "صافي المكسب": "Net profit",
    "سعر التكلفة": "cost price", "المصروف اتسجّل": "Expense recorded", "كهربا": "Electricity",
    // الإعدادات
    "المحل بيستقبل طلبات": "Store is accepting orders", "استقبال الطلبات متوقف": "Orders are paused", "لما تقفل، الزباين هيشوفوا رسالة إن المحل مقفول": "When paused, customers see a 'store closed' message",
    "وقّف استقبال الطلبات": "Pause orders", "افتح استقبال الطلبات": "Resume orders", "رقم التحويل (إنستاباي / فودافون كاش)": "Transfer number (InstaPay / Vodafone Cash)",
    "مصاريف التوصيل (لو مفيش مناطق)": "Delivery fee (if no areas)", "باسورد لوحة التحكم والكاشير": "Dashboard & cashier password", "باسورد لوحة التحكم": "Dashboard password",
    "رسالة المحل مقفول": "Store-closed message", "مناطق التوصيل وسعر كل منطقة": "Delivery areas and fees",
    "كل منطقة في سطر: اسم المنطقة = السعر · سيبها فاضية لو التوصيل سعر واحد": "One area per line: Area name = fee · leave empty for a single fee",
    "الزبون يقدر يحدد معاد التوصيل": "Customers can choose a delivery time", "نسخة احتياطية": "Backup",
    "نزّل نسخة من كل بياناتك (المنتجات والطلبات والحسابات) واحتفظ بيها، وتقدر ترجّعها في أي وقت.": "Download a copy of all your data (products, orders, accounts) and restore it anytime.",
    "نزّل نسخة احتياطية": "Download backup", "رجّع نسخة": "Restore backup", "المحل فتح": "Store is open", "وقفت استقبال الطلبات": "Orders paused", "لازم تكتب باسورد": "A password is required",
    "هترجع النسخة دي مكان البيانات الحالية. متأكد؟": "This backup will replace the current data. Are you sure?", "النسخة رجعت": "Backup restored", "الملف ده مش نسخة صحيحة": "This file isn't a valid backup",
    "ما اتعملش طلبات (المحل مقفول أو الطلب أقل من الحد الأدنى)": "No orders created (store closed or below minimum)",
    // شرح لوحة التحكم
    "لو منتج خلص، دوس ": "If an item runs out, tap ", "\"تعديل\"": "\"Edit\"", " وغيّر الكمية أو شيله، والحساب بيتظبط لوحده": " and change the quantity or remove it — totals update automatically",
    "، واختار ": ", choose the ", "، ولما يمشي دوس ": ", and when they leave tap ", "الطيار بيدوس ": "The driver taps ",
    " من موبايله، وساعتها بس الفلوس بتتحسب. ولو رجع بيدوس ": " on their phone — only then is the money counted. If it comes back they tap ",
    "زرار ": "The ", " بيبعت للزبون رسالة جاهزة حسب حالة طلبه": " button sends the customer a ready message for the order's status", " أو ": " or ",
    "المنتجات والخصومات": "Products & discounts", " وارفع صورته من الموبايل واكتب سعره.": " and upload its photo from your phone and enter the price.",
    "• للخصم: اختار ": "• For a discount: choose ", " واكتب مثلاً 20، أو ": " and enter e.g. 20, or ", " واكتب السعر بعد الخصم.. والنسبة بتظهر للزباين لوحدها.": " and enter the new price — the percentage is shown to customers automatically.",
    "• تقدر تحدد ": "• You can set the ", "آخر يوم للعرض": "offer's last day", " والعرض هيتشال لوحده بعده.": " and it's removed automatically afterwards.",
    "• في تاب ": "• In the ", " تقدر تعمل خصم على ": " tab you can discount a ", "قسم كامل": "whole category", " مرة واحدة، أو تعمل ": " at once, or create a ", "كود خصم": "discount code", " للزباين.": " for customers.",
    "• من الإعدادات تقدر ": "• In Settings you can ", "تقفل استقبال الطلبات": "pause incoming orders", " لما المحل يقفل، وتغيّر مناطق التوصيل وأسعارها.": " when the store closes, and edit delivery areas and fees.",
    "• اعمل ": "• Make a ", " من بياناتك كل فترة.": " of your data regularly.", "الطيارين والحسابات": "Drivers & accounts", "• كل طيار ليه ": "• Each driver has a ",
    " يدخل بيه صفحة الطيار من موبايله.": " to open the driver page on their phone.",
    " فلوس الأونلاين لوحدها وفلوس المحل لوحدها، والمبلغ اللي مع كل طيار. لما يسلّمك دوس ": " shows online and in-store money separately, plus each driver's cash. When they hand it in, tap ",
    "\"استلمت\"": "\"Received\"", "• تقدر تنزّل الحسابات ": "• You can download the accounts as ", "الكاشير والمخزن والمكسب": "Cashier, stock & profit",
    "• اكتب ": "• Enter the ", " لكل منتج عشان النظام يحسبلك ": " for each product so the system calculates your ", "• سجّل ": "• Record ",
    " (إيجار، كهربا، مرتبات) في الحسابات عشان يطلعلك ": " (rent, electricity, salaries) in Accounts to see your ",
    "• المخزن بيتخصم لوحده مع كل بيعة، والمنتج اللي قرب يخلص بيظهر ": "• Stock is deducted automatically with every sale; low-stock items show ",
    // الطيار
    "اسمك": "your name", " من القايمة اللي فوق واكتب ": " from the list at the top and enter ", "الباسورد": "your password", " بتاعك": "",
    "الطلبات اللي المحل اداهالك هتظهر هنا لوحدها، وهيرن لما يجيلك طلب جديد": "Orders assigned to you appear here automatically, with a sound for new ones",
    "دوس على ": "Tap ",
    // الكاشير
    "اكتب اسم المنتج أو امسح الباركود...": "Type a product name or scan a barcode...", "خصم (جنيه)": "Discount (EGP)", "إرجاع": "Return", "إرجاع الفاتورة": "Return receipt",
    "البضاعة هترجع المخزن.": "Items will go back to stock.", "الفاتورة اترجعت": "Receipt returned", "مفيش منتج بالباركود ده": "No product with this barcode", "مرتجع كاشير": "Cashier return",
    "لو عندك ": "If you have a ", "جهاز باركود": "barcode scanner", " امسح المنتج والمنتج هيتضاف لوحده": ", scan the product and it's added automatically",
    "، واكتب المبلغ اللي الزبون دفعه وهيحسبلك ": ", and enter what the customer paid to get the ", "• لو زبون رجّع حاجة، دوس ": "• If a customer returns something, tap ",
    "\"إرجاع\"": "\"Return\"", " جنب الفاتورة في \"آخر الفواتير\".. الفلوس بتتشال والبضاعة بترجع المخزن.": " next to the receipt in \"Recent receipts\" — the money is removed and items return to stock.",
    "• الخصومات اللي عاملها على المنتجات بتتطبق هنا كمان لوحدها.": "• Product discounts apply here automatically too.",
    // لوحة البداية (جديد)
    "كل المنتجات بالصور والأسعار والأقسام": "All products with photos, prices and categories", "لوحة تحكم: إضافة منتجات وصور وخصومات": "Dashboard: add products, photos and discounts",
    "خصم بالنسبة أو بالسعر وبيظهر للزباين لوحده": "Percentage or price discounts, shown to customers automatically", "أكواد خصم ومناطق توصيل بأسعار مختلفة": "Discount codes and delivery areas with different fees",
    "الطلبات بتوصل لوحة التحكم بتنبيه صوتي": "Orders reach the dashboard with a sound alert", "الزبون يتابع طلبه ويقيّمه ويطلبه تاني": "Customers track, rate and reorder",
    "تعديل الطلب لو منتج خلص": "Edit orders if an item runs out", "قايمة الزباين · تنزيل الحسابات Excel": "Customer list · export accounts to Excel",
    "المكسب وصافي الربح بعد المصاريف": "Profit and net profit after expenses", "باركود · إرجاع فواتير · أكتر المنتجات مبيعاً": "Barcode · receipt returns · best sellers",
    // لوحة البداية
    "اختار النسخة": "Choose a version", "أنظمة المحلات": "Store Systems", "حوّل محلك لمتجر أونلاين": "Turn your store into an online shop",
    "زباينك يطلبوا من الموبايل، وإنت تستلم الطلبات منظمة وتعرف حساباتك بالظبط": "Customers order from their phones — you get organized orders and accurate accounts",
    "١ — الأساسية": "1 — Basic", "متجر + طلب على واتساب": "Shop + WhatsApp ordering", "كل المنتجات بالأسعار والأقسام": "All products with prices and categories",
    "بحث وعروض وسلة مشتريات": "Search, offers and shopping cart", "الطلب يوصلك على الواتساب مكتوب ومتحسب": "Orders arrive on WhatsApp, written and totalled",
    "عربي وإنجليزي · لايت ودارك": "Arabic & English · Light & Dark", "افتح المتجر": "Open shop",
    "٢ — المتوسطة (الأكثر طلباً)": "2 — Standard (most popular)", "نظام طلبات + طيارين": "Order system + drivers", "كل اللي في الأساسية": "Everything in Basic",
    "لوحة تحكم للمحل بتنبيه صوتي": "Store dashboard with sound alerts", "صفحة للطيار: يستلم ويسلّم من موبايله": "Driver page: pick up & deliver from their phone",
    "الزبون يتابع طلبه لحظة بلحظة": "Customers track orders live", "المرتجع ما بيتحسبش · حساب كل طيار": "Returns aren't counted · per-driver cash",
    "فلوس الأونلاين لوحدها وفلوس المحل لوحدها": "Online and in-store money tracked separately",
    "٣ — الكاملة": "3 — Complete", "كاشير + مخزن + تقارير": "Cashier + stock + reports", "كل اللي في المتوسطة": "Everything in Standard",
    "شاشة كاشير للبيع في المحل + طباعة فاتورة": "In-store cashier screen + receipt printing", "مخزن بيتخصم لوحده مع كل بيعة": "Stock deducted automatically with every sale",
    "تنبيه المنتجات اللي قربت تخلص": "Low-stock alerts", "أكتر المنتجات مبيعاً وتقارير بالفترة": "Best sellers and period reports",
    "إضافة وتعديل المنتجات": "Add and edit products"
  };
  // الكلمة لازم تبقى كلمة كاملة (مش جزء من كلمة تانية)
  const AR = /[؀-ۿ]/;
  const RULES = Object.keys(EN).sort((a, b) => b.length - a.length).map(k => {
    const e = k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return [k, new RegExp((AR.test(k[0]) ? "(?<![\\u0600-\\u06FF])" : "") + e + (AR.test(k[k.length - 1]) ? "(?![\\u0600-\\u06FF])" : ""), "g"), EN[k]];
  });
  const EMOJI = /\p{Extended_Pictographic}[️‍\p{Extended_Pictographic}]*\s?/gu;
  const KEEP = ".logo,.img,.ic,.e,.thumb,.img-prev,.pd-img,.cat-ic,.hero-art,.keep-emoji";

  function tr(s) {
    if (lang !== "en" || !AR.test(s)) return s;
    for (const [k, re, v] of RULES) if (s.includes(k)) { s = s.replace(re, () => v); if (!AR.test(s)) break; }
    return s.replace(/(\d)\s?ج(?![؀-ۿ])/g, "$1 EGP").replace(/#\s+(\d)/g, "#$1");
  }
  window.T = tr;
  function fix(str, keepEmoji) {
    let s = keepEmoji ? str : str.replace(EMOJI, "");
    return tr(s);
  }
  function processText(n) {
    const p = n.parentElement;
    if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName) || p.closest(".no-tr")) return;
    if (n.__shown === n.nodeValue) return;
    const out = fix(n.nodeValue, !!p.closest(KEEP));
    n.__shown = out;
    if (out !== n.nodeValue) n.nodeValue = out;
  }
  function processEl(el) {
    if (el.nodeType === 3) return processText(el);
    if (el.nodeType !== 1) return;
    if (el.placeholder) el.placeholder = fix(el.placeholder);
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) processText(n);
    el.querySelectorAll && el.querySelectorAll("[placeholder]").forEach(i => { const v = fix(i.placeholder); if (v !== i.placeholder) i.placeholder = v; });
  }

  // الرسائل اللي بتطلع (تأكيد / سؤال)
  const oc = window.confirm.bind(window), op = window.prompt.bind(window);
  window.confirm = m => oc(fix(String(m)));
  window.prompt = (m, d) => op(fix(String(m)), d);

  function addTools() {
    const host = document.querySelector(".topbar .head-actions") || document.querySelector(".topbar .row");
    if (!host || document.querySelector(".ui-tools")) return;
    const box = document.createElement("div");
    box.className = "ui-tools keep-emoji no-tr";
    box.innerHTML = `<button type="button" id="uiTheme" title="Light / Dark">${theme === "dark" ? "☀" : "☾"}</button>
                     <button type="button" id="uiLang" title="العربية / English">${lang === "en" ? "ع" : "EN"}</button>`;
    host.appendChild(box);
    box.querySelector("#uiTheme").onclick = () => {
      theme = theme === "dark" ? "light" : "dark";
      root.dataset.theme = theme; localStorage.setItem(LS_THEME, theme);
      box.querySelector("#uiTheme").textContent = theme === "dark" ? "☀" : "☾";
    };
    box.querySelector("#uiLang").onclick = () => { localStorage.setItem(LS_LANG, lang === "en" ? "ar" : "en"); location.reload(); };
  }

  document.addEventListener("DOMContentLoaded", () => {
    addTools();
    processEl(document.body);
    new MutationObserver(ms => {
      for (const m of ms) {
        if (m.type === "characterData") processText(m.target);
        else m.addedNodes.forEach(processEl);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
    let lastTitle = "";
    setInterval(() => { if (document.title !== lastTitle) { document.title = fix(document.title); lastTitle = document.title; } }, 500);
  });
})();
