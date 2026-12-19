/* DESF v3 — page logic for the home page (direction B) */
(function () {
  "use strict";
  var D = document, R = D.documentElement;
  var $ = function (s, r) { return (r || D).querySelector(s); };
  var BASE = (typeof I18N !== "undefined") ? I18N : {};

  var COPY = {
    eyebrow: ["متاح لشغل جديد · إعلانات منتجات وهوية بصرية", "Available for new work · product ads and brand identity"],
    h1: ["إعلان يتقرا في ثانية.", "An ad you read in a second."],
    lead: ["أنا سيف بدوي. بصمّم إعلانات منتجات وهوية بصرية لمحلات وبراندات صغيرة، بفكرة واضحة وبدون زحمة.",
           "I'm Saif Badawi. I design product ads and brand identities for small shops and brands: one clear idea, no clutter."],
    cta_order: ["اطلب تصميم", "Order a design"],
    cta_wa: ["اطلب تصميم على واتساب", "Order on WhatsApp"],
    cta_work: ["شوف الأعمال", "See the work"],
    cta_brief: ["ابعت الطلب في دقيقة", "Send a brief in a minute"],
    cta_wa_short: ["واتساب", "WhatsApp"],
    cta_ig: ["شوف الجديد على إنستجرام", "See the latest on Instagram"],
    nav_work: ["أعمالي", "Work"],
    nav_prices: ["الأسعار", "Prices"],
    nav_course: ["الكورس", "Course"],
    nav_about: ["عنّي", "About"],
    nav_contact: ["تواصل", "Contact"],
    prices_h2: ["الأسعار", "Prices"],
    prices_more: ["كل التفاصيل", "All the details"],
    prices_note: ["بوستر ومطبوعات من 350 ج.م · 50% مقدم والباقي عند التسليم · فودافون كاش أو إنستاباي.",
                  "Posters and print from EGP 350 · 50% up front, the rest on delivery · Vodafone Cash or InstaPay."],
    about_h2: ["عنّي", "About"],
    about_p: ["مصمم جرافيك، بحب التصميم الهادي اللي يوصّل الرسالة بوضوح. كل عنصر في التصميم لازم يكون له سبب.",
              "A graphic designer. I like calm work that carries the message clearly: every element in a design has to earn its place."],
    about_side: ["بشتغل على إعلانات المنتجات، الهوية البصرية، وتصميم السوشيال ميديا. التسليم ملفات جاهزة للنشر أو للطباعة.",
                 "I work on product ads, brand identity and social media design. Files arrive ready to post or print."],
    about_more: ["اقرا أكتر", "Read more"],
    contact_h: ["عندك فكرة؟ خلّينا نبدأ.", "Got an idea? Let's start."],
    hadith_hint: ["اضغط لتثبيت الحديث", "Tap to pin the hadith"],
    hadith_resume: ["الحديث مثبّت، اضغط للتشغيل", "Pinned, tap to resume"],
    visits_lab: ["زيارات", "visits"],
    theme_lab: ["الوضع", "Theme"],
    egp: ["ج.م", "EGP"],
    form_err_h: ["الطلب مبعتش.", "The brief didn't go through."],
    form_err_p: ["حصلت مشكلة في الإرسال من هنا. الكلام اللي كتبته لسه موجود — دوس على الإيميل ده وهيتبعت زي ما هو.", "Something went wrong sending it from here. What you wrote is still here: tap the address and it goes out as it is."],
    form_err_mail: ["ابعت على الإيميل", "Send it by email"],
    form_sending: ["بيتبعت…", "Sending…"],
    form_ok_h: ["الطلب جاهز في الإيميل.", "Your brief is ready in your email."],
    form_ok_p: ["فتحتلك رسالة على {mail} وفيها كل اللي كتبته. دوس إرسال وخلاص.", "An email to {mail} is open with everything you wrote. Press send."],
    form_open_mail: ["افتح الإيميل", "Open the email"],
    form_copy: ["انسخ الطلب", "Copy the brief"],
    form_send: ["ابعت الطلب", "Send the brief"],
    form_again: ["ارجع للفورم", "Back to the form"],
    share: ["شير الصفحة", "Share this page"],
    share_copy: ["انسخ اللينك", "Copy the link"],
    share_done: ["اللينك اتنسخ", "Link copied"],
    work_count: ["كل الأعمال (١١)", "All work (11)"]
  };

  var lang = "ar";
  function T(k) {
    var c = COPY[k];
    if (c) return lang === "en" ? (c[1] || c[0]) : c[0];
    var b = BASE[k];
    if (b) return lang === "en" ? (b[1] || b[0]) : b[0];
    return k;
  }

  function applyDataEn() {
    D.querySelectorAll("[data-en]").forEach(function (n) {
      if (!n.hasAttribute("data-ar")) n.setAttribute("data-ar", n.textContent);
      n.textContent = lang === "en" ? n.getAttribute("data-en") : n.getAttribute("data-ar");
    });
    D.querySelectorAll("[data-en-ph]").forEach(function (n) {
      if (!n.hasAttribute("data-ph")) n.setAttribute("data-ph", n.getAttribute("placeholder") || "");
      n.setAttribute("placeholder", lang === "en" ? n.getAttribute("data-en-ph") : n.getAttribute("data-ph"));
    });
    D.querySelectorAll("[data-en-aria]").forEach(function (n) {
      if (!n.hasAttribute("data-aria")) n.setAttribute("data-aria", n.getAttribute("aria-label") || "");
      n.setAttribute("aria-label", lang === "en" ? n.getAttribute("data-en-aria") : n.getAttribute("data-aria"));
    });
    var et = R.getAttribute("data-en-title");
    if (et) { if (!R.dataset.arTitle) R.dataset.arTitle = D.title; D.title = lang === "en" ? et : R.dataset.arTitle; }
    var ol = $("#orderLink");
    if (ol) {
      var msg = lang === "en" ? ol.getAttribute("data-msg-en") : ol.getAttribute("data-msg");
      ol.href = CONTACT.whatsapp + "?text=" + encodeURIComponent(msg);
    }
  }

  function initFilters() {
    var box = $("#filters"); if (!box) return;
    var items = [].slice.call(D.querySelectorAll(".witem"));
    var chips = [].slice.call(box.querySelectorAll(".chip"));
    function mark(active) {
      chips.forEach(function (c) {
        var on = c === active;
        c.classList.toggle("on", on);
        c.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }
    mark(chips[0] || null);
    box.addEventListener("click", function (e) {
      var b = e.target.closest(".chip"); if (!b) return;
      mark(b);
      var f = b.getAttribute("data-f");
      items.forEach(function (it) { it.hidden = !(f === "all" || it.getAttribute("data-cat") === f); });
    });
  }

  function initPalette() {
    D.querySelectorAll("[data-copy]").forEach(function (b) {
      b.addEventListener("click", function () {
        var done = function () { var old = b.textContent; b.textContent = T("copied"); setTimeout(function () { b.textContent = old; }, 1400); };
        var v = b.getAttribute("data-copy");
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(done, done); else done();
      });
    });
  }

  function el(tag, cls) { var n = D.createElement(tag); if (cls) n.className = cls; return n; }

  /* ---------- shelf (the cards are in the HTML; this only fills the counts) ---------- */
  function renderShelf() {
    if (typeof PROJECTS === "undefined") return;
    var wc = $("#workCount");
    if (wc) wc.textContent = lang === "en" ? "All work (" + PROJECTS.length + ")" : "كل الأعمال (" + toAr(PROJECTS.length) + ")";
    var hm = $("#heroMeta");
    if (hm) hm.textContent = lang === "en" ? PROJECTS.length + " designs · from EGP 250" : toAr(PROJECTS.length) + " تصميم · يبدأ من ٢٥٠ ج.م";
  }
  function toAr(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }

  /* ---------- prices (home: four compact package cards) ---------- */
  function renderPrices() {
    var box = $("#pricesList"); if (!box || typeof PRICES === "undefined") return;
    box.className = "pkgs-mini";
    box.innerHTML = "";
    var items = [];
    PRICES.forEach(function (p) {
      items.push({ name: p.name, name_en: p.name_en, price: p.price, unit: p.unit, unit_en: p.unit_en, badge: null });
      if (p.pack) items.push({ name: p.pack.name, name_en: p.pack.name_en, price: p.pack.price, was: p.pack.was,
        unit: p.pack.unit, unit_en: p.pack.unit_en, badge: (p.pack.tags && p.pack.tags[0]) || null,
        badge_en: (p.pack.tags_en && p.pack.tags_en[0]) || null, feat: true });
    });
    items.forEach(function (it) {
      var card = el("a", "pkgmini" + (it.feat ? " is-feat" : ""));
      card.href = "/prices/";
      if (it.badge) {
        var b = el("span", "pm-badge");
        b.textContent = lang === "en" ? (it.badge_en || it.badge) : it.badge;
        card.appendChild(b);
      }
      var name = el("span", "pm-name"); name.textContent = lang === "en" ? (it.name_en || it.name) : it.name;
      var price = el("span", "pm-price");
      price.appendChild(D.createTextNode(it.price + " "));
      var cur = el("small"); cur.textContent = T("egp");
      price.appendChild(cur);
      if (it.was) { var wp = el("span", "pm-waspre"); wp.textContent = lang === "en" ? "was" : "بدل"; price.appendChild(wp); var w = el("span", "pm-was"); w.textContent = it.was; price.appendChild(w); }
      var unit = el("span", "pm-unit");
      unit.textContent = lang === "en" ? (it.unit_en || "") : (it.unit || "");
      card.appendChild(name); card.appendChild(price); card.appendChild(unit);
      box.appendChild(card);
    });
  }

  /* ---------- hadith ---------- */
  var hIdx = 0, hTimer = 0, hPinned = false, hBusy = false;
  function ref(rc) {
    var m = /^Sahih (al-Bukhari|Muslim) (\S+)$/.exec(rc || "");
    var book = m && m[1] === "Muslim" ? "muslim" : "bukhari";
    var num = m ? m[2].replace(/[a-z]+$/i, "") : "";
    if (lang === "en") return (book === "muslim" ? "Sahih Muslim " : "Sahih al-Bukhari ") + num;
    return (book === "muslim" ? "صحيح مسلم " : "صحيح البخاري ") + num;
  }
  function paintHadith() {
    var h = (typeof HADITHS !== "undefined" && HADITHS[hIdx]) || null;
    var t = $("#hText"), s = $("#hSrc");
    if (!h || !t || !s) return;
    t.textContent = lang === "en" ? h.en : h.ar;
    t.setAttribute("dir", lang === "en" ? "ltr" : "rtl");
    s.textContent = ref(h.ref);
  }
  function nextHadith() {
    if (hBusy || typeof HADITHS === "undefined" || HADITHS.length < 2) return;
    hIdx = (hIdx + 1) % HADITHS.length;
    var body = $("#hBody");
    hBusy = true;
    body.classList.add("out");
    setTimeout(function () { paintHadith(); body.classList.remove("out"); hBusy = false; }, 360);
  }
  function initHadith() {
    if (typeof HADITHS === "undefined") return;
    paintHadith();
    hTimer = setInterval(function () { if (!hPinned && !D.hidden) nextHadith(); }, 6000);
    var btn = $("#hadithPause");
    if (btn) btn.addEventListener("click", function () {
      hPinned = !hPinned;
      btn.setAttribute("aria-pressed", hPinned ? "true" : "false");
      btn.textContent = T(hPinned ? "hadith_resume" : "hadith_hint");
    });
  }

  /* ---------- theme ---------- */
  function setTheme(t, store) {
    R.setAttribute("data-theme", t === "light" ? "light" : "dark");
    var m = D.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", t === "light" ? "#F4F2ED" : "#0F0E14");
    if (store) { try { localStorage.setItem("theme", t); } catch (e) {} }
  }

  /* ---------- language ---------- */
  function applyLang(l) {
    lang = l === "en" ? "en" : "ar";
    R.lang = lang; R.dir = lang === "en" ? "ltr" : "rtl";
    D.querySelectorAll("[data-i18n]").forEach(function (n) { n.textContent = T(n.getAttribute("data-i18n")); });
    var lb = $("#lang");
    if (lb) { lb.textContent = lang === "en" ? "ع" : "EN"; lb.setAttribute("aria-label", lang === "en" ? "التبديل للعربية" : "Switch to English"); }
    applyDataEn();
    renderShelf(); renderPrices(); paintHadith();
    var btn = $("#hadithPause");
    if (btn) btn.textContent = T(hPinned ? "hadith_resume" : "hadith_hint");
    var hw = $("#heroWa"), cw = $("#contactWa");
    var msg = lang === "en" ? "Hi Saif, I'd like a design." : "أهلاً سيف، عايز تصميم.";
    [hw, cw].forEach(function (a) { if (a) a.href = CONTACT.whatsapp + "?text=" + encodeURIComponent(msg); });
    try { localStorage.setItem("lang", lang); } catch (e) {}
    try {
      var u = new URL(location.href);
      if (lang === "en") u.searchParams.set("lang", "en"); else u.searchParams.delete("lang");
      history.replaceState(null, "", u.pathname + (u.search || "") + (u.hash || ""));
    } catch (e) {}
  }


  /* ---------- brief form (contact page) ----------
     The endpoint is built in the browser from character codes, so the address
     is not sitting in the HTML for scrapers. A submission posts straight to
     FormSubmit (no account, no key), which forwards it to Saif's inbox.
     There is NO WhatsApp hand-off: if the POST fails the client gets a clear
     message and a mailto with the same brief already filled in. */
  var BRIEF_FIELDS = [
    ["name", "الاسم", "Name"],
    ["contact", "رقم واتساب أو إيميل", "WhatsApp or email"],
    ["service", "نوع الشغل", "What it is"],
    ["product", "المنتج أو المحل", "Product or shop"],
    ["details", "التفاصيل", "Details"],
    ["deadline", "محتاجه امتى", "Needed by"],
    ["budget", "الميزانية", "Budget"],
    ["link", "لينك البراند أو الصفحة", "Brand link"]
  ];
  var MAIL = String.fromCharCode(115,101,105,102,98,97,100,97,119,121,53,56,64,103,109,97,105,108,46,99,111,109);
  /* One line decides where a brief goes. Empty: the brief is composed in the
     client's own mail app, addressed to MAIL, and they press send. With a real
     endpoint (a Web3Forms key or similar) the POST is tried first and the mail
     app is only the fallback. Either way there is no WhatsApp hand-off. */
  var SUBMIT_URL = "";

  function initBrief() {
    var form = $("#briefForm"); if (!form) return;
    var out = $("#briefMsg"), btn = form.querySelector("button[type=submit]");
    function get(n) { var f = form.elements[n]; return f && typeof f.value === "string" ? f.value.trim() : ""; }
    function lines() {
      return BRIEF_FIELDS.map(function (f) {
        var v = get(f[0]); if (!v) return "";
        return (lang === "en" ? f[2] : f[1]) + ": " + v;
      }).filter(Boolean).join("\n");
    }
    function subject() { return lang === "en" ? "Design brief from the site" : "طلب تصميم من الموقع"; }
    function mailto() {
      var body = lines();
      var head = subject() + "\n\n";
      var url = "mailto:" + MAIL + "?subject=" + encodeURIComponent(subject()) + "&body=" + encodeURIComponent(head + body);
      if (url.length > 1900) {
        body = body.slice(0, 700) + "\n…";
        url = "mailto:" + MAIL + "?subject=" + encodeURIComponent(subject()) + "&body=" + encodeURIComponent(head + body);
      }
      return url;
    }
    function card(kind) {
      out.innerHTML = "";
      var box = el("div", kind === "ok" ? "ok-card" : "err-card form-err");
      var h = el("h3"), p = el("p");
      h.textContent = T(kind === "ok" ? "form_ok_h" : "form_err_h");
      p.textContent = T(kind === "ok" ? "form_ok_p" : "form_err_p").replace("{mail}", MAIL);
      box.appendChild(h); box.appendChild(p);
      var row = el("div", "row-act");
      var a = el("a", "btn"); a.href = mailto();
      a.textContent = (kind === "ok" ? T("form_open_mail") : T("form_err_mail")) + " · " + MAIL;
      row.appendChild(a);
      var copy = el("button", "tlink"); copy.type = "button"; copy.textContent = T("form_copy");
      copy.addEventListener("click", function () {
        var txt = subject() + "\n\n" + lines();
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt);
        copy.textContent = T("share_done");
      });
      row.appendChild(copy);
      box.appendChild(row);
      out.appendChild(box);
      out.scrollIntoView({ block: "center", behavior: "smooth" });
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.elements.botcheck && form.elements.botcheck.checked) return;
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var go = function () {
        try { window.location.href = mailto(); } catch (err) {}
        card("ok");
      };
      if (!SUBMIT_URL) { go(); return; }
      var payload = { _subject: subject(), _template: "table", _captcha: "false" };
      BRIEF_FIELDS.forEach(function (f) { payload[f[0]] = get(f[0]); });
      if (btn) { btn.disabled = true; btn.textContent = T("form_sending"); }
      form.setAttribute("aria-busy", "true");
      fetch(SUBMIT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(payload)
      }).then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
        .then(function (j) {
          if (j && String(j.success) === "true") { location.href = "/contact/thanks/"; return; }
          throw new Error("not accepted");
        }).catch(function () {
          if (btn) { btn.disabled = false; btn.textContent = T("form_send"); }
          form.removeAttribute("aria-busy");
          go();
        });
    });
  }

  /* ---------- contact page extras: the email line and a prefilled product ---------- */
  function initMail() {
    var line = $("#mailLine"), link = $("#mailLink");
    if (link) { link.href = "mailto:" + MAIL; link.textContent = (lang === "en" ? "Or email me directly: " : "أو ابعتلي على الإيميل: ") + MAIL; }
    if (line) line.hidden = false;
    var work = new URLSearchParams(location.search).get("work");
    var f = $("#f-product");
    if (work && f && !f.value) {
      var p = (typeof PROJECTS !== "undefined") ? PROJECTS.filter(function (x) { return true; }) : [];
      f.value = work.replace(/-/g, " ");
    }
  }

  /* ---------- share (no analytics, nothing tracked) ---------- */
  function initShare() {
    var btns = D.querySelectorAll("[data-share]");
    if (!btns.length) return;
    var toast = el("div", "toast"); toast.setAttribute("role", "status"); D.body.appendChild(toast);
    var tt;
    function say(msg) {
      toast.textContent = msg; toast.classList.add("on");
      clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove("on"); }, 2200);
    }
    [].forEach.call(btns, function (b) {
      b.addEventListener("click", function () {
        var url = b.getAttribute("data-share") || location.href;
        var title = b.getAttribute("data-share-title") || D.title;
        if (navigator.share) { navigator.share({ title: title, url: url }).catch(function () {}); return; }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(function () { say(T("share_done")); }, function () { say(url); });
        } else { say(url); }
      });
    });
  }

  /* ---------- pay buttons (prices page) ----------
     Each button appears only when PAY_LINKS has a URL for it, so nothing on the
     site points at a payment page that does not exist yet. */
  function initPay() {
    if (typeof PAY_LINKS === "undefined") return;
    D.querySelectorAll("[data-pay]").forEach(function (a) {
      var url = (PAY_LINKS[a.getAttribute("data-pay")] || "").trim();
      if (!url) return;
      a.href = url; a.target = "_blank"; a.rel = "noopener"; a.hidden = false;
    });
  }

  /* ---------- visits ---------- */
  function countVisit() {
    var run = function () {
    var live = location.protocol.indexOf("http") === 0 && ["localhost", "127.0.0.1"].indexOf(location.hostname) === -1;
    var counted = false;
    try { counted = sessionStorage.getItem("counted"); } catch (e) {}
    var action = live && !counted ? "hit" : "get";
    fetch("https://abacus.jasoncameron.dev/" + action + "/saifdesigns-so00ofa/portfolio-visits-v3", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j || !Number.isFinite(j.value) || j.value < 1) return;
        if (action === "hit") { try { sessionStorage.setItem("counted", "1"); } catch (e) {} }
        var n = $("#visitsCount"), b = $("#visits");
        if (!n || !b) return;
        n.textContent = (640 + j.value).toLocaleString(lang === "en" ? "en" : "ar-EG");
        b.hidden = false;
      })
      .catch(function () {});
    };
    if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 2500 }); else setTimeout(run, 1800);
  }

  /* ---------- boot ---------- */
  var qs = new URLSearchParams(location.search);
  var savedTheme = qs.get("theme");
  if (!savedTheme) { try { savedTheme = localStorage.getItem("theme"); } catch (e) {} }
  setTheme(savedTheme === "light" ? "light" : (savedTheme === "dark" ? "dark" : "light"), false);

  var start = "ar";
  try { if (localStorage.getItem("lang") === "en") start = "en"; } catch (e) {}
  var qLang = qs.get("lang");
  if (qLang === "en" || qLang === "ar") start = qLang;
  applyLang(start);

  var yr = $("#year"); if (yr) yr.textContent = new Date().getFullYear();

  var hdr = $("#header");
  function onScroll() { if (hdr) hdr.classList.toggle("scrolled", window.scrollY > 10); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  var mb = $("#menuBtn");
  if (mb) {
    mb.addEventListener("click", function () {
      var open = hdr.classList.toggle("menu-open");
      mb.setAttribute("aria-expanded", open ? "true" : "false");
      D.body.classList.toggle("locked", open);
    });
    D.querySelectorAll("#nav a").forEach(function (a) {
      a.addEventListener("click", function () { hdr.classList.remove("menu-open"); mb.setAttribute("aria-expanded", "false"); D.body.classList.remove("locked"); });
    });
    D.addEventListener("keydown", function (e) { if (e.key === "Escape") { hdr.classList.remove("menu-open"); mb.setAttribute("aria-expanded", "false"); D.body.classList.remove("locked"); } });
  }

  var lb2 = $("#lang");
  if (lb2) lb2.addEventListener("click", function () { applyLang(lang === "en" ? "ar" : "en"); });

  var tt = $("#themeT");
  if (tt) tt.addEventListener("click", function () { setTheme(R.getAttribute("data-theme") === "light" ? "dark" : "light", true); });

  initFilters(); initPalette(); initBrief(); initMail(); initPay(); initShare(); countVisit();
})();
