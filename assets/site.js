window.SITE_BASE = window.SITE_BASE || "";
var B = window.SITE_BASE;
/* DESF site behaviour. Content lives in data.js */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var sess = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  };
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lang = store.get("lang") === "en" ? "en" : "ar";
  var T = function () { return SITE.str[lang]; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]; }); };
  var num = function (n) { return Number(n).toLocaleString("en-US"); };
  var page = document.body.getAttribute("data-page");

  /* copy text: clipboard API first, then a gesture-safe textarea fallback */
  function copyText(str) {
    return new Promise(function (resolve) {
      var done = false;
      function ok() { if (!done) { done = true; resolve(true); } }
      function fail() { if (!done) { done = true; resolve(false); } }
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(str).then(ok, function () { ok(legacyCopy(str)); });
          return;
        }
      } catch (e) {}
      ok(legacyCopy(str));
    });
  }
  function legacyCopy(str) {
    try {
      var ta = document.createElement("textarea");
      ta.value = str;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:0;left:-9999px;width:1px;height:1px;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, str.length);
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return !!ok;
    } catch (e) { return false; }
  }

  function markSVG() {
    return '<svg viewBox="0 0 512 512" aria-hidden="true" focusable="false">' +
      LOGO.map(function (p) {
        return '<path class="pc" d="' + p.d + '" fill="currentColor" style="--dx:' + p.dx + 'px;--dy:' + p.dy + 'px;--rot:' + p.rot + 'deg;--d:' + p.at + '"></path>';
      }).join("") + "</svg>";
  }

  /* ---------- language ---------- */
  function applyLang() {
    var t = T();
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    $$("[data-t]").forEach(function (el) { var k = el.getAttribute("data-t"); if (t[k] != null) el.textContent = t[k]; });
    var PS = window.PAGE_STRINGS && window.PAGE_STRINGS[lang];
    if (PS) $$("[data-p]").forEach(function (el) { var k = el.getAttribute("data-p"); if (PS[k] != null) el.textContent = PS[k]; });
    $$("[data-th]").forEach(function (el) { var k = el.getAttribute("data-th"); if (t[k] != null) el.innerHTML = t[k]; });
    var hh = $(".hero h1");
    if (hh && !reduce) {
      /* wrap each word in its own span, walking text nodes so inline markup
         (the purple word) keeps its element and animates with the rest */
      var wi = 0;
      (function walk(node) {
        if (node.nodeType === 3) {
          var parts = node.nodeValue.split(/(\s+)/), frag = document.createDocumentFragment();
          parts.forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var sp = document.createElement("span");
            sp.className = "w";
            sp.style.setProperty("--wi", wi++);
            sp.textContent = part;
            frag.appendChild(sp);
          });
          node.parentNode.replaceChild(frag, node);
        } else if (node.nodeType === 1) {
          [].slice.call(node.childNodes).forEach(walk);
        }
      })(hh);
    }
    var lb = $("#langBtn"); if (lb) { lb.textContent = lang === "ar" ? "EN" : "ع"; lb.setAttribute("aria-label", t.lang); }
    var vs = $(".ft-visits"); if (vs) vs.setAttribute("aria-label", t.visitsLabel);
    if (window.DESF_HADITH) window.DESF_HADITH();
    var mb = $("#menuBtn"); if (mb) mb.setAttribute("aria-label", t.menu);
    var tb = $("#themeBtn"); if (tb) tb.setAttribute("aria-label", t.theme);
    if (page === "home") {
      document.title = t.title;
      var d = $('meta[name="description"]'); if (d) d.setAttribute("content", t.desc);
    }
    renderHome();
    renderWorkPage();
  }

  /* ---------- cards ---------- */
  function cardHTML(p, i) {
    var x = p[lang];
    return '<a class="card wcard rv" style="--i:' + (i % 4) + '" href="' + B + 'work.html?id=' + encodeURIComponent(p.id) + '">' +
      '<span class="wcard-media"><img src="' + esc(B + p.img) + '" alt="' + esc(x.t) + '" width="640" height="640" loading="lazy" decoding="async"></span>' +
      '<span class="wcard-body"><span class="wcard-txt"><span class="wcard-t">' + esc(x.t) + '</span>' +
      '<span class="wcard-l">' + esc(x.line || "") + '</span></span>' +
      '<span class="wcard-go" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 7H7M17 7v10M17 7 7 17"/></svg></span></span></a>';
  }

  /* ---------- pricing (year-end offer on the 12-post pack) ---------- */
  var OFFER_END = Date.parse("2026-12-31T23:59:59+02:00");
  var OFFER_PRICE = 1300;
  function offerLive() { return Date.now() <= OFFER_END; }
  function planPrice(p) { return (p.id === "pack12" && offerLive()) ? OFFER_PRICE : p.price; }
  window.DESF_PLAN_PRICE = planPrice;   /* pages.js uses it for the 50% on the order card */

  /* ---------- price calculator ---------- */
  var calcCount = 1;
  function calcLadder() {
    var p12 = null, i;
    for (i = 0; i < SITE.plans.length; i++) { if (SITE.plans[i].id === "pack12") p12 = SITE.plans[i]; }
    return [{ n: 1, p: 300 }, { n: 4, p: 900 }, { n: 8, p: 1200 }, { n: 12, p: p12 ? planPrice(p12) : 1400 }];
  }
  function calcTotals(k) {
    var L = calcLadder();
    var single = L[0].p, tier = L[L.length - 1], i;
    for (i = 0; i < L.length; i++) { if (k <= L[i].n) { tier = L[i]; break; } }
    var singles = single * k;
    return { k: k, tier: tier.n, total: tier.p, singles: singles, save: Math.max(0, singles - tier.p) };
  }
  function renderCalc() {
    var box = $("#calcBox"); if (!box) return;
    var t = T();
    box.innerHTML =
      '<div class="calc-hd"><h3>' + esc(t.calcTitle) + "</h3><p>" + esc(t.calcSub) + "</p></div>" +
      '<div class="calc-row">' +
        '<div class="calc-ctl">' +
          '<div class="calc-count"><b class="num" id="calcCountOut"></b><span id="calcUnit"></span></div>' +
          '<input class="calc-range" id="calcRange" type="range" min="1" max="12" step="1" value="' + calcCount + '">' +
          '<div class="calc-scale"><span>1</span><span>4</span><span>8</span><span>12</span></div>' +
        "</div>" +
        '<div class="calc-sum">' +
          '<div class="calc-total"><b class="num" id="calcTotal"></b><span>' + esc(t.egp) + "</span></div>" +
          '<p class="calc-math" id="calcMath"></p>' +
          '<p class="calc-pack" id="calcPack"></p>' +
          '<a class="btn btn--brand" id="calcCta" href="' + B + 'order.html?pack=post">' + esc(t.calcCta) + "</a>" +
        "</div>" +
      "</div>";
    var r = $("#calcRange");
    r.setAttribute("aria-label", t.calcTitle);
    r.addEventListener("input", function () { calcCount = parseInt(r.value, 10) || 1; paintCalc(); });
    paintCalc();
  }
  function paintCalc() {
    var t = T();
    if (!$("#calcBox")) return;
    var d = calcTotals(calcCount), single = calcLadder()[0].p;
    $("#calcCountOut").textContent = num(d.k);
    $("#calcUnit").textContent = d.tier === 1 ? t.calcPost : t.calcPack + " " + num(d.tier) + " " + t.calcPosts;
    $("#calcTotal").textContent = num(d.total);
    var mth = $("#calcMath");
    if (d.tier === 1) { mth.hidden = true; mth.textContent = ""; }
    else {
      mth.hidden = false;
      mth.textContent = lang === "ar" ? "أقرب باقة لطلبك" : "The nearest pack to your request";
    }
    var pk = $("#calcPack");
    if (d.tier === 1) { pk.hidden = true; pk.innerHTML = ""; }
    else {
      pk.hidden = false;
      pk.innerHTML = t.calcPack + " " + num(d.tier) + " " + t.calcPosts + " — " + num(d.total) + " " + t.egp +
        " · <b>" + num(Math.round(d.total / d.tier)) + " " + esc(t.egp) + " " + esc(t.perPost) + "</b>";
    }
    $("#calcCta").href = B + "order.html?pack=" + (d.tier === 1 ? "post" : "pack" + d.tier);
  }

  function syncPackOptions(t) {
    var sel = $("#packSelect"); if (!sel) return;
    var cur = sel.value;
    sel.innerHTML = '<option value="">' + esc(t.pick || "") + "</option>" +
      SITE.plans.map(function (p) {
        return '<option value="' + esc(p.id) + '">' + esc(p.name[lang]) + " — " + num(planPrice(p)) + " " + esc(t.egp) + "</option>";
      }).join("") +
      '<option value="not-sure">' + esc(t.notSure || "") + "</option>";
    if (cur) sel.value = cur;
  }

  /* ---------- home ---------- */
  function renderHome() {
    if (page !== "home") return;
    var t = T();

    var grid = $("#workGrid");
    if (grid) grid.innerHTML = SITE.projects.map(cardHTML).join("");

    var prices = $("#pricesGrid");
    if (prices) {
      prices.innerHTML = SITE.plans.map(function (p, i) {
        var name = p.name[lang], unit = p.unit[lang] || "";
        return '<article class="card pcard rv' + (p.feat ? " is-feat" : "") + (p.hot ? " is-hot" : "") + '" style="--i:' + (i % 3) + '">' +
          (p.tag ? '<span class="pcard-tag">' + esc(p.tag[lang]) + "</span>" : "") +
          "<h3>" + esc(name) + "</h3>" +
          '<p class="pcard-price">' + (p.from ? "<span>" + esc(t.from) + "</span> " : "") + '<b class="num">' + num(planPrice(p)) + "</b><span>" + esc(t.egp) + (unit ? " " + esc(unit) : "") + "</span></p>" +
          (p.size ? '<span class="pcard-per">' + num(Math.round(planPrice(p) / p.size)) + " " + esc(t.egp) + " " + esc(t.perPost) + "</span>" : "") +
          (p.offer && offerLive() ? '<span class="pcard-offer">' + esc(p.offer[lang]) + "</span>" : "") +
          "<ul>" + p.list[lang].map(function (li) { return "<li>" + esc(li) + "</li>"; }).join("") + "</ul>" +
          '<a class="btn btn--brand btn--block" href="' + B + 'order.html?pack=' + encodeURIComponent(p.id) + '">' + esc(t.order) + "</a>" +
          '<span class="pcard-note">' + esc(p.note[lang]) + "</span></article>";
      }).join("");
    }

    renderCalc();

    if (!offerLive()) {
      var pl = $("#prices .price-line");
      if (pl) pl.textContent = t.offerEnded;
    }
    syncPackOptions(t);

    var steps = $("#stepsGrid");
    if (steps) {
      steps.innerHTML = SITE.steps.map(function (s, i) {
        return '<article class="card step rv" style="--i:' + i + '"><b>' + ("0" + (i + 1)) + "</b><h3>" + esc(s[lang].t) + "</h3><p>" + esc(s[lang].d) + "</p></article>";
      }).join("");
    }

    var faq = $("#faqList");
    if (faq) {
      faq.innerHTML = SITE.faq.map(function (q) {
        return "<details><summary>" + esc(q[lang].q) + "</summary><p>" + esc(q[lang].a) + "</p></details>";
      }).join("");
    }

    var sel = $("#needSelect");
    if (sel) {
      var cur = sel.value;
      sel.innerHTML = SITE.plans.map(function (p) { return '<option value="' + esc(p.name[lang]) + '">' + esc(p.name[lang]) + "</option>"; }).join("") +
        '<option value="' + esc(t.formNeedOther) + '">' + esc(t.formNeedOther) + "</option>";
      if (cur) sel.value = cur;
    }

    var mail = SITE.email;
    if ($("#ftMail")) { $("#ftMail").textContent = mail; $("#ftMail").href = "mailto:" + mail; }
    if ($("#ftPhone")) { $("#ftPhone").textContent = SITE.phoneText; $("#ftPhone").href = "tel:+" + SITE.phone; }
    if ($("#ftLogo")) $("#ftLogo").setAttribute("aria-label", t.logoPlay);
    if ($("#fabChat")) $("#fabChat").setAttribute("aria-label", t.fabChat);
    if ($("#fabTop")) $("#fabTop").setAttribute("aria-label", t.fabTop);

    reveal();
  }

  /* ---------- work page ---------- */
  function shareURL(id) {
    var base = (SITE.site || (location.protocol + "//" + location.host + "/")).replace(/[^/]*$/, "");
    return base + "work/" + encodeURIComponent(id) + "/";
  }

  function projectFromURL() {
    var id = new URLSearchParams(location.search).get("id");
    for (var i = 0; i < SITE.projects.length; i++) if (SITE.projects[i].id === id) return i;
    return -1;
  }

  function renderWorkPage() {
    if (page !== "work") return;
    var t = T(), i = projectFromURL(), main = $("#wmain");
    if (!main) return;
    if (i < 0 && !new URLSearchParams(location.search).get("id")) {
      document.title = t.workTitle + " · DESF";
      main.innerHTML = '<section class="shell ph"><p class="crumb"><a href="' + B + 'index.html">' + esc(t.crumbHome) + "</a><span>/</span><span>" + esc(t.crumbWork) + "</span></p>" +
        "<h1>" + esc(t.workTitle) + '</h1><p class="lead">' + esc(t.workSub) + "</p></section>" +
        '<section class="sec"><div class="shell"><div class="grid">' + SITE.projects.map(cardHTML).join("") + "</div></div></section>";
      reveal();
      return;
    }
    if (i < 0) {
      document.title = t.notFoundTitle + " · DESF";
      main.innerHTML = '<section class="shell ph"><p class="crumb"><a href="' + B + 'index.html">' + esc(t.crumbHome) + "</a><span>/</span><span>" + esc(t.crumbWork) + "</span></p>" +
        "<h1>" + esc(t.notFoundTitle) + "</h1><p class=\"lead\">" + esc(t.notFoundText) + '</p><p style="margin-top:1.4rem"><a class="btn btn--brand" href="' + B + 'index.html#work">' + esc(t.notFoundBtn) + "</a></p></section>";
      return;
    }
    var p = SITE.projects[i], x = p[lang], prev = SITE.projects[(i - 1 + SITE.projects.length) % SITE.projects.length], next = SITE.projects[(i + 1) % SITE.projects.length];
    document.title = x.t + " · DESF";
    var d = $('meta[name="description"]'); if (d) d.setAttribute("content", x.lead);
    var og = $('meta[property="og:title"]'); if (og) og.setAttribute("content", x.t + " · DESF");

    var plan = p.plan ? SITE.plans.filter(function (q) { return q.id === p.plan; })[0] : null;
    var priceTxt = plan ? (plan.from ? t.from + " " : "") + num(plan.price) + " " + t.egp : "";
    var priceRow = plan ? "<dt>" + esc(t.priceLabel) + "</dt><dd>" + priceTxt + "</dd>" : "";
    var orderBtn = '<a class="btn btn--brand" href="' + B + 'order.html?design=' + encodeURIComponent(p.id) + (p.plan ? "&pack=" + encodeURIComponent(p.plan) : "") + '">' + esc(t.orderLike) + "</a>";

    main.innerHTML =
      '<section class="shell ph"><p class="crumb"><a href="' + B + 'index.html">' + esc(t.crumbHome) + '</a><span>/</span><a href="' + B + 'index.html#work">' + esc(t.crumbWork) + "</a><span>/</span><span>" + esc(x.t) + "</span></p>" +
      "<h1>" + esc(x.t) + '</h1><p class="lead">' + esc(x.lead) + "</p></section>" +
      '<section class="shell"><div class="wbody">' +
        '<figure class="wfig"><img src="' + esc(B + p.img) + '" alt="' + esc(x.t) + '" width="640" height="640" fetchpriority="high"></figure>' +
        '<div class="wside">' +
          '<dl class="dl"><dt>' + esc(t.typeLabel) + "</dt><dd>" + esc(SITE.cats[p.cat][lang]) + "</dd>" +
          "<dt>" + esc(t.deliveryLabel) + "</dt><dd>" + esc(t.deliveryVal) + "</dd>" +
          "<dt>" + esc(t.revisionsLabel) + "</dt><dd>" + esc(t.revisionsVal) + "</dd>" +
          priceRow + "</dl>" +
          orderBtn +
          '<button class="btn btn--ghost copy-link" id="copyLink" type="button" data-url="' + esc(shareURL(p.id)) + '">' +
            '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.1 0l2.4-2.4a5 5 0 0 0-7.1-7.1L11 4.9"/><path d="M14 11a5 5 0 0 0-7.1 0L4.5 13.4a5 5 0 0 0 7.1 7.1L13 19.1"/></svg>' +
            "<span>" + esc(t.copyLink) + "</span></button>" +
        "</div></div></section>" +
      '<section class="shell wtext">' +
        "<h2>" + esc(t.whatTitle) + "</h2><p>" + esc(x.what) + "</p>" +
        "<h2>" + esc(t.whyTitle) + "</h2><p>" + esc(x.why) + "</p>" +
        "<h2>" + esc(t.summaryTitle) + "</h2><ul class=\"wsum\">" + x.list.map(function (li) { return "<li>" + esc(li) + "</li>"; }).join("") + "</ul>" +
      "</section>" +
      '<section class="sec"><div class="shell"><div class="sec-hd"><div><h2>' + esc(t.inFeedTitle) + "</h2><p>" + esc(t.inFeedSub) + "</p></div></div>" +
        '<div class="feedwrap"><div class="phone"><div class="phone-bar"><span class="mk">' + markSVG() + '</span><b>DESF</b><i>•••</i></div>' +
        '<div class="phone-img"><img src="' + esc(B + p.img) + '" alt="" loading="lazy"></div>' +
        '<div class="phone-cap"><b>desf.eg</b>' + esc(x.t) + "</div></div>" +
        '<div><p style="color:var(--ink2);max-width:48ch">' + esc(x.lead) + '</p><p class="feed-note">' + esc(t.inFeedNote) + "</p></div></div>" +
      "</div></section>" +
      '<section class="shell"><div class="pager">' +
        '<a href="' + B + 'work.html?id=' + encodeURIComponent(prev.id) + '"><span class="k">' + esc(t.prevLabel) + "</span>" + esc(prev[lang].t) + "</a>" +
        '<a href="' + B + 'work.html?id=' + encodeURIComponent(next.id) + '"><span class="k">' + esc(t.nextLabel) + "</span>" + esc(next[lang].t) + "</a>" +
      "</div></section>";
    reveal();
  }

  /* ---------- reveal on scroll ---------- */
  var io = null;
  function reveal() {
    var els = $$(".rv:not(.in)");
    if (reduce || !("IntersectionObserver" in window)) { els.forEach(function (el) { el.classList.add("in"); }); return; }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    }
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- opening sequence ---------- */
  function splash() {
    var sp = $("#splash");
    if (!sp) return;
    var sm = $("#splashMark");
    if (sm) sm.innerHTML = markSVG();
    var seen = sess.get("splash") === "1";
    sess.set("splash", "1");
    function hide() {
      sp.classList.add("done");
      setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 380);
    }
    if (seen) { hide(); return; }
    if (reduce) { sp.classList.add("static"); setTimeout(hide, 900); return; }
    var out = setTimeout(function () { sp.classList.add("out"); }, 2120);
    var done = setTimeout(hide, 2560);
    function skip() { clearTimeout(out); clearTimeout(done); hide(); }
    ["wheel", "touchstart", "keydown", "pointerdown"].forEach(function (ev) {
      addEventListener(ev, skip, { passive: true, once: true });
    });
  }

  /* ---------- theme ---------- */
  function initTheme() {
    var btn = $("#themeBtn");
    var saved = store.get("theme");
    if (saved) root.setAttribute("data-theme", saved);
    function sync() {
      var dark = root.getAttribute("data-theme") === "dark";
      var mc = document.querySelector('meta[name="theme-color"]');
      if (mc) mc.setAttribute("content", dark ? "#000000" : "#F4F5F6");
      if (btn) btn.setAttribute("aria-pressed", dark ? "true" : "false");
      var m = $(".i-moon", btn || document), s = $(".i-sun", btn || document);
      if (m && s) { m.style.display = dark ? "none" : "block"; s.style.display = dark ? "block" : "none"; }
    }
    sync();
    if (btn) btn.addEventListener("click", function () {
      var dark = root.getAttribute("data-theme") === "dark";
      root.setAttribute("data-theme", dark ? "light" : "dark");
      store.set("theme", dark ? "light" : "dark");
      sync();
    });
  }

  /* ---------- menu ---------- */
  function initMenu() {
    var btn = $("#menuBtn"), nav = $("#nav");
    if (!btn || !nav) return;
    function set(open) {
      nav.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.classList.toggle("lock", open);
    }
    btn.addEventListener("click", function () { set(!nav.classList.contains("open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
    addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { set(false); btn.focus(); } });
    addEventListener("resize", function () { if (innerWidth >= 900) set(false); });
  }

  /* ---------- misc ---------- */
  function initChrome() {
    var bm = $("#brandMark"); if (bm) bm.innerHTML = markSVG();
    var fm = $("#ftMark"); if (fm) fm.innerHTML = markSVG();
    var hd = $("#hd");
    if (hd) addEventListener("scroll", function () { hd.classList.toggle("stuck", scrollY > 6); }, { passive: true });

    var ft = $("#ftLogo");
    if (ft) ft.addEventListener("click", function () {
      if (reduce) return;
      var mk = $("#ftMark");
      if (!mk || mk.classList.contains("apart")) return;
      mk.classList.add("apart");
      setTimeout(function () { mk.classList.remove("apart"); }, 540);
    });

    /* copy this design's address (work page). Delegated: the button is rendered after boot. */
    document.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("#copyLink") : null;
      if (!b) return;
      var t = T(), label = b.querySelector("span"), url = b.getAttribute("data-url") || location.href;
      copyText(url).then(function (ok) {
        if (ok) {
          b.classList.add("is-done");
          if (label) label.textContent = t.copiedLink;
          setTimeout(function () { b.classList.remove("is-done"); if (label) label.textContent = t.copyLink; }, 2400);
          return;
        }
        var fb = b.parentNode.querySelector(".copy-fallback");
        if (!fb) {
          fb = document.createElement("div");
          fb.className = "copy-fallback";
          var note = document.createElement("p");
          note.className = "copy-fallback-t";
          note.textContent = t.copyFail;
          var field = document.createElement("input");
          field.type = "text"; field.readOnly = true; field.setAttribute("dir", "ltr");
          fb.appendChild(note); fb.appendChild(field);
          b.parentNode.insertBefore(fb, b.nextSibling);
        }
        var inp = fb.querySelector("input");
        inp.value = url;
        try { inp.focus(); inp.select(); } catch (err) {}
      });
    });

    $$("[data-dlg]").forEach(function (b) {
      b.addEventListener("click", function () {
        var t = T(), k = b.getAttribute("data-dlg"), dlg = $("#dlg");
        $("#dlgTitle").textContent = k === "terms" ? t.termsLabel : t.privacyLabel;
        $("#dlgBody").textContent = k === "terms" ? t.termsT : t.privacyT;
        $("#dlgClose").textContent = lang === "ar" ? "إغلاق" : "Close";
        dlg.showModal();
      });
    });
    var dc = $("#dlgClose"); if (dc) dc.addEventListener("click", function () { $("#dlg").close(); });

    document.addEventListener("click", function (e) {
      var a = e.target.closest("[data-plan]");
      if (!a) return;
      var sel = $("#needSelect");
      if (sel) { sel.value = a.getAttribute("data-plan"); }
      var form = $("#form");
      if (form) setTimeout(function () { var f = $("input[name=name]", form); if (f) f.focus({ preventScroll: true }); }, 420);
    });

    var params = new URLSearchParams(location.search);
    var pre = params.get("plan");
    if (pre && $("#needSelect")) {
      var found = SITE.plans.filter(function (p) { return p.id === pre; })[0];
      if (found) $("#needSelect").value = found.name[lang];
    }

    var form = $("#form");
    if (form) form.addEventListener("submit", function (e) {
      e.preventDefault();
      var t = T(), msg = $("#formMsg"), btn = $("button[type=submit]", form);
      var name = form.name.value.trim(), need = form.need.value, details = form.details.value.trim();
      if (!name || !details) { form.reportValidity(); return; }
      btn.disabled = true; btn.textContent = t.formSending;
      msg.hidden = true;
      fetch(SITE.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name: name, need: need, details: details, _subject: "طلب جديد من الموقع — " + name })
      }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          if (!res.ok || String(res.d.success) !== "true") throw new Error("send failed");
          msg.className = "form-msg"; msg.hidden = false; msg.textContent = t.formOk;
          form.reset();
        })
        .catch(function () {
          msg.className = "form-msg bad"; msg.hidden = false;
          msg.innerHTML = esc(t.formErr) + ' <a href="mailto:' + esc(SITE.email) + '">' + esc(SITE.email) + "</a>";
        })
        .then(function () { btn.disabled = false; btn.textContent = t.formSend; });
    });

    var lb = $("#langBtn");
    if (lb) lb.addEventListener("click", function () {
      lang = lang === "ar" ? "en" : "ar";
      store.set("lang", lang);
      applyLang();
    });
  }

  /* studio demo: load it only when the block is near, and never play it for reduced motion */
  function initStudioVideo() {
    var v = $(".se-video");
    if (!v) return;
    v.muted = true;
    if (reduce) return;
    var loaded = false;
    function load() {
      if (loaded) return;
      loaded = true;
      $$("source[data-src]", v).forEach(function (s) { s.src = s.getAttribute("data-src"); });
      v.load();
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    }
    if (!("IntersectionObserver" in window)) { load(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { load(); io.disconnect(); } });
    }, { rootMargin: "300px 0px" });
    io.observe(v);
  }

  /* the visit counter: the old site stopped at 753, so this one carries on from there */
  var VISIT_BASE = 753;
  /* hadith rotator in the contact section: 5s rotation, long press holds it, prev/next, animated swap */
  var HADITH_MS = 5000;
  function initHadith() {
    var box = $("#hadith");
    if (!box) return;
    var tEl = $("#hadithT"), sEl = $("#hadithS"), nextBtn = $("#hadithNext"), prevBtn = $("#hadithPrev");
    var items = null, i = 0, timer = null, holdTimer = null, holding = false, loaded = false, swapTimer = null;
    var BOOKS = { ar: { bukhari: "\u0631\u0648\u0627\u0647 \u0627\u0644\u0628\u062e\u0627\u0631\u064a", muslim: "\u0631\u0648\u0627\u0647 \u0645\u0633\u0644\u0645" }, en: { bukhari: "Sahih al-Bukhari", muslim: "Sahih Muslim" } };
    function render() {
      var it = items[i];
      tEl.textContent = it.t;
      sEl.textContent = (BOOKS[lang] && BOOKS[lang][it.b]) || "";
    }
    function paint(animate) {
      if (!items) return;
      clearTimeout(swapTimer);
      if (!animate || reduce) { box.classList.remove("is-out"); render(); return; }
      box.classList.add("is-out");
      swapTimer = setTimeout(function () {
        render();
        box.classList.remove("is-out");
        box.classList.add("is-in");
        swapTimer = setTimeout(function () { box.classList.remove("is-in"); }, 460);
      }, 210);
    }
    function go(step) {
      if (!items) return;
      i = (i + step + items.length) % items.length;
      paint(true);
    }
    function stop() { clearTimeout(timer); timer = null; }
    function schedule() {
      if (reduce || holding || !items) return;
      stop();
      timer = setTimeout(function () { go(1); schedule(); }, HADITH_MS);
    }
    function startHold() {
      clearTimeout(holdTimer);
      holdTimer = setTimeout(function () { holding = true; stop(); }, 320);
    }
    function endHold() {
      clearTimeout(holdTimer);
      if (holding) { holding = false; schedule(); }
    }
    box.addEventListener("pointerdown", startHold);
    box.addEventListener("pointerup", endHold);
    box.addEventListener("pointercancel", endHold);
    box.addEventListener("pointerleave", endHold);
    box.addEventListener("contextmenu", function (e) { if (holding) e.preventDefault(); });
    if (nextBtn) nextBtn.addEventListener("click", function (e) { e.preventDefault(); go(1); schedule(); });
    if (prevBtn) prevBtn.addEventListener("click", function (e) { e.preventDefault(); go(-1); schedule(); });
    window.DESF_HADITH = function () { paint(false); };
    function load() {
      if (loaded) return;
      loaded = true;
      fetch("assets/hadith.json", { cache: "force-cache" })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          if (!data || !data.items || !data.items.length) return;
          items = data.items;
          i = Math.floor(Math.random() * items.length);
          paint(false);
          box.hidden = false;
          schedule();
        })
        .catch(function () {});
    }
    if (!("IntersectionObserver" in window)) { load(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { load(); io.disconnect(); } });
    }, { rootMargin: "400px 0px" });
    io.observe(box.parentNode || box);
  }

  /* floating cluster: chat jumps to the contact section, arrow returns to the top */
  function initFabs() {
    var wrap = $("#fab"), top = $("#fabTop"), chat = $("#fabChat");
    if (!wrap) return;
    function sync() { wrap.classList.toggle("is-scrolled", (window.scrollY || document.documentElement.scrollTop || 0) > 420); }
    addEventListener("scroll", sync, { passive: true });
    sync();
    if (top) top.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
    if (chat) chat.addEventListener("click", function (e) {
      var target = $("#contact");
      if (!target) return;
      e.preventDefault();
      var y = target.getBoundingClientRect().top + (window.scrollY || 0) - 8;
      window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
    });
  }

  function initVisits() {
    var el = $("#visits");
    if (!el) return;
    var base = VISIT_BASE;
    el.textContent = num(base);
    var played = false;
    function countUp(to) {
      if (played) return;
      played = true;
      if (reduce) { el.textContent = num(to); return; }
      var from = base, t0 = 0, dur = 950;
      function step(t) {
        if (!t0) t0 = t;
        var p = Math.min(1, (t - t0) / dur);
        el.textContent = num(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    var total = base;
    fetch("https://abacus.jasoncameron.dev/hit/saifdesigns-so00ofa/portfolio-visits-v4", { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (j && j.value != null) total = Number(j.value) + base; })
      .catch(function () {})
      .then(function () {
        if (!("IntersectionObserver" in window)) { countUp(total); return; }
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) { if (e.isIntersecting) { countUp(total); io.disconnect(); } });
        }, { threshold: 0.6 });
        io.observe(el);
      });
  }

  var tt;
  function toast(m) {
    var el = $("#toast"); if (!el) return;
    el.textContent = m; el.hidden = false;
    clearTimeout(tt); tt = setTimeout(function () { el.hidden = true; }, 2200);
  }

  /* ---------- hero background video: one file per theme and per screen ---------- */
  function initHeroVideo() {
    var v = $("#heroBgVid");
    if (!v) return;
    var mq = window.matchMedia ? matchMedia("(max-width: 760px)") : null;
    var rmq = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : null;
    var cur = "";
    function dark() { return root.getAttribute("data-theme") === "dark"; }
    function still() { return reduce || !!(rmq && rmq.matches); }
    function stop() {
      if (!cur) return;
      try { v.pause(); } catch (e) {}
      v.removeAttribute("src");
      try { v.load(); } catch (e) {}
      cur = "";
    }
    function apply() {
      var mobile = !!(mq && mq.matches);
      var d = dark();
      v.setAttribute("poster", v.getAttribute(mobile ? (d ? "data-poster-mob" : "data-poster-light-mob") : (d ? "data-poster-desk" : "data-poster-light-desk")));
      if (still()) { v.classList.remove("is-on"); stop(); return; }
      var want = v.getAttribute(mobile ? (d ? "data-src-mob" : "data-src-light-mob") : (d ? "data-src-desk" : "data-src-light-desk"));
      if (cur !== want) { cur = want; v.src = want; try { v.load(); } catch (e) {} }
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    }
    v.addEventListener("playing", function () { if (!still()) v.classList.add("is-on"); });
    v.addEventListener("error", function () { v.classList.remove("is-on"); });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { try { v.pause(); } catch (e) {} return; }
      if (cur && !still()) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    });
    if (mq) { if (mq.addEventListener) mq.addEventListener("change", apply); else if (mq.addListener) mq.addListener(apply); }
    if (rmq) { if (rmq.addEventListener) rmq.addEventListener("change", apply); else if (rmq.addListener) rmq.addListener(apply); }
    if (window.MutationObserver) new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    apply();
  }

  window.DESF_REVEAL = reveal;

  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    initMenu();
    initChrome();
    applyLang();
    initStudioVideo();
    initHadith();
    initVisits();
    initHeroVideo();
    initFabs();
    splash();
    reveal();
  });
})();

