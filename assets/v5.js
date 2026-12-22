/* DESF v5 - language, theme, sticky header, menu, reveals, order form. */
(function () {
  var D = document, H = D.documentElement;
  var KEY = "lang";
  var lang = "ar";
  try { lang = localStorage.getItem(KEY) || (new URLSearchParams(location.search).get("lang") === "en" ? "en" : "ar"); } catch (e) {}
  function each(sel, fn) { [].forEach.call(D.querySelectorAll(sel), fn); }

  function applyLang(next) {
    lang = next;
    H.setAttribute("dir", next === "en" ? "ltr" : "rtl");
    H.setAttribute("lang", next);
    each("[data-en]", function (n) {
      if (n.dataset.ar === undefined) n.dataset.ar = n.textContent;
      n.textContent = next === "en" ? n.dataset.en : n.dataset.ar;
    });
    each("[data-en-ph]", function (n) {
      if (n.dataset.arPh === undefined) n.dataset.arPh = n.getAttribute("placeholder") || "";
      n.setAttribute("placeholder", next === "en" ? n.dataset.enPh : n.dataset.arPh);
    });
    each("[data-en-title]", function (n) {
      if (n.dataset.arTitle === undefined) n.dataset.arTitle = n.getAttribute("title") || "";
      n.setAttribute("title", next === "en" ? n.dataset.enTitle : n.dataset.arTitle);
      n.setAttribute("aria-label", next === "en" ? n.dataset.enTitle : n.dataset.arTitle);
    });
    var t = D.getElementById("langBtn");
    if (t) t.textContent = next === "en" ? "عربي" : "EN";
    try { localStorage.setItem(KEY, next); } catch (e) {}
    try { dispatchEvent(new CustomEvent("desf:lang", { detail: next })); } catch (e) {}
  }
  var lb = D.getElementById("langBtn");
  if (lb) lb.addEventListener("click", function () { applyLang(lang === "en" ? "ar" : "en"); });
  if (lang === "en") applyLang("en");

  /* splash: shows once per visit, clears itself, never waits on anything */
  var sp = D.getElementById("splash");
  if (sp) {
    var seen = false;
    try { seen = sessionStorage.getItem("splash") === "1"; } catch (e) {}
    if (seen) { sp.remove(); }
    else {
      try { sessionStorage.setItem("splash", "1"); } catch (e) {}
      setTimeout(function () { if (sp.parentNode) sp.remove(); }, 2100);
    }
  }

  /* theme: stored choice wins, otherwise the system setting */
  var TKEY = "theme";
  var tb = D.getElementById("themeBtn");
  function theme() { return H.getAttribute("data-theme") === "dark" ? "dark" : "light"; }
  function setTheme(next) {
    H.setAttribute("data-theme", next);
    try { localStorage.setItem(TKEY, next); } catch (e) {}
    if (tb) tb.setAttribute("aria-pressed", next === "dark" ? "true" : "false");
    var m = D.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", next === "dark" ? "#100E0C" : "#F4F2ED");
  }
  if (tb) tb.addEventListener("click", function () { setTheme(theme() === "dark" ? "light" : "dark"); });

  var mb = D.getElementById("menuBtn"), nav = D.getElementById("nav");
  if (mb && nav) mb.addEventListener("click", function () {
    var open = nav.classList.toggle("is-open");
    mb.setAttribute("aria-expanded", open ? "true" : "false");
  });

  var hd = D.getElementById("hd");
  function onScroll() {
    if (!hd) return;
    if (window.scrollY > 8) hd.classList.add("is-stuck");
    else hd.classList.remove("is-stuck");
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var items = D.querySelectorAll(".rv");
  if (!("IntersectionObserver" in window)) {
    [].forEach.call(items, function (n) { n.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    [].forEach.call(items, function (n) { io.observe(n); });
  }

  /* order: the brief is composed in the client's own mail app */
  var MAIL = String.fromCharCode(115,101,105,102,98,97,100,97,119,121,53,56,64,103,109,97,105,108,46,99,111,109);
  var FIELDS = [
    ["name", "الاسم", "Name"],
    ["phone", "التليفون", "Phone"],
    ["email", "الإيميل", "Email"],
    ["city", "المدينة", "City"],
    ["address", "العنوان", "Address"],
    ["pack", "الباقة", "Package"],
    ["details", "المطلوب", "What is needed"],
    ["due", "محتاجه امتى", "Needed by"],
    ["budget", "الميزانية", "Budget"],
    ["ref", "لينك مرجع", "Reference link"]
  ];
  var form = D.getElementById("orderForm");
  if (form) {
    var sel = form.elements["pack"];
    var q = new URLSearchParams(location.search);
    var names = { post: "بوست سوشيال ميديا", productAd: "إعلان منتج احترافي", pack12: "باقة ١٢ بوست",
                  identity: "هوية بصرية", print: "بوستر ومطبوعات", custom: "مش متأكد" };
    var want = q.get("pack");
    if (want && sel && names[want]) {
      for (var i = 0; i < sel.options.length; i++) { if (sel.options[i].value === names[want]) { sel.selectedIndex = i; break; } }
    }
    var work = q.get("work");
    if (work) {
      var lead = D.getElementById("briefLead");
      if (lead) {
        var note = D.createElement("p");
        note.className = "brief-work";
        note.textContent = "اخترت تصميم زي: " + (window.DESF_WORK && window.DESF_WORK[work] ? window.DESF_WORK[work] : work) + " — اكتب تفاصيلك تحت.";
        lead.appendChild(note);
      }
    }
    if (q.get("custom") === "1") {
      if (sel) { for (var j = 0; j < sel.options.length; j++) { if (sel.options[j].value === "مش متأكد") { sel.selectedIndex = j; break; } } }
      var d = form.elements["details"];
      var lead2 = D.getElementById("briefLead");
      if (lead2) lead2.classList.add("is-hot");
      if (d) setTimeout(function () { d.focus({ preventScroll: true }); d.scrollIntoView({ block: "center", behavior: "smooth" }); }, 260);
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var subject = lang === "en" ? "Order from the site" : "طلب تصميم من الموقع";
      var lines = FIELDS.map(function (f) {
        var el = form.elements[f[0]];
        var v = el && el.value ? String(el.value).trim() : "";
        return v ? (lang === "en" ? f[2] : f[1]) + ": " + v : "";
      }).filter(Boolean);
      var body = subject + "\n\n" + lines.join("\n");
      var url = "mailto:" + MAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      if (url.length > 1900) url = "mailto:" + MAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body.slice(0, 1500));
      try { window.location.href = url; } catch (err) {}
      var msg = D.getElementById("orderMsg");
      if (msg) {
        msg.hidden = false;
        msg.innerHTML = (lang === "en"
          ? "Your mail app should be open with the order ready. Attach your reference picture there, then press send. If nothing opened, write to "
          : "برنامج الإيميل عندك المفروض يكون فتح والطلب جاهز. ارفق صورة المرجع هناك، وبعدين دوس إرسال. لو مفتحش، ابعتلي على ") +
          '<a href="' + url + '">' + MAIL + "</a>";
      }
    });
  }
})();
