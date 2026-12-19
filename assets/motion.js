/* DESF — the motion layer: a thin scroll line, the intro on the hero, and
   reveals as sections come into view. CSS does the moving; this only decides
   when. Nothing here runs when the visitor asks for reduced motion. */
(function () {
  "use strict";
  var D = document, R = D.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* scroll line */
  var bar = D.createElement("div");
  bar.className = "scroll-progress";
  D.body.appendChild(bar);
  var busy = false;
  function paint() {
    var max = R.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
    bar.classList.toggle("on", window.scrollY > 40);
  }
  window.addEventListener("scroll", function () {
    if (busy) return;
    busy = true;
    requestAnimationFrame(function () { paint(); busy = false; });
  }, { passive: true });
  paint();

  if (reduce) return;

  /* hero / page-head intro */
  var intro = D.querySelectorAll(
    ".hero .eyebrow, .hero h1, .hero .hero-copy, .hero .shelf figure, " +
    ".phero .eyebrow, .phero h1, .phero .lead, .phero .facts, .phero .crumb"
  );
  [].forEach.call(intro, function (n, i) {
    n.classList.add("intro");
    n.style.setProperty("--d", Math.min(i, 8) * 70 + "ms");
  });

  /* reveal groups: [selector, stagger ms] */
  var groups = [
    [".band-h", 0],
    [".facts .fact", 80],
    [".svc article", 90],
    [".pkg", 85],
    [".pkgmini", 80],
    [".steps li", 60],
    [".faq details", 40],
    [".course-band", 0],
    [".about-grid > *", 110],
    [".contact-h", 0],
    [".contact-act > *", 80],
    [".witem", 55],
    [".piece-side > *", 60],
    [".detail > div", 90],
    [".two-col > div", 100],
    [".band .ticks li", 45]
  ];

  var targets = [];
  groups.forEach(function (g) {
    [].forEach.call(D.querySelectorAll(g[0]), function (n, i) {
      if (n.closest(".pkg")) return;           /* the card already carries its own reveal */
      if (n.classList.contains("rv")) return;
      n.classList.add("rv");
      n.style.setProperty("--d", Math.min(i, 7) * g[1] + "ms");
      targets.push(n);
    });
  });

  /* the hero image on a piece page fades in */
  [].forEach.call(D.querySelectorAll(".piece-art"), function (n) {
    if (n.classList.contains("rv")) return;
    n.classList.add("rv");
    targets.push(n);
  });

  if (!("IntersectionObserver" in window)) {
    targets.forEach(function (n) { n.classList.add("in"); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
  targets.forEach(function (n) { io.observe(n); });
})();
