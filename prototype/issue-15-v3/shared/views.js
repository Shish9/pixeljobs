/* Screens for round 3. Home has three variations (A1, A2, A3); every other screen uses the recommended one. */
(function () {
  const { t, L, num, fmt, esc, bdi, ph, money, pay, city, icon, count, header, footer, note, qs } = PJ;
  const page = document.body.dataset.page;
  const stress = qs.get("case") === "stress";
  const LANG3 = { en: "ltr", ar: "rtl", ckb: "rtl" };
  const HEAD = { en: "Jobs and freelance work, from Duhok to Basra.", ar: "وظائف وعمل حر، من دهوك إلى البصرة.", ckb: "کار و فریلانس، لە دهۆکەوە تا بەسرە." };

  /* ---------- pieces ---------- */
  const jobRow = (j) => `<li><a href="job.html"><span class="rt">${bdi(j.title)}</span><span class="rm">${bdi(j.emp)} · ${city(j.city)} · ${t(j.type)}</span><span class="rp">${pay(j)}${j.min == null ? "" : ` <small>${t("perMonth")}</small>`}</span></a></li>`;
  const svcRow = (s) => `<li><a href="service.html"><span class="rt">${bdi(s.title)}</span><span class="rm">${bdi(s.who)} · ${city(s.city)} · ${t("days", { n: s.days })}</span><span class="rp"><small>${t("from")}</small> ${money(s.price)}${s.per ? ` <small>${t(s.per)}</small>` : ""}</span></a></li>`;

  function column(side, list, total) {
    const J = side === "jobs";
    const rows = list.slice(0, 5).map(J ? jobRow : svcRow).join("");
    const more = J ? (total >= PJ.COUNT_MIN ? t("allNJobs", { n: total }) : t("allJobs")) : t("allServices");
    return `<section class="col ${side}" id="${J ? "jobs" : "free"}" aria-labelledby="h-${side}">
      <div class="colhead"><h2 id="h-${side}">${t(J ? "jobs" : "freelance")}${count(total)}</h2><p>${t(J ? "colJobs" : "colFree")}</p></div>
      <ul class="rows">${rows}</ul>${list.length === 1 ? `<p class="thin">${t("onlyOne")}</p>` : ""}
      <div class="ctas"><a class="btn" href="#" data-toast="proto">${icon("plus")}${t(J ? "postJob" : "offerService")}</a><a class="more" href="${J ? "list.html" : "list.html?side=free"}">${more} ${icon("arrow", "flip")}</a></div></section>`;
  }
  function columns() {
    const jobs = stress ? DATA.forty : DATA.jobs, svcs = stress ? DATA.services.slice(0, 1) : DATA.services;
    return `<div class="w"><div class="cols">${column("jobs", jobs, stress ? 40 : 128)}${column("free", svcs, stress ? 1 : 340)}</div></div>`;
  }
  const cityOptions = (sel) => `<option value="">${t("allCities")}</option>` + DATA.CITY_KEYS.map((k) => `<option value="${k}" ${k === sel ? "selected" : ""}>${city(k)}</option>`).join("");
  const sides = (sel, cls = "") => `<fieldset class="sides ${cls}"><legend class="vh">${t("side")}</legend>${[["all", "sideAll"], ["jobs", "sideJobs"], ["free", "sideFree"]].map(([v, k]) => `<label><input type="radio" name="side" value="${v}" ${v === sel ? "checked" : ""}><span>${t(k)}</span></label>`).join("")}</fieldset>`;
  /** One search for both sides (spec #32 stories 16–21). A real GET form, so it also works from disk. */
  function find(o = {}) {
    const q = o.q ?? "", side = o.side || "all", c = o.city || "";
    return `<form class="find ${o.cls || ""}" role="search" action="search.html" aria-label="${t("sBtn")}">
      ${sides(side)}
      <div class="fld q"><label for="q">${t("sLabel")}</label><input id="q" name="q" type="search" value="${esc(q)}" placeholder="${esc(t("sPh"))}" autocomplete="off" ${o.hint ? 'aria-describedby="q-hint"' : ""}></div>
      <div class="fld c"><label for="city">${t("sCity")}</label><select id="city" name="city">${cityOptions(c)}</select></div>
      <button class="go" type="submit">${icon("search")}<span>${t("sBtn")}</span></button>
      ${o.hint ? `<p class="hint" id="q-hint">${t("focusHint")}</p>` : ""}</form>`;
  }

  /* ---------- home: three variations of direction A ---------- */
  const others = () => Object.keys(HEAD).filter((k) => k !== PJ.lang).map((k) => `<p lang="${k}" dir="${LANG3[k]}">${HEAD[k]}</p>`).join("");
  const HOME = {
    /* A1, headline-led: the statement first, then one search, then the two equal columns. */
    1: () => `<section class="hero h1v"><div class="w"><h1>${t("headline")}</h1><div class="also">${others()}</div><p class="sub">${t("sub")}</p></div></section>
      <section class="findwrap"><div class="w">${find()}</div></section>${columns()}`,
    /* A2, columns-led: JOBS and FREELANCE are the hero; the headline shrinks to one line. */
    2: () => `<section class="hero h2v"><div class="w"><h1 class="line">${t("headline")}</h1>
        <div class="giants"><a href="#jobs" class="giant"><b>${t("jobs")}</b><span>${t("colJobs")}</span></a><a href="#free" class="giant"><b>${t("freelance")}</b><span>${t("colFree")}</span></a></div></div></section>
      <section class="findwrap slim"><div class="w">${find()}</div></section>${columns()}`,
    /* A3, search-led: a sentence you complete is the hero. */
    3: () => `<section class="hero h3v"><div class="w"><h1 class="line">${t("headline")}</h1>
        <form class="sentence" role="search" action="search.html" aria-label="${t("sBtn")}">
          <label for="q3" class="s1">${t("sentence1")}</label><input id="q3" name="q" type="search" placeholder="${esc(t("sPhShort"))}" autocomplete="off">
          <span class="s2"><label for="c3">${t("sentence2")}</label><select id="c3" name="city">${cityOptions("")}</select></span>
          ${sides("all", "big")}<button class="go" type="submit">${icon("search")}<span>${t("sBtn")}</span></button></form></div></section>${columns()}`,
  };

  /* ---------- search results and its states ---------- */
  function search() {
    const q = qs.get("q") ?? "", side = qs.get("side") || "all", c = qs.get("city") || "", state = qs.get("state");
    const where = c ? t("inCity", { city: city(c) }) : t("everywhere");
    const match = (o) => !q.trim() || ["en", "ar", "ckb"].some((l) => String(typeof o === "string" ? o : o[l] || "").toLowerCase().includes(q.trim().toLowerCase()));
    const J = side === "free" ? [] : DATA.jobs.concat(DATA.forty).filter((j) => (!c || j.city === c) && (match(j.title) || match(j.emp)));
    const S = side === "jobs" ? [] : DATA.services.filter((s) => (!c || s.city === c) && (match(s.title) || match(s.who)));
    let body;
    if (state === "failed") body = `<div class="state err" role="alert">${icon("alert")}<div><h2>${t("failedTitle")}</h2><p>${t("failedBody")}</p><a class="btn o" href="search.html?q=${encodeURIComponent(q)}&city=${c}&side=${side}">${icon("refresh")}${t("retry")}</a></div></div>`;
    else if (state === "focus") body = "";
    else if (!J.length && !S.length) body = `<div class="state none" role="status"><h2>${t("noneTitle", { q: esc(q), where })}</h2><ul><li>${t("none1")}</li>${c ? `<li><a href="search.html?q=${encodeURIComponent(q)}&side=${side}">${t("none2")}</a></li>` : ""}<li>${t("none3")}</li></ul><p class="ctas"><a class="btn" href="#" data-toast="proto">${icon("plus")}${t("postJob")}</a><a class="btn o" href="#" data-toast="proto">${icon("plus")}${t("offerService")}</a></p></div>`;
    else body = `<p class="rsum" role="status">${t("results", { n: J.length + S.length, q: esc(q) })} ${where}</p>
      <div class="cols res">${side !== "free" ? `<section class="col jobs" aria-labelledby="r-j"><div class="colhead"><h2 id="r-j">${t("jobs")}${J.length ? ` <span class="count">${num(J.length)}</span>` : ""}</h2></div>${J.length ? `<ul class="rows">${J.slice(0, 8).map(jobRow).join("")}</ul>` : `<p class="thin">${t("noneTitle", { q: esc(q), where })}</p>`}</section>` : ""}
      ${side !== "jobs" ? `<section class="col free" aria-labelledby="r-s"><div class="colhead"><h2 id="r-s">${t("freelance")}${S.length ? ` <span class="count">${num(S.length)}</span>` : ""}</h2></div>${S.length ? `<ul class="rows">${S.map(svcRow).join("")}</ul>` : `<p class="thin">${t("noneTitle", { q: esc(q), where })}</p>`}</section>` : ""}</div>`;
    return `${header("")}<main id="main"><h1 class="vh">${t("sBtn")}</h1><section class="findwrap top"><div class="w">${find({ q, side, city: c, hint: state === "focus" })}</div></section><div class="w results">${body}</div></main>${footer()}`;
  }

  /* ---------- Job ---------- */
  function job() {
    const c = qs.get("case"); const j = c === "long" ? DATA.longJob : c === "sorani" ? DATA.soraniJob : DATA.job;
    const facts = [["pay", `${pay(j)}${j.min == null ? "" : ` <small>${t("perMonth")}</small>`}`], j.hours ? ["hours", num(L(j.hours))] : null, ["type", t(j.type)], ["posted", ph(t("ago", { n: j.ago }))]].filter(Boolean);
    return `${header("jobs")}<main id="main"><div class="w">
      <p class="crumb"><a href="list.html">${t("jobs")}</a> <span aria-hidden="true">/</span> <a href="list.html?city=${j.city}">${city(j.city)}</a></p>
      <div class="title"><h1>${bdi(j.title)}</h1><p class="by">${bdi(j.emp)}, ${city(j.city)}</p><p class="staff">${icon("shield")}${t("staffRead")}</p></div>
      <div class="detail"><div class="main">
        <dl class="facts">${facts.map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${v}</dd></div>`).join("")}</dl>
        <section class="body" aria-labelledby="h-about"><h2 id="h-about">${t("aboutJob")}</h2>${j.body ? `<p>${esc(L(j.body))}</p>` : `<p class="empty">${t("noDesc")}</p>`}
          ${j.reqs ? `<h2>${t("requirements")}</h2><ul class="dash">${j.reqs.map((r) => `<li>${esc(L(r))}</li>`).join("")}</ul>` : ""}</section>
        <section class="safety" aria-labelledby="h-safe"><h2 id="h-safe">${icon("alert")}${t("safety")}</h2><ol><li>${t("tip1")}</li><li>${t("tip2")}</li><li>${t("tip3")}</li></ol></section>
        <div class="endreport"><p>${t("somethingWrong")}</p><button type="button" class="rep" data-toast="reported">${icon("flag")}${t("report")}</button></div>
      </div>
      <aside class="side" aria-label="${t("applyWa")}"><div class="box">
        <a class="btn full" href="#" data-toast="proto">${icon("chat")}${t("applyWa")}</a>
        <a class="btn o full" href="#" data-toast="proto">${icon("phone")}${t("call")} <bdi dir="ltr">${ph("+964 750 000 0000")}</bdi></a>
        <p class="small">${t("applyNote")}</p>
        <div class="boxrow"><button type="button" class="tog" id="save" aria-pressed="false">${icon("bookmark")}<span>${t("save")}</span></button><button type="button" class="rep" data-toast="reported">${icon("flag")}${t("report")}</button></div>
        <p class="small">${t("reportWhy")}</p></div></aside></div></div></main>${footer()}`;
  }

  /* ---------- Service ---------- */
  function service() {
    const s = DATA.service, st = REQ.s;
    return `${header("free")}<main id="main"><div class="w">
      <p class="crumb"><a href="list.html?side=free">${t("freelance")}</a> <span aria-hidden="true">/</span> ${city(s.city)}</p>
      <div class="title"><h1>${bdi(s.title)}</h1><p class="by">${t("by")} <a href="profile.html">${bdi(s.who)}</a>, ${city(s.city)} · ${t("noRevShort")}</p></div>
      <div class="detail"><div class="main">
        <section aria-labelledby="h-pk"><h2 id="h-pk">${t("packages")}</h2><div class="tiers" role="radiogroup" aria-labelledby="h-pk">${s.tiers.map((x, i) => `<button type="button" role="radio" class="tier" data-tier="${i}" aria-checked="${i === st.tier}"><span class="tn">${t(x.k)}</span><span class="tp">${money(x.price)}</span><span class="tw">${esc(L(x.what))}</span><span class="tm">${icon("clock")}${t("deliveryIn", { n: x.days })} · ${t("revisions", { n: x.rev })}</span></button>`).join("")}</div></section>
        <section class="body"><h2>${t("includes")}</h2><p>${esc(L(s.body))}</p><h2>${t("youSend")}</h2><p>${esc(L(s.send))}</p></section>
        <section class="body" aria-labelledby="h-rv"><h2 id="h-rv">${t("reviews")}</h2><p class="empty">${t("noReviews")}</p></section>
        <div class="endreport"><button type="button" class="rep" data-toast="reported">${icon("flag")}${t("reportSvc")}</button></div>
      </div>
      <aside class="side"><div class="box req"><p class="paynote">${icon("shield")}${t("payNote")}</p>${REQ.html()}</div></aside></div></div></main>${footer()}`;
  }

  /* ---------- Freelancer profile ---------- */
  function profile() {
    const p = DATA.person;
    return `${header("free")}<main id="main"><div class="w">
      <p class="crumb"><a href="list.html?side=free">${t("freelance")}</a> <span aria-hidden="true">/</span> ${t("sampleProfile")}</p>
      <div class="title"><h1>${bdi(p.name)}</h1><p class="by">${esc(L(p.role))}</p>
        <p class="tongues" aria-label="${t("languages")}">${p.langs.map(([l, x]) => `<span lang="${l}" dir="${LANG3[l]}">${x}</span>`).join("")}</p></div>
      <div class="detail"><div class="main">
        <section class="body"><h2>${t("about")}</h2><p>${esc(L(p.bio))}</p></section>
        <section aria-labelledby="h-sv"><h2 id="h-sv" class="h2">${t("services")}</h2><ul class="rows">${DATA.services.slice(0, 1).map(svcRow).join("")}</ul></section>
        <section class="body" aria-labelledby="h-wk"><h2 id="h-wk">${t("portfolio")}</h2><ol class="work">${p.work.map((w) => `<li><h3>${esc(L(w.t))}</h3><p>${esc(L(w.d))}</p></li>`).join("")}</ol><p class="small">${t("portfolioNote")}</p></section>
        <section class="body" aria-labelledby="h-rv"><h2 id="h-rv">${t("reviews")}</h2><p class="empty">${t("noReviews")}</p></section>
        <div class="endreport"><button type="button" class="rep" data-toast="reported">${icon("flag")}${t("reportProfile")}</button></div>
      </div>
      <aside class="side"><div class="box"><dl class="facts tight"><div><dt>${t("city")}</dt><dd>${city(p.city)}</dd></div><div><dt>${t("memberSince")}</dt><dd>${ph(num(p.since))}</dd></div><div><dt>${t("reviews")}</dt><dd>${num(0)}</dd></div></dl>
        <a class="btn full" href="service.html">${t("requestService")}</a><a class="btn o full" href="#" data-toast="proto">${icon("chat")}${t("message")}</a>
        <p class="paynote">${icon("shield")}${t("payNote")}</p></div></aside></div></div></main>${footer()}`;
  }

  /* ---------- list (All Jobs, a city, All Services) ---------- */
  function list() {
    const free = qs.get("side") === "free", c = qs.get("city") || "";
    if (free) return `${header("free")}<main id="main"><div class="w"><div class="title"><h1>${t("services")}</h1></div><ul class="rows big">${DATA.services.map(svcRow).join("")}</ul></div></main>${footer()}`;
    const L2 = DATA.forty.filter((j) => !c || j.city === c);
    const h = c ? t("jobsIn", { city: city(c) }) : t("allJobs");
    const empty = `<div class="state none" role="status"><h2>${t("emptyCity", { city: city(c) })}</h2><p>${t("emptyCityHelp", { city: city(c) })}</p><p class="ctas"><a class="btn o" href="list.html">${t("allJobs")}</a><a class="btn" href="#" data-toast="proto">${icon("plus")}${t("postJob")}</a></p></div>`;
    return `${header(c ? "city-" + c : "jobs")}<main id="main"><div class="w"><div class="title"><h1>${h}</h1>${L2.length ? `<p class="by">${t("showing", { n: L2.length })}</p>` : ""}</div>
      ${L2.length ? `<ul class="rows big">${L2.map(jobRow).join("")}</ul>` : empty}</div></main>${footer()}`;
  }

  const V = { home: () => `${header("")}<main id="main">${HOME[PJ.variant]()}${note()}</main>${footer()}`, search, job, service, profile, list };
  PJ.mount(V[page], ({ redraw }) => {
    const sv = document.getElementById("save");
    if (sv) sv.onclick = () => { const on = sv.getAttribute("aria-pressed") !== "true"; sv.setAttribute("aria-pressed", on); sv.querySelector("span").textContent = on ? t("saved") : t("save"); };
    if (page === "service") REQ.wire(redraw);
    if (page === "search" && qs.get("state") === "focus") document.getElementById("q")?.focus();
  });
})();
