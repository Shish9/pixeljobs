/* Direction C, "Board": utilitarian. Two equal lists, Jobs and Services, filterable by city. Dense, fast, list-first. */
(function () {
  const { t, L, num, fmt, esc, ph, icon, slot } = PJ;
  const S = {
    en: {
      board: "Board", ph: "Search Jobs and Services", all: "All cities", job: "Job", service: "Service", where: "City", pay: "IQD 000s / month", fromCol: "From, IQD 000s", ago: "Posted", time: "Time",
      today: "Updated", showing: "Showing {n}", none: "Nothing in this city yet in the sample.",
      ruleH: "Board rules", r1: "Staff check every Job before it goes up.", r2: "Three reports and a Job is hidden for review.", r3: "Reviews only after finished work. Payment is between you.",
      ref: "Ref.", moreIn: "More Jobs in Duhok", stripImg: "Paper job notices taped to a shop window in Sulaymaniyah",
      pick: "Pick a package", reviewsN: "Reviews", nReviews: "0, none yet", langsL: "Languages",
    },
    ar: {
      board: "اللوحة", ph: "ابحث في الوظائف والخدمات", all: "كل المدن", job: "الوظيفة", service: "الخدمة", where: "المدينة", pay: "ألف د.ع / شهر", fromCol: "ابتداءً من، ألف د.ع", ago: "نُشرت", time: "المدة",
      today: "آخر تحديث", showing: "يعرض {n}", none: "لا شيء في هذه المدينة بعد في العيّنة.",
      ruleH: "قواعد اللوحة", r1: "يراجع فريقنا كل وظيفة قبل نشرها.", r2: "ثلاثة بلاغات وتُخفى الوظيفة للمراجعة.", r3: "التقييمات فقط بعد إنجاز العمل. الدفع بينكما.",
      ref: "رقم", moreIn: "وظائف أخرى في دهوك", stripImg: "إعلانات عمل ورقية ملصقة على واجهة محل في السليمانية",
      pick: "اختر باقة", reviewsN: "التقييمات", nReviews: "٠، لا توجد بعد", langsL: "اللغات",
    },
    ckb: {
      board: "تەختە", ph: "لە کار و خزمەتگوزارییەکاندا بگەڕێ", all: "هەموو شارەکان", job: "کار", service: "خزمەتگوزاری", where: "شار", pay: "هەزار دینار / مانگ", fromCol: "لە، هەزار دینار", ago: "بڵاوکرایەوە", time: "ماوە",
      today: "دوایین نوێکردنەوە", showing: "{n} پیشان دەدرێت", none: "هێشتا هیچ لەم شارەدا لە نموونەکەدا نییە.",
      ruleH: "یاساکانی تەختە", r1: "ستاف هەموو کارێک پێش بڵاوبوونەوە دەپشکنێت.", r2: "سێ ڕاپۆرت و کارەکە بۆ پشکنین دەشاردرێتەوە.", r3: "هەڵسەنگاندن تەنها دوای کاری تەواوبوو. پارەدان لە نێوان ئێوەدایە.",
      ref: "ژمارە", moreIn: "کاری تر لە دهۆک", stripImg: "ئاگاداری کاری کاغەزی لەسەر جامی دوکانێک لە سلێمانی",
      pick: "پاکێجێک هەڵبژێرە", reviewsN: "هەڵسەنگاندن", nReviews: "٠، هێشتا نییە", langsL: "زمانەکان",
    },
  };
  const page = document.body.dataset.page;
  const CITIES = ["erbil", "suli", "duhok", "kirkuk", "baghdad", "basra"];
  const st = { city: "", tab: "jobs" };
  const inCity = (x) => !st.city || x.city === DATA.C[st.city];
  /** The yellow price tag: the only colour on the board. */
  const tag = (html) => `<mark class="tag">${html}</mark>`;
  /** Board columns show thousands of IQD, as people write prices in job channels ("450–550"). */
  const short = (n) => fmt(Math.round(n / 1000));
  const agoS = (n) => num(n) + ({ en: "d", ar: " يوم", ckb: " ڕۆژ" })[PJ.lang];

  const head = (c) => `<header class="bar"><div class="w">
      <a class="logo" href="home.html"><b>PixelJobs</b><span>${t("board")}</span></a>
      <form class="q" role="search" id="find" action="home.html"><label class="vh" for="q">${t("search")}</label>${icon("search")}<input id="q" type="search" placeholder="${esc(t("ph"))}"></form>
      ${c}<a class="signin" href="#" data-toast="banner">${t("signIn")}</a></div></header>`;
  const foot = () => `<footer class="foot"><div class="w"><b>PixelJobs</b><span>Erbil · Sulaymaniyah · Duhok · Kirkuk · Baghdad · Basra</span></div></footer>`;
  const crumbs = (...xs) => `<p class="crumbs">${xs.join(`<span aria-hidden="true">/</span>`)}</p>`;

  const jobRows = (list) => list.map((j) => `<tr><td><a href="job.html" class="tt">${esc(L(j.title))}</a><span class="sub">${esc(L(j.emp))} · ${t(j.type)}</span></td><td>${esc(L(j.city))}</td><td class="n">${tag(ph(short(j.min) + "–" + short(j.max)))}</td><td class="n dim">${ph(agoS(j.ago))}</td></tr>`).join("");
  const svcRows = (list) => list.map((s) => `<tr><td><a href="service.html" class="tt">${esc(L(s.title))}</a><span class="sub">${esc(L(s.who))}</span></td><td>${esc(L(s.city))}</td><td class="n">${tag(ph(short(s.price)))}${s.per ? `<span class="sub">${t(s.per)}</span>` : ""}</td><td class="n dim">${t("days", { n: s.days })}</td></tr>`).join("");
  const table = (cols, body, empty) => `<table class="list"><thead><tr>${cols.map((c, i) => `<th scope="col" class="${i > 1 ? "n" : ""}">${c}</th>`).join("")}</tr></thead><tbody>${body || `<tr><td colspan="4" class="dim">${empty}</td></tr>`}</tbody></table>`;

  const V = {
    home: (c) => {
      const J = DATA.jobs.filter(inCity), Sv = DATA.services.filter(inCity);
      return `${head(c)}<main id="main">
      <div class="chips"><div class="w" role="group" aria-label="${t("city")}"><button type="button" data-city="" aria-pressed="${!st.city}">${t("all")}</button>${CITIES.map((k) => `<button type="button" data-city="${k}" aria-pressed="${st.city === k}">${esc(L(DATA.C[k]))}</button>`).join("")}
        <span class="grow"></span><span class="dim stamp">${t("today")} ${ph(num("09:40"))}</span></div></div>
      <div class="w">
        <div class="tabs" role="tablist"><button role="tab" type="button" data-tab="jobs" aria-selected="${st.tab === "jobs"}">${t("jobs")} <b>${ph(fmt(128))}</b></button><button role="tab" type="button" data-tab="svcs" aria-selected="${st.tab === "svcs"}">${t("services")} <b>${ph(fmt(340))}</b></button></div>
        <div class="board" data-show="${st.tab}">
          <section class="col jobs" id="jobs" aria-labelledby="h-j"><div class="colhead"><h2 id="h-j">${t("jobs")} <b>${ph(fmt(128))}</b></h2><a class="act" href="#" data-toast="banner">${icon("plus")}${t("postJob")}</a></div>
            ${table([t("job"), t("where"), t("pay"), t("ago")], jobRows(J), t("none"))}
            <p class="foot-l"><span class="dim">${t("showing", { n: J.length })}</span><a href="job.html">${t("allJobs")} ${icon("arrow", "flip")}</a></p></section>
          <section class="col svcs" id="freelance" aria-labelledby="h-s"><div class="colhead"><h2 id="h-s">${t("services")} <b>${ph(fmt(340))}</b></h2><a class="act" href="profile.html">${icon("plus")}${t("offerService")}</a></div>
            ${table([t("service"), t("where"), t("fromCol"), t("time")], svcRows(Sv), t("none"))}
            <p class="foot-l"><span class="dim">${t("showing", { n: Sv.length })}</span><a href="service.html">${t("allServices")} ${icon("arrow", "flip")}</a></p></section>
        </div>
        <section class="under"><div class="strip">${slot("4:1", t("stripImg"))}</div>
          <div class="rulesC"><h2>${t("ruleH")}</h2><ol>${[1, 2, 3].map((n) => `<li><span class="k">${num(n)}</span>${t("r" + n)}</li>`).join("")}</ol></div></section>
      </div></main>${foot()}`;
    },

    job: (c) => { const j = DATA.job; return `${head(c)}<main id="main" class="w page">
      ${crumbs(`<a href="home.html#jobs">${t("jobs")}</a>`, esc(L(j.city)), `<span class="mono">${t("ref")} <bdi dir="ltr">${ph(num("J-2041"))}</bdi></span>`)}
      <div class="split"><div>
        <h1>${esc(L(j.title))}</h1><p class="lede">${esc(L(j.emp))} · ${esc(L(j.city))} <span class="ok">${icon("shield")}${t("checked")}</span></p>
        <table class="kv"><tbody>
          <tr><th scope="row">${t("salary")}</th><td>${tag(PJ.range(j.min, j.max))} ${t("perMonth")}</td></tr>
          <tr><th scope="row">${t("hours")}</th><td>${num(L(j.hours))}</td></tr><tr><th scope="row">${t("type")}</th><td>${t(j.type)}</td></tr>
          <tr><th scope="row">${t("city")}</th><td>${esc(L(j.city))}</td></tr><tr><th scope="row">${t("posted")}</th><td>${ph(t("postedAgo", { n: j.ago }))}</td></tr></tbody></table>
        <div class="tool"><a class="act main" href="#" data-toast="applyNote">${icon("chat")}${t("applyWa")}</a><a class="act" href="#" data-toast="applyNote">${icon("phone")}${t("call")}</a><button type="button" class="act" id="save" aria-pressed="false">${icon("bookmark")}<span>${t("save")}</span></button><button type="button" class="act ghost" data-toast="reported">${icon("flag")}${t("report")}</button></div>
        <p class="dim small">${t("applyNote")}</p>
        <h2 class="h">${t("about_job")}</h2><p class="txt">${esc(L(j.body))}</p>
        <h2 class="h">${t("requirements")}</h2><ul class="checks">${j.reqs.map((r) => `<li>${icon("check")}${esc(L(r))}</li>`).join("")}</ul>
        <div class="warnC"><h2>${icon("alert")}${t("safety")}</h2><ul><li>${t("tip1")}</li><li>${t("tip2")}</li><li>${t("tip3")}</li></ul></div>
      </div>
      <aside>${slot("3:2", j.img)}<h2 class="h">${t("moreIn")}</h2>${table([t("job"), t("where"), t("pay"), t("ago")], jobRows(DATA.jobs.slice(1, 4)))}</aside></div>
      <div class="dock"><a class="act main" href="#" data-toast="applyNote">${icon("chat")}${t("applyWa")}</a><a class="act" href="#" data-toast="applyNote" aria-label="${t("call")}">${icon("phone")}</a></div>
    </main>${foot()}`; },

    profile: (c) => { const p = DATA.person; return `${head(c)}<main id="main" class="w page">
      ${crumbs(`<a href="home.html#freelance">${t("freelance")}</a>`, t("sampleProfile"))}
      <section class="who">${slot("1:1", p.portrait, "face")}<div><h1>${esc(L(p.name))}</h1><p class="lede">${esc(L(p.role))}</p>
        <dl class="inline"><div><dt>${t("city")}</dt><dd>${esc(L(p.city))}</dd></div><div><dt>${t("memberSince")}</dt><dd>${ph(num(p.since))}</dd></div><div><dt>${t("reviewsN")}</dt><dd>${t("nReviews")}</dd></div><div><dt>${t("langsL")}</dt><dd>${p.langs.map((x, i) => `<bdi lang="${["ckb", "ar", "en"][i]}" dir="${i < 2 ? "rtl" : "ltr"}">${x}</bdi>`).join(" · ")}</dd></div></dl></div>
        <div class="tool col"><a class="act main" href="service.html">${t("requestService")}</a><a class="act" href="#" data-toast="banner">${icon("chat")}${t("message")}</a></div></section>
      <h2 class="h">${t("services")}</h2>${table([t("service"), t("where"), t("fromCol"), t("time")], svcRows(DATA.services.slice(0, 1)) + `<tr><td><a href="service.html" class="tt">${esc(L({ en: "Three-language café menu board", ar: "لوحة قائمة مقهى بثلاث لغات", ckb: "تەختەی مێنیوی قاوەخانە بە سێ زمان" }))}</a><span class="sub">${esc(L(p.name))}</span></td><td>${esc(L(p.city))}</td><td class="n">${tag(ph(short(80000)))}</td><td class="n dim">${t("days", { n: 4 })}</td></tr>`)}
      <h2 class="h">${t("portfolio")}</h2><div class="thumbs">${p.work.map((w) => `<figure>${slot("4:3", w)}<figcaption>${esc(L(w))}</figcaption></figure>`).join("")}</div>
      <div class="split even"><div><h2 class="h">${t("about")}</h2><p class="txt">${esc(L(p.bio))}</p></div><div><h2 class="h">${t("reviews")}</h2><p class="txt">${t("noReviews")}</p><p class="dim small">${t("payNote")}</p></div></div>
    </main>${foot()}`; },

    service: (c) => { const s = DATA.service, r = REQ.s; return `${head(c)}<main id="main" class="w page">
      ${crumbs(`<a href="home.html#freelance">${t("freelance")}</a>`, esc(L(s.city)), `<span class="mono">${t("ref")} <bdi dir="ltr">${ph(num("S-0388"))}</bdi></span>`)}
      <div class="split"><div>
        <h1>${esc(L(s.title))}</h1><p class="lede"><a href="profile.html">${esc(L(s.who))}</a> · ${esc(L(s.city))} · ${t("reviewsN")}: ${num(0)}</p>
        <div class="hero-s">${slot("16:9", s.img)}</div>
        <h2 class="h">${t("pick")}</h2>
        <div class="pk" role="radiogroup" aria-label="${t("packages")}">${s.tiers.map((x, i) => `<button type="button" role="radio" data-tier="${i}" aria-checked="${i === r.tier}" class="pkrow"><span class="dot" aria-hidden="true"></span><b>${t(x.k)}</b><span class="w1">${esc(L(x.what))}</span><span class="dim">${t("days", { n: x.days })} · ${t("revisions", { n: x.rev })}</span>${tag(PJ.money(x.price))}</button>`).join("")}</div>
        <table class="kv"><tbody><tr><th scope="row">${t("includes")}</th><td>${esc(L(s.body))}</td></tr><tr><th scope="row">${t("youSend")}</th><td>${esc(L(s.send))}</td></tr><tr><th scope="row">${t("reviews")}</th><td>${t("noReviews")}</td></tr></tbody></table>
      </div>
      <aside><div class="reqC">${REQ.html()}</div><p class="dim small">${t("payNote")}</p></aside></div>
    </main>${foot()}`; },
  };

  PJ.mount("c", S, ({ controls }) => V[page](controls), ({ redraw }) => {
    document.querySelectorAll("[data-city]").forEach((b) => (b.onclick = () => { st.city = b.dataset.city; redraw(); document.querySelector(`[data-city="${st.city}"]`)?.focus(); }));
    document.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { st.tab = b.dataset.tab; redraw(); document.querySelector(`[data-tab="${st.tab}"]`)?.focus(); }));
    const sv = document.getElementById("save");
    if (sv) sv.onclick = () => { const on = sv.getAttribute("aria-pressed") !== "true"; sv.setAttribute("aria-pressed", on); sv.querySelector("span").textContent = on ? t("saved") : t("save"); };
    if (page === "service") REQ.wire(redraw);
  });
})();
