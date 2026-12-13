/* Sample data for the prototype. Fictional names and businesses; every figure is a placeholder. No ratings or testimonials. */
window.DATA = (function () {
  const C = {
    erbil: { en: "Erbil", ar: "أربيل", ckb: "هەولێر" }, suli: { en: "Sulaymaniyah", ar: "السليمانية", ckb: "سلێمانی" },
    duhok: { en: "Duhok", ar: "دهوك", ckb: "دهۆک" }, baghdad: { en: "Baghdad", ar: "بغداد", ckb: "بەغدا" },
    basra: { en: "Basra", ar: "البصرة", ckb: "بەسرە" }, kirkuk: { en: "Kirkuk", ar: "كركوك", ckb: "کەرکووک" },
  };
  const jobs = [
    { title: { en: "Cashier", ar: "كاشير", ckb: "کاشێر" }, emp: { en: "Zard Coffee Roasters", ar: "محمصة زەرد للقهوة", ckb: "قاوەی زەرد" }, city: C.duhok, type: "fullTime", min: 450000, max: 550000, ago: 2 },
    { title: { en: "Dental assistant", ar: "مساعد طبيب أسنان", ckb: "یاریدەدەری پزیشکی ددان" }, emp: { en: "Bakhtiari Dental Clinic", ar: "عيادة بختياري للأسنان", ckb: "نۆرینگەی ددانی بەختیاری" }, city: C.erbil, type: "fullTime", min: 600000, max: 750000, ago: 1 },
    { title: { en: "Warehouse coordinator", ar: "منسّق مستودع", ckb: "ڕێکخەری کۆگا" }, emp: { en: "Tigris Logistics", ar: "دجلة للخدمات اللوجستية", ckb: "دیجلە بۆ گواستنەوە" }, city: C.baghdad, type: "fullTime", min: 900000, max: 1100000, ago: 3 },
    { title: { en: "Customer support, Arabic and Sorani", ar: "دعم العملاء بالعربية والسورانية", ckb: "پشتگیری کڕیار، عەرەبی و سۆرانی" }, emp: { en: "Sarchinar Print House", ar: "مطبعة سرچنار", ckb: "چاپخانەی سەرچنار" }, city: C.suli, type: "partTime", min: 350000, max: 450000, ago: 4 },
    { title: { en: "Junior accountant", ar: "محاسب مبتدئ", ckb: "ژمێریاری نوێ" }, emp: { en: "Qaysari Trading Co.", ar: "شركة قيصري للتجارة", ckb: "کۆمپانیای بازرگانی قەیسەری" }, city: C.erbil, type: "fullTime", min: 700000, max: 850000, ago: 5 },
    { title: { en: "Delivery rider", ar: "سائق توصيل دراجة", ckb: "گەیەنەری ماتۆڕسکیل" }, emp: { en: "Shatt Fresh Market", ar: "سوق الشط للخضار", ckb: "بازاڕی شەت" }, city: C.basra, type: "contract", min: 500000, max: 600000, ago: 6 },
  ];
  const services = [
    { title: { en: "Bilingual logo, Kurdish and English", ar: "شعار بلغتين، كردي وإنجليزي", ckb: "لۆگۆی دووزمانە، کوردی و ئینگلیزی" }, who: { en: "Shilan Rauf", ar: "شيلان رؤوف", ckb: "شیلان ڕەئووف" }, city: C.suli, price: 150000, days: 5,
      img: { en: "Finished logo printed on a shop sign, daylight", ar: "الشعار مطبوعًا على لافتة متجر، في ضوء النهار", ckb: "لۆگۆکە لەسەر تابلۆی دوکانێک، لە ڕووناکی ڕۆژدا" } },
    { title: { en: "Menu translation, Arabic to Sorani", ar: "ترجمة قائمة طعام من العربية إلى السورانية", ckb: "وەرگێڕانی مێنیو لە عەرەبییەوە بۆ سۆرانی" }, who: { en: "Hawre Aziz", ar: "هاوري عزيز", ckb: "هاوڕێ عەزیز" }, city: C.erbil, price: 25000, per: "perPage", days: 2,
      img: { en: "Printed bilingual menu on a café table", ar: "قائمة مطبوعة بلغتين على طاولة مقهى", ckb: "مێنیوی دووزمانەی چاپکراو لەسەر مێزی قاوەخانە" } },
    { title: { en: "Product photos for Instagram shops", ar: "تصوير منتجات لمتاجر إنستغرام", ckb: "وێنەگرتنی بەرهەم بۆ دوکانی ئینستاگرام" }, who: { en: "Noor Al-Hashimi", ar: "نور الهاشمي", ckb: "نوور هاشمی" }, city: C.baghdad, price: 120000, days: 3,
      img: { en: "Handmade soap on a plain table, side light", ar: "صابون يدوي على طاولة بسيطة، إضاءة جانبية", ckb: "سابوونی دەستکرد لەسەر مێزێکی سادە، ڕووناکی لەلاوە" } },
    { title: { en: "Wedding video edit, three minutes", ar: "مونتاج فيديو زفاف، ثلاث دقائق", ckb: "مۆنتاژی ڤیدیۆی ئاهەنگی هاوسەرگیری، سێ خولەک" }, who: { en: "Dilovan Sleman", ar: "دلوفان سليمان", ckb: "دلۆڤان سلێمان" }, city: C.duhok, price: 200000, days: 7,
      img: { en: "Still frame of a dabke line at an outdoor wedding", ar: "لقطة لصف دبكة في حفل زفاف خارجي", ckb: "وێنەیەکی ڕیزی هەڵپەڕکێ لە ئاهەنگێکی دەرەوە" } },
    { title: { en: "Shop website in Arabic and Kurdish", ar: "موقع متجر بالعربية والكردية", ckb: "ماڵپەڕی دوکان بە عەرەبی و کوردی" }, who: { en: "Ali Kadhim", ar: "علي كاظم", ckb: "عەلی کازم" }, city: C.basra, price: 450000, days: 10,
      img: { en: "Laptop and phone showing the same shop page", ar: "حاسوب وهاتف يعرضان صفحة المتجر نفسها", ckb: "لاپتۆپ و مۆبایل هەمان لاپەڕەی دوکان پیشان دەدەن" } },
    { title: { en: "Excel bookkeeping set-up for small shops", ar: "إعداد دفاتر حسابات على إكسل للمحلات", ckb: "ڕێکخستنی ژمێریاری لە ئێکسڵ بۆ دوکانی بچووک" }, who: { en: "Bahar Mohammed", ar: "بهار محمد", ckb: "بەهار محەمەد" }, city: C.kirkuk, price: 90000, days: 4,
      img: { en: "Shop owner's notebook next to the printed sheet", ar: "دفتر صاحب المحل بجانب الجدول المطبوع", ckb: "دەفتەری خاوەن دوکان لە تەنیشت خشتە چاپکراوەکە" } },
  ];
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
    img: { en: "The café counter on Zakho Road, Duhok, opening time", ar: "كاونتر المقهى في طريق زاخو بدهوك، وقت الافتتاح", ckb: "کاونتەری قاوەخانەکە لە ڕێگای زاخۆ، دهۆک، کاتی کردنەوە" },
  };
  const person = {
    name: services[0].who, city: C.suli, since: "2026",
    role: { en: "Brand designer for shops, cafés and clinics", ar: "مصممة هويات بصرية للمحلات والمقاهي والعيادات", ckb: "دیزاینەری براند بۆ دوکان و قاوەخانە و نۆرینگە" },
    bio: {
      en: "I design signs, logos and menus that read well in Kurdish, Arabic and English at the same time. Most of my work is for small businesses in Sulaymaniyah. I show only work I made, and say what my part was.",
      ar: "أصمّم لافتات وشعارات وقوائم تُقرأ جيدًا بالكردية والعربية والإنجليزية معًا. معظم عملي لمحلات صغيرة في السليمانية. أعرض فقط أعمالًا أنجزتها، وأوضح دوري فيها.",
      ckb: "تابلۆ و لۆگۆ و مێنیو دیزاین دەکەم کە بە کوردی و عەرەبی و ئینگلیزی پێکەوە بە باشی دەخوێنرێنەوە. زۆربەی کارەکانم بۆ کاری بچووکە لە سلێمانی. تەنها ئەو کارانە پیشان دەدەم کە خۆم کردوومن، و دەڵێم بەشی من چی بووە.",
    },
    langs: ["کوردی (سۆرانی)", "عربي", "English"],
    portrait: { en: "Shilan at her desk, natural window light, looking at camera", ar: "شيلان على مكتبها، ضوء نافذة طبيعي، تنظر إلى الكاميرا", ckb: "شیلان لەسەر مێزەکەی، ڕووناکی سروشتی پەنجەرە، سەیری کامێرا دەکات" },
    work: [
      { en: "Bakery sign on Salim Street, Sulaymaniyah", ar: "لافتة مخبز في شارع سالم، السليمانية", ckb: "تابلۆی نانەواخانەیەک لە شەقامی سالم، سلێمانی" },
      { en: "Pharmacy logo on a paper bag", ar: "شعار صيدلية على كيس ورقي", ckb: "لۆگۆی دەرمانخانەیەک لەسەر کیسەی کاغەز" },
      { en: "Café menu board, three languages", ar: "لوحة قائمة مقهى بثلاث لغات", ckb: "تەختەی مێنیوی قاوەخانە، سێ زمان" },
      { en: "Clinic business cards, front and back", ar: "بطاقات عيادة، الوجهان", ckb: "کارتی نۆرینگە، پشت و ڕوو" },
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
  return { C, jobs, services, job, person, service };
})();
