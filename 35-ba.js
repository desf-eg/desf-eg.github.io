(function () {
  var D = document, R = D.documentElement;
  var PAIRS = [
    { b: "images/ba/25-vinegar-before.jpg", a: "images/ba/31-vinegar-final.jpg", ar: "خل التفاح — M.Busto", en: "Apple cider vinegar — M.Busto" },
    { b: "images/ba/23-coconut-before.jpg", a: "images/ba/33-coconut-final.jpg", ar: "زيت جوز الهند — الحواج", en: "Coconut oil — El Hawag" },
    { b: "images/ba/21-adidas-before.jpg", a: "images/ba/29-adidas-final.jpg", ar: "حذاء أديداس Adizero Adios Pro 3", en: "Adidas Adizero Adios Pro 3",
      noteAr: "تصميم مفاهيمي من عندي، مش إعلان رسمي من أديداس.", noteEn: "My own concept design, not an official Adidas ad." },
    { b: "images/ba/27-rolex-before.jpg", a: "images/ba/32-rolex-final.jpg", ar: "ساعة رولكس", en: "Rolex watch",
      noteAr: "تصميم مفاهيمي من عندي، مش إعلان رسمي من رولكس.", noteEn: "My own concept design, not an official Rolex ad." }
  ];
  var TXT = {
    ar: { eye: "قبل وبعد", h2: "من الصورة العادية للتصميم", before: "قبل", after: "بعد", alt: "تصميم" },
    en: { eye: "Before & after", h2: "From plain photo to final design", before: "Before", after: "After", alt: "Design" }
  };
  var css = D.createElement("style");
  css.textContent =
    ".ba-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:22px}" +
    ".ba-card{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:12px}" +
    ".ba-pair{display:grid;grid-template-columns:1fr 1fr;gap:8px}" +
    ".ba-pair figure{position:relative;margin:0;border-radius:12px;overflow:hidden;aspect-ratio:4/5;background:#0b0b0d}" +
    ".ba-pair img{width:100%;height:100%;object-fit:contain;display:block}" +
    ".ba-pair figcaption{position:absolute;top:8px;inset-inline-start:8px;background:rgba(0,0,0,.72);color:#fff;font-size:.72rem;font-weight:600;padding:2px 10px;border-radius:99px}" +
    ".ba-pair figure+figure figcaption{background:var(--accent);color:var(--on-accent)}" +
    ".ba-card h3{font-size:1rem;font-weight:700}" +
    ".ba-note{font-size:.8rem;color:var(--muted);line-height:1.6}" +
    ".hadith{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}" +
    ".hadith-hint{font-size:.7rem;color:var(--muted);opacity:.7}" +
    "@media(max-width:900px){.ba-grid{grid-template-columns:1fr}}";
  D.head.appendChild(css);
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
      var pr = D.createElement("div"); pr.className = "ba-pair";
      [[p.b, t.before], [p.a, t.after]].forEach(function (x) {
        var f = D.createElement("figure"), i = D.createElement("img");
        i.src = x[0]; i.loading = "lazy"; i.alt = (l === "en" ? p.en : p.ar) + " - " + x[1];
        var cap = D.createElement("figcaption"); cap.textContent = x[1];
        f.appendChild(i); f.appendChild(cap); pr.appendChild(f);
      });
      var n = D.createElement("h3"); n.textContent = l === "en" ? p.en : p.ar;
      c.appendChild(pr); c.appendChild(n);
      var note = l === "en" ? p.noteEn : p.noteAr;
      if (note) { var q = D.createElement("p"); q.className = "ba-note"; q.textContent = note; c.appendChild(q); }
      g.appendChild(c);
    });
    s.appendChild(g);
    if (!old) {
      var ref = D.getElementById("process") || D.getElementById("prices");
      ref.parentNode.insertBefore(s, ref);
    }
  }
  build();
  new MutationObserver(build).observe(R, { attributes: true, attributeFilter: ["lang"] });
})();
