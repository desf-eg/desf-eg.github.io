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
    ".ba-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:20px}" +
    ".ba-card{background:var(--surface);border:1px solid var(--line);border-radius:22px;padding:18px;display:flex;flex-direction:column;gap:14px;transition:transform .35s var(--ease),border-color .35s,box-shadow .35s}" +
    ".ba-card:hover{transform:translateY(-4px);border-color:color-mix(in srgb,var(--accent) 45%,var(--line));box-shadow:0 18px 44px rgba(0,0,0,.28)}" +
    ".ba-top{display:flex;align-items:center;justify-content:space-between;gap:10px}" +
    ".ba-card h3{font-size:1.02rem;font-weight:700;margin:0}" +
    ".ba-tag{font-size:.68rem;color:var(--muted);border:1px solid var(--line);border-radius:99px;padding:2px 10px;white-space:nowrap}" +
    ".ba-pair{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:10px}" +
    ".ba-pair figure{margin:0;display:flex;flex-direction:column;gap:8px}" +
    ".ba-img{border-radius:14px;overflow:hidden;aspect-ratio:4/5;background:color-mix(in srgb,var(--text) 6%,var(--surface))}" +
    ".ba-pair img{width:100%;height:100%;object-fit:contain;display:block;transition:transform .6s var(--ease)}" +
    ".ba-card:hover .ba-pair img{transform:scale(1.03)}" +
    ".ba-pair figcaption{text-align:center;font-size:.74rem;font-weight:600;letter-spacing:.04em;color:var(--muted)}" +
    ".ba-pair figure+figure figcaption{color:var(--accent)}" +
    ".ba-pair figure+figure .ba-img{box-shadow:0 0 0 1.5px var(--accent)}" +
    ".ba-arrow{position:absolute;top:calc(50% - 22px);left:50%;translate:-50% -50%;width:38px;height:38px;border-radius:50%;background:var(--accent);color:var(--on-accent);display:grid;place-items:center;font-size:1.05rem;font-weight:700;box-shadow:0 6px 18px rgba(0,0,0,.4);z-index:2}" +
    "html[dir=rtl] .ba-arrow span{display:inline-block;transform:scaleX(-1)}" +
    ".ba-note{font-size:.76rem;color:var(--muted);line-height:1.6;margin:0;padding-top:10px;border-top:1px dashed var(--line)}" +
    ".hadith{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}" +
    ".hadith-hint{font-size:.7rem;color:var(--muted);opacity:.7}" +
    "div.art-stack button{transition:scale .4s var(--ease),rotate .9s var(--ease),top .9s var(--ease),left .9s var(--ease),opacity .6s}" +
    "div.art-stack button.s0{top:14%;left:22%;z-index:3;--r:0deg}" +
    "div.art-stack button.s1{top:3%;left:0;z-index:2;--r:-10deg}" +
    "div.art-stack button.s2{top:24%;left:44%;z-index:1;--r:10deg}" +
    "div.art-stack button.s0 img{filter:none}div.art-stack button:not(.s0) img{filter:brightness(.82);transition:filter .9s}" +
    ".cta-strip{padding-top:0;padding-bottom:10px}" +
    ".cta-in{display:flex;align-items:center;justify-content:space-between;gap:22px;flex-wrap:wrap;background:linear-gradient(135deg,color-mix(in srgb,var(--accent) 16%,var(--surface)),var(--surface));border:1px solid color-mix(in srgb,var(--accent) 35%,var(--line));border-radius:24px;padding:22px 26px}" +
    ".cta-prices{display:flex;gap:12px;flex-wrap:wrap}" +
    ".cta-price{background:var(--bg);border:1px solid var(--line);border-radius:16px;padding:10px 18px;display:flex;flex-direction:column;gap:2px;min-width:130px}" +
    ".cta-price small{font-size:.74rem;color:var(--muted)}" +
    ".cta-price b{font-size:1.25rem}.cta-price b i{font-style:normal;font-size:.75rem;font-weight:500;color:var(--muted);margin-inline-start:5px}" +
    ".cta-btn{display:inline-flex;align-items:center;gap:10px;background:var(--accent);color:var(--on-accent);font-weight:700;font-size:1.05rem;padding:15px 28px;border-radius:99px;text-decoration:none;box-shadow:0 10px 28px color-mix(in srgb,var(--accent) 40%,transparent);transition:transform .3s var(--ease)}" +
    ".cta-btn:hover{transform:translateY(-3px) scale(1.03)}" +
    "@media(max-width:900px){.ba-grid{grid-template-columns:1fr}.cta-in{flex-direction:column;align-items:stretch;text-align:center;padding:20px}.cta-prices{justify-content:center}.cta-btn{justify-content:center}}" +
    "@media(prefers-reduced-motion:reduce){div.art-stack button{transition:none}}";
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
      var top = D.createElement("div"); top.className = "ba-top";
      var n = D.createElement("h3"); n.textContent = l === "en" ? p.en : p.ar; top.appendChild(n);
      c.appendChild(top);
      var pr = D.createElement("div"); pr.className = "ba-pair";
      [[p.b, t.before], [p.a, t.after]].forEach(function (x) {
        var f = D.createElement("figure"), w = D.createElement("div"), i = D.createElement("img");
        w.className = "ba-img";
        i.src = x[0]; i.loading = "lazy"; i.alt = (l === "en" ? p.en : p.ar) + " - " + x[1];
        var cap = D.createElement("figcaption"); cap.textContent = x[1];
        w.appendChild(i); f.appendChild(w); f.appendChild(cap); pr.appendChild(f);
      });
      var ar = D.createElement("div"); ar.className = "ba-arrow"; ar.innerHTML = "<span>\u2192</span>"; pr.appendChild(ar);
      c.appendChild(pr);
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

  var CTA = {
    ar: { t: "اطلب تصميمك على واتساب", a: "بوست سوشيال ميديا", b: "بوستر / مطبوعات", from: "ابتداءً من", cur: "جنيه" },
    en: { t: "Order your design on WhatsApp", a: "Social media post", b: "Poster / print", from: "From", cur: "EGP" }
  };
  var PRICE_A = 250, PRICE_B = 350, WA = "https://wa.me/201200819703";
  function cta() {
    var l = R.lang === "en" ? "en" : "ar", t = CTA[l];
    var s = D.getElementById("ctaStrip");
    if (!s) {
      s = D.createElement("section"); s.id = "ctaStrip"; s.className = "wrap block cta-strip";
      var w = D.getElementById("work"); w.parentNode.insertBefore(s, w);
    }
    function pr(n, v) { return '<div class="cta-price"><small>' + n + '</small><b>' + t.from + ' ' + v + '<i>' + t.cur + '</i></b></div>'; }
    s.innerHTML = '<div class="cta-in"><div class="cta-prices">' + pr(t.a, PRICE_A) + pr(t.b, PRICE_B) +
      '</div><a class="cta-btn" href="' + WA + '" target="_blank" rel="noopener">' + t.t + ' <span aria-hidden="true">\u2197</span></a></div>';
  }
  cta();
  new MutationObserver(cta).observe(R, { attributes: true, attributeFilter: ["lang"] });
  (function heroRotate() {
    var st = D.getElementById("stack");
    if (!st) return;
    var bs = Array.prototype.slice.call(st.children), k = 0, hold = false;
    function apply() { bs.forEach(function (b, i) { b.className = "s" + ((i + k) % 3); }); }
    setTimeout(function () {
      apply();
      setInterval(function () { if (hold || D.hidden) return; k = (k + 1) % 3; apply(); }, 4000);
    }, 2200);
    st.parentNode.addEventListener("mouseenter", function () { hold = true; });
    st.parentNode.addEventListener("mouseleave", function () { hold = false; });
  })();
})();
