/* PixelJobs redesign prototype v2 (issue #15). Throwaway: static HTML, no network calls except Google Fonts, no real data. */
(function () {
  const UI = {
    en: {
      banner: "Prototype for issue #15. Sample content only: nothing is saved or sent. Figures with a dashed underline are placeholders.",
      direction: "Direction", jobs: "Jobs", freelance: "Freelance", services: "Services", projects: "Projects",
      postJob: "Post a Job", offerService: "Offer a Service", signIn: "Sign in", search: "Search",
      light: "Light", dark: "Dark", theme: "Colour theme", language: "Language",
      allJobs: "All Jobs", allServices: "All Services", from: "from", perMonth: "a month", perPage: "a page",
      days: "{n} days", postedAgo: "{n} days ago", fullTime: "Full-time", partTime: "Part-time", contract: "Contract",
      save: "Save", saved: "Saved", report: "Report this Job", reported: "Report noted (prototype: nothing was sent).",
      applyWa: "Apply on WhatsApp", call: "Call", applyNote: "Applications happen outside PixelJobs, directly with the Employer.",
      checked: "Checked by PixelJobs staff before it went live.",
      safety: "Before you apply", tip1: "Never pay to apply.", tip2: "Don’t send ID or bank details before you have an agreement.", tip3: "Paid work abroad is not allowed here. Report it.",
      salary: "Salary", hours: "Hours", city: "City", type: "Type", posted: "Posted", employer: "Employer", deliveredIn: "Delivery",
      noReviews: "No reviews yet. Reviews appear only after a completed Engagement.",
      reviews: "Reviews", portfolio: "Portfolio", about: "About", memberSince: "Member since", languages: "Languages", message: "Send a message",
      packages: "Packages", basic: "Basic", standard: "Standard", premium: "Premium",
      deliveryIn: "Delivery in {n} days", revisions: "{n} revisions", revision1: "1 revision",
      step: "Step {n} of 3", sNeed: "What you need", sWhen: "Deadline and budget", sReview: "Review and send",
      fNeed: "Message to the Freelancer", hNeed: "What is it for, what will you send them, and when do you need it?", fDeadline: "Deadline", fBudget: "Your budget (IQD)", optional: "optional",
      next: "Next", back: "Back", send: "Request this package", tooShort: "Too short: at least 20 characters.",
      sent: "Request sent (prototype: nothing was sent).", notGiven: "Not given",
      payNote: "Payment is between you and the Freelancer. PixelJobs does not hold it or guarantee it.",
      image: "Image", requirements: "What you need", about_job: "The Job", includes: "What you get", youSend: "What you send", similar: "More Jobs like this",
      requestService: "Request a package", sampleProfile: "Sample profile", toHome: "Home",
    },
    ar: {
      banner: "نموذج أولي للمسألة ‎#15‎. محتوى تجريبي فقط: لا يُحفظ ولا يُرسل شيء. الأرقام ذات الخط المتقطع افتراضية.",
      direction: "الاتجاه", jobs: "الوظائف", freelance: "العمل الحر", services: "الخدمات", projects: "المشاريع",
      postJob: "انشر وظيفة", offerService: "اعرض خدمة", signIn: "تسجيل الدخول", search: "بحث",
      light: "فاتح", dark: "داكن", theme: "مظهر الألوان", language: "اللغة",
      allJobs: "كل الوظائف", allServices: "كل الخدمات", from: "ابتداءً من", perMonth: "شهريًا", perPage: "للصفحة",
      days: "{n} أيام", postedAgo: "قبل {n} أيام", fullTime: "دوام كامل", partTime: "دوام جزئي", contract: "عقد",
      save: "حفظ", saved: "محفوظة", report: "أبلغ عن هذه الوظيفة", reported: "سُجّل البلاغ (نموذج: لم يُرسل شيء).",
      applyWa: "قدّم عبر واتساب", call: "اتصال", applyNote: "يتم التقديم خارج PixelJobs، مباشرةً مع صاحب العمل.",
      checked: "راجعها فريق PixelJobs قبل نشرها.",
      safety: "قبل أن تتقدّم", tip1: "لا تدفع أبدًا مقابل التقديم.", tip2: "لا ترسل الهوية أو بيانات البنك قبل الاتفاق.", tip3: "العمل المدفوع في الخارج ممنوع هنا. بلّغ عنه.",
      salary: "الراتب", hours: "الدوام", city: "المدينة", type: "نوع الدوام", posted: "نُشرت", employer: "صاحب العمل", deliveredIn: "التسليم",
      noReviews: "لا توجد تقييمات بعد. تظهر التقييمات فقط بعد تعامل مكتمل.",
      reviews: "التقييمات", portfolio: "معرض الأعمال", about: "نبذة", memberSince: "عضو منذ", languages: "اللغات", message: "أرسل رسالة",
      packages: "الباقات", basic: "أساسية", standard: "قياسية", premium: "مميزة",
      deliveryIn: "التسليم خلال {n} أيام", revisions: "{n} تعديلات", revision1: "تعديل واحد",
      step: "الخطوة {n} من ٣", sNeed: "ما تحتاجه", sWhen: "الموعد والميزانية", sReview: "راجع وأرسل",
      fNeed: "رسالة إلى المستقل", hNeed: "لأي غرض، وماذا سترسل له، ومتى تحتاجه؟", fDeadline: "الموعد النهائي", fBudget: "ميزانيتك (دينار)", optional: "اختياري",
      next: "التالي", back: "رجوع", send: "اطلب هذه الباقة", tooShort: "قصير جدًا: ٢٠ حرفًا على الأقل.",
      sent: "أُرسل الطلب (نموذج: لم يُرسل شيء).", notGiven: "غير محدد",
      payNote: "الدفع بينك وبين المستقل. لا يحتفظ به PixelJobs ولا يضمنه.",
      image: "صورة", requirements: "ما نحتاجه", about_job: "الوظيفة", includes: "ما ستحصل عليه", youSend: "ما ترسله أنت", similar: "وظائف مشابهة",
      requestService: "اطلب باقة", sampleProfile: "ملف تجريبي", toHome: "الرئيسية",
    },
    ckb: {
      banner: "نموونەی سەرەتایی بۆ بابەتی ‎#15‎. تەنها ناوەڕۆکی نموونەیی: هیچ شتێک پاشەکەوت ناکرێت و نانێردرێت. ئەو ژمارانەی هێڵی پچڕپچڕیان لە ژێرە نموونەن.",
      direction: "ئاراستە", jobs: "کارەکان", freelance: "فریلانس", services: "خزمەتگوزارییەکان", projects: "پڕۆژەکان",
      postJob: "کارێک بڵاوبکەرەوە", offerService: "خزمەتگوزارییەک پێشکەش بکە", signIn: "چوونەژوورەوە", search: "گەڕان",
      light: "ڕووناک", dark: "تاریک", theme: "ڕەنگی ڕووکار", language: "زمان",
      allJobs: "هەموو کارەکان", allServices: "هەموو خزمەتگوزارییەکان", from: "لە", perMonth: "مانگانە", perPage: "بۆ هەر لاپەڕەیەک",
      days: "{n} ڕۆژ", postedAgo: "{n} ڕۆژ لەمەوبەر", fullTime: "کاتی تەواو", partTime: "نیوەکات", contract: "گرێبەست",
      save: "پاشەکەوت", saved: "پاشەکەوتکرا", report: "ڕاپۆرتی ئەم کارە بکە", reported: "ڕاپۆرتەکە تۆمارکرا (نموونە: هیچ نەنێردرا).",
      applyWa: "لە واتسئاپەوە داوا بکە", call: "پەیوەندی", applyNote: "داواکاری لە دەرەوەی PixelJobs دەکرێت، ڕاستەوخۆ لەگەڵ خاوەنکار.",
      checked: "ستافی PixelJobs پێش بڵاوبوونەوە پشکنیویەتی.",
      safety: "پێش ئەوەی داوا بکەیت", tip1: "هەرگیز پارە مەدە بۆ داواکاری.", tip2: "پێش ڕێککەوتن ناسنامە یان زانیاری بانک مەنێرە.", tip3: "کاری بە پارە لە دەرەوەی وڵات لێرە ڕێگەپێنەدراوە. ڕاپۆرتی بکە.",
      salary: "مووچە", hours: "کاتی کار", city: "شار", type: "جۆر", posted: "بڵاوکرایەوە", employer: "خاوەنکار", deliveredIn: "گەیاندن",
      noReviews: "هێشتا هیچ هەڵسەنگاندنێک نییە. هەڵسەنگاندن تەنها دوای کارێکی تەواوبوو دەردەکەوێت.",
      reviews: "هەڵسەنگاندنەکان", portfolio: "کارە پێشووەکان", about: "دەربارە", memberSince: "ئەندام لە", languages: "زمانەکان", message: "نامە بنێرە",
      packages: "پاکێجەکان", basic: "بنەڕەتی", standard: "ستاندارد", premium: "پریمیەم",
      deliveryIn: "گەیاندن لە {n} ڕۆژدا", revisions: "{n} جار دەستکاری", revision1: "یەک جار دەستکاری",
      step: "هەنگاوی {n} لە ٣", sNeed: "چیت پێویستە", sWhen: "کۆتا وادە و بودجە", sReview: "پێداچوونەوە و ناردن",
      fNeed: "نامە بۆ فریلانسەر", hNeed: "بۆ چییە، چی بۆی دەنێریت، و کەی پێویستتە؟", fDeadline: "کۆتا وادە", fBudget: "بودجەکەت (دینار)", optional: "ئارەزوومەندانە",
      next: "دواتر", back: "گەڕانەوە", send: "داوای ئەم پاکێجە بکە", tooShort: "زۆر کورتە: لانیکەم ٢٠ پیت.",
      sent: "داواکاری نێردرا (نموونە: هیچ نەنێردرا).", notGiven: "دیاری نەکراوە",
      payNote: "پارەدان لە نێوان تۆ و فریلانسەردایە. PixelJobs نە هەڵیدەگرێت و نە گەرەنتی دەکات.",
      image: "وێنە", requirements: "چیمان پێویستە", about_job: "کارەکە", includes: "چی وەردەگریت", youSend: "تۆ چی دەنێریت", similar: "کاری هاوشێوە",
      requestService: "داوای پاکێج بکە", sampleProfile: "پرۆفایلی نموونە", toHome: "سەرەکی",
    },
  };
  const LANGS = { en: { dir: "ltr", label: "English" }, ar: { dir: "rtl", label: "عربي" }, ckb: { dir: "rtl", label: "کوردی" } };

  const ICONS = {
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    briefcase: '<rect width="20" height="14" x="2" y="7" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    bookmark: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
    calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    wallet: '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4M12 17h.01"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    languages: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    plus: '<path d="M5 12h14M12 5v14"/>',
    external: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  };

  const qs = new URLSearchParams(location.search);
  const store = { get(k, d) { try { return localStorage.getItem(k) || d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
  let lang = qs.get("lang") || store.get("pj15-lang", "en"); if (!LANGS[lang]) lang = "en";
  let theme = qs.get("theme") || store.get("pj15-theme", matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  if (theme !== "dark" && theme !== "light") theme = "light";
  let local = {};

  const DIG = "٠١٢٣٤٥٦٧٨٩";
  /** Eastern Arabic digits and separator in Arabic and Sorani, as on local price tags and receipts. */
  const num = (s) => (lang === "en" ? String(s) : String(s).replace(/\d/g, (d) => DIG[d]).replace(/,/g, "٬"));
  const fmt = (n) => num(Number(n).toLocaleString("en-US"));
  const t = (k, v) => { if (k === "revisions" && v && v.n === 1) k = "revision1"; let s = (local[lang] && local[lang][k]) ?? UI[lang][k] ?? (local.en && local.en[k]) ?? UI.en[k] ?? k; if (v) for (const x in v) s = s.replace("{" + x + "}", num(v[x])); return s; };
  const L = (o) => (o == null ? "" : typeof o === "string" ? o : o[lang] ?? o.en);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  /** A sample figure: dashed underline, announced as a placeholder. */
  const ph = (s) => `<span class="ph" title="placeholder">${s}</span>`;
  const money = (n, suffix) => ph(`${fmt(n)} ${lang === "en" ? "IQD" : "د.ع"}`) + (suffix ? ` <span class="per">${t(suffix)}</span>` : "");
  const range = (a, b) => ph(`${fmt(a)}–${fmt(b)} ${lang === "en" ? "IQD" : "د.ع"}`);
  const icon = (name, cls = "") => `<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
  /** Image slot: flat neutral block that names the photo it needs. Never a stock image. */
  const slot = (ratio, desc, cls = "") => `<figure class="slot ${cls}" style="aspect-ratio:${ratio.replace(":", "/")}" role="img" aria-label="${esc(t("image") + " " + ratio + ": " + L(desc))}"><figcaption>${icon("image")}<b>${num(ratio)}</b><span>${esc(L(desc))}</span></figcaption></figure>`;

  function controls() {
    const langs = Object.entries(LANGS).map(([k, v]) => `<button type="button" data-lang="${k}" lang="${k}" aria-pressed="${k === lang}">${v.label}</button>`).join("");
    return `<div class="ctl"><div class="langs" role="group" aria-label="${t("language")}">${langs}</div>
      <button type="button" class="themebtn" data-theme-toggle aria-pressed="${theme === "dark"}" aria-label="${t("theme")}">${theme === "dark" ? icon("sun") + "<span>" + t("light") + "</span>" : icon("moon") + "<span>" + t("dark") + "</span>"}</button></div>`;
  }
  function banner(dirName) {
    const page = document.body.dataset.page;
    const others = ["a", "b", "c"].map((d) => `<a href="../${d}/${page}.html" ${d === dirName ? 'aria-current="page"' : ""}>${d.toUpperCase()}</a>`).join("");
    return `<div class="proto" role="note"><span>${t("banner")}</span><nav aria-label="${t("direction")}"><span>${t("direction")}</span>${others}<a href="../index.html">?</a></nav></div>`;
  }
  function toast(msg) {
    document.querySelector(".toast")?.remove();
    const el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); el.textContent = msg;
    document.body.append(el); setTimeout(() => el.remove(), 2800);
  }
  let viewFn = null, afterFn = null, dirName = "";
  function draw() {
    const r = document.documentElement;
    r.lang = lang; r.dir = LANGS[lang].dir; r.dataset.theme = theme;
    store.set("pj15-lang", lang); store.set("pj15-theme", theme);
    const focusId = document.activeElement && document.activeElement.dataset ? (document.activeElement.dataset.lang ? "lang-" + document.activeElement.dataset.lang : document.activeElement.hasAttribute("data-theme-toggle") ? "theme" : "") : "";
    document.getElementById("root").innerHTML = banner(dirName) + viewFn({ controls: controls() });
    if (focusId === "theme") document.querySelector("[data-theme-toggle]")?.focus();
    else if (focusId) document.querySelector(`[data-lang="${focusId.slice(5)}"]`)?.focus();
    if (afterFn) afterFn({ redraw: draw, toast });
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-lang],[data-theme-toggle],[data-toast]");
    if (!b) return;
    if (b.dataset.lang) { lang = b.dataset.lang; draw(); }
    else if (b.hasAttribute("data-theme-toggle")) { theme = theme === "dark" ? "light" : "dark"; draw(); }
    else { e.preventDefault(); toast(t(b.dataset.toast)); }
  });
  function mount(dir, strings, view, after) { dirName = dir; local = strings || {}; viewFn = view; afterFn = after; draw(); }
  window.PJ = { t, L, num, fmt, esc, ph, money, range, icon, slot, mount, toast, get lang() { return lang; }, get theme() { return theme; } };
})();
