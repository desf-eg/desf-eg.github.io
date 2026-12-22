/* DESF — small script: language switch, menu, order form, visit counter. */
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
    });
    var t = D.getElementById("langBtn");
    if (t) t.textContent = next === "en" ? "عربي" : "EN";
    try { dispatchEvent(new CustomEvent("desf:lang", { detail: next })); } catch (e) {}
    try { localStorage.setItem(KEY, next); } catch (e) {}
  }

  var lb = D.getElementById("langBtn");
  if (lb) lb.addEventListener("click", function () { applyLang(lang === "en" ? "ar" : "en"); });
  if (lang === "en") applyLang("en");

  var mb = D.getElementById("menuBtn"), nav = D.getElementById("nav");
  if (mb && nav) mb.addEventListener("click", function () {
    var open = nav.classList.toggle("is-open");
    mb.setAttribute("aria-expanded", open ? "true" : "false");
  });

  /* order form: composes the brief in the client's mail app, addressed to Saif */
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
    ["budget", "الميزانية", "Budget"]
  ];
  var form = D.getElementById("orderForm");
  if (form) {
    /* a package card can send the client here with the package already chosen */
    try {
      var want = new URLSearchParams(location.search).get("pack");
      var sel = form.elements["pack"];
      if (want && sel) {
        var names = { post: "بوست سوشيال ميديا", productAd: "إعلان منتج احترافي", pack12: "باقة ١٢ بوست",
                      identity: "هوية بصرية", print: "بوستر ومطبوعات" };
        var target = names[want];
        if (target) { for (var i = 0; i < sel.options.length; i++) { if (sel.options[i].value === target) { sel.selectedIndex = i; break; } } }
      }
    } catch (e) {}
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var subject = lang === "en" ? "Order from the site" : "طلب تصميم من الموقع";
      var lines = FIELDS.map(function (f) {
        var el = form.elements[f[0]];
        var v = el && el.value ? String(el.value).trim() : "";
        return v ? (lang === "en" ? f[2] : f[1]) + ": " + v : "";
      }).filter(Boolean);
      var url = "mailto:" + MAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(subject + "\n\n" + lines.join("\n"));
      if (url.length > 1900) {
        url = "mailto:" + MAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(subject + "\n\n" + lines.join("\n").slice(0, 700));
      }
      try { window.location.href = url; } catch (err) {}
      var msg = D.getElementById("orderMsg");
      if (msg) {
        msg.hidden = false;
        msg.innerHTML = (lang === "en"
          ? "Your mail app should be open with the order ready. Press send and it reaches me. If nothing opened, write to "
          : "برنامج الإيميل عندك المفروض يكون فتح والطلب جاهز. دوس إرسال ويوصلني. لو مفتحش، ابعتلي على ") +
          '<a href="' + url + '">' + MAIL + "</a>";
      }
    });
  }

})();
