/* DESF v5 — language, sticky header, menu, reveals. */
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
    var t = D.getElementById("langBtn");
    if (t) t.textContent = next === "en" ? "عربي" : "EN";
    try { localStorage.setItem(KEY, next); } catch (e) {}
    try { dispatchEvent(new CustomEvent("desf:lang", { detail: next })); } catch (e) {}
  }
  var lb = D.getElementById("langBtn");
  if (lb) lb.addEventListener("click", function () { applyLang(lang === "en" ? "ar" : "en"); });
  if (lang === "en") applyLang("en");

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
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  [].forEach.call(items, function (n) { io.observe(n); });
})();
