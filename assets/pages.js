/* Behaviours for the carried-over pages: order, status, course. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var page = document.body.getAttribute("data-page");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function toast(msg) {
    var el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    el.classList.add("on");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove("on"); el.hidden = true; }, 3200);
  }

  /* ---------- order ---------- */
  function initOrder() {
    var form = $("#orderForm");
    if (!form) return;
    var mail = $("#ordMail"), phone = $("#ordPhone");
    if (mail) { mail.textContent = SITE.email; mail.href = "mailto:" + SITE.email; }
    if (phone) { phone.textContent = SITE.phoneText; phone.href = "tel:+" + SITE.phone; }

    var steps = $("#ordSteps");
    if (steps) {
      steps.innerHTML = [1, 2, 3].map(function (n, i) {
        return '<article class="card step rv" style="--i:' + i + '"><b>0' + n + '</b><h3 data-p="s' + n + 't"></h3><p data-p="s' + n + 'd"></p></article>';
      }).join("");
      var PS = window.PAGE_STRINGS && window.PAGE_STRINGS[document.documentElement.lang];
      if (PS) $$("[data-p]", steps).forEach(function (el) { var k = el.getAttribute("data-p"); if (PS[k] != null) el.textContent = PS[k]; });
      /* site.js already ran its reveal pass before these cards existed, so they
         would sit at opacity 0. Hand them to the observer now. */
      if (typeof window.DESF_REVEAL === "function") window.DESF_REVEAL();
      else $$(".rv", steps).forEach(function (el) { el.classList.add("in"); });
    }

    var ok = $("#orderOk"), okInsta = $("#okInsta"), okWa = $("#okWa"), okMail = $("#okMail");
    if (okInsta && SITE.instagram) okInsta.href = SITE.instagram;
    if (okWa && SITE.whatsapp) okWa.href = SITE.whatsapp;
    if (okMail) okMail.href = "mailto:" + SITE.email;

    var pack = new URLSearchParams(location.search).get("pack");
    var sel = $("#packSelect");
    if (pack && sel) { sel.value = pack; if (!sel.value) sel.value = ""; }

    var msg = $("#orderMsg"), btn = $("#orderSend");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var P = (window.PAGE_STRINGS && window.PAGE_STRINGS[document.documentElement.lang]) || {};
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = P.sending || "…"; }
      fetch(SITE.formEndpoint, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (d) {
            /* The endpoint answers 200 even when it refuses the order, so the
               body decides: only an explicit success means the order went. */
            var sent = r.ok && d && (d.success === true || d.success === "true");
            if (!sent) throw new Error((d && d.message) || ("http " + r.status));
            return d;
          });
        })
        .then(function () {
          form.reset();
          if (msg) { msg.hidden = true; msg.textContent = ""; msg.className = "form-msg"; }
          if (ok) {
            ok.hidden = false;
            try { ok.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); } catch (e) { ok.scrollIntoView(); }
          }
        })
        .catch(function () {
          if (ok) ok.hidden = true;
          if (msg) { msg.hidden = false; msg.textContent = P.bad || "failed"; msg.className = "form-msg bad"; }
        })
        .then(function () {
          if (btn) { btn.disabled = false; if (btn.dataset.label) btn.textContent = btn.dataset.label; }
        });
    });
  }

  /* ---------- status ---------- */
  function initStatus() {
    if (page !== "status") return;
    var mail = $("#stMailText"), phone = $("#stPhoneText");
    var mBtn = $("#stMail"), cBtn = $("#stCall");
    if (mail) { mail.textContent = SITE.email; mail.href = "mailto:" + SITE.email; }
    if (phone) { phone.textContent = SITE.phoneText; phone.href = "tel:+" + SITE.phone; }
    if (mBtn) mBtn.href = "mailto:" + SITE.email + "?subject=" + encodeURIComponent("حالة الطلب");
    if (cBtn) cBtn.href = "tel:+" + SITE.phone;
  }

  /* ---------- course ---------- */
  function initCourse() {
    if (page !== "course") return;
    var dlg = $("#epDlg"), video = $("#epVideo"), close = $("#epClose");
    if (!dlg || !video) return;
    $$(".ep[data-src]").forEach(function (b) {
      b.addEventListener("click", function () {
        video.src = b.getAttribute("data-src");
        var poster = b.getAttribute("data-poster");
        if (poster) video.setAttribute("poster", poster);
        if (typeof dlg.showModal === "function") dlg.showModal();
        video.play().catch(function () {});
      });
    });
    function shut() {
      try { video.pause(); } catch (e) {}
      video.removeAttribute("src");
      video.load();
      if (dlg.open) dlg.close();
    }
    if (close) close.addEventListener("click", shut);
    dlg.addEventListener("close", shut);
    dlg.addEventListener("click", function (e) { if (e.target === dlg) shut(); });
  }

  function boot() { initOrder(); initStatus(); initCourse(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
