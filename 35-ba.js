(function () {
  var D = document, R = D.documentElement;
  var PAIRS = [
    { b: "images/ba/25-vinegar-before-540.webp", as: "images/ba/31-vinegar-final-540.webp", a: "images/ba/31-vinegar-final-800.webp", ar: "خل التفاح — M.Busto", en: "Apple cider vinegar — M.Busto" },
    { b: "images/ba/23-coconut-before-540.webp", as: "images/ba/33-coconut-final-540.webp", a: "images/ba/33-coconut-final-800.webp", ar: "زيت جوز الهند — الحواج", en: "Coconut oil — El Hawag" },
    { b: "images/ba/21-adidas-before-540.webp", as: "images/ba/29-adidas-final-540.webp", a: "images/ba/29-adidas-final-800.webp", ar: "حذاء أديداس Adizero Adios Pro 3", en: "Adidas Adizero Adios Pro 3",
      noteAr: "تصميم مفاهيمي من عندي، مش إعلان رسمي من أديداس.", noteEn: "My own concept design, not an official Adidas ad." },
    { b: "images/ba/27-rolex-before-540.webp", as: "images/ba/32-rolex-final-540.webp", a: "images/ba/32-rolex-final-800.webp", ar: "ساعة رولكس", en: "Rolex watch",
      noteAr: "تصميم مفاهيمي من عندي، مش إعلان رسمي من رولكس.", noteEn: "My own concept design, not an official Rolex ad." }
  ];
  var TXT = {
    ar: { desc: "تصميم إعلاني نهائي بعد تعديل الصورة الأصلية.", pal: "ألوان التصميم", close: "إغلاق", eye: "قبل وبعد", h2: "من الصورة العادية للتصميم", before: "قبل", after: "بعد", alt: "تصميم" },
    en: { desc: "Final ad design, made from the original photo.", pal: "Design colors", close: "Close", eye: "Before & after", h2: "From plain photo to final design", before: "Before", after: "After", alt: "Design" }
  };
  // ستايل قسم قبل/بعد بقى في assets/site.css

  var lb = null;
  function palette(img, cb) {
    var im = new Image();
    im.onload = function () {
      try {
        var c = D.createElement("canvas"), W = 64, H = Math.max(1, Math.round(64 * im.naturalHeight / im.naturalWidth));
        c.width = W; c.height = H; var x = c.getContext("2d"); x.drawImage(im, 0, 0, W, H);
        var px = x.getImageData(0, 0, W, H).data, bins = {};
        for (var i = 0; i < px.length; i += 4) {
          if (px[i + 3] < 200) continue;
          var r = px[i] >> 5, g = px[i + 1] >> 5, b = px[i + 2] >> 5, k = r * 64 + g * 8 + b;
          var o = bins[k] || (bins[k] = { n: 0, r: 0, g: 0, b: 0 });
          o.n++; o.r += px[i]; o.g += px[i + 1]; o.b += px[i + 2];
        }
        var arr = Object.keys(bins).map(function (k) { var o = bins[k]; return { n: o.n, c: [Math.round(o.r / o.n), Math.round(o.g / o.n), Math.round(o.b / o.n)] }; })
          .sort(function (a, b) { return b.n - a.n; });
        var out = [];
        arr.forEach(function (o) {
          if (out.length >= 5) return;
          var ok = out.every(function (q) { return Math.abs(q[0] - o.c[0]) + Math.abs(q[1] - o.c[1]) + Math.abs(q[2] - o.c[2]) > 90; });
          if (ok) out.push(o.c);
        });
        cb(out.map(function (c) { return "#" + c.map(function (v) { return (v < 16 ? "0" : "") + v.toString(16); }).join("").toUpperCase(); }));
      } catch (e) { cb([]); }
    };
    im.onerror = function () { cb([]); };
    im.src = img;
  }
  function closeLb() { if (lb) lb.classList.remove("on"); D.body.style.overflow = ""; }
  function openLb(p) {
    var l = R.lang === "en" ? "en" : "ar", t = TXT[l];
    if (!lb) {
      lb = D.createElement("div"); lb.className = "ba-lb"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true");
      lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
      D.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLb(); });
      D.body.appendChild(lb);
    }
    var name = l === "en" ? p.en : p.ar, note = l === "en" ? p.noteEn : p.noteAr;
    lb.innerHTML = '<div class="ba-lb-box"><button class="ba-lb-x" aria-label="' + t.close + '">\u00d7</button><img alt="">' +
      '<div class="ba-lb-info"><h4></h4><p></p><small>' + t.pal + '</small><div class="ba-sw"></div></div></div>';
    lb.querySelector("img").src = p.a; lb.querySelector("img").alt = name;
    lb.querySelector("h4").textContent = name;
    lb.querySelector("p").textContent = t.desc + (note ? " " + note : "");
    lb.querySelector(".ba-lb-x").addEventListener("click", closeLb);
    var sw = lb.querySelector(".ba-sw");
    palette(p.a, function (cols) {
      sw.innerHTML = cols.map(function (c) { return '<span><i style="background:' + c + '"></i>' + c + '</span>'; }).join("");
    });
    D.body.style.overflow = "hidden";
    requestAnimationFrame(function () { lb.classList.add("on"); });
  }
  function build() {
    var old = D.getElementById("beforeafter");
    var l = R.lang === "en" ? "en" : "ar", t = TXT[l];
    var s = old || D.createElement("section");
    s.className = "wrap block"; s.id = "beforeafter";
    s.innerHTML = "";
    var head = D.createElement("div"); head.className = "head";
    var d = D.createElement("div");
    var e = D.createElement("span"); e.className = "eyebrow"; e.textContent = t.eye;
    var h = D.createElement("h2"); h.textContent = t.h2;
    d.appendChild(e); d.appendChild(h); head.appendChild(d); s.appendChild(head);
    var g = D.createElement("div"); g.className = "ba-grid";
    PAIRS.forEach(function (p) {
      var c = D.createElement("div"); c.className = "ba-card";
      var top = D.createElement("div"); top.className = "ba-top";
      var n = D.createElement("h3"); n.textContent = l === "en" ? p.en : p.ar; top.appendChild(n);
      c.appendChild(top);
      var pr = D.createElement("div"); pr.className = "ba-pair";
      [[p.b, t.before, null], [p.a, t.after, p.as]].forEach(function (x) {
        var f = D.createElement("figure"), w = D.createElement("div"), i = D.createElement("img");
        w.className = "ba-img";
        i.src = x[0]; i.loading = "lazy"; i.alt = (l === "en" ? p.en : p.ar) + " - " + x[1];
        if (x[2]) { i.srcset = x[2] + " 540w, " + x[0] + " 800w"; i.sizes = "(max-width:900px) 45vw, 266px"; }
        var cap = D.createElement("figcaption"); cap.textContent = x[1];
        w.appendChild(i); f.appendChild(w);
        if (x[1] === t.after) { w.tabIndex = 0; w.setAttribute("role", "button"); w.setAttribute("aria-label", (l === "en" ? p.en : p.ar)); w.addEventListener("click", function () { openLb(p); }); w.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); openLb(p); } }); } f.appendChild(cap); pr.appendChild(f);
      });
      var ar = D.createElement("div"); ar.className = "ba-arrow"; ar.innerHTML = "<span>\u2192</span>"; pr.appendChild(ar);
      c.appendChild(pr);
      var note = l === "en" ? p.noteEn : p.noteAr;
      if (note) { var q = D.createElement("p"); q.className = "ba-note"; q.textContent = note; c.appendChild(q); }
      g.appendChild(c);
    });
    s.appendChild(g);
    if (!old) {
      var ref = D.getElementById("prices") || D.getElementById("process");
      ref.parentNode.insertBefore(s, ref);
    }
  }
  build();
  new MutationObserver(build).observe(R, { attributes: true, attributeFilter: ["lang"] });

})();


;(function(){var D=document;var s=D.createElement("style");s.textContent=".logo .ltxt{font-weight:800;letter-spacing:.14em;font-size:1.05rem;max-width:0;overflow:hidden;opacity:0;transition:max-width .45s ease,opacity .35s ease}header.scrolled .logo .ltxt{max-width:90px;opacity:1}@media(max-width:760px){.logo .ltxt{font-size:.9rem}header.scrolled .logo .ltxt{max-width:70px}}@media(prefers-reduced-motion:reduce){.logo .ltxt{transition:none}}";D.head.appendChild(s);var a=D.querySelector(".logo");if(a){var t=D.createElement("span");t.className="ltxt";t.setAttribute("aria-hidden","true");t.textContent="DESF";a.appendChild(t)}})();
