/* Direction B, "Front page": editorial. Jobs and Freelance are the two lead stories, side by side, same size. */
(function () {
  const { t, L, num, fmt, esc, ph, money, range, icon, slot } = PJ;
  const S = {
    en: {
      dateline: "Sunday 13 December 2026", tagline: "The work pages of Kurdistan and Iraq",
      leadJob: "A café on Zakho Road needs a cashier who speaks Badini and Arabic",
      leadJobDek: "Zard Coffee Roasters opens at eight. The job is the counter: orders, the till, and a hand for the baristas when it is quiet.",
      leadSvc: "Shilan draws your shop name in Kurdish and English, so both read from across the street",
      leadSvcDek: "A bilingual logo in five days from a designer in Sulaymaniyah, with files for the sign, the paper bag and Instagram.",
      lookingFor: "Looking for something else?", ph: "cashier Duhok, menu translation, accountant Erbil",
      cities: "This week, by city", newJobs: "new Jobs", newSvcs: "new Services",
      notice: "A note on how this works",
      n1: "Every Job is read by a member of staff before it is published. If three people report one, it comes down until we look again.",
      n2: "A Freelancer’s reviews appear only after a finished Engagement. Where it says “no reviews yet”, there are none, and we do not invent any.",
      n3: "You pay the Freelancer, or the Employer pays you, directly. PixelJobs does not hold money and does not guarantee payment.",
      leadImgJob: "The counter of a small café in Duhok, 8 a.m., barista setting out cups",
      leadImgSvc: "A designer’s desk in Sulaymaniyah: printed logo sketches in Kurdish and English",
      cap: "Photo needed", photoBy: "Photo slot",
      byline: "Posted by", portraitCap: "Shilan Rauf in her studio, Sulaymaniyah",
      in: "in", workTitle: "Recent work", hisServices: "Services by Shilan", compare: "Compare packages",
      revs: "Revisions", price: "Price", choose: "Choose", chosen: "Chosen", what: "Included",
    },
    ar: {
      dateline: "الأحد 13 كانون الأول 2026", tagline: "صفحات العمل في كردستان والعراق",
      leadJob: "مقهى في طريق زاخو يبحث عن كاشير يتكلّم البادينية والعربية",
      leadJobDek: "تفتح «محمصة زەرد» في الثامنة. العمل على الكاونتر: الطلبات والصندوق، ومساعدة الباريستا في الأوقات الهادئة.",
      leadSvc: "شيلان ترسم اسم محلّك بالكردية والإنجليزية، ليُقرأ الاثنان من الرصيف المقابل",
      leadSvcDek: "شعار بلغتين في خمسة أيام من مصمّمة في السليمانية، مع ملفات للافتة والكيس الورقي وإنستغرام.",
      lookingFor: "تبحث عن شيء آخر؟", ph: "كاشير دهوك، ترجمة قائمة، محاسب أربيل",
      cities: "هذا الأسبوع، حسب المدينة", newJobs: "وظيفة جديدة", newSvcs: "خدمة جديدة",
      notice: "ملاحظة عن طريقة العمل",
      n1: "يقرأ أحد أفراد فريقنا كل وظيفة قبل نشرها. إذا بلّغ عنها ثلاثة أشخاص تُحجب حتى نراجعها من جديد.",
      n2: "تظهر تقييمات المستقل فقط بعد تعامل مكتمل. حين نكتب «لا توجد تقييمات بعد» فلا توجد، ولا نختلق شيئًا.",
      n3: "تدفع للمستقل، أو يدفع لك صاحب العمل، مباشرةً. لا يحتفظ PixelJobs بالمال ولا يضمن الدفع.",
      leadImgJob: "كاونتر مقهى صغير في دهوك، الثامنة صباحًا، باريستا يرتّب الأكواب",
      leadImgSvc: "مكتب مصمّمة في السليمانية: مسودات شعار مطبوعة بالكردية والإنجليزية",
      cap: "صورة مطلوبة", photoBy: "مكان صورة",
      byline: "نشرها", portraitCap: "شيلان رؤوف في مرسمها، السليمانية",
      in: "في", workTitle: "أعمال حديثة", hisServices: "خدمات شيلان", compare: "قارن الباقات",
      revs: "التعديلات", price: "السعر", choose: "اختر", chosen: "مختارة", what: "ما تتضمّنه",
    },
    ckb: {
      dateline: "یەکشەممە 13ی کانوونی یەکەمی 2026", tagline: "لاپەڕەکانی کار لە کوردستان و عێراق",
      leadJob: "قاوەخانەیەک لە ڕێگای زاخۆ کاشێرێکی دەوێت کە بادینی و عەرەبی بزانێت",
      leadJobDek: "قاوەی زەرد سەعات هەشت دەکرێتەوە. کارەکە لەسەر کاونتەرە: داواکاری، سندووق، و یارمەتیدانی باریستاکان لە کاتی بێدەنگیدا.",
      leadSvc: "شیلان ناوی دوکانەکەت بە کوردی و ئینگلیزی دەنووسێت، تا هەردووکیان لە ئەوبەری شەقامەوە بخوێنرێنەوە",
      leadSvcDek: "لۆگۆیەکی دووزمانە لە پێنج ڕۆژدا لە دیزاینەرێکی سلێمانییەوە، لەگەڵ فایل بۆ تابلۆ، کیسەی کاغەز و ئینستاگرام.",
      lookingFor: "بەدوای شتێکی تردا دەگەڕێیت؟", ph: "کاشێر دهۆک، وەرگێڕانی مێنیو، ژمێریار هەولێر",
      cities: "ئەم هەفتەیە، بەپێی شار", newJobs: "کاری نوێ", newSvcs: "خزمەتگوزاری نوێ",
      notice: "تێبینییەک دەربارەی چۆنیەتی کارکردن",
      n1: "ئەندامێکی ستاف هەموو کارێک پێش بڵاوکردنەوە دەخوێنێتەوە. ئەگەر سێ کەس ڕاپۆرتی بکەن، لادەبرێت تا دووبارە سەیری دەکەینەوە.",
      n2: "هەڵسەنگاندنی فریلانسەر تەنها دوای کارێکی تەواوبوو دەردەکەوێت. کە دەڵێین «هێشتا هەڵسەنگاندن نییە»، نییە، و هیچ دروست ناکەین.",
      n3: "تۆ ڕاستەوخۆ پارە دەدەیت بە فریلانسەر، یان خاوەنکار پارەت پێدەدات. PixelJobs پارە هەڵناگرێت و گەرەنتی پارەدان ناکات.",
      leadImgJob: "کاونتەری قاوەخانەیەکی بچووک لە دهۆک، سەعات هەشتی بەیانی، باریستا کوپەکان ڕێکدەخات",
      leadImgSvc: "مێزی دیزاینەرێک لە سلێمانی: ڕەشنووسی لۆگۆی چاپکراو بە کوردی و ئینگلیزی",
      cap: "وێنە پێویستە", photoBy: "شوێنی وێنە",
      byline: "بڵاوکەرەوە", portraitCap: "شیلان ڕەئووف لە ستۆدیۆکەی، سلێمانی",
      in: "لە", workTitle: "کارە نوێیەکان", hisServices: "خزمەتگوزارییەکانی شیلان", compare: "پاکێجەکان بەراورد بکە",
      revs: "دەستکاری", price: "نرخ", choose: "هەڵبژێرە", chosen: "هەڵبژێردرا", what: "چی تێدایە",
    },
  };
  const page = document.body.dataset.page;
  const CITY = [["erbil", 41, 96], ["suli", 27, 88], ["duhok", 18, 52], ["kirkuk", 9, 21], ["baghdad", 24, 60], ["basra", 9, 23]];

  const head = (c, cur) => `<header class="mast"><div class="w">
      <div class="topline"><span>${num(t("dateline"))}</span><span class="grow"></span>${c}</div>
      <a class="name" href="home.html">PixelJobs</a><p class="tag">${t("tagline")}</p>
      <nav class="sections" aria-label="Main"><a href="home.html#jobs" ${cur === "jobs" ? 'aria-current="page"' : ""}>${t("jobs")}</a><a href="home.html#freelance" ${cur === "free" ? 'aria-current="page"' : ""}>${t("freelance")}</a>
        <span class="sep" aria-hidden="true"></span>${CITY.map(([k]) => `<a href="home.html#cities">${esc(L(DATA.C[k]))}</a>`).join("")}<span class="grow"></span><a href="#" data-toast="banner">${t("signIn")}</a></nav>
    </div></header>`;
  const foot = () => `<footer class="foot"><div class="w"><a class="name sm" href="home.html">PixelJobs</a><p>${t("tagline")}</p></div></footer>`;
  const dl = (city) => `<span class="dl">${esc(L(city))}</span>`;
  const jobHead = (j) => `<li><a href="job.html">${dl(j.city)}<span class="hd">${esc(L(j.title))}${PJ.lang === "en" ? ", " : "، "}${esc(L(j.emp))}</span><span class="fig">${range(j.min, j.max)} ${t("perMonth")} · ${t(j.type)}</span></a></li>`;
  const svcHead = (s) => `<li><a href="service.html">${dl(s.city)}<span class="hd">${esc(L(s.title))}</span><span class="fig">${esc(L(s.who))} · ${t("from")} ${money(s.price)}${s.per ? " " + t(s.per) : ""} · ${t("days", { n: s.days })}</span></a></li>`;

  const V = {
    home: (c) => `${head(c, "")}<main id="main"><div class="w">
      <div class="front">
        <section class="lead" id="jobs" aria-labelledby="h-jobs">
          <p class="kick"><span id="h-jobs">${t("jobs")}</span><span>${ph(fmt(128))}</span></p>
          ${slot("3:2", t("leadImgJob"))}
          <h2 class="hl"><a href="job.html">${t("leadJob")}</a></h2><p class="dek">${t("leadJobDek")}</p>
          <p class="fig">${range(450000, 550000)} ${t("perMonth")} · ${esc(L(DATA.C.duhok))}</p>
          <ul class="heads">${DATA.jobs.slice(1, 5).map(jobHead).join("")}</ul>
          <p class="acts"><a class="cta" href="#" data-toast="banner">${t("postJob")}</a><a class="more" href="job.html">${t("allJobs")} ${icon("arrow", "flip")}</a></p>
        </section>
        <section class="lead" id="freelance" aria-labelledby="h-free">
          <p class="kick"><span id="h-free">${t("freelance")}</span><span>${ph(fmt(340))}</span></p>
          ${slot("3:2", t("leadImgSvc"))}
          <h2 class="hl"><a href="service.html">${t("leadSvc")}</a></h2><p class="dek">${t("leadSvcDek")}</p>
          <p class="fig">${t("from")} ${money(150000)} · ${esc(L(DATA.C.suli))}</p>
          <ul class="heads">${DATA.services.slice(1, 5).map(svcHead).join("")}</ul>
          <p class="acts"><a class="cta" href="profile.html">${t("offerService")}</a><a class="more" href="service.html">${t("allServices")} ${icon("arrow", "flip")}</a></p>
        </section>
      </div>
      <form class="ask" role="search" id="find" action="job.html"><label for="q">${t("lookingFor")}</label><div><input id="q" type="search" placeholder="${esc(t("ph"))}"><button type="submit" aria-label="${t("search")}">${icon("search")}</button></div></form>
      <section class="cities" id="cities" aria-labelledby="h-c"><h2 id="h-c" class="rubric">${t("cities")}</h2>
        <table><tbody>${CITY.map(([k, j, s]) => `<tr><th scope="row">${esc(L(DATA.C[k]))}</th><td><b>${ph(fmt(j))}</b> ${t("newJobs")}</td><td><b>${ph(fmt(s))}</b> ${t("newSvcs")}</td></tr>`).join("")}</tbody></table></section>
      <section class="notice" aria-labelledby="h-n"><h2 id="h-n" class="rubric">${t("notice")}</h2><div class="cols3"><p>${t("n1")}</p><p>${t("n2")}</p><p>${t("n3")}</p></div></section>
    </div></main>${foot()}`,

    job: (c) => { const j = DATA.job; return `${head(c, "jobs")}<main id="main"><div class="w">
      <article class="story">
        <p class="kick"><a href="home.html#jobs">${t("jobs")}</a><span>${esc(L(j.city))}</span></p>
        <h1 class="big">${esc(L(j.title))}</h1>
        <p class="stand">${esc(L(j.emp))}. ${range(j.min, j.max)} ${t("perMonth")}, ${t(j.type)}.</p>
        <p class="by">${t("byline")} <b>${esc(L(j.emp))}</b> · ${ph(t("postedAgo", { n: j.ago }))} · <span>${icon("shield")} ${t("checked")}</span></p>
        <figure class="leadfig">${slot("16:9", j.img)}<figcaption>${t("photoBy")}: ${esc(L(j.img))}</figcaption></figure>
        <div class="body">
          <div class="text"><p class="drop">${esc(L(j.body))}</p>
            <h2 class="sub">${t("requirements")}</h2><ul class="dash">${j.reqs.map((r) => `<li>${esc(L(r))}</li>`).join("")}</ul>
            <aside class="warn"><h2>${t("safety")}</h2><p>${t("tip1")} ${t("tip2")} ${t("tip3")}</p></aside>
            <button class="report" data-toast="reported">${icon("flag")}${t("report")}</button>
          </div>
          <aside class="rail"><div class="fact">
            <dl><dt>${t("salary")}</dt><dd>${range(j.min, j.max)}<small> ${t("perMonth")}</small></dd><dt>${t("hours")}</dt><dd>${num(L(j.hours))}</dd><dt>${t("type")}</dt><dd>${t(j.type)}</dd><dt>${t("city")}</dt><dd>${esc(L(j.city))}</dd></dl>
            <a class="cta full" href="#" data-toast="applyNote">${icon("chat")}${t("applyWa")}</a>
            <a class="cta o full" href="#" data-toast="applyNote">${icon("phone")}<span dir="ltr">${ph("+964 750 000 0000")}</span></a>
            <p class="small">${t("applyNote")}</p>
            <button class="save" id="save" aria-pressed="false">${icon("bookmark")}<span>${t("save")}</span></button></div>
            <h2 class="rubric">${t("similar")}</h2><ul class="heads">${DATA.jobs.slice(1, 4).map(jobHead).join("")}</ul></aside>
        </div>
      </article></div></main>${foot()}`; },

    profile: (c) => { const p = DATA.person; return `${head(c, "free")}<main id="main"><div class="w">
      <article class="feature">
        <figure class="portrait">${slot("4:5", p.portrait)}<figcaption>${t("photoBy")}: ${t("portraitCap")}</figcaption></figure>
        <div class="intro"><p class="kick"><a href="home.html#freelance">${t("freelance")}</a><span>${t("sampleProfile")}</span></p>
          <h1 class="big">${esc(L(p.name))}</h1><p class="stand">${esc(L(p.role))}</p>
          <p class="tongues">${p.langs.map((x, i) => `<span lang="${["ckb", "ar", "en"][i]}" dir="${i < 2 ? "rtl" : "ltr"}">${x}</span>`).join("")}</p>
          <p class="drop">${esc(L(p.bio))}</p>
          <p class="by">${esc(L(p.city))} · ${t("memberSince")} ${ph(num(p.since))} · ${t("reviews")}: ${num(0)}</p>
          <p class="acts"><a class="cta" href="service.html">${t("requestService")}</a><a class="cta o" href="#" data-toast="banner">${icon("chat")}${t("message")}</a></p></div>
      </article>
      <section class="spread" aria-labelledby="h-w"><h2 id="h-w" class="rubric">${t("workTitle")}</h2>
        <div class="mosaic">${p.work.map((w, i) => `<figure class="m${i}">${slot(i === 0 ? "4:5" : i === 3 ? "16:9" : "1:1", w)}<figcaption>${esc(L(w))}</figcaption></figure>`).join("")}</div></section>
      <div class="two">
        <section aria-labelledby="h-s"><h2 id="h-s" class="rubric">${t("hisServices")}</h2><ul class="heads">${DATA.services.slice(0, 1).map(svcHead).join("")}<li><a href="service.html">${dl(p.city)}<span class="hd">${esc(L({ en: "Three-language café menu board", ar: "لوحة قائمة مقهى بثلاث لغات", ckb: "تەختەی مێنیوی قاوەخانە بە سێ زمان" }))}</span><span class="fig">${t("from")} ${money(80000)} · ${t("days", { n: 4 })}</span></a></li></ul></section>
        <section aria-labelledby="h-r"><h2 id="h-r" class="rubric">${t("reviews")}</h2><p class="none">${t("noReviews")}</p><p class="small">${t("payNote")}</p></section>
      </div></div></main>${foot()}`; },

    service: (c) => { const s = DATA.service, st = REQ.s; return `${head(c, "free")}<main id="main"><div class="w">
      <article class="story">
        <p class="kick"><a href="home.html#freelance">${t("freelance")}</a><span>${esc(L(s.city))}</span></p>
        <h1 class="big mid">${esc(L(s.title))}</h1>
        <p class="stand">${esc(L(s.body))}</p>
        <p class="by">${t("byline")} <a href="profile.html"><b>${esc(L(s.who))}</b></a> · ${esc(L(s.city))} · ${t("reviews")}: ${num(0)}</p>
        <figure class="leadfig">${slot("16:9", s.img)}<figcaption>${t("photoBy")}: ${esc(L(s.img))}</figcaption></figure>
        <div class="body">
          <div class="text">
            <h2 class="sub">${t("compare")}</h2>
            <div class="tbl"><table class="cmp"><thead><tr><td></td>${s.tiers.map((x, i) => `<th scope="col" class="${i === st.tier ? "on" : ""}">${t(x.k)}</th>`).join("")}</tr></thead><tbody>
              <tr><th scope="row">${t("price")}</th>${s.tiers.map((x, i) => `<td class="p ${i === st.tier ? "on" : ""}">${money(x.price)}</td>`).join("")}</tr>
              <tr><th scope="row">${t("what")}</th>${s.tiers.map((x, i) => `<td class="${i === st.tier ? "on" : ""}">${esc(L(x.what))}</td>`).join("")}</tr>
              <tr><th scope="row">${t("deliveredIn")}</th>${s.tiers.map((x, i) => `<td class="${i === st.tier ? "on" : ""}">${t("days", { n: x.days })}</td>`).join("")}</tr>
              <tr><th scope="row">${t("revs")}</th>${s.tiers.map((x, i) => `<td class="${i === st.tier ? "on" : ""}">${num(x.rev)}</td>`).join("")}</tr>
              <tr><td></td>${s.tiers.map((x, i) => `<td class="${i === st.tier ? "on" : ""}"><button type="button" data-tier="${i}" aria-pressed="${i === st.tier}">${i === st.tier ? icon("check") + t("chosen") : t("choose")}<span class="vh"> ${t(x.k)}</span></button></td>`).join("")}</tr>
            </tbody></table></div>
            <h2 class="sub">${t("youSend")}</h2><p class="drop">${esc(L(s.send))}</p>
            <h2 class="sub">${t("reviews")}</h2><p class="none">${t("noReviews")}</p>
          </div>
          <aside class="rail"><div class="fact req">${REQ.html()}</div><p class="small">${t("payNote")}</p></aside>
        </div>
      </article></div></main>${foot()}`; },
  };

  PJ.mount("b", S, ({ controls }) => V[page](controls), ({ redraw }) => {
    const sv = document.getElementById("save");
    if (sv) sv.onclick = () => { const on = sv.getAttribute("aria-pressed") !== "true"; sv.setAttribute("aria-pressed", on); sv.querySelector("span").textContent = on ? t("saved") : t("save"); };
    if (page === "service") REQ.wire(redraw);
  });
})();
