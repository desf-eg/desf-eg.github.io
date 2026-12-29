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

    var refField = $("#orderRefField"), subjectField = $("#orderSubject");
    var refOkVal = $("#orRefOk b"), refUnkVal = $("#orRefUnk b"), waHint = $("#orWaHint");
    var waOrderHref = "";   /* set on submit: the whole order, written into the chat */
    var waShortHref = "";   /* set on submit: a short line naming the order, for the sent card */
    /* Web3Forms is the sender as soon as a key is in data.js; until then the old
       endpoint stays, so nothing changes for a visitor in the meantime. */
    var W3 = (typeof SITE.web3formsKey === "string" && SITE.web3formsKey) ? SITE.web3formsKey : "";

    /* a reference the client can read over the phone: no I, O, 0 or 1 */
    var REF_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    function newRef() {
      var out = "DESF-", i, a;
      if (window.crypto && crypto.getRandomValues) {
        a = new Uint8Array(8);
        crypto.getRandomValues(a);
        for (i = 0; i < 8; i++) out += REF_CHARS.charAt(a[i] % REF_CHARS.length);
      } else {
        for (i = 0; i < 8; i++) out += REF_CHARS.charAt(Math.floor(Math.random() * REF_CHARS.length));
      }
      return out;
    }
    function val(name) {
      var el = form.elements[name];
      return el && typeof el.value === "string" ? el.value.trim() : "";
    }
    function selText(name) {
      var el = form.elements[name];
      if (!el || el.selectedIndex < 0 || !el.options[el.selectedIndex]) return "";
      return (el.options[el.selectedIndex].textContent || "").trim();
    }
    function clip(s, n) {
      s = String(s || "").replace(/\s+/g, " ").trim();
      return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, "") + "\u2026" : s;
    }
    /* the chat message carries the order, so a client whose email failed does not
       retype it. It is trimmed until the wa.me link stays inside WhatsApp's limit. */
    function waMessage(ref, L) {
      var head = L.waTitle + " \u2014 " + ref;
      var rows = [];
      if (val("name")) rows.push(L.fName + ": " + clip(val("name"), 40));
      if (val("phone")) rows.push(L.fPhone + ": " + clip(val("phone"), 24));
      if (val("city")) rows.push(L.fCity + ": " + clip(val("city"), 30));
      if (selText("pack")) rows.push(L.fPack + ": " + clip(selText("pack"), 46));
      if (selText("due")) rows.push(L.fDue + ": " + clip(selText("due"), 32));
      if (val("design")) rows.push(L.fDesign + ": " + clip(val("design"), 44));
      if (val("budget")) rows.push(L.fBudget + ": " + clip(val("budget"), 24));
      var det = val("details");
      var caps = [220, 170, 120, 80, 40, 0], msg = "", i;
      for (i = 0; i < caps.length; i++) {
        var parts = rows.slice();
        if (det && caps[i] > 0) parts.push(L.fDetails + ": " + clip(det, caps[i]));
        msg = parts.length ? head + "\n" + parts.join("\n") : head;
        if (encodeURIComponent(msg).length <= 1900) break;
      }
      return msg;
    }
    function waHref(msg) { return "https://wa.me/" + SITE.phone + "?text=" + encodeURIComponent(msg); }
    /* after a sent order the chat line names that order, so he knows which one */
    function waShort(ref, L) {
      var parts = [L.waTitle + " \u2014 " + ref];
      if (selText("pack")) parts.push(L.fPack + ": " + clip(selText("pack"), 46));
      if (val("design")) parts.push(L.fDesign + ": " + clip(val("design"), 44));
      return parts.join("\n");
    }
    /* field labels carry hints for the form ("Budget (optional)", "المطلوب — اكتب
       اللي في دماغك"); in a chat message only the plain label belongs */
    function plainLabel(t, fallback) {
      t = String(t || fallback || "");
      t = t.replace(/\s*\([^)]*\)\s*/g, " ").split(/\s+[\u2014\u2013?]\s*|\?/)[0];
      return t.replace(/\s+/g, " ").trim() || fallback || "";
    }
    function pageStrings() {
      var PS = (window.PAGE_STRINGS && window.PAGE_STRINGS[document.documentElement.lang]) || {};
      var L = {
        waTitle: PS.waTitle || "\u0637\u0644\u0628 \u0645\u0646 \u0627\u0644\u0645\u0648\u0642\u0639",
        fName: PS.fName || "\u0627\u0644\u0627\u0633\u0645",
        fPhone: PS.fPhone || "\u0627\u0644\u062a\u0644\u064a\u0641\u0648\u0646",
        fCity: PS.fCity || "\u0627\u0644\u0645\u062f\u064a\u0646\u0629",
        fPack: PS.fPack || "\u0627\u0644\u0628\u0627\u0642\u0629",
        fDue: PS.fDue || "\u0645\u062d\u062a\u0627\u062c\u0647 \u0627\u0645\u062a\u0649",
        fBudget: PS.fBudget || "\u0627\u0644\u0645\u064a\u0632\u0627\u0646\u064a\u0629",
        fDetails: PS.fDetails || "\u0627\u0644\u0645\u0637\u0644\u0648\u0628",
        fDesign: PS.fDesign || "Design"
      };
      return {
        waTitle: L.waTitle,
        fName: plainLabel(L.fName, "Name"),
        fPhone: plainLabel(L.fPhone, "Phone"),
        fCity: plainLabel(L.fCity, "City"),
        fPack: plainLabel(L.fPack, "Package"),
        fDue: plainLabel(L.fDue, "Needed by"),
        fBudget: plainLabel(L.fBudget, "Budget"),
        fDetails: plainLabel(L.fDetails, "Details"),
        fDesign: plainLabel(L.fDesign, "Design")
      };
    }

    function jump(el, block) {
      if (!el) return;
      try { el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: block }); } catch (e) { el.scrollIntoView(); }
    }
    function showResult(state) {
      if (!result) return;
      if (slowEl) slowEl.hidden = true;
      /* a failed or uncertain send is exactly when the order must be one tap away */
      var carry = (state === "bad" || state === "unk") && waOrderHref;
      if (okWa) okWa.href = carry ? waOrderHref : (state === "ok" && waShortHref ? waShortHref : (SITE.whatsapp || "#"));
      if (waHint) waHint.hidden = !carry;
      result.setAttribute("data-state", state);
      result.hidden = false;
      if (view) view.hidden = true;
      jump(result, "center");
    }
    var payBox = $("#payBox"), payDue = $("#payDue"), payStatusLink = $("#payStatusLink");
    /* the card shows what is due up front: half the price of the pack he picked.
       A custom request has no price yet, so it says the figure comes in the reply. */
    function fillPay(ref) {
      if (!payBox) return;
      var id = val("pack"), price = 0, i, plans = (typeof SITE !== "undefined" && SITE.plans) || [];
      for (i = 0; i < plans.length; i++) {
        if (plans[i].id === id) price = typeof window.DESF_PLAN_PRICE === "function" ? window.DESF_PLAN_PRICE(plans[i]) : plans[i].price;
      }
      var en = document.documentElement.lang === "en";
      var PSX = (window.PAGE_STRINGS && window.PAGE_STRINGS[document.documentElement.lang]) || {};
      if (payDue) {
        if (price > 0) payDue.textContent = Math.round(price / 2).toLocaleString("en-US") + (en ? " EGP" : " \u062c.\u0645");
        else payDue.textContent = PSX.payQuote || "";
      }
      if (payStatusLink) payStatusLink.href = (window.SITE_BASE || "") + "status/?code=" + encodeURIComponent(ref);
      payBox.hidden = false;
    }
    function showForm() {
      waOrderHref = "";
      waShortHref = "";
      if (result) { result.hidden = true; result.setAttribute("data-state", "sending"); }
      if (view) view.hidden = false;
      jump(view, "start");
      var first = form.querySelector("input,select,textarea");
      if (first) { try { first.focus({ preventScroll: true }); } catch (e) {} }
    }
    if (again) again.addEventListener("click", showForm);

    var params = new URLSearchParams(location.search);
    var designId = params.get("design");
    var designRow = $("#designRow"), designField = $("#designField");
    if (designId && designField) {
      var proj = (SITE.projects || []).filter(function (q) { return q.id === designId; })[0];
      var pname = proj ? ((proj[document.documentElement.lang] || proj.ar || {}).t || designId) : designId;
      designField.value = pname + " \u00b7 " + designId;
      if (designRow) designRow.hidden = false;
    }

    var pack = params.get("pack");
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
      /* one reference per order: it goes in the subject, in the email body and on
         the card, so he can tell two orders apart and the client can quote it */
      var ref = newRef();
      var subject = "\u0637\u0644\u0628 \u062c\u062f\u064a\u062f \u00b7 " + ref;
      if (refField) refField.value = ref;
      if (subjectField) subjectField.value = subject;
      if (refOkVal) refOkVal.textContent = ref;
      if (refUnkVal) refUnkVal.textContent = ref;
      fillPay(ref);
      waOrderHref = waHref(waMessage(ref, pageStrings()));
      waShortHref = waHref(waShort(ref, pageStrings()));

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
      var reqUrl = SITE.formEndpoint, reqOpts = {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
        signal: ctrl ? ctrl.signal : undefined
      };
      if (W3) {
        /* Web3Forms: JSON in, JSON out, the key names the inbox it lands in */
        var payload = {};
        reqOpts.body.forEach(function (v, k) { payload[k] = v; });
        delete payload._subject;
        delete payload._template;
        payload.access_key = W3;
        payload.subject = subject;
        payload.from_name = "DESF";
        if (val("email")) payload.email = val("email");   /* becomes the reply-to */
        reqUrl = "https://api.web3forms.com/submit";
        reqOpts.headers = { "Content-Type": "application/json", Accept: "application/json" };
        reqOpts.body = JSON.stringify(payload);
      }
      fetch(reqUrl, reqOpts)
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
