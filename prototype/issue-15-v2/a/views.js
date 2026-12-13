/* Direction A, "Signboard". */
(function () {
  const { t, L, num, fmt, esc, ph, money, range, icon, slot } = PJ;
  const S = {
    en: { hero: "A logo by Thursday. A cashier by Sunday.", ph: "Try “cashier Duhok” or “menu translation”", openJobs: "open Jobs across Kurdistan and Iraq", liveServices: "Services from local Freelancers",
      r1: "Every Job is checked by staff before it appears.", r1s: "Reported three times? It is hidden until we look.", r2: "Reviews only after finished work.", r2s: "No reviews yet means exactly that. We never fill the gap.", r3: "Payment stays between you.", r3s: "PixelJobs never holds money and does not guarantee payment.",
      strip: "Trilingual shop signs on one street in Erbil’s bazaar, morning light", cityEyebrow: "Duhok" },
    ar: { hero: "شعار قبل الخميس. كاشير قبل الأحد.", ph: "جرّب «كاشير دهوك» أو «ترجمة قائمة»", openJobs: "وظيفة مفتوحة في كردستان والعراق", liveServices: "خدمة من مستقلين محليين",
      r1: "كل وظيفة يراجعها فريقنا قبل ظهورها.", r1s: "بلّغ عنها ثلاثة أشخاص؟ تُخفى حتى نراجعها.", r2: "التقييمات فقط بعد إنجاز العمل.", r2s: "«لا توجد تقييمات بعد» تعني ذلك حرفيًا. لا نملأ الفراغ أبدًا.", r3: "الدفع يبقى بينكما.", r3s: "لا يحتفظ PixelJobs بالمال أبدًا ولا يضمن الدفع.",
      strip: "لافتات محلات بثلاث لغات في شارع واحد في سوق أربيل، ضوء الصباح" },
    ckb: { hero: "لۆگۆیەک تا پێنجشەممە. کاشێرێک تا یەکشەممە.", ph: "تاقی بکەرەوە «کاشێر دهۆک» یان «وەرگێڕانی مێنیو»", openJobs: "کاری کراوە لە کوردستان و عێراق", liveServices: "خزمەتگوزاری لە فریلانسەرانی ناوخۆ",
      r1: "ستاف هەموو کارێک پێش دەرکەوتن دەپشکنێت.", r1s: "سێ کەس ڕاپۆرتیان کرد؟ دەشاردرێتەوە تا سەیری دەکەین.", r2: "هەڵسەنگاندن تەنها دوای کاری تەواوبوو.", r2s: "«هێشتا هەڵسەنگاندن نییە» واتە هەر ئەوە. هەرگیز بۆشاییەکە پڕ ناکەینەوە.", r3: "پارەدان لە نێوان ئێوەدا دەمێنێتەوە.", r3s: "PixelJobs هەرگیز پارە هەڵناگرێت و گەرەنتی پارەدان ناکات.",
      strip: "تابلۆی دوکانی سێ زمانە لە یەک شەقامی بازاڕی هەولێر، ڕووناکی بەیانی" },
  };
  const HERO = { en: S.en.hero, ar: S.ar.hero, ckb: S.ckb.hero };
  const DIRS = { en: "ltr", ar: "rtl", ckb: "rtl" };
  const page = document.body.dataset.page;

  function head(c, cur) {
    return `<header class="top"><div class="w">
      <a class="mark" href="home.html">PixelJobs</a>
      <nav class="nav" aria-label="Main"><a href="home.html#jobs" ${cur === "jobs" ? 'aria-current="page"' : ""}>${t("jobs")}</a><a href="home.html#freelance" ${cur === "free" ? 'aria-current="page"' : ""}>${t("freelance")}</a></nav>
      <span class="grow"></span>${c}<a class="signin" href="#" data-toast="banner">${t("signIn")}</a></div></header>`;
  }
  const foot = () => `<footer><div class="w"><p class="big" aria-hidden="true">PixelJobs</p><p class="links"><span>Erbil · Sulaymaniyah · Duhok · Kirkuk · Baghdad · Basra</span></p></div></footer>`;
  const jobRow = (j) => `<li><a href="job.html"><span class="rt">${esc(L(j.title))}</span><span class="rm">${esc(L(j.emp))} · ${esc(L(j.city))} · ${t(j.type)}</span><span class="rp">${range(j.min, j.max)}<small>${t("perMonth")}</small></span></a></li>`;
  const svcRow = (s) => `<li><a href="service.html"><span class="rt">${esc(L(s.title))}</span><span class="rm">${esc(L(s.who))} · ${esc(L(s.city))} · ${t("days", { n: s.days })}</span><span class="rp"><small>${t("from")}</small>${money(s.price)}${s.per ? `<small>${t(s.per)}</small>` : ""}</span></a></li>`;

  const V = {
    home: (c) => `${head(c, "")}<main id="main">
      <section class="hero"><div class="w">
        <h1>${esc(HERO[PJ.lang])}</h1>
        <div class="also">${Object.keys(HERO).filter((k) => k !== PJ.lang).map((k) => `<p lang="${k}" dir="${DIRS[k]}">${esc(HERO[k])}</p>`).join("")}</div>
        <form class="find" role="search" id="find"><div class="seg" role="group" aria-label="${t("search")}"><button type="button" aria-pressed="true" data-to="job.html">${t("jobs")}</button><button type="button" aria-pressed="false" data-to="service.html">${t("freelance")}</button></div>
          <label class="vh" for="q">${t("search")}</label><input id="q" type="search" placeholder="${esc(t("ph"))}"><button class="go" type="submit" aria-label="${t("search")}">${icon("arrow", "flip")}</button></form>
      </div></section>
      <div class="w"><section class="halves">
        <div class="half" id="jobs"><h2>${t("jobs")}</h2><p class="count">${ph(fmt(128))} ${t("openJobs")}</p><ul class="rows">${DATA.jobs.slice(0, 4).map(jobRow).join("")}</ul>
          <a class="btn full" href="#" data-toast="banner">${icon("plus")}${t("postJob")}</a><a class="more" href="job.html">${t("allJobs")} ${icon("arrow", "flip")}</a></div>
        <div class="half" id="freelance"><h2>${t("freelance")}</h2><p class="count">${ph(fmt(340))} ${t("liveServices")}</p><ul class="rows">${DATA.services.slice(0, 4).map(svcRow).join("")}</ul>
          <a class="btn full" href="profile.html">${icon("plus")}${t("offerService")}</a><a class="more" href="service.html">${t("allServices")} ${icon("arrow", "flip")}</a></div>
      </section></div>
      <section class="strip">${slot("21:9", t("strip"))}</section>
      <div class="w"><ol class="rules">${[1, 2, 3].map((n) => `<li><b aria-hidden="true">${num(n)}</b><p>${t("r" + n)}</p><span>${t("r" + n + "s")}</span></li>`).join("")}</ol></div>
    </main>${foot()}`,

    job: (c) => { const j = DATA.job; return `${head(c, "jobs")}<main id="main"><div class="w">
      <p class="crumb"><a href="home.html#jobs">${t("jobs")}</a><span>/</span><span>${esc(L(j.city))}</span></p>
      <div class="title"><h1>${esc(L(j.title))}</h1><p class="sub">${esc(L(j.emp))}, ${esc(L(j.city))}</p></div>
      <dl class="spec"><div><dt>${icon("wallet")}${t("salary")}</dt><dd>${range(j.min, j.max)} <small>${t("perMonth")}</small></dd></div><div><dt>${icon("clock")}${t("hours")}</dt><dd>${num(L(j.hours))}</dd></div><div><dt>${icon("briefcase")}${t("type")}</dt><dd>${t(j.type)}</dd></div><div><dt>${icon("calendar")}${t("posted")}</dt><dd>${ph(t("postedAgo", { n: j.ago }))}</dd></div></dl>
      <div class="cols"><article>
        <h2>${t("about_job")}</h2><p class="prose">${esc(L(j.body))}</p>
        <div style="margin:28px 0">${slot("3:2", j.img)}</div>
        <h2>${t("requirements")}</h2><ol class="num">${j.reqs.map((r) => `<li>${esc(L(r))}</li>`).join("")}</ol>
      </article>
      <aside class="side"><div class="box">
        <a class="btn full" href="#" data-toast="applyNote">${icon("chat")}${t("applyWa")}</a>
        <a class="btn o full" href="#" data-toast="applyNote">${icon("phone")}<span dir="ltr">${ph("+964 750 000 0000")}</span></a>
        <p class="note">${t("applyNote")}</p>
        <p class="flag">${icon("shield")}${t("checked")}</p>
        <button class="tog" id="save" aria-pressed="false">${icon("bookmark")}<span>${t("save")}</span></button>
      </div></aside></div></div>
      <section class="band"><div class="w"><h2>${t("safety")}</h2><ol><li>${t("tip1")}</li><li>${t("tip2")}</li><li>${t("tip3")}</li></ol></div></section>
      <div class="w"><button class="report" data-toast="reported">${icon("flag")}${t("report")}</button></div>
    </main>${foot()}`; },

    profile: (c) => { const p = DATA.person; return `${head(c, "free")}<main id="main"><div class="w">
      <p class="crumb"><a href="home.html#freelance">${t("freelance")}</a><span>/</span><span>${t("sampleProfile")}</span></p>
      <section class="person"><div><div class="title" style="border:0;padding-bottom:0"><h1>${esc(L(p.name))}</h1><p class="sub">${esc(L(p.role))}</p></div>
        <div class="tongues" aria-label="${t("languages")}">${p.langs.map((x, i) => `<span lang="${["ckb", "ar", "en"][i]}" dir="${i < 2 ? "rtl" : "ltr"}">${x}</span>`).join("")}</div></div>
        ${slot("4:5", p.portrait)}</section>
      <div class="cols"><article>
        <h2>${t("about")}</h2><p class="prose">${esc(L(p.bio))}</p>
        <h2>${t("services")}</h2><ul class="rows">${DATA.services.slice(0, 1).map(svcRow).join("")}<li><a href="service.html"><span class="rt">${esc(L({ en: "Three-language café menu board", ar: "لوحة قائمة مقهى بثلاث لغات", ckb: "تەختەی مێنیوی قاوەخانە بە سێ زمان" }))}</span><span class="rm">${esc(L(p.city))} · ${t("days", { n: 4 })}</span><span class="rp"><small>${t("from")}</small>${money(80000)}</span></a></li></ul>
        <h2>${t("portfolio")}</h2><div class="grid2">${p.work.map((w) => `<figure class="cap">${slot("4:3", w)}<p>${esc(L(w))}</p></figure>`).join("")}</div>
        <h2>${t("reviews")}</h2><p class="empty">${t("noReviews")}</p>
      </article>
      <aside class="side"><div class="box"><dl class="facts"><div><dt>${t("city")}</dt><dd>${esc(L(p.city))}</dd></div><div><dt>${t("memberSince")}</dt><dd>${ph(num(p.since))}</dd></div><div><dt>${t("reviews")}</dt><dd>${num(0)}</dd></div></dl>
        <a class="btn full" href="service.html">${t("requestService")}</a><a class="btn o full" href="#" data-toast="banner">${icon("chat")}${t("message")}</a></div>
        <p class="pay">${t("payNote")}</p></aside></div></div></main>${foot()}`; },

    service: (c) => { const s = DATA.service, st = REQ.s; return `${head(c, "free")}<main id="main"><div class="w">
      <p class="crumb"><a href="home.html#freelance">${t("freelance")}</a><span>/</span><span>${esc(L(s.city))}</span></p>
      <div class="title"><h1 class="long">${esc(L(s.title))}</h1><p class="sub"><a href="profile.html">${esc(L(s.who))}</a>, ${esc(L(s.city))}</p></div>
      <div class="cols"><article>
        ${slot("16:9", s.img)}
        <h2 style="margin-top:34px">${t("packages")}</h2>
        <div class="tiers">${s.tiers.map((x, i) => `<div class="tier ${i === st.tier ? "on" : ""}"><h3>${t(x.k)}</h3><p class="p">${money(x.price)}</p><p>${esc(L(x.what))}</p><ul><li>${icon("clock")}${t("deliveryIn", { n: x.days })}</li><li>${icon("refresh")}${t("revisions", { n: x.rev })}</li></ul><button type="button" data-tier="${i}" aria-pressed="${i === st.tier}">${i === st.tier ? icon("check") : ""}${t(x.k)}</button></div>`).join("")}</div>
        <h2>${t("includes")}</h2><p class="prose">${esc(L(s.body))}</p>
        <h2>${t("youSend")}</h2><p class="prose">${esc(L(s.send))}</p>
        <h2>${t("reviews")}</h2><p class="empty">${t("noReviews")}</p>
      </article>
      <aside class="side"><div class="req">${REQ.html()}</div><p class="pay">${t("payNote")}</p></aside></div></div></main>${foot()}`; },
  };

  PJ.mount("a", S, ({ controls }) => V[page](controls), ({ redraw }) => {
    const f = document.getElementById("find");
    if (f) {
      const q = document.getElementById("q");
      f.querySelectorAll("[data-to]").forEach((b) => (b.onclick = () => f.querySelectorAll("[data-to]").forEach((x) => x.setAttribute("aria-pressed", x === b))));
      f.onsubmit = (e) => { e.preventDefault(); location.href = f.querySelector('[aria-pressed="true"]').dataset.to; };
      q.setAttribute("aria-describedby", "");
    }
    const sv = document.getElementById("save");
    if (sv) sv.onclick = () => { const on = sv.getAttribute("aria-pressed") !== "true"; sv.setAttribute("aria-pressed", on); sv.querySelector("span").textContent = on ? t("saved") : t("save"); };
    if (page === "service") REQ.wire(redraw);
  });
})();
