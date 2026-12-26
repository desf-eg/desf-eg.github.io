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
    var TIMEOUT = 15000;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var ctrl = typeof AbortController === "function" ? new AbortController() : null;
      var settled = false;
      var timer = null;
      /* The view must never sit on "sending". The timer decides on its own, so a
         request that hangs, or a browser that ignores the abort, still resolves
         the screen; a success that lands late still wins over the timeout. */
      function fail() {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        showResult("bad");
      }
      timer = setTimeout(function () {
        fail();
        if (ctrl) { try { ctrl.abort(); } catch (e) {} }
      }, TIMEOUT);
      if (btn) btn.disabled = true;
      /* the form view is replaced straight away, so nothing can sit on a stuck button */
      showResult("sending");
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
            if (!sent) throw new Error((d && d.message) || ("http " + r.status));
            return d;
          });
        })
        .then(function () {
          clearTimeout(timer);
          settled = true;
          form.reset();
          showResult("ok");
        })
        .catch(function () {
          fail();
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
