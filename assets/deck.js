/* DESF hero deck: every design on the page, one swipe at a time.
   Cards come from SITE.projects, so a new design needs no change here. */
(function () {
  "use strict";
  var S = typeof SITE !== "undefined" ? SITE : window.SITE;
  var deck = document.getElementById("heroDeck");
  if (!S || !S.projects || !deck) return;

  var dots = document.getElementById("deckDots");
  var bar = document.querySelector(".deck-bar");
  var prevBtn = document.querySelector("[data-deck-prev]");
  var nextBtn = document.querySelector("[data-deck-next]");
  var B = window.SITE_BASE || "";
  var P = S.projects.slice(0, 10);
  var n = P.length;
  if (!n) return;
  var i = 0;
  var rtl = function () { return (document.documentElement.dir || "rtl") === "rtl"; };
  var lang = function () { return (document.documentElement.lang || "ar") === "en" ? "en" : "ar"; };

  P.forEach(function (p, k) {
    var a = document.createElement("a");
    a.className = "dcard";
    a.href = B + "work.html?id=" + encodeURIComponent(p.id);
    a.setAttribute("data-slot", "off");
    a.setAttribute("draggable", "false");
    var img = document.createElement("img");
    img.src = B + p.img;
    img.alt = "";
    img.width = 640;
    img.height = 640;
    img.draggable = false;
    if (k < 2) { img.fetchPriority = "high"; img.decoding = "async"; }
    else { img.loading = "lazy"; img.decoding = "async"; }
    a.appendChild(img);
    deck.appendChild(a);

    var d = document.createElement("button");
    d.type = "button";
    d.className = "dot";
    d.setAttribute("aria-label", String(k + 1));
    d.addEventListener("click", function () { go(k); });
    dots.appendChild(d);
  });

  var cards = [].slice.call(deck.children);

  function label() {
    var t = S.str[lang()];
    if (prevBtn) { prevBtn.setAttribute("aria-label", t.deckPrev || "Previous"); }
    if (nextBtn) { nextBtn.setAttribute("aria-label", t.deckNext || "Next"); }
    cards.forEach(function (c, k) {
      var p = P[k];
      var name = (p[lang()] && p[lang()].t) || p.id;
      c.setAttribute("aria-label", name);
    });
  }

  function render() {
    cards.forEach(function (c, k) {
      var off = (k - i + n) % n;
      var slot = off === 0 ? "0" : off === 1 ? "1" : "off";
      c.setAttribute("data-slot", slot);
      c.setAttribute("aria-hidden", off > 1 ? "true" : "false");
      c.tabIndex = off === 0 ? 0 : -1;
    });
    [].slice.call(dots.children).forEach(function (d, k) {
      d.classList.toggle("on", k === i);
      d.setAttribute("aria-current", k === i ? "true" : "false");
    });
    deck.setAttribute("aria-label", (i + 1) + " / " + n);
  }

  function go(k) { i = (k % n + n) % n; render(); }
  function next() { go(i + 1); }
  function prev() { go(i - 1); }

  if (nextBtn) nextBtn.addEventListener("click", next);
  if (prevBtn) prevBtn.addEventListener("click", prev);
  if (bar) {
    bar.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); rtl() ? prev() : next(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); rtl() ? next() : prev(); }
    });
  }

  /* swipe: the card follows the finger, the one beneath rises into place */
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var sx = 0, sy = 0, active = false, moved = false, pid = null, w = 1, suppress = false;

  function drag(dx) {
    if (reduce) return;
    deck.style.setProperty("--fx", dx + "px");
    deck.style.setProperty("--fr", (dx / w) * 12);
    deck.style.setProperty("--p", Math.min(1, Math.abs(dx) / (w * 0.55)));
  }
  function clearDrag() {
    deck.style.setProperty("--fx", "0px");
    deck.style.setProperty("--fr", "0");
    deck.style.setProperty("--p", "0");
  }

  deck.addEventListener("pointerdown", function (e) {
    if (e.button && e.button !== 0) return;
    active = true; moved = false; pid = e.pointerId;
    sx = e.clientX; sy = e.clientY;
    w = deck.getBoundingClientRect().width || 1;
    deck.classList.add("dragging");
  });
  deck.addEventListener("pointermove", function (e) {
    if (!active || e.pointerId !== pid) return;
    var dx = e.clientX - sx, dy = e.clientY - sy;
    if (!moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) moved = true;
    if (moved) drag(dx);
  });
  deck.addEventListener("pointerup", function (e) {
    if (!active || e.pointerId !== pid) return;
    active = false;
    var dx = e.clientX - sx, dy = e.clientY - sy;
    deck.classList.remove("dragging");
    if (moved && Math.abs(dx) > Math.min(64, w * 0.16) && Math.abs(dx) > Math.abs(dy)) {
      var forward = rtl() ? dx > 0 : dx < 0;
      clearDrag();
      forward ? next() : prev();
      suppress = true;
    } else {
      clearDrag();
    }
    pid = null;
  });
  deck.addEventListener("pointercancel", function () {
    active = false; pid = null;
    deck.classList.remove("dragging");
    clearDrag();
  });

  /* a drag must not open a design page */
  deck.addEventListener("click", function (e) {
    if (suppress) { e.preventDefault(); e.stopPropagation(); suppress = false; }
  }, true);

  /* language toggle rewrites labels without rebuilding the deck */
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "dir"] });

  label();
  render();
})();
