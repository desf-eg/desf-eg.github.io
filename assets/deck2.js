/* DESF hero gallery: the designs are the hero, one at a time, sideways.
   Cards come from SITE.projects, so a new design needs no change here. */
(function () {
  "use strict";
  var S = typeof SITE !== "undefined" ? SITE : window.SITE;
  var deck = document.getElementById("heroDeck");
  if (!S || !S.projects || !deck) return;

  var dots = document.getElementById("deckDots");
  var prevBtn = document.querySelector("[data-deck-prev]");
  var nextBtn = document.querySelector("[data-deck-next]");
  var B = window.SITE_BASE || "";
  var P = S.projects.slice(0, 10);
  var n = P.length;
  if (!n) return;

  var track = document.createElement("div");
  track.className = "deck-track";
  deck.appendChild(track);

  var cards = [], dotEls = [], i = 0, drag = null;

  P.forEach(function (p, k) {
    var a = document.createElement("a");
    a.className = "dcard";
    a.href = B + "work.html?id=" + encodeURIComponent(p.id);
    a.setAttribute("draggable", "false");
    a.setAttribute("aria-roledescription", "slide");
    var img = document.createElement("img");
    img.src = B + p.img;
    img.alt = "";
    img.width = 640;
    img.height = 640;
    img.draggable = false;
    if (k < 2) { img.fetchPriority = "high"; img.decoding = "async"; }
    else { img.loading = "lazy"; img.decoding = "async"; }
    a.appendChild(img);
    function setAr(){ if(img.naturalWidth&&img.naturalHeight){ a.style.setProperty("--ar",(img.naturalWidth/img.naturalHeight).toFixed(4)); } }
    if(img.complete&&img.naturalWidth) setAr(); else img.addEventListener("load", setAr);
    track.appendChild(a);
    cards.push(a);

    var d = document.createElement("button");
    d.type = "button";
    d.className = "dot";
    d.setAttribute("aria-label", String(k + 1));
    d.addEventListener("click", function () { go(k); });
    if (dots) dots.appendChild(d);
    dotEls.push(d);
  });

  function lang() { return (document.documentElement.lang || "ar") === "en" ? "en" : "ar"; }
  function rtl() { return (document.documentElement.dir || "rtl") === "rtl"; }

  function labels() {
    var t = S.str[lang()] || {};
    if (prevBtn) prevBtn.setAttribute("aria-label", t.deckPrev || "Previous");
    if (nextBtn) nextBtn.setAttribute("aria-label", t.deckNext || "Next");
    cards.forEach(function (c, k) {
      var p = P[k], nm = (p[lang()] && p[lang()].t) || p.id;
      c.setAttribute("aria-label", nm);
    });
    deck.setAttribute("aria-label", (S.str[lang()] && S.str[lang()].workTitle) || "DESF");
  }

  function render() {
    deck.style.setProperty("--i", String(i));
    cards.forEach(function (c, k) {
      c.setAttribute("data-on", k === i ? "1" : "0");
      c.setAttribute("aria-hidden", k === i ? "false" : "true");
      c.tabIndex = k === i ? 0 : -1;
    });
    dotEls.forEach(function (d, k) { d.classList.toggle("on", k === i); });
  }

  function go(k, skipAnim) {
    i = (k % n + n) % n;
    if (skipAnim) {
      deck.classList.add("jumping");
      render();
      requestAnimationFrame(function () { deck.classList.remove("jumping"); });
    } else render();
  }

  if (prevBtn) prevBtn.addEventListener("click", function () { go(rtl() ? i + 1 : i - 1); });
  if (nextBtn) nextBtn.addEventListener("click", function () { go(rtl() ? i - 1 : i + 1); });

  deck.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { go(rtl() ? i + 1 : i - 1); e.preventDefault(); }
    if (e.key === "ArrowRight") { go(rtl() ? i - 1 : i + 1); e.preventDefault(); }
  });

  /* one finger, sideways: the track follows the finger, then settles */
  var W = function () { return deck.clientWidth || 1; };
  deck.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse") return;
    drag = { x: e.clientX, y: e.clientY, dx: 0, locked: false };
  });
  deck.addEventListener("pointermove", function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.locked) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      drag.locked = Math.abs(dx) > Math.abs(dy);
      if (!drag.locked) { drag = null; return; }
      deck.classList.add("dragging");
    }
    drag.dx = dx;
    var base = (rtl() ? 1 : -1) * i * 100;
    deck.style.setProperty("--x", (base + (dx / W()) * 100).toFixed(2) + "%");
  });
  function endDrag() {
    if (!drag) return;
    var dx = drag.dx || 0, moved = Math.abs(dx) > Math.min(70, W() * 0.18);
    deck.classList.remove("dragging");
    deck.style.removeProperty("--x");
    var dir = rtl() ? -1 : 1;
    if (moved) go(dx * dir > 0 ? i + 1 : i - 1);
    drag = null;
  }
  deck.addEventListener("pointerup", endDrag);
  deck.addEventListener("pointercancel", endDrag);
  deck.addEventListener("pointerleave", endDrag);

  labels();
  render();
  if (window.DESF_DECK_LABELS) window.DESF_DECK_LABELS.push(labels);
  else window.DESF_DECK_LABELS = [labels];
})();

