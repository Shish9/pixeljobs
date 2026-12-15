/* The three-step Service request, shared by every direction; each direction styles it. Mirrors the real app's guided form (#23). */
window.REQ = (function () {
  const s = { tier: 1, step: 1, need: "", dl: "", bud: "", err: false, done: false };
  function html() {
    const { t, esc, num } = PJ; const tier = DATA.service.tiers[s.tier];
    if (s.done) return `<p class="req-done" role="status">${t("sent")}</p>`;
    let h = `<p class="req-step">${t("step", { n: s.step })}</p><h3 class="req-h" id="req-h" tabindex="-1">${t(["", "sNeed", "sWhen", "sReview"][s.step])}</h3>`;
    if (s.step === 1) h += `<label class="req-l" for="need">${t("fNeed")}</label><textarea id="need" rows="4" aria-describedby="need-hint${s.err ? " need-err" : ""}" ${s.err ? 'aria-invalid="true"' : ""}>${esc(s.need)}</textarea><p class="req-hint" id="need-hint">${t("hNeed")}</p>${s.err ? `<p class="req-err" id="need-err">${t("tooShort")}</p>` : ""}`;
    if (s.step === 2) h += `<label class="req-l" for="dl">${t("fDeadline")} <small>(${t("optional")})</small></label><input id="dl" type="date" dir="ltr" value="${esc(s.dl)}"><label class="req-l" for="bud">${t("fBudget")} <small>(${t("optional")})</small></label><input id="bud" inputmode="numeric" dir="ltr" value="${esc(s.bud)}">`;
    if (s.step === 3) h += `<dl class="req-sum"><dt>${t(tier.k)}</dt><dd>${PJ.money(tier.price)}</dd><dt>${t("fNeed")}</dt><dd dir="auto">${esc(s.need)}</dd><dt>${t("fDeadline")}</dt><dd>${s.dl ? num(s.dl) : t("notGiven")}</dd><dt>${t("fBudget")}</dt><dd>${s.bud ? num(s.bud) : t("notGiven")}</dd></dl>`;
    h += `<div class="req-nav">${s.step > 1 ? `<button type="button" class="req-back" data-req="back">${t("back")}</button>` : ""}${s.step < 3 ? `<button type="button" class="req-next" data-req="next">${t("next")}</button>` : `<button type="button" class="req-next" data-req="send">${t("send")}</button>`}</div>`;
    return h;
  }
  function wire(redraw) {
    const g = (id) => document.getElementById(id);
    const read = () => { if (g("need")) s.need = g("need").value; if (g("dl")) s.dl = g("dl").value; if (g("bud")) s.bud = g("bud").value; };
    document.querySelectorAll("[data-tier]").forEach((b) => (b.onclick = () => { read(); s.tier = +b.dataset.tier; redraw(); document.querySelector(`[data-tier="${s.tier}"]`)?.focus(); }));
    document.querySelectorAll("[data-req]").forEach((b) => (b.onclick = () => {
      read(); const a = b.dataset.req;
      if (a === "next" && s.step === 1 && s.need.trim().length < 20) { s.err = true; redraw(); g("need").focus(); return; }
      s.err = false;
      if (a === "next") s.step++; else if (a === "back") s.step--; else s.done = true;
      redraw(); (g("req-h") || document.querySelector(".req-done"))?.focus();
    }));
  }
  return { s, html, wire };
})();
