/* PixelJobs prototype, round 3 (issue #15). Throwaway: static HTML, works from file://, no network calls except Google Fonts.
   Small JS only: language switch, theme toggle, and drawing the sample screens. */
(function () {
  const UI = {
    en: {
      proto: "Prototype, round 3. Sample content only: nothing is saved or sent. A dashed underline marks a sample figure.", overview: "Overview",
      skip: "Skip to content", jobs: "Jobs", freelance: "Freelance", services: "Services", signIn: "Sign in", light: "Light", dark: "Dark", theme: "Colour theme", language: "Language", mainNav: "Main", cities: "Cities",
      headline: "Jobs and freelance work, from Duhok to Basra.",
      sub: "Employers post Jobs. Freelancers offer Services. You deal with each other directly.",
      sLabel: "What are you looking for?", sPh: "cashier, menu translation, accountant", sPhShort: "cashier, menu translation", side: "Search in", sideAll: "All", sideJobs: "Jobs", sideFree: "Freelance", sCity: "City", allCities: "All cities", sBtn: "Search",
      sentence1: "I’m looking for", sentence2: "in",
      colJobs: "Open positions with Employers", colFree: "Fixed-price Services from Freelancers",
      postJob: "Post a Job", offerService: "Offer a Service", allJobs: "All Jobs", allServices: "All Services", allNJobs: "All {n} Jobs",
      perMonth: "a month", payNotStated: "Pay not stated", from: "from", perPage: "a page", days: "{n} days", ago: "{n} days ago", ago1: "1 day ago", noDesc: "The Employer wrote no description. Ask what the work is before you go.", agoShort: "{n}d",
      fullTime: "Full-time", partTime: "Part-time", contract: "Contract",
      onlyOne: "Only one Service so far.", emptyCity: "No Jobs in {city} yet.", emptyCityHelp: "See Jobs in every city, or post the first one in {city}.",
      noteTitle: "A note on how this works",
      n1h: "Staff read every Job", n1: "A member of staff reads each Job before it is published. If three people report one, it comes down until we look again.",
      n2h: "Reviews only after finished work", n2: "Reviews appear only after a finished Engagement. Where it says “no reviews yet”, there are none, and we never invent any.",
      n3h: "Payment is between you", n3: "You pay the Freelancer, or the Employer pays you, directly. PixelJobs does not hold money and does not guarantee payment.",
      terms: "Terms", privacy: "Privacy", jobRules: "Rules for Jobs", contact: "Contact", footTag: "Jobs and freelance work in Kurdistan and Iraq.",
      results: "{n} results for “{q}”", inCity: "in {city}", everywhere: "in all cities",
      noneTitle: "Nothing matches “{q}” {where}.", none1: "Check the spelling, or try a shorter word.", none2: "Search all cities instead.", none3: "Or put it on PixelJobs yourself:",
      failedTitle: "Search didn’t work this time.", failedBody: "Your words are still in the box. Try again in a moment.", retry: "Try again",
      offlineTitle: "You’re offline.", offlineBody: "This page may be out of date. Nothing you type is lost.",
      focusHint: "Results show Jobs and Freelance in separate lists.",
      pay: "Pay", hours: "Hours", type: "Type", city: "City", posted: "Posted", employer: "Employer",
      staffRead: "Read by PixelJobs staff before it was published.",
      applyWa: "Apply on WhatsApp", call: "Call", applyNote: "You apply directly with the Employer, outside PixelJobs.",
      save: "Save", saved: "Saved", report: "Report this Job", reportSvc: "Report this Service", reportProfile: "Report this profile", reported: "Report noted (prototype: nothing was sent).",
      reportWhy: "Report it if it asks for money, looks fake, or is work abroad.",
      safety: "Before you apply", tip1: "Never pay to apply.", tip2: "Don’t send ID or bank details before you have an agreement.", tip3: "Paid work abroad is not allowed here. Report it.",
      aboutJob: "The Job", requirements: "What you need", somethingWrong: "Something wrong with this Job?",
      packages: "Packages", basic: "Basic", standard: "Standard", premium: "Premium", deliveryIn: "Delivery in {n} days", revisions: "{n} revisions", revision1: "1 revision",
      includes: "What you get", youSend: "What you send", reviews: "Reviews", noRevShort: "no reviews yet", noReviews: "No reviews yet. Reviews appear only after a finished Engagement.",
      payNote: "Payment is between you and the Freelancer. PixelJobs does not hold it or guarantee it.",
      requestService: "Request this package", by: "by", message: "Send a message", choose: "Choose", chosen: "Chosen",
      step: "Step {n} of 3", sNeed: "What you need", sWhen: "Deadline and budget", sReview: "Check and send",
      fNeed: "Message to the Freelancer", hNeed: "What is it for, what will you send them, and when do you need it?", fDeadline: "Deadline", fBudget: "Your budget (IQD)", optional: "optional",
      next: "Next", back: "Back", send: "Send request", tooShort: "Too short: at least 20 characters.", sent: "Request sent (prototype: nothing was sent).", notGiven: "Not given",
      about: "About", portfolio: "Work", portfolioNote: "Photos appear here when the Freelancer adds them.", memberSince: "Member since", languages: "Languages", sampleProfile: "Sample profile",
      showing: "Showing {n}", sample: "sample", jobsIn: "Jobs in {city}",
    },
    ar: {
      proto: "نموذج أولي، الجولة الثالثة. محتوى تجريبي فقط: لا يُحفظ ولا يُرسل شيء. الخط المتقطع تحت رقم يعني أنه تجريبي.", overview: "نظرة عامة",
      skip: "انتقل إلى المحتوى", jobs: "الوظائف", freelance: "العمل الحر", services: "الخدمات", signIn: "الدخول", light: "فاتح", dark: "داكن", theme: "مظهر الألوان", language: "اللغة", mainNav: "الرئيسية", cities: "المدن",
      headline: "وظائف وعمل حر، من دهوك إلى البصرة.",
      sub: "أصحاب العمل ينشرون الوظائف، والمستقلون يعرضون خدماتهم، والتعامل بينكم مباشر.",
      sLabel: "عمّ تبحث؟", sPh: "كاشير، ترجمة قائمة طعام، محاسب", sPhShort: "كاشير، ترجمة قائمة", side: "ابحث في", sideAll: "الكل", sideJobs: "الوظائف", sideFree: "العمل الحر", sCity: "المدينة", allCities: "كل المدن", sBtn: "ابحث",
      sentence1: "أبحث عن", sentence2: "في",
      colJobs: "وظائف لدى أصحاب عمل", colFree: "خدمات بسعر ثابت من مستقلين",
      postJob: "انشر وظيفة", offerService: "اعرض خدمة", allJobs: "كل الوظائف", allServices: "كل الخدمات", allNJobs: "كل الوظائف ({n})",
      perMonth: "شهريًا", payNotStated: "الراتب غير مذكور", from: "ابتداءً من", perPage: "للصفحة", days: "{n} أيام", ago: "قبل {n} أيام", ago1: "قبل يوم", noDesc: "لم يكتب صاحب العمل وصفًا. اسأل عن طبيعة العمل قبل أن تذهب.", agoShort: "{n} ي",
      fullTime: "دوام كامل", partTime: "دوام جزئي", contract: "عقد",
      onlyOne: "خدمة واحدة حتى الآن.", emptyCity: "لا توجد وظائف في {city} بعد.", emptyCityHelp: "شاهد الوظائف في كل المدن، أو انشر أول وظيفة في {city}.",
      noteTitle: "ملاحظة عن طريقة العمل",
      n1h: "فريقنا يقرأ كل وظيفة", n1: "يقرأ أحد أفراد فريقنا كل وظيفة قبل نشرها. إذا بلّغ عنها ثلاثة أشخاص تُحجب حتى نراجعها من جديد.",
      n2h: "التقييمات بعد إنجاز العمل فقط", n2: "تظهر التقييمات فقط بعد تعامل مكتمل. حين نكتب «لا توجد تقييمات بعد» فلا توجد، ولا نختلق شيئًا.",
      n3h: "الدفع بينكما", n3: "تدفع للمستقل، أو يدفع لك صاحب العمل، مباشرةً. لا يحتفظ PixelJobs بالمال ولا يضمن الدفع.",
      terms: "الشروط", privacy: "الخصوصية", jobRules: "قواعد الوظائف", contact: "تواصل معنا", footTag: "وظائف وعمل حر في كردستان والعراق.",
      results: "{n} نتائج لـ«{q}»", inCity: "في {city}", everywhere: "في كل المدن",
      noneTitle: "لا شيء يطابق «{q}» {where}.", none1: "تأكد من الإملاء، أو جرّب كلمة أقصر.", none2: "ابحث في كل المدن بدلًا من ذلك.", none3: "أو انشره بنفسك على PixelJobs:",
      failedTitle: "لم ينجح البحث هذه المرة.", failedBody: "كلماتك ما زالت في الخانة. حاول مجددًا بعد قليل.", retry: "حاول مجددًا",
      offlineTitle: "أنت غير متصل.", offlineBody: "قد تكون هذه الصفحة قديمة. لن يضيع ما تكتبه.",
      focusHint: "تظهر الوظائف والعمل الحر في قائمتين منفصلتين.",
      pay: "الراتب", hours: "الدوام", type: "النوع", city: "المدينة", posted: "نُشرت", employer: "صاحب العمل",
      staffRead: "قرأها فريق PixelJobs قبل نشرها.",
      applyWa: "قدّم عبر واتساب", call: "اتصال", applyNote: "تتقدّم مباشرةً لدى صاحب العمل، خارج PixelJobs.",
      save: "حفظ", saved: "محفوظة", report: "أبلغ عن هذه الوظيفة", reportSvc: "أبلغ عن هذه الخدمة", reportProfile: "أبلغ عن هذا الملف", reported: "سُجّل البلاغ (نموذج: لم يُرسل شيء).",
      reportWhy: "بلّغ إذا طلبت مالًا، أو بدت مزيفة، أو كانت عملًا في الخارج.",
      safety: "قبل أن تتقدّم", tip1: "لا تدفع أبدًا مقابل التقديم.", tip2: "لا ترسل الهوية أو بيانات البنك قبل الاتفاق.", tip3: "العمل المدفوع في الخارج ممنوع هنا. بلّغ عنه.",
      aboutJob: "الوظيفة", requirements: "ما نحتاجه", somethingWrong: "هل في هذه الوظيفة خطأ؟",
      packages: "الباقات", basic: "أساسية", standard: "قياسية", premium: "مميزة", deliveryIn: "التسليم خلال {n} أيام", revisions: "{n} تعديلات", revision1: "تعديل واحد",
      includes: "ما ستحصل عليه", youSend: "ما ترسله أنت", reviews: "التقييمات", noRevShort: "لا تقييمات بعد", noReviews: "لا توجد تقييمات بعد. تظهر التقييمات فقط بعد تعامل مكتمل.",
      payNote: "الدفع بينك وبين المستقل. لا يحتفظ به PixelJobs ولا يضمنه.",
      requestService: "اطلب هذه الباقة", by: "من", message: "أرسل رسالة", choose: "اختر", chosen: "مختارة",
      step: "الخطوة {n} من ٣", sNeed: "ما تحتاجه", sWhen: "الموعد والميزانية", sReview: "راجع وأرسل",
      fNeed: "رسالة إلى المستقل", hNeed: "لأي غرض، وماذا سترسل له، ومتى تحتاجه؟", fDeadline: "الموعد النهائي", fBudget: "ميزانيتك (دينار)", optional: "اختياري",
      next: "التالي", back: "رجوع", send: "أرسل الطلب", tooShort: "قصير جدًا: ٢٠ حرفًا على الأقل.", sent: "أُرسل الطلب (نموذج: لم يُرسل شيء).", notGiven: "غير محدد",
      about: "نبذة", portfolio: "أعمال", portfolioNote: "تظهر الصور هنا حين يضيفها المستقل.", memberSince: "عضو منذ", languages: "اللغات", sampleProfile: "ملف تجريبي",
      showing: "يعرض {n}", sample: "تجريبي", jobsIn: "الوظائف في {city}",
    },
    ckb: {
      proto: "نموونەی سەرەتایی، خولی سێیەم. تەنها ناوەڕۆکی نموونەیی: هیچ شتێک پاشەکەوت ناکرێت و نانێردرێت. هێڵی پچڕپچڕ لە ژێر ژمارە واتە نموونەیە.", overview: "تێڕوانینی گشتی",
      skip: "بڕۆ بۆ ناوەڕۆک", jobs: "کارەکان", freelance: "فریلانس", services: "خزمەتگوزارییەکان", signIn: "چوونەژوورەوە", light: "ڕووناک", dark: "تاریک", theme: "ڕەنگی ڕووکار", language: "زمان", mainNav: "سەرەکی", cities: "شارەکان",
      headline: "کار و فریلانس، لە دهۆکەوە تا بەسرە.",
      sub: "خاوەنکاران کار بڵاودەکەنەوە، فریلانسەران خزمەتگوزاری پێشکەش دەکەن، و مامەڵە ڕاستەوخۆ لە نێوان خۆتاندایە.",
      sLabel: "بەدوای چیدا دەگەڕێیت؟", sPh: "کاشێر، وەرگێڕانی مێنیو، ژمێریار", sPhShort: "کاشێر، وەرگێڕانی مێنیو", side: "گەڕان لە", sideAll: "هەموو", sideJobs: "کار", sideFree: "فریلانس", sCity: "شار", allCities: "هەموو شارەکان", sBtn: "بگەڕێ",
      sentence1: "دەگەڕێم بۆ", sentence2: "لە",
      colJobs: "کاری کراوە لای خاوەنکاران", colFree: "خزمەتگوزاری بە نرخی جێگیر لە فریلانسەرانەوە",
      postJob: "کارێک بڵاوبکەرەوە", offerService: "خزمەتگوزارییەک پێشکەش بکە", allJobs: "هەموو کارەکان", allServices: "هەموو خزمەتگوزارییەکان", allNJobs: "هەموو کارەکان ({n})",
      perMonth: "مانگانە", payNotStated: "مووچە دیاری نەکراوە", from: "لە", perPage: "بۆ هەر لاپەڕەیەک", days: "{n} ڕۆژ", ago: "{n} ڕۆژ لەمەوبەر", ago1: "دوێنێ", noDesc: "خاوەنکار هیچ وەسفێکی نەنووسیوە. پێش ئەوەی بچیت، بپرسە کارەکە چییە.", agoShort: "{n} ڕ",
      fullTime: "کاتی تەواو", partTime: "نیوەکات", contract: "گرێبەست",
      onlyOne: "تا ئێستا تەنها یەک خزمەتگوزاری.", emptyCity: "هێشتا هیچ کارێک لە {city} نییە.", emptyCityHelp: "کارەکانی هەموو شارەکان ببینە، یان یەکەم کار لە {city} بڵاوبکەرەوە.",
      noteTitle: "تێبینییەک دەربارەی چۆنیەتی کارکردن",
      n1h: "ستاف هەموو کارێک دەخوێنێتەوە", n1: "ئەندامێکی ستاف هەموو کارێک پێش بڵاوکردنەوە دەخوێنێتەوە. ئەگەر سێ کەس ڕاپۆرتی بکەن، لادەبرێت تا دووبارە سەیری دەکەینەوە.",
      n2h: "هەڵسەنگاندن تەنها دوای کاری تەواوبوو", n2: "هەڵسەنگاندن تەنها دوای کارێکی تەواوبوو دەردەکەوێت. کە دەڵێین «هێشتا هەڵسەنگاندن نییە»، نییە، و هەرگیز هیچ دروست ناکەین.",
      n3h: "پارەدان لە نێوان ئێوەدایە", n3: "تۆ ڕاستەوخۆ پارە دەدەیت بە فریلانسەر، یان خاوەنکار پارەت پێدەدات. PixelJobs پارە هەڵناگرێت و گەرەنتی پارەدان ناکات.",
      terms: "مەرجەکان", privacy: "تایبەتمەندی", jobRules: "یاساکانی کار", contact: "پەیوەندی", footTag: "کار و فریلانس لە کوردستان و عێراق.",
      results: "{n} ئەنجام بۆ «{q}»", inCity: "لە {city}", everywhere: "لە هەموو شارەکان",
      noneTitle: "هیچ شتێک لەگەڵ «{q}» {where} ناگونجێت.", none1: "ڕێنووسەکە بپشکنە، یان وشەیەکی کورتتر تاقی بکەرەوە.", none2: "لە جیاتی ئەوە لە هەموو شارەکان بگەڕێ.", none3: "یان خۆت لەسەر PixelJobs بڵاوی بکەرەوە:",
      failedTitle: "گەڕانەکە ئەمجارە سەرنەکەوت.", failedBody: "وشەکانت هێشتا لە خانەکەدان. دوای کەمێک دووبارە هەوڵ بدەرەوە.", retry: "دووبارە هەوڵ بدەرەوە",
      offlineTitle: "ئینتەرنێتت نییە.", offlineBody: "لەوانەیە ئەم لاپەڕەیە کۆن بێت. هیچ شتێک لەوەی دەینووسیت ون نابێت.",
      focusHint: "ئەنجامەکان کار و فریلانس لە دوو لیستی جیادا پیشان دەدەن.",
      pay: "مووچە", hours: "کاتی کار", type: "جۆر", city: "شار", posted: "بڵاوکرایەوە", employer: "خاوەنکار",
      staffRead: "ستافی PixelJobs پێش بڵاوکردنەوە خوێندوویەتییەوە.",
      applyWa: "لە واتسئاپەوە داوا بکە", call: "پەیوەندی", applyNote: "ڕاستەوخۆ لای خاوەنکار داوا دەکەیت، لە دەرەوەی PixelJobs.",
      save: "پاشەکەوت", saved: "پاشەکەوتکرا", report: "ڕاپۆرتی ئەم کارە بکە", reportSvc: "ڕاپۆرتی ئەم خزمەتگوزارییە بکە", reportProfile: "ڕاپۆرتی ئەم پرۆفایلە بکە", reported: "ڕاپۆرتەکە تۆمارکرا (نموونە: هیچ نەنێردرا).",
      reportWhy: "ڕاپۆرتی بکە ئەگەر داوای پارە بکات، ساختە دیار بێت، یان کار لە دەرەوەی وڵات بێت.",
      safety: "پێش ئەوەی داوا بکەیت", tip1: "هەرگیز پارە مەدە بۆ داواکاری.", tip2: "پێش ڕێککەوتن ناسنامە یان زانیاری بانک مەنێرە.", tip3: "کاری بە پارە لە دەرەوەی وڵات لێرە ڕێگەپێنەدراوە. ڕاپۆرتی بکە.",
      aboutJob: "کارەکە", requirements: "چیمان پێویستە", somethingWrong: "شتێک لەم کارەدا هەڵەیە؟",
      packages: "پاکێجەکان", basic: "بنەڕەتی", standard: "ستاندارد", premium: "پریمیەم", deliveryIn: "گەیاندن لە {n} ڕۆژدا", revisions: "{n} جار دەستکاری", revision1: "یەک جار دەستکاری",
      includes: "چی وەردەگریت", youSend: "تۆ چی دەنێریت", reviews: "هەڵسەنگاندنەکان", noRevShort: "هێشتا هەڵسەنگاندن نییە", noReviews: "هێشتا هیچ هەڵسەنگاندنێک نییە. هەڵسەنگاندن تەنها دوای کارێکی تەواوبوو دەردەکەوێت.",
      payNote: "پارەدان لە نێوان تۆ و فریلانسەردایە. PixelJobs نە هەڵیدەگرێت و نە گەرەنتی دەکات.",
      requestService: "داوای ئەم پاکێجە بکە", by: "لەلایەن", message: "نامە بنێرە", choose: "هەڵبژێرە", chosen: "هەڵبژێردرا",
      step: "هەنگاوی {n} لە ٣", sNeed: "چیت پێویستە", sWhen: "کۆتا وادە و بودجە", sReview: "پێداچوونەوە و ناردن",
      fNeed: "نامە بۆ فریلانسەر", hNeed: "بۆ چییە، چی بۆی دەنێریت، و کەی پێویستتە؟", fDeadline: "کۆتا وادە", fBudget: "بودجەکەت (دینار)", optional: "ئارەزوومەندانە",
      next: "دواتر", back: "گەڕانەوە", send: "داواکارییەکە بنێرە", tooShort: "زۆر کورتە: لانیکەم ٢٠ پیت.", sent: "داواکاری نێردرا (نموونە: هیچ نەنێردرا).", notGiven: "دیاری نەکراوە",
      about: "دەربارە", portfolio: "کارەکان", portfolioNote: "وێنەکان لێرە دەردەکەون کاتێک فریلانسەر زیادیان دەکات.", memberSince: "ئەندام لە", languages: "زمانەکان", sampleProfile: "پرۆفایلی نموونە",
      showing: "{n} پیشان دەدرێت", sample: "نموونە", jobsIn: "کارەکان لە {city}",
    },
  };
  const LANGS = { en: { dir: "ltr", label: "English" }, ar: { dir: "rtl", label: "عربي" }, ckb: { dir: "rtl", label: "کوردی" } };
  /** Counts in column headings appear only at or above this number (spec #32: no tiny or fake counts). One place to change it. */
  const COUNT_MIN = 10;

  const ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4M12 17h.01"/>',
    wifiOff: '<path d="M12 20h.01M8.5 16.43a5 5 0 0 1 7 0M2 8.82a15 15 0 0 1 4.17-2.65M10.66 5c4.01-.36 8.14.9 11.34 3.76M16.85 11.25a10 10 0 0 1 2.22 1.68M5 13a10 10 0 0 1 5.24-2.76"/><path d="m2 2 20 20"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    check: '<path d="M20 6 9 17l-5-5"/>', plus: '<path d="M5 12h14M12 5v14"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  };

  const qs = new URLSearchParams(location.search);
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage blocked */ } } };
  let lang = qs.get("lang") || store.get("pj3-lang") || "en"; if (!LANGS[lang]) lang = "en";
  let theme = document.documentElement.dataset.theme || "light";
  const variant = qs.get("v") || document.body.dataset.v || "1";

  const DIG = "٠١٢٣٤٥٦٧٨٩";
  /** Arabic and Sorani use Eastern Arabic digits and the Arabic thousands separator, as on local receipts. */
  const num = (s) => (lang === "en" ? String(s) : String(s).replace(/\d/g, (d) => DIG[d]).replace(/,/g, "٬"));
  const fmt = (n) => num(Number(n).toLocaleString("en-US"));
  const t = (k, v) => {
    if (v && v.n === 1 && (k === "revisions" || k === "ago")) k = k === "ago" ? "ago1" : "revision1";
    let s = UI[lang][k] ?? UI.en[k] ?? k;
    if (v) for (const x in v) s = s.split("{" + x + "}").join(typeof v[x] === "number" ? num(v[x]) : v[x]);
    return s;
  };
  /** Text in the current language; plain strings (content that exists in one language only) pass through. */
  const L = (o) => (o == null ? "" : typeof o === "string" ? o : o[lang] ?? o.en);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  /** Content that may be in another script than the page (an Arabic Employer name on an English page) is isolated. */
  const bdi = (o) => `<bdi>${esc(L(o))}</bdi>`;
  /** A sample figure: dashed underline, announced to screen readers. */
  const ph = (s) => `<span class="ph" title="${t("sample")}">${s}<span class="vh"> (${t("sample")})</span></span>`;
  const iqd = () => (lang === "en" ? "IQD" : "د.ع");
  const money = (n) => ph(`${fmt(n)} ${iqd()}`);
  const pay = (j) => (j.min == null ? `<span class="nopay">${t("payNotStated")}</span>` : ph(`${fmt(j.min)}–${fmt(j.max)} ${iqd()}`));
  const city = (k) => esc(L(DATA.C[k]));
  const icon = (name, cls = "") => `<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
  /** The heading count: shown only when it is at or above COUNT_MIN. */
  const count = (n) => (n >= COUNT_MIN ? ` <span class="count">${ph(fmt(n))}</span>` : "");
  const wordmark = (cls = "") => `<span class="wm ${cls}">${window.BRAND.latin}</span>`;
  const wordmarkLocal = () => (lang === "en" ? "" : `<span class="wm wm-local" lang="${lang}">${window.BRAND[lang]}</span>`);

  function topbar() {
    const langs = Object.entries(LANGS).map(([k, v]) => `<button type="button" data-lang="${k}" lang="${k}" aria-pressed="${k === lang}">${v.label}</button>`).join("");
    return `<section class="topbar" aria-label="${t("language")}, ${t("theme")}"><div class="w">
      <div class="langs" role="group" aria-label="${t("language")}">${langs}</div>
      <button type="button" class="themebtn" data-theme-toggle aria-pressed="${theme === "dark"}">${theme === "dark" ? icon("sun") + `<span>${t("light")}</span>` : icon("moon") + `<span>${t("dark")}</span>`}<span class="vh">, ${t("theme")}</span></button>
      <a class="signin" href="#" data-toast="proto">${t("signIn")}</a></div></section>`;
  }
  function header(cur) {
    const cities = DATA.CITY_KEYS.map((k) => `<a href="list.html?city=${k}" ${cur === "city-" + k ? 'aria-current="page"' : ""}>${city(k)}</a>`).join("");
    return `<header class="site"><div class="w">
      <a class="home" href="home-${REC}.html" aria-label="PixelJobs">${wordmark()}</a>
      <nav class="mainnav" aria-label="${t("mainNav")}"><a class="side" href="list.html" ${cur === "jobs" ? 'aria-current="page"' : ""}>${t("jobs")}</a><a class="side" href="list.html?side=free" ${cur === "free" ? 'aria-current="page"' : ""}>${t("freelance")}</a>
        <span class="bar" aria-hidden="true"></span><span class="cityrow" role="group" aria-label="${t("cities")}">${cities}</span></nav></div></header>`;
  }
  function footer() {
    return `<footer class="site"><div class="w">
      <a class="bigmark" href="home-${REC}.html" aria-label="PixelJobs">${wordmark()}</a>${wordmarkLocal()}
      <p class="tag">${t("footTag")}</p>
      <ul class="flinks"><li><a href="#" data-toast="proto">${t("terms")}</a></li><li><a href="#" data-toast="proto">${t("privacy")}</a></li><li><a href="#" data-toast="proto">${t("jobRules")}</a></li><li><a href="#" data-toast="proto">${t("contact")}</a></li></ul></div></footer>`;
  }
  function note() {
    return `<section class="note" aria-labelledby="note-h"><div class="w"><h2 id="note-h">${t("noteTitle")}</h2><ol>${[1, 2, 3].map((n) => `<li><span class="nn" aria-hidden="true">${num(n)}</span><div><h3>${t("n" + n + "h")}</h3><p>${t("n" + n)}</p></div></li>`).join("")}</ol></div></section>`;
  }
  function proto() {
    const pg = document.body.dataset.page;
    const vs = pg === "home" ? `<span class="vs">${["1", "2", "3"].map((v) => `<a href="home-${v}.html" ${v === variant ? 'aria-current="page"' : ""}>A${v}</a>`).join("")}</span>` : "";
    return `<aside class="proto" aria-label="Prototype"><span>${t("proto")}</span>${vs}<a class="ov" href="index.html">${t("overview")}</a></aside>`;
  }
  function offline() {
    return qs.get("offline") === "1" ? `<div class="offline" role="status"><div class="w">${icon("wifiOff")}<p><b>${t("offlineTitle")}</b> ${t("offlineBody")}</p><button type="button" data-toast="proto">${icon("refresh")}${t("retry")}</button></div></div>` : "";
  }
  function toast(msg) {
    document.querySelector(".toast")?.remove();
    const el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); el.textContent = msg;
    document.body.append(el); setTimeout(() => el.remove(), 2800);
  }

  let viewFn = null, afterFn = null;
  function draw() {
    const r = document.documentElement;
    r.lang = lang; r.dir = LANGS[lang].dir; r.dataset.theme = theme; r.dataset.v = variant;
    store.set("pj3-lang", lang);
    const f = document.activeElement?.dataset || {};
    const keep = f.lang ? `[data-lang="${f.lang}"]` : document.activeElement?.hasAttribute?.("data-theme-toggle") ? "[data-theme-toggle]" : "";
    document.getElementById("root").innerHTML = `<a class="skip" href="#main">${t("skip")}</a>${proto()}${topbar()}${offline()}${viewFn()}`;
    if (keep) document.querySelector(keep)?.focus();
    if (afterFn) afterFn({ redraw: draw });
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-lang],[data-theme-toggle],[data-toast]");
    if (!b) return;
    if (b.dataset.lang) { lang = b.dataset.lang; draw(); }
    else if (b.hasAttribute("data-theme-toggle")) { theme = theme === "dark" ? "light" : "dark"; store.set("pj3-theme", theme); draw(); }
    else { e.preventDefault(); toast(t(b.dataset.toast)); }
  });
  const REC = "1";
  function mount(view, after) { viewFn = view; afterFn = after; draw(); }
  window.PJ = { t, L, num, fmt, esc, bdi, ph, money, pay, city, icon, count, wordmark, header, footer, note, mount, toast, qs, COUNT_MIN, REC, get lang() { return lang; }, get theme() { return theme; }, variant };
})();
