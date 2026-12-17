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
    form_ok_h: ["وصلني طلبك.", "Got your brief."],
    form_ok_p: ["هرد عليك على الرقم اللي كتبته في أقرب وقت.", "I'll reply on the number you left as soon as I can."],
    form_wa_h: ["الطلب جاهز على واتساب.", "Your brief is ready on WhatsApp."],
    form_wa_p: ["دوس على الزر ده وهيتحول على واتساب بالتفاصيل اللي كتبتها.", "Tap the button and WhatsApp opens with what you wrote."],
    form_err_h: ["الطلب مبعتش.", "The brief didn't go through."],
    form_err_p: ["حصلت مشكلة في الإرسال. ابعت نفس الكلام على واتساب من الزر ده.", "Something went wrong sending it. Send the same details on WhatsApp with the button below."],
    form_wa: ["كمّل على واتساب", "Continue on WhatsApp"],
    form_again: ["ارجع للفورم", "Back to the form"],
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

  /* ---------- shelf ---------- */
  var PICK = ["تجميعة MSI Gaming PC", "هودي Adidas", "سماعات AMD Ryzen RZ-09"];
  function renderShelf() {
    var box = $(".shelf"); if (!box || typeof PROJECTS === "undefined") return;
    box.innerHTML = "";
    var list = PICK.map(function (t) {
      return PROJECTS.filter(function (p) { return p.title === t; })[0];
    }).filter(Boolean);
    if (list.length < 3) list = PROJECTS.slice(0, 3);
    list.forEach(function (p) {
      var fig = el("figure");
      var a = el("a"); a.href = "/work/";
      var img = el("img");
      img.src = p.thumb || p.image;
      img.alt = lang === "en" ? (p.title_en || p.title) : p.title;
      img.loading = "lazy"; img.decoding = "async";
      if (p.size) { img.width = p.size[0]; img.height = p.size[1]; }
      a.appendChild(img);
      var cap = el("figcaption");
      var t1 = el("span"); t1.textContent = lang === "en" ? (p.title_en || p.title) : p.title;
      var t2 = el("span"); t2.textContent = lang === "en" ? (p.category_en || p.category) : p.category;
      cap.appendChild(t1); cap.appendChild(t2);
      fig.appendChild(a); fig.appendChild(cap);
      box.appendChild(fig);
    });
    var wc = $("#workCount");
    if (wc) wc.textContent = lang === "en" ? "All work (" + PROJECTS.length + ")" : "كل الأعمال (" + PROJECTS.length + ")";
    var hm = $("#heroMeta");
    if (hm) hm.textContent = lang === "en" ? PROJECTS.length + " designs · from EGP 250" : PROJECTS.length + " تصميم · يبدأ من 250 ج.م";
  }
  function toAr(n) { return String(n).replace(/[0-9]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }

  /* ---------- prices ---------- */
  function renderPrices() {
    var box = $("#pricesList"); if (!box || typeof PRICES === "undefined") return;
    box.innerHTML = "";
    PRICES.forEach(function (p) {
      var row = el("div", "prow");
      var name = el("span", "name"); name.textContent = lang === "en" ? (p.name_en || p.name) : p.name;
      var dots = el("span", "dots");
      var val = el("span", "val"); val.textContent = p.price + " " + T("egp");
      row.appendChild(name); row.appendChild(dots); row.appendChild(val);
      box.appendChild(row);
      if (p.pack) {
        var pr = el("div", "prow");
        var pn = el("span", "name"); pn.textContent = lang === "en" ? (p.pack.name_en || p.pack.name) : p.pack.name;
        var pd = el("span", "dots");
        var pv = el("span", "val");
        pv.textContent = p.pack.price + " " + T("egp");
        if (p.pack.was) { var w = el("span", "was"); w.textContent = p.pack.was; pv.appendChild(w); }
        pr.appendChild(pn); pr.appendChild(pd); pr.appendChild(pv);
        box.appendChild(pr);
      }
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
     The destination is one hidden input: name="access_key" on #briefForm.
     Empty key -> the brief is handed to WhatsApp instead, so a filled form is
     never lost. With a key the form posts straight to Web3Forms (no CORS, no
     server) and lands in the owner's inbox, then redirects to /contact/thanks/. */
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
    function waLink() {
      var head = lang === "en" ? "Design brief from the site" : "طلب تصميم من الموقع";
      return CONTACT.whatsapp + "?text=" + encodeURIComponent(head + "\n" + lines());
    }
    function card(kind) {
      out.innerHTML = "";
      var box = el("div", kind === "err" ? "err-card" : "ok-card");
      var h = el("h3"), p = el("p");
      h.textContent = T(kind === "ok" ? "form_ok_h" : kind === "wa" ? "form_wa_h" : "form_err_h");
      p.textContent = T(kind === "ok" ? "form_ok_p" : kind === "wa" ? "form_wa_p" : "form_err_p");
      box.appendChild(h); box.appendChild(p);
      var row = el("div", "row-act");
      var a = el("a", "btn"); a.href = waLink(); a.target = "_blank"; a.rel = "noopener";
      a.textContent = T("form_wa"); row.appendChild(a);
      var back = el("button", "tlink"); back.type = "button"; back.textContent = T("form_again");
      back.addEventListener("click", function () { out.innerHTML = ""; form.hidden = false; form.scrollIntoView({ block: "start", behavior: "smooth" }); });
      row.appendChild(back);
      box.appendChild(row);
      out.appendChild(box);
      out.scrollIntoView({ block: "center", behavior: "smooth" });
    }
    form.addEventListener("submit", function (e) {
      if (form.elements.botcheck && form.elements.botcheck.checked) { e.preventDefault(); return; }
      var key = get("access_key");
      if (key) {
        // real submit: Web3Forms receives it and redirects to /contact/thanks/
        if (btn) { btn.disabled = true; form.setAttribute("aria-busy", "true"); }
        return;
      }
      e.preventDefault();
      var url = waLink();
      try { window.open(url, "_blank", "noopener"); } catch (err) {}
      card("wa");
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

  initFilters(); initPalette(); initBrief(); initPay(); countVisit();
})();
