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

    var result = $("#orderResult"), view = $("#orderView"), again = $("#orderAgain");
    var slowEl = $("#orderSlow");
    /* the sending mark is the site logo, built here so it assembles exactly like
       the splash: same six pieces, offsets scaled down to the size of the card */
    var sendMark = $("#orSendMark");
    if (sendMark && typeof LOGO !== "undefined") {
      var k = 38 / 512;
      sendMark.innerHTML = '<svg viewBox="0 0 512 512" aria-hidden="true" focusable="false">' +
        LOGO.map(function (p) {
          return '<path d="' + p.d + '" fill="currentColor" style="--dx:' + (p.dx * k).toFixed(1) + 'px;--dy:' + (p.dy * k).toFixed(1) + 'px;--rot:' + p.rot + 'deg;--d:' + p.at + '"></path>';
        }).join("") + "</svg>";
    }
    var okInsta = $("#okInsta"), okWa = $("#okWa"), okMail = $("#okMail");
    if (okInsta && SITE.instagram) okInsta.href = SITE.instagram;
    if (okWa && SITE.whatsapp) okWa.href = SITE.whatsapp;
    if (okMail) okMail.href = "mailto:" + SITE.email;

    function jump(el, block) {
      if (!el) return;
      try { el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: block }); } catch (e) { el.scrollIntoView(); }
    }
    function showResult(state) {
      if (!result) return;
      if (slowEl) slowEl.hidden = true;
      result.setAttribute("data-state", state);
      result.hidden = false;
      if (view) view.hidden = true;
      jump(result, "center");
    }
    function showForm() {
      if (result) { result.hidden = true; result.setAttribute("data-state", "sending"); }
      if (view) view.hidden = false;
      jump(view, "start");
      var first = form.querySelector("input,select,textarea");
      if (first) { try { first.focus({ preventScroll: true }); } catch (e) {} }
    }
    if (again) again.addEventListener("click", showForm);

    var pack = new URLSearchParams(location.search).get("pack");
    var sel = $("#packSelect");
    if (pack && sel) { sel.value = pack; if (!sel.value) sel.value = ""; }

    var btn = $("#orderSend");
    var SOFT_MS = 20000;   /* the page admits it is slow here, and keeps waiting */
    var CEIL_MS = 60000;   /* here we stop listening; that is not the same as "it did not send" */
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var ctrl = typeof AbortController === "function" ? new AbortController() : null;
      var settled = false;
      var refused = false;
      var softTimer = null, ceilTimer = null;
      function settle(state) {
        if (settled) return;
        settled = true;
        clearTimeout(softTimer);
        clearTimeout(ceilTimer);
        showResult(state);
      }
      if (btn) btn.disabled = true;
      /* the form view is replaced straight away, so nothing can sit on a stuck button */
      showResult("sending");
      softTimer = setTimeout(function () {
        if (!settled && slowEl) slowEl.hidden = false;
      }, SOFT_MS);
      /* At the ceiling we stop waiting, but we do not call that a failed send: the
         request may already have reached him. The unknown view says exactly that
         and gives his contacts, so nobody re-sends an order that did arrive. */
      ceilTimer = setTimeout(function () {
        if (settled) return;
        settle("unk");
        if (ctrl) { try { ctrl.abort(); } catch (err) {} }
      }, CEIL_MS);
      fetch(SITE.formEndpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
        signal: ctrl ? ctrl.signal : undefined
      })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (d) {
            /* The endpoint answers 200 even when it refuses the order, so the
               body decides: only an explicit success means the order went. */
            var sent = r.ok && d && (d.success === true || d.success === "true");
            if (!sent) { refused = true; throw new Error((d && d.message) || ("http " + r.status)); }
            return d;
          });
        })
        .then(function () {
          if (settled) return;
          form.reset();
          settle("ok");
        })
        .catch(function () {
          if (settled) return;
          /* The endpoint answered and said no: that is a real failure. Anything
             else - a dropped connection, an abort - leaves it unknown, unless the
             browser knows it is offline, which means nothing left the device. */
          if (refused || navigator.onLine === false) settle("bad");
          else settle("unk");
        })
        .then(function () {
          if (btn) btn.disabled = false;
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
