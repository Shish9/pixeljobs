/* Sample data for the round 3 prototype. Every name, business and figure is invented and marked as sample on screen.
   No ratings, no reviews, no testimonials. Stress cases are labelled S1–S8 and match the stress screens. */
window.DATA = (function () {
  const C = {
    erbil: { en: "Erbil", ar: "أربيل", ckb: "هەولێر" }, suli: { en: "Sulaymaniyah", ar: "السليمانية", ckb: "سلێمانی" },
    duhok: { en: "Duhok", ar: "دهوك", ckb: "دهۆک" }, kirkuk: { en: "Kirkuk", ar: "كركوك", ckb: "کەرکووک" },
    baghdad: { en: "Baghdad", ar: "بغداد", ckb: "بەغدا" }, basra: { en: "Basra", ar: "البصرة", ckb: "بەسرە" },
  };
  const CITY_KEYS = Object.keys(C);
  const J = (title, emp, city, type, min, max, ago) => ({ title, emp, city, type, min, max, ago });
  const jobs = [
    J({ en: "Cashier", ar: "كاشير", ckb: "کاشێر" }, { en: "Zard Coffee Roasters", ar: "محمصة زەرد للقهوة", ckb: "قاوەی زەرد" }, "duhok", "fullTime", 450000, 550000, 2),
    J({ en: "Dental assistant", ar: "مساعد طبيب أسنان", ckb: "یاریدەدەری پزیشکی ددان" }, { en: "Bakhtiari Dental Clinic", ar: "عيادة بختياري للأسنان", ckb: "نۆرینگەی ددانی بەختیاری" }, "erbil", "fullTime", 600000, 750000, 1),
    J({ en: "Warehouse coordinator", ar: "منسّق مستودع", ckb: "ڕێکخەری کۆگا" }, { en: "Tigris Logistics", ar: "دجلة للخدمات اللوجستية", ckb: "دیجلە بۆ گواستنەوە" }, "baghdad", "fullTime", 900000, 1100000, 3),
    J({ en: "Customer support, Arabic and Sorani", ar: "دعم العملاء بالعربية والسورانية", ckb: "پشتگیری کڕیار، عەرەبی و سۆرانی" }, { en: "Sarchinar Print House", ar: "مطبعة سرچنار", ckb: "چاپخانەی سەرچنار" }, "suli", "partTime", 350000, 450000, 4),
    J({ en: "Junior accountant", ar: "محاسب مبتدئ", ckb: "ژمێریاری نوێ" }, { en: "Qaysari Trading Co.", ar: "شركة قيصري للتجارة", ckb: "کۆمپانیای بازرگانی قەیسەری" }, "erbil", "fullTime", 700000, 850000, 5),
    J({ en: "Delivery rider", ar: "سائق توصيل دراجة", ckb: "گەیەنەری ماتۆڕسکیل" }, { en: "Shatt Fresh Market", ar: "سوق الشط للخضار", ckb: "بازاڕی شەت" }, "basra", "contract", null, null, 6),
  ];
  const S = (title, who, city, price, days, per) => ({ title, who, city, price, days, per });
  const services = [
    S({ en: "Bilingual logo, Kurdish and English", ar: "شعار بلغتين، كردي وإنجليزي", ckb: "لۆگۆی دووزمانە، کوردی و ئینگلیزی" }, { en: "Shilan Rauf", ar: "شيلان رؤوف", ckb: "شیلان ڕەئووف" }, "suli", 150000, 5),
    S({ en: "Menu translation, Arabic to Sorani", ar: "ترجمة قائمة طعام من العربية إلى السورانية", ckb: "وەرگێڕانی مێنیو لە عەرەبییەوە بۆ سۆرانی" }, { en: "Hawre Aziz", ar: "هاوري عزيز", ckb: "هاوڕێ عەزیز" }, "erbil", 25000, 2, "perPage"),
    S({ en: "Product photos for Instagram shops", ar: "تصوير منتجات لمتاجر إنستغرام", ckb: "وێنەگرتنی بەرهەم بۆ دوکانی ئینستاگرام" }, { en: "Noor Al-Hashimi", ar: "نور الهاشمي", ckb: "نوور هاشمی" }, "baghdad", 120000, 3),
    S({ en: "Wedding video edit, three minutes", ar: "مونتاج فيديو زفاف، ثلاث دقائق", ckb: "مۆنتاژی ڤیدیۆی ئاهەنگی هاوسەرگیری، سێ خولەک" }, { en: "Dilovan Sleman", ar: "دلوفان سليمان", ckb: "دلۆڤان سلێمان" }, "duhok", 200000, 7),
    S({ en: "Shop website in Arabic and Kurdish", ar: "موقع متجر بالعربية والكردية", ckb: "ماڵپەڕی دوکان بە عەرەبی و کوردی" }, { en: "Ali Kadhim", ar: "علي كاظم", ckb: "عەلی کازم" }, "basra", 450000, 10),
    S({ en: "Excel bookkeeping set-up for small shops", ar: "إعداد دفاتر حسابات على إكسل للمحلات", ckb: "ڕێکخستنی ژمێریاری لە ئێکسڵ بۆ دوکانی بچووک" }, { en: "Bahar Mohammed", ar: "بهار محمد", ckb: "بەهار محەمەد" }, "kirkuk", 90000, 4),
  ];

  /* S1: a 90-character Job title. S2: an Employer name written only in Arabic. S3: pay not stated. */
  const longJob = J(
    { en: "Site engineer for a twelve-storey residential tower on 100 Metre Road, night shifts, Erbil", ar: "مهندس موقع لبرج سكني من اثني عشر طابقًا على شارع المئة متر، مناوبات ليلية، أربيل", ckb: "ئەندازیاری شوێن بۆ تاوەرێکی نیشتەجێبوونی دوازدە نهۆمی لە شەقامی ١٠٠ مەتری، دەوامی شەو، هەولێر" },
    "شركة نوروز للمقاولات والاستثمار العقاري المحدودة", "erbil", "fullTime", null, null, 1);
  /* S4: a Job whose title exists only in Sorani, including a zero-width non-joiner (U+200C) inside a word. */
  const soraniJob = J("بەڕێوەبەری کۆگای دەرمان‌خانەکانی شاری سلێمانی", "دەرمانخانەی ژیان", "suli", "fullTime", 800000, 950000, 2);

  /* S7: forty Jobs for one column / list page. Built from real-shaped parts. */
  const T = [["Cashier", "كاشير", "کاشێر"], ["Driver", "سائق", "شۆفێر"], ["Pharmacist", "صيدلاني", "دەرمانساز"], ["Electrician", "كهربائي", "کارەباچی"], ["Secretary", "سكرتير", "سکرتێر"], ["Chef", "طبّاخ", "چێشتلێنەر"], ["Sales assistant", "مساعد مبيعات", "یاریدەدەری فرۆشتن"], ["Teacher of English", "مدرّس لغة إنجليزية", "مامۆستای ئینگلیزی"]];
  const E = [["Nawroz Market", "سوق نوروز", "بازاڕی نەورۆز"], ["Kawa Pharmacy", "صيدلية كاوە", "دەرمانخانەی کاوە"], ["Rafidain Hotel", "فندق الرافدين", "هوتێلی ڕافیدەین"], ["Hiwa School", "مدرسة هیوا", "قوتابخانەی هیوا"], ["Zagros Motors", "زاگروس للسيارات", "زاگرۆس بۆ ئۆتۆمبێل"]];
  /* S6 relies on this: none of the forty is in Kirkuk, so the Kirkuk list is empty. */
  const NOK = CITY_KEYS.filter((k) => k !== "kirkuk");
  const forty = Array.from({ length: 40 }, (_, i) => {
    const t = T[i % T.length], e = E[(i * 3) % E.length], k = NOK[(i * 2) % NOK.length];
    const base = 350000 + ((i * 7) % 9) * 50000;
    return J({ en: t[0], ar: t[1], ckb: t[2] }, { en: e[0], ar: e[1], ckb: e[2] }, k, ["fullTime", "partTime", "contract"][i % 3], i % 6 === 5 ? null : base, i % 6 === 5 ? null : base + 150000, 1 + (i % 14));
  });

  const job = {
    ...jobs[0],
    hours: { en: "Sun–Thu, 8:00–16:00", ar: "الأحد–الخميس، 8:00–16:00", ckb: "یەکشەممە–پێنجشەممە، 8:00–16:00" },
    body: {
      en: "Take orders and payments at our counter on Zakho Road, balance the till at closing, and help the baristas in quiet hours. We train you on the machine and the menu.",
      ar: "استقبال الطلبات والدفع عند الكاونتر في طريق زاخو، ومطابقة الصندوق عند الإغلاق، ومساعدة الباريستا في الأوقات الهادئة. سندرّبك على الآلة وقائمة المشروبات.",
      ckb: "وەرگرتنی داواکاری و پارە لە کاونتەرەکەمان لە ڕێگای زاخۆ، ڕێکخستنی سندووق لە کاتی داخستندا، و یارمەتیدانی باریستاکان لە کاتە بێدەنگەکاندا. ڕاهێنانت پێدەکەین لەسەر ئامێرەکە و مێنیوەکە.",
    },
    reqs: [
      { en: "Badini or Sorani, and Arabic. English is a plus.", ar: "البادينية أو السورانية، والعربية. الإنجليزية ميزة إضافية.", ckb: "بادینی یان سۆرانی، و عەرەبی. ئینگلیزی خاڵێکی زیادەیە." },
      { en: "Comfortable with cash and a card machine.", ar: "مرتاح في التعامل مع النقد وجهاز البطاقات.", ckb: "شارەزا لە مامەڵەکردن لەگەڵ پارەی کاش و ئامێری کارت." },
      { en: "Can work one Saturday a month.", ar: "مستعد للعمل يوم سبت واحد في الشهر.", ckb: "دەتوانیت مانگی یەک شەممە کار بکەیت." },
    ],
  };
  const person = {
    name: services[0].who, city: "suli", since: "2026",
    role: { en: "Brand designer for shops, cafés and clinics", ar: "مصممة هويات بصرية للمحلات والمقاهي والعيادات", ckb: "دیزاینەری براند بۆ دوکان و قاوەخانە و نۆرینگە" },
    bio: {
      en: "I design signs, logos and menus that read well in Kurdish, Arabic and English at the same time. Most of my work is for small businesses in Sulaymaniyah. I show only work I made, and say what my part was.",
      ar: "أصمّم لافتات وشعارات وقوائم تُقرأ جيدًا بالكردية والعربية والإنجليزية معًا. معظم عملي لمحلات صغيرة في السليمانية. أعرض فقط أعمالًا أنجزتها، وأوضح دوري فيها.",
      ckb: "تابلۆ و لۆگۆ و مێنیو دیزاین دەکەم کە بە کوردی و عەرەبی و ئینگلیزی پێکەوە بە باشی دەخوێنرێنەوە. زۆربەی کارەکانم بۆ کاری بچووکە لە سلێمانی. تەنها ئەو کارانە پیشان دەدەم کە خۆم کردوومن، و دەڵێم بەشی من چی بووە.",
    },
    langs: [["ckb", "کوردی (سۆرانی)"], ["ar", "عربي"], ["en", "English"]],
    work: [
      { t: { en: "Bakery sign, Salim Street", ar: "لافتة مخبز، شارع سالم", ckb: "تابلۆی نانەواخانە، شەقامی سالم" }, d: { en: "Sign in Sorani and English. My part: lettering and layout.", ar: "لافتة بالسورانية والإنجليزية. دوري: الخط والتنسيق.", ckb: "تابلۆ بە سۆرانی و ئینگلیزی. بەشی من: نووسین و ڕێکخستن." } },
      { t: { en: "Pharmacy logo and paper bag", ar: "شعار صيدلية وكيس ورقي", ckb: "لۆگۆی دەرمانخانە و کیسەی کاغەز" }, d: { en: "Logo in three scripts. My part: the whole identity.", ar: "شعار بثلاثة خطوط. دوري: الهوية كاملة.", ckb: "لۆگۆ بە سێ پیت. بەشی من: هەموو ناسنامەکە." } },
      { t: { en: "Café menu board", ar: "لوحة قائمة مقهى", ckb: "تەختەی مێنیوی قاوەخانە" }, d: { en: "Three languages on one board. My part: design; the café wrote the text.", ar: "ثلاث لغات على لوحة واحدة. دوري: التصميم؛ المقهى كتب النص.", ckb: "سێ زمان لەسەر یەک تەختە. بەشی من: دیزاین؛ قاوەخانەکە دەقەکەی نووسی." } },
    ],
  };
  const service = {
    ...services[0],
    body: {
      en: "A logo that works in Kurdish (Arabic script) and English side by side: on a shop sign, a paper bag and an Instagram profile. You get files for print and for phones.",
      ar: "شعار يعمل بالكردية (بالحرف العربي) والإنجليزية جنبًا إلى جنب: على لافتة المحل والكيس الورقي وحساب إنستغرام. تحصل على ملفات للطباعة وللهاتف.",
      ckb: "لۆگۆیەک کە بە کوردی (بە پیتی عەرەبی) و ئینگلیزی شان بە شان کار دەکات: لەسەر تابلۆی دوکان، کیسەی کاغەز و پرۆفایلی ئینستاگرام. فایل بۆ چاپ و بۆ مۆبایل وەردەگریت.",
    },
    send: { en: "Your business name in each language, a photo of your shop front, and any colours you already use.", ar: "اسم نشاطك بكل لغة، وصورة لواجهة محلك، وأي ألوان تستخدمها حاليًا.", ckb: "ناوی کارەکەت بە هەر زمانێک، وێنەیەکی ڕووی دوکانەکەت، و هەر ڕەنگێک کە ئێستا بەکاری دەهێنیت." },
    tiers: [
      { k: "basic", price: 150000, days: 5, rev: 1, what: { en: "One concept, both scripts", ar: "فكرة واحدة بالخطّين", ckb: "یەک بیرۆکە، بە هەردوو پیت" } },
      { k: "standard", price: 300000, days: 7, rev: 2, what: { en: "Two concepts, colours, sign mock-up", ar: "فكرتان، الألوان، نموذج لافتة", ckb: "دوو بیرۆکە، ڕەنگەکان، نموونەی تابلۆ" } },
      { k: "premium", price: 500000, days: 10, rev: 3, what: { en: "Three concepts, sign, bag, social kit", ar: "ثلاث أفكار، لافتة، كيس، ملفات التواصل", ckb: "سێ بیرۆکە، تابلۆ، کیسە، فایلی سۆشیال" } },
    ],
  };
  return { C, CITY_KEYS, jobs, services, job, longJob, soraniJob, forty, person, service };
})();
