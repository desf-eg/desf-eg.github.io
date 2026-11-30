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
    ar: { desc: "تصميم إعلاني نهائي بعد تعديل الصورة الأصلية.", pal: "ألوان التصميم", close: "إغلاق", eye: "قبل وبعد", h2: "من الصورة العادية للتصميم", before: "قبل", after: "بعد", alt: "تصميم" },
    en: { desc: "Final ad design, made from the original photo.", pal: "Design colors", close: "Close", eye: "Before & after", h2: "From plain photo to final design", before: "Before", after: "After", alt: "Design" }
  };
  var css = D.createElement("style");
  css.textContent =
    ".ba-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:20px}" +
    ".ba-card{background:var(--surface);border:1px solid var(--line);border-radius:22px;padding:18px;display:flex;flex-direction:column;gap:14px;transition:transform .35s var(--ease),border-color .35s,box-shadow .35s}" +
    ".ba-card .ba-pair figure+figure .ba-img{cursor:zoom-in}" +
    ".ba-lb{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.82);display:flex;align-items:center;justify-content:center;padding:18px;opacity:0;pointer-events:none;transition:opacity .25s}" +
    ".ba-lb.on{opacity:1;pointer-events:auto}" +
    ".ba-lb-box{background:var(--surface);color:var(--text);border:1px solid var(--line);border-radius:22px;max-width:520px;width:100%;max-height:92vh;overflow:auto;position:relative;padding:14px 14px 20px;transform:scale(.94);transition:transform .3s var(--ease)}" +
    ".ba-lb.on .ba-lb-box{transform:none}" +
    ".ba-lb-box img{width:100%;max-height:50vh;object-fit:contain;display:block;border-radius:14px;background:color-mix(in srgb,var(--text) 6%,var(--surface))}" +
    ".ba-lb-x{position:absolute;top:10px;inset-inline-end:10px;width:38px;height:38px;border-radius:50%;border:0;background:rgba(0,0,0,.6);color:#fff;font-size:1.3rem;cursor:pointer;z-index:2;line-height:1}" +
    ".ba-lb-info{padding:14px 6px 0;display:flex;flex-direction:column;gap:8px}" +
    ".ba-lb-info h4{margin:0;font-size:1.15rem}.ba-lb-info p{margin:0;color:var(--muted);font-size:.92rem;line-height:1.7}" +
    ".ba-lb-info small{font-size:.76rem;color:var(--muted);font-weight:600}" +
    ".ba-sw{display:flex;gap:12px;flex-wrap:wrap}.ba-sw span{display:flex;flex-direction:column;align-items:center;gap:5px;font-size:.68rem;color:var(--muted);direction:ltr}" +
    ".ba-sw i{width:44px;height:44px;border-radius:50%;border:2px solid var(--line);display:block}" +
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
    "div.art-stack button{transition:scale .4s var(--ease),rotate .7s var(--ease),top .7s var(--ease),left .7s var(--ease),opacity .6s}" +
    "div.art-stack button.s0{top:14%;left:22%;z-index:3;--r:0deg}" +
    "div.art-stack button.s1{top:3%;left:0;z-index:2;--r:-10deg}" +
    "div.art-stack button.s2{top:24%;left:44%;z-index:1;--r:10deg}" +
    "div.art-stack button.s0 img{filter:none}div.art-stack button:not(.s0) img{filter:brightness(.82);transition:filter .7s}" +
    ".hero{min-height:0;padding-bottom:36px}.hero .badge{bottom:0}" +
    "@media(max-width:900px){.ba-grid{grid-template-columns:1fr}}" +
    "@media(prefers-reduced-motion:reduce){div.art-stack button{transition:none}}";
  D.head.appendChild(css);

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
      [[p.b, t.before], [p.a, t.after]].forEach(function (x) {
        var f = D.createElement("figure"), w = D.createElement("div"), i = D.createElement("img");
        w.className = "ba-img";
        i.src = x[0]; i.loading = "lazy"; i.alt = (l === "en" ? p.en : p.ar) + " - " + x[1];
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
      var ref = D.getElementById("process") || D.getElementById("prices");
      ref.parentNode.insertBefore(s, ref);
    }
  }
  build();
  new MutationObserver(build).observe(R, { attributes: true, attributeFilter: ["lang"] });

  (function heroRotate() {
    var st = D.getElementById("stack");
    if (!st) return;
    var bs = Array.prototype.slice.call(st.children), k = 0, hold = false;
    function apply() { bs.forEach(function (b, i) { b.className = "s" + ((i + k) % 3); }); }
    setTimeout(function () {
      apply();
      setInterval(function () { if (hold || D.hidden) return; k = (k + 1) % 3; apply(); }, 2500);
    }, 2200);
    st.parentNode.addEventListener("mouseenter", function () { hold = true; });
    st.parentNode.addEventListener("mouseleave", function () { hold = false; });
  })();
})();

;(function cursorGlow(){
  var D=document;
  if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  var g=D.createElement("div");
  g.setAttribute("aria-hidden","true");
  g.style.cssText="position:fixed;left:0;top:0;width:520px;height:520px;margin:-260px 0 0 -260px;border-radius:50%;pointer-events:none;z-index:0;opacity:0;transition:opacity .6s;background:radial-gradient(circle,color-mix(in srgb,var(--accent,#c8a96a) 22%,transparent) 0%,transparent 65%);will-change:transform";
  D.body.appendChild(g);
  var tx=innerWidth/2,ty=innerHeight/3,x=tx,y=ty,run=false;
  function loop(){x+=(tx-x)*.12;y+=(ty-y)*.12;g.style.transform="translate3d("+x.toFixed(1)+"px,"+y.toFixed(1)+"px,0)";if(Math.abs(tx-x)>.5||Math.abs(ty-y)>.5)requestAnimationFrame(loop);else run=false}
  function mv(e){var p=e.touches?e.touches[0]:e;if(!p)return;tx=p.clientX;ty=p.clientY;g.style.opacity="1";if(!run){run=true;requestAnimationFrame(loop)}}
  addEventListener("pointermove",mv,{passive:true});
  addEventListener("touchstart",mv,{passive:true});
  addEventListener("touchmove",mv,{passive:true});
  D.addEventListener("mouseleave",function(){g.style.opacity="0"});
  addEventListener("touchend",function(){setTimeout(function(){g.style.opacity="0"},900)},{passive:true});
})();

;(function(){var D=document;var s=D.createElement("style");s.textContent=".logo .ltxt{font-weight:800;letter-spacing:.14em;font-size:1.05rem;max-width:90px;overflow:hidden;opacity:1;transition:max-width .45s ease,opacity .35s ease}header.scrolled .logo .ltxt{max-width:0;opacity:0}@media(max-width:760px){.logo .ltxt{font-size:.9rem;max-width:70px}}@media(prefers-reduced-motion:reduce){.logo .ltxt{transition:none}}";D.head.appendChild(s);var a=D.querySelector(".logo");if(a){var t=D.createElement("span");t.className="ltxt";t.setAttribute("aria-hidden","true");t.textContent="DESF";a.appendChild(t)}})();
