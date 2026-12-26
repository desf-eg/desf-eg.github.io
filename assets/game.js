/* DESF studio: a small ad sandbox. A product or two, the DESF logo and a
   product-data block, arranged by hand on a canvas. Every element carries its
   own colour. Everything is drawn on one canvas, so what the visitor sees is
   exactly what downloads. */
(function () {
  "use strict";
  var S = typeof SITE !== "undefined" ? SITE : window.SITE;
  var LG = typeof LOGO !== "undefined" ? LOGO : window.LOGO;
  var canvas = document.getElementById("stCanvas");
  if (!S || !canvas || !LG) return;

  var ctx = canvas.getContext("2d");

  function P() { return (window.PAGE_STRINGS && window.PAGE_STRINGS[document.documentElement.lang || "ar"]) || {}; }
  function t(k, fb) { var p = P(); return p[k] != null ? p[k] : (fb != null ? fb : k); }

  var SIZES = { post: [1080, 1350], story: [1080, 1920], square: [1080, 1080] };

  var COLOURS = [
    { key: "ink", hex: "#14110F" },
    { key: "purple", hex: "#6D3BF5" },
    { key: "clay", hex: "#C2542D" },
    { key: "olive", hex: "#5F6B3A" },
    { key: "blue", hex: "#2C5AC7" },
    { key: "sand", hex: "#C9B79A" }
  ];

  /* ---------- colour helpers ---------- */
  function hex2rgb(h) {
    h = String(h).replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.substr(0, 2), 16) || 0, parseInt(h.substr(2, 2), 16) || 0, parseInt(h.substr(4, 2), 16) || 0];
  }
  function rgb2hex(a) {
    return "#" + a.map(function (v) {
      var s = Math.round(Math.max(0, Math.min(255, v))).toString(16);
      return s.length < 2 ? "0" + s : s;
    }).join("");
  }
  function mix(a, b, k) {
    var A = hex2rgb(a), B = hex2rgb(b);
    return rgb2hex([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k]);
  }
  function L(c, k) { return mix(c, "#FFFFFF", k); }
  function D(c, k) { return mix(c, "#14110F", k); }
  function lum(c) { var A = hex2rgb(c); return (0.2126 * A[0] + 0.7152 * A[1] + 0.0722 * A[2]) / 255; }
  function seeded(seed) {
    var a = seed >>> 0;
    return function () {
      a += 0x6D2B79F5;
      var x = a;
      x = Math.imul(x ^ (x >>> 15), x | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- state ---------- */
  function defaults() {
    return {
      bg: { visible: true, colour: "#F4F2ED", preset: "plain", texture: 1 },
      logo: { visible: true, colour: "#6D3BF5", x: 0.15, y: 0.09, s: 0.13 },
      product: { visible: true, colour: "#D9CFBD", form: "perfume", x: 0.5, y: 0.45, w: 0.44, h: 0.42, scale: 1 },
      product2: { visible: false, colour: "#6D3BF5", form: "can", x: 0.79, y: 0.6, w: 0.2, h: 0.24, scale: 1 },
      data: { visible: true, colour: "#6D3BF5", x: 0.5, y: 0.8, w: 0.76, h: 0.12, name: "", sub: "", textStyle: "solidText", mode: "block" }
    };
  }
  var SCENES = {
    tPerfume: function () {
      var o = defaults();
      o.bg = {visible:true, colour:"#3F2732", preset:"studioBackdrop", texture:1};
      Object.assign(o.logo, {colour:"#F6D9A5", x:.12, y:.12, s:.115});
      Object.assign(o.product, {colour:"#9A552D", x:.5, y:.55, w:.53, h:.44});
      Object.assign(o.data, {colour:"#F6D9A5", x:.54, y:.175, w:.63, h:.17, name:"عطر الليل", sub:"عنبر دافئ  ·  ٥٠ مل", enName:"Amber at night", enSub:"Warm amber  ·  50 ml", mode:"caption", textStyle:"shadowText"});
      return o;
    },
    tSneaker: function () {
      var o = defaults();
      o.bg = {visible:true, colour:"#A5947A", preset:"roomBackdrop", texture:1};
      Object.assign(o.logo, {colour:"#28382E", x:.87, y:.12, s:.10});
      Object.assign(o.product, {form:"sneaker", colour:"#586B48", x:.50, y:.52, w:.78, h:.37});
      Object.assign(o.data, {colour:"#23392A", x:.52, y:.80, w:.78, h:.215, name:"خطوة أخف", sub:"سنيكرز يومي  /  أخضر زيتوني", enName:"A lighter step", enSub:"Everyday sneaker  /  Olive", mode:"block", textStyle:"solidText"});
      return o;
    },
    tHeadphones: function () {
      var o = defaults();
      o.bg = {visible:true, colour:"#231745", preset:"gradient", texture:1.2, light:"#6642B4"};
      Object.assign(o.logo, {colour:"#D1B3FF", x:.12, y:.12, s:.105});
      Object.assign(o.product, {form:"headphones", colour:"#DBB7FF", x:.48, y:.43, w:.62, h:.50});
      Object.assign(o.data, {colour:"#F0DDFF", x:.52, y:.78, w:.79, h:.24, name:"الصوت ليك", sub:"سماعات لاسلكية  /  عزل الضوضاء", enName:"Sound, all yours", enSub:"Wireless audio  /  Noise cancelling", mode:"caption", textStyle:"gradientText"});
      return o;
    }
  };
  function makeScene(key) { return (SCENES[key] || SCENES.tPerfume)(); }
  var SAVE_KEY = "desf-studio-project-v1";
  function readSave() {
    try {
      var s = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
      if (s && s.v === 1 && Object.prototype.hasOwnProperty.call(SIZES,s.size) && s.objs && Object.keys(defaults()).every(function(k){ return s.objs[k] && typeof s.objs[k].colour === "string"; })) return s;
    } catch (e) {}
    return null;
  }
  var saved = readSave();
  var state = {
    size: saved ? saved.size : "post",
    scene: saved ? saved.scene : "tPerfume",
    selected: "product",
    editing: false,
    focusLine: "name",
    objs: saved ? saved.objs : makeScene("tPerfume"),
    history: [],
    pending: null,
    exporting: false
  };
  var caretOn = true, caretTimer = null;

  function dims() { var d = SIZES[state.size] || SIZES.post; return { w: d[0], h: d[1] }; }
  function obj(k) { return state.objs[k]; }

  /* ---------- undo ---------- */
  function snap() { return JSON.stringify({ size: state.size, objs: state.objs, scene: state.scene }); }
  function mark() { if (state.pending == null) state.pending = snap(); }
  function commit() {
    if (state.pending == null) return;
    if (state.pending === snap()) { state.pending = null; return; }
    state.history.push(state.pending);
    if (state.history.length > 30) state.history.shift();
    state.pending = null;
    refreshUndo();
  }
  function undo() {
    if (state.editing) closeEditor();
    if (!state.history.length) return;
    var s = JSON.parse(state.history.pop());
    state.size = s.size;
    state.scene = s.scene;
    state.objs = s.objs;
    syncAll();
    refreshUndo();
  }

  /* ---------- drawing primitives ---------- */
  function roundRect(g, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, Math.min(w, h) / 2));
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  function vgrad(g, y0, y1, stops) {
    var gr = g.createLinearGradient(0, y0, 0, y1);
    stops.forEach(function (s) { gr.addColorStop(s[0], s[1]); });
    return gr;
  }
  function hgrad(g, x0, x1, stops) {
    var gr = g.createLinearGradient(x0, 0, x1, 0);
    stops.forEach(function (s) { gr.addColorStop(s[0], s[1]); });
    return gr;
  }
  function contactShadow(g, cx, cy, rx, ry) {
    g.save();
    g.translate(cx, cy);
    g.scale(Math.max(1, rx), Math.max(1, ry));
    var gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    gr.addColorStop(0, "rgba(20,17,15,.24)");
    gr.addColorStop(0.55, "rgba(20,17,15,.10)");
    gr.addColorStop(1, "rgba(20,17,15,0)");
    g.fillStyle = gr;
    g.beginPath();
    g.arc(0, 0, 1, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  /* ---------- background ---------- */
  function drawBG(g, W, H) {
    var o = state.objs.bg, c = o.colour;
    if (!o.visible) return;
    var scale = o.texture || 1;
    g.save();
    g.fillStyle = c;
    g.fillRect(0, 0, W, H);
    if (o.preset === "gradient") {
      var gr = g.createLinearGradient(0, H * (1 - scale) / 2, 0, H * (1 + scale) / 2);
      gr.addColorStop(0, o.light ? L(c, 0.26) : L(c, 0.18));
      gr.addColorStop(0.55, o.light ? mix(c, "#8B62E8", .35) : c);
      gr.addColorStop(1, D(c, 0.12));
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);
    } else if (o.preset === "studioBackdrop") {
      var sidelight = g.createRadialGradient(W*.5,H*.48,0,W*.5,H*.48,W*(.42+.12*scale));
      sidelight.addColorStop(0,L(c,.28)); sidelight.addColorStop(1,D(c,.7));
      g.fillStyle=sidelight; g.fillRect(0,0,W,H);
      var ax=W*(.5-.23*scale), aw=W*.46*scale, tx=H*.26, bottom=H*.78;
      g.beginPath(); g.moveTo(ax,bottom); g.lineTo(ax,tx+aw*.5); g.arc(ax+aw*.5,tx+aw*.5,aw*.5,Math.PI,0); g.lineTo(ax+aw,bottom); g.closePath();
      var archG=vgrad(g,tx,bottom,[[0,L(c,.29)],[.58,L(c,.10)],[1,D(c,.18)]]);
      g.fillStyle=archG; g.fill(); g.strokeStyle=L(c,.48); g.lineWidth=W*.004; g.stroke();
      var floor=H*.73;
      g.fillStyle=vgrad(g,floor,H,[[0,D(c,.43)],[1,L(c,.08)]]); g.fillRect(0,floor,W,H-floor);
      var podium=W*(.5+.06*scale), px=(W-podium)/2, py=H*.765, ry=W*.043;
      g.fillStyle=hgrad(g,px,px+podium,[[0,D(c,.56)],[.56,L(c,.05)],[1,D(c,.38)]]);
      roundRect(g,px,py,podium,H*.135,W*.035); g.fill();
      g.beginPath(); g.ellipse(W*.5,py,podium/2,ry,0,0,Math.PI*2); g.fillStyle=L(c,.24); g.fill();
    } else if (o.preset === "roomBackdrop") {
      g.fillStyle=vgrad(g,0,H,[[0,L(c,.42)],[.65,L(c,.19)],[1,D(c,.25)]]); g.fillRect(0,0,W,H);
      g.save();
      g.filter="blur("+Math.round(W*.012*scale)+"px)";
      var x0=W*.11, w0=W*.36*scale;
      g.fillStyle=L(c,.7); g.fillRect(x0,H*.04,w0,H*.63);
      g.fillStyle=D(c,.18); g.fillRect(x0+w0*.48,H*.04,W*.025,H*.62);g.fillRect(x0,H*.34,w0,W*.022);
      g.fillStyle=L(c,.32); roundRect(g,W*.60,H*.15,W*.37,H*.56,W*.09);g.fill();
      g.fillStyle=D(c,.1); roundRect(g,W*.57,H*.53,W*.42,H*.19,W*.06);g.fill();
      g.restore();
      g.beginPath(); g.moveTo(0,H*.72); g.lineTo(W,H*.65); g.lineTo(W,H); g.lineTo(0,H);g.closePath();
      g.fillStyle=vgrad(g,H*.65,H,[[0,L(c,.44)],[1,D(c,.18)]]);g.fill();
    } else if (o.preset === "marble") {
      var r1 = seeded(17);
      for (var i = 0; i < Math.ceil(6 / scale); i++) {
        var y0 = -H * 0.08 + r1() * H * 1.15;
        g.beginPath();
        g.moveTo(-W * 0.1, y0);
        g.bezierCurveTo(W * 0.3, y0 - H * 0.1 + r1() * H * 0.18, W * 0.62, y0 + H * 0.08 - r1() * H * 0.18, W * 1.1, y0 - H * 0.04 + r1() * H * 0.08);
        g.strokeStyle = L(c, 0.5);
        g.globalAlpha = 0.24 + r1() * 0.22;
        g.lineWidth = W * (0.006 + r1() * 0.022) * scale;
        g.stroke();
      }
      var r2 = seeded(41);
      for (var j = 0; j < 2; j++) {
        var yy = r2() * H;
        g.beginPath();
        g.moveTo(-W * 0.1, yy);
        g.bezierCurveTo(W * 0.35, yy + H * 0.06, W * 0.6, yy - H * 0.05, W * 1.1, yy + H * 0.02);
        g.strokeStyle = D(c, 0.2);
        g.globalAlpha = 0.09;
        g.lineWidth = W * 0.008;
        g.stroke();
      }
      g.globalAlpha = 1;
    } else if (o.preset === "wood") {
      var r3 = seeded(9);
      var grains = Math.ceil(52 / scale);
      for (var k = 0; k < grains; k++) {
        var y = (k / grains) * H + (r3() - 0.5) * H * 0.012;
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(W * 0.33, y + (r3() - 0.5) * H * 0.02, W * 0.66, y + (r3() - 0.5) * H * 0.02, W, y);
        g.strokeStyle = D(c, 0.08 + r3() * 0.14);
        g.globalAlpha = 0.14 + r3() * 0.13;
        g.lineWidth = Math.max(1, W * 0.0018 * (0.5 + r3()) * scale);
        g.stroke();
      }
      g.globalAlpha = 1;
    }
    g.restore();
  }

  /* ---------- product forms ---------- */
  function drawPerfume(g, x, y, w, h, c) {
    g.save();
    /* cap */
    var capW = w * 0.3, capX = x + (w - capW) / 2;
    g.fillStyle = vgrad(g, y, y + h * 0.15, [[0, L(c, 0.14)], [0.45, D(c, 0.48)], [1, D(c, 0.62)]]);
    roundRect(g, capX, y, capW, h * 0.14, w * 0.03);
    g.fill();
    g.save();
    g.globalAlpha = 0.3;
    g.fillStyle = "#FFFFFF";
    roundRect(g, capX + capW * 0.14, y + h * 0.016, capW * 0.26, h * 0.022, h * 0.011);
    g.fill();
    g.restore();
    /* neck */
    g.fillStyle = hgrad(g, x + w * 0.42, x + w * 0.58, [[0, L(c, 0.42)], [0.5, D(c, 0.3)], [1, D(c, 0.46)]]);
    roundRect(g, x + w * 0.42, y + h * 0.13, w * 0.16, h * 0.07, w * 0.012);
    g.fill();
    /* flacon body with shoulders */
    var bt = y + h * 0.19, bb = y + h, bx0 = x + w * 0.08, bx1 = x + w * 0.92;
    var p = new Path2D();
    p.moveTo(x + w * 0.4, bt);
    p.bezierCurveTo(x + w * 0.4, bt + h * 0.025, bx0 + w * 0.06, bt + h * 0.02, bx0, bt + h * 0.09);
    p.lineTo(bx0, bb - h * 0.05);
    p.quadraticCurveTo(bx0, bb, bx0 + w * 0.07, bb);
    p.lineTo(bx1 - w * 0.07, bb);
    p.quadraticCurveTo(bx1, bb, bx1, bb - h * 0.05);
    p.lineTo(bx1, bt + h * 0.09);
    p.bezierCurveTo(bx1 - w * 0.06, bt + h * 0.02, x + w * 0.6, bt + h * 0.025, x + w * 0.6, bt);
    p.closePath();
    g.fillStyle = hgrad(g, bx0, bx1, [[0, L(c, 0.34)], [0.16, L(c, 0.16)], [0.52, c], [0.84, D(c, 0.14)], [1, D(c, 0.32)]]);
    g.fill(p);
    /* label */
    g.save();
    g.shadowColor = "rgba(20,17,15,.16)";
    g.shadowBlur = w * 0.02;
    g.fillStyle = L(c, 0.62);
    roundRect(g, x + w * 0.24, y + h * 0.45, w * 0.52, h * 0.24, w * 0.02);
    g.fill();
    g.restore();
    g.fillStyle = "rgba(20,17,15,.2)";
    roundRect(g, x + w * 0.32, y + h * 0.52, w * 0.36, h * 0.022, h * 0.011);
    g.fill();
    roundRect(g, x + w * 0.36, y + h * 0.58, w * 0.28, h * 0.016, h * 0.008);
    g.fill();
    /* glass highlight */
    g.save();
    g.globalAlpha = 0.34;
    g.fillStyle = "#FFFFFF";
    roundRect(g, x + w * 0.14, y + h * 0.3, w * 0.05, h * 0.5, w * 0.03);
    g.fill();
    g.restore();
    g.restore();
  }

  function drawGlass(g, x, y, w, h, c) {
    var bodyBot = y + h;
    g.save();
    g.fillStyle = hgrad(g, x + w * 0.28, x + w * 0.72, [[0, L(c, 0.36)], [0.45, D(c, 0.06)], [1, D(c, 0.3)]]);
    roundRect(g, x + w * 0.29, y, w * 0.42, h * 0.11, h * 0.018);
    g.fill();
    g.fillStyle = hgrad(g, x + w * 0.34, x + w * 0.66, [[0, L(c, 0.44)], [0.5, L(c, 0.2)], [1, D(c, 0.12)]]);
    roundRect(g, x + w * 0.35, y + h * 0.09, w * 0.3, h * 0.12, h * 0.012);
    g.fill();
    var path = new Path2D();
    path.moveTo(x + w * 0.35, y + h * 0.19);
    path.bezierCurveTo(x + w * 0.35, y + h * 0.24, x + w * 0.08, y + h * 0.24, x + w * 0.08, y + h * 0.34);
    path.lineTo(x + w * 0.08, bodyBot - h * 0.045);
    path.quadraticCurveTo(x + w * 0.08, bodyBot, x + w * 0.17, bodyBot);
    path.lineTo(x + w * 0.83, bodyBot);
    path.quadraticCurveTo(x + w * 0.92, bodyBot, x + w * 0.92, bodyBot - h * 0.045);
    path.lineTo(x + w * 0.92, y + h * 0.34);
    path.bezierCurveTo(x + w * 0.92, y + h * 0.24, x + w * 0.65, y + h * 0.24, x + w * 0.65, y + h * 0.19);
    path.closePath();
    g.fillStyle = hgrad(g, x + w * 0.08, x + w * 0.92, [[0, L(c, 0.5)], [0.22, L(c, 0.34)], [0.62, D(c, 0.06)], [1, D(c, 0.26)]]);
    g.fill(path);
    g.save();
    g.clip(path);
    g.fillStyle = vgrad(g, y + h * 0.52, y + h * 0.84, [[0, L(c, 0.66)], [1, L(c, 0.5)]]);
    g.fillRect(x + w * 0.08, y + h * 0.52, w * 0.84, h * 0.32);
    g.strokeStyle = "rgba(20,17,15,.12)";
    g.lineWidth = Math.max(1, w * 0.006);
    g.beginPath();
    g.moveTo(x + w * 0.08, y + h * 0.52);
    g.lineTo(x + w * 0.92, y + h * 0.52);
    g.moveTo(x + w * 0.08, y + h * 0.84);
    g.lineTo(x + w * 0.92, y + h * 0.84);
    g.stroke();
    g.restore();
    g.save();
    g.globalAlpha = 0.55;
    g.fillStyle = "#FFFFFF";
    roundRect(g, x + w * 0.16, y + h * 0.36, w * 0.08, h * 0.46, w * 0.04);
    g.fill();
    g.restore();
    g.restore();
  }

  function drawBox(g, x, y, w, h, c) {
    var fw = w * 0.66, fx = x + w * 0.06, fy = y + h * 0.22, fh = h * 0.78;
    var dx = w * 0.16, dy = -h * 0.12;
    g.save();
    g.beginPath();
    g.moveTo(fx, fy);
    g.lineTo(fx + dx, fy + dy);
    g.lineTo(fx + fw + dx, fy + dy);
    g.lineTo(fx + fw, fy);
    g.closePath();
    g.fillStyle = L(c, 0.3);
    g.fill();
    g.beginPath();
    g.moveTo(fx + fw, fy);
    g.lineTo(fx + fw + dx, fy + dy);
    g.lineTo(fx + fw + dx, fy + dy + fh);
    g.lineTo(fx + fw, fy + fh);
    g.closePath();
    g.fillStyle = hgrad(g, fx + fw, fx + fw + dx, [[0, D(c, 0.16)], [1, D(c, 0.3)]]);
    g.fill();
    g.fillStyle = hgrad(g, fx, fx + fw, [[0, L(c, 0.22)], [0.5, L(c, 0.08)], [1, D(c, 0.12)]]);
    roundRect(g, fx, fy, fw, fh, w * 0.02);
    g.fill();
    g.fillStyle = "rgba(20,17,15,.12)";
    roundRect(g, fx + fw * 0.12, fy + fh * 0.3, fw * 0.5, fh * 0.045, fh * 0.02);
    g.fill();
    roundRect(g, fx + fw * 0.12, fy + fh * 0.42, fw * 0.34, fh * 0.04, fh * 0.02);
    g.fill();
    g.strokeStyle = "rgba(20,17,15,.12)";
    g.lineWidth = Math.max(1, w * 0.005);
    roundRect(g, fx, fy, fw, fh, w * 0.02);
    g.stroke();
    g.restore();
  }

  function drawCan(g, x, y, w, h, c) {
    var bx = x + w * 0.24, bw = w * 0.52, by = y + h * 0.1, bh = h * 0.82;
    g.save();
    g.fillStyle = hgrad(g, bx, bx + bw, [[0, L(c, 0.34)], [0.18, L(c, 0.48)], [0.5, L(c, 0.06)], [0.82, D(c, 0.14)], [1, D(c, 0.3)]]);
    roundRect(g, bx, by, bw, bh, w * 0.035);
    g.fill();
    g.fillStyle = D(c, 0.12);
    g.beginPath();
    g.ellipse(bx + bw / 2, by, bw / 2, h * 0.035, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = L(c, 0.4);
    g.beginPath();
    g.ellipse(bx + bw / 2, by, bw / 2 - w * 0.012, h * 0.024, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = D(c, 0.22);
    g.beginPath();
    g.ellipse(bx + bw / 2, by + bh, bw / 2, h * 0.03, 0, 0, Math.PI);
    g.fill();
    g.fillStyle = "rgba(20,17,15,.14)";
    g.fillRect(bx, by + bh * 0.34, bw, bh * 0.3);
    g.save();
    g.globalAlpha = 0.5;
    g.fillStyle = "#FFFFFF";
    roundRect(g, bx + bw * 0.16, by + bh * 0.12, bw * 0.07, bh * 0.68, bw * 0.05);
    g.fill();
    g.restore();
    g.restore();
  }

  function drawScreen(g, x, y, w, h, c) {
    g.save();
    /* stand */
    g.fillStyle = D(c, 0.34);
    roundRect(g, x + w * 0.34, y + h * 0.9, w * 0.32, h * 0.055, w * 0.02);
    g.fill();
    g.fillStyle = D(c, 0.26);
    roundRect(g, x + w * 0.46, y + h * 0.72, w * 0.08, h * 0.2, w * 0.01);
    g.fill();
    /* bezel */
    g.fillStyle = D(c, 0.5);
    roundRect(g, x + w * 0.03, y + h * 0.03, w * 0.94, h * 0.72, w * 0.035);
    g.fill();
    /* screen */
    g.fillStyle = hgrad(g, x + w * 0.06, x + w * 0.94, [[0, L(c, 0.42)], [0.5, L(c, 0.16)], [1, D(c, 0.06)]]);
    roundRect(g, x + w * 0.06, y + h * 0.065, w * 0.88, h * 0.645, w * 0.018);
    g.fill();
    /* a quiet glow on the glass */
    g.save();
    g.globalAlpha = 0.28;
    g.fillStyle = "#FFFFFF";
    g.beginPath();
    g.moveTo(x + w * 0.1, y + h * 0.69);
    g.lineTo(x + w * 0.42, y + h * 0.09);
    g.lineTo(x + w * 0.58, y + h * 0.09);
    g.lineTo(x + w * 0.26, y + h * 0.69);
    g.closePath();
    g.fill();
    g.restore();
    g.restore();
  }

  function drawPhones(g, x, y, w, h, c) {
    var cx = x + w * 0.5, bandY = y + h * 0.5, r = w * 0.35;
    g.save();
    /* headband */
    g.lineCap = "round";
    g.strokeStyle = D(c, 0.24);
    g.lineWidth = h * 0.115;
    g.beginPath();
    g.arc(cx, bandY, r, Math.PI * 1.02, Math.PI * 1.98);
    g.stroke();
    g.strokeStyle = L(c, 0.24);
    g.lineWidth = h * 0.055;
    g.beginPath();
    g.arc(cx, bandY, r, Math.PI * 1.08, Math.PI * 1.92);
    g.stroke();
    /* ear cups, sitting under the band ends */
    var cw = w * 0.25, ch = h * 0.46, cy = y + h * 0.42;
    [x + w * 0.01, x + w * 0.74].forEach(function (ex, i) {
      g.fillStyle = hgrad(g, ex, ex + cw, [[0, L(c, 0.26)], [0.55, D(c, 0.06)], [1, D(c, 0.3)]]);
      roundRect(g, ex, cy, cw, ch, cw * 0.44);
      g.fill();
      g.fillStyle = D(c, 0.4);
      roundRect(g, ex + cw * 0.24, cy + ch * 0.16, cw * 0.52, ch * 0.68, cw * 0.24);
      g.fill();
      if (i === 0) {
        g.save();
        g.globalAlpha = 0.26;
        g.fillStyle = "#FFFFFF";
        roundRect(g, ex + cw * 0.1, cy + ch * 0.14, cw * 0.09, ch * 0.58, cw * 0.045);
        g.fill();
        g.restore();
      }
    });
    g.restore();
  }

  function drawSneaker(g,x,y,w,h,c) {
    g.save();g.translate(x,y);g.scale(w,h);
    var upper=new Path2D("M.075 .62 C.09 .49 .11 .36 .17 .35 C.25 .39 .31 .43 .41 .35 L.50 .25 C.54 .22 .60 .27 .66 .34 L.77 .48 C.83 .54 .89 .53 .94 .56 C.99 .60 .98 .69 .96 .73 L.11 .75 C.075 .72 .063 .67 .075 .62Z");
    g.fillStyle=hgrad(g,.07,.98,[[0,D(c,.22)],[.33,c],[.69,L(c,.24)],[1,L(c,.43)]]);g.fill(upper);
    g.save();g.clip(upper);
    g.fillStyle=L(c,.31);g.fill(new Path2D("M.08 .46 C.20 .38 .28 .54 .47 .45 L.60 .43 L.67 .54 C.47 .68 .28 .60 .07 .67Z"));
    g.fillStyle=D(c,.23);g.fill(new Path2D("M.08 .72 L.24 .50 L.32 .52 L.23 .74Z M.67 .49 C.77 .55 .92 .52 .98 .58 L.96 .7 C.86 .66 .76 .65 .67 .61Z"));
    g.strokeStyle=L(c,.62);g.lineWidth=.013;g.lineCap="round";
    for(var j=0;j<4;j++){g.beginPath();g.moveTo(.46+j*.038,.37+j*.045);g.lineTo(.56+j*.04,.34+j*.045);g.stroke();}
    g.restore();
    var sole=new Path2D("M.073 .66 C.17 .69 .24 .70 .38 .68 C.59 .67 .80 .71 .967 .66 C.992 .67 .988 .758 .947 .773 C.75 .804 .24 .805 .105 .783 C.073 .775 .054 .709 .073 .66Z");
    g.fillStyle=vgrad(g,.66,.80,[[0,"#F4EEE3"],[1,"#C2B9A4"]]);g.fill(sole);
    g.strokeStyle=D(c,.32);g.lineWidth=.022;g.stroke(new Path2D("M.088 .765 C.222 .795 .75 .797 .961 .756"));
    g.restore();
  }

  // Shared upper-left light, reflected edge and soft contact shadow for the product library.
  function model(kind) { return function(g,x,y,w,h,c){
    g.save(); g.translate(x,y); g.scale(w/100,h/100);
    var shell=hgrad(g,7,95,[[0,L(c,.42)],[.26,L(c,.20)],[.63,c],[1,D(c,.34)]]);
    var edge=hgrad(g,5,95,[[0,D(c,.09)],[.46,D(c,.3)],[1,D(c,.52)]]);
    var rim=vgrad(g,7,93,[[0,L(c,.56)],[.38,L(c,.28)],[1,D(c,.15)]]);
    var glass=hgrad(g,10,91,[[0,L(c,.44)],[.44,L(c,.12)],[1,D(c,.26)]]);
    var bright=L(c,.73), deep=D(c,.68), shade=D(c,.30);
    function p(d,f){g.fillStyle=f;g.fill(new Path2D(d));}
    function r(a,b,c,d,e,f){g.fillStyle=f;roundRect(g,a,b,c,d,e);g.fill();}
    function e(x,y,rx,ry,f){g.fillStyle=f;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();}
    function l(d,col,width){g.strokeStyle=col;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.stroke(new Path2D(d));}
    function screen(a,b,w,h,edgeR){r(a,b,w,h,edgeR,deep);r(a+3,b+3,w-6,h-6,Math.max(1,edgeR-2),glass);p('M'+(a+7)+' '+(b+h-6)+' L'+(a+w*.43)+' '+(b+5)+' H'+(a+w*.57)+' L'+(a+w*.28)+' '+(b+h-6)+'Z','rgba(255,255,255,.22)');}
    function label(a,b,w,h){r(a,b,w,h,3,L(c,.68));r(a+w*.24,b+h*.34,w*.52,2,1,D(c,.28));r(a+w*.35,b+h*.53,w*.30,1.5,1,D(c,.24));}
    switch(kind){
      case 'phone':case 'tablet':
        screen(9,3,82,94,kind==='phone'?13:8);r(44,6,12,3,2,deep);e(50,91,2.5,1.6,L(c,.58));break;
      case 'laptop':
        screen(11,9,78,66,7);p('M11 75H89L99 85H1Z',rim);r(1,85,98,6,3,edge);r(43,81,14,2.8,1,shade);break;
      case 'watch':
        r(33,2,34,96,9,edge);l('M39 8V25M39 75V91',L(c,.27),2);r(17,25,66,51,15,shell);r(80,43,10,13,4,rim);screen(22,30,56,41,12);
        l('M50 40V50L61 53',bright,2);e(50,50,2,2,bright);break;
      case 'camera':
        r(5,26,90,61,10,shell);r(10,34,20,45,5,edge);r(33,14,32,17,4,edge);r(39,18,20,7,3,glass);r(15,19,13,9,3,rim);
        e(59,58,26,25,edge);e(59,58,21,20,L(c,.22));e(59,58,17,16,deep); e(56,56,10,9,glass);e(52,52,4,3,bright);break;
      case 'speaker':
        r(12,5,76,91,11,edge);r(17,7,65,88,10,shell);r(21,13,56,77,7,deep);
        [[37,17],[71,13]].forEach(function(pair){e(49,pair[0],pair[1],pair[1],shade);e(49,pair[0],pair[1]-4,pair[1]-4,edge);e(49,pair[0]-2,Math.max(3,pair[1]/3),Math.max(3,pair[1]/3),L(c,.15));});break;
      case 'keyboard':
        p('M12 16H88L99 80H1Z',rim);p('M1 80H99V90H1Z',edge);
        for(var j=0;j<4;j++)for(var i=0;i<10;i++){var row=24+j*13,left=11-j*2;r(left+i*(7.8+j*.4),row,6.1+j*.35,8,1.4,(i===0||i===9)?edge:glass);}
        r(32,68,36,7,2,shade);break;
      case 'shirt':
        p('M35 16C43 24 57 24 65 16L84 24L98 43L84 57L75 48L73 92H27L25 48L16 57L2 43L16 24Z',shell);
        p('M36 16C46 23 54 23 64 16C67 32 33 32 36 16Z',edge);l('M27 87H73M8 45L16 52M84 52L92 45',shade,1.4);l('M29 36L32 60L33 82',L(c,.32),2.2);break;
      case 'sunglasses':
        l('M12 43L5 29M88 43L95 29',edge,4);l('M37 51Q50 42 63 51',shade,5);
        p('M4 47Q21 40 41 47L38 65Q34 81 22 80Q7 78 4 47Z',edge);p('M59 47Q79 40 96 47Q93 78 78 80Q66 81 62 65Z',edge);
        p('M9 50Q22 45 37 50L34 64Q32 75 22 75Q11 72 9 50Z',glass);p('M63 50Q78 45 91 50Q89 72 78 75Q68 75 66 64Z',glass);
        l('M14 62L22 51M71 61L79 50','rgba(255,255,255,.45)',2.3);break;
      case 'cap':
        p('M12 65Q13 36 29 23Q49 11 67 21Q83 31 83 60L79 74H14Z',shell);p('M14 66Q38 61 62 61Q78 62 97 73Q99 80 87 85Q58 89 21 76Z',edge);p('M14 66Q36 63 62 63Q78 64 96 73Q91 83 64 80Q38 78 14 66Z',rim);
        l('M50 21C37 36 36 50 37 62M13 65Q45 60 76 62',shade,1.4);e(49,19,4,2,rim);break;
      case 'tote':
        l('M31 37V23Q31 9 50 9Q69 9 69 23V37',edge,7);
        p('M12 30H88L94 89Q93 96 86 96H14Q7 96 6 89Z',shell);l('M17 37L13 88M19 88H82',L(c,.34),1.8);e(31,38,3,3,shade);e(69,38,3,3,shade);label(37,50,26,26);break;
      case 'book':
        p('M15 12L74 8L89 15V86L75 95H15Z',edge);p('M24 82L84 77V87L74 93H24Z',L(c,.76));
        p('M22 13L78 10L89 16L83 78L24 83Z',shell);l('M25 13L26 82',L(c,.48),2);label(36,30,36,23);l('M39 62H66',L(c,.56),1.5);break;
      case 'mug':
        l('M73 39C101 27 103 75 71 72',edge,9);l('M75 37C94 32 97 71 75 69',rim,4);
        p('M10 28H77L74 78Q72 89 44 89Q15 89 13 78Z',shell);e(44,28,33,11,rim);e(44,29,28,7,deep);l('M21 43L22 72',L(c,.56),4);break;
      case 'candle':case 'jar':
        p('M13 36H87V79Q87 92 50 93Q13 92 13 79Z',shell);e(50,35,37,11,rim);
        if(kind==='candle'){e(50,35,30,7,bright);l('M50 32V21',deep,2);p('M50 19Q40 16 51 4Q57 15 50 19Z',L(c,.58));}
        else{p('M10 25H90V39Q87 45 50 45Q13 45 10 39Z',edge);e(50,25,40,11,rim);}
        label(28,50,44,27);l('M20 48V75',L(c,.46),3);break;
      case 'soap':
        p('M11 43Q18 35 31 35H79Q90 35 94 46V69Q94 84 81 88H25Q9 88 9 73Z',edge);
        p('M10 44Q17 33 31 33H79Q91 33 94 46L90 65Q87 72 76 73H25Q13 73 10 66Z',rim);
        l('M27 53H75M35 59H67',D(c,.12),2);l('M18 47Q20 43 28 42',bright,2.4);break;
      case 'tube':
        p('M15 6H85L73 78Q70 85 63 85H37Q30 85 27 78Z',shell);r(14,5,72,7,2,rim);r(30,79,40,17,4,edge);label(31,35,38,26);l('M23 17L32 67',L(c,.52),3);break;
      case 'lipstick':
        p('M34 18Q39 8 63 4Q69 4 69 12V55H34Z',shell);l('M40 20L42 45',L(c,.52),3);
        r(30,49,43,18,3,rim);r(25,63,52,32,5,edge);r(25,67,52,4,2,glass);l('M32 74V88',L(c,.37),2.4);break;
      case 'coffee':
        p('M16 34H84L74 91Q72 96 50 96Q28 96 26 91Z',shell);
        p('M22 52Q50 55 78 52L75 72Q50 76 25 72Z',edge);label(38,55,24,16);r(12,26,76,11,4,edge);e(50,26,38,9,rim);r(52,21,19,3,2,shade);break;
      case 'burger':
        p('M8 57H92L83 80L17 81Z',edge);p('M9 49L22 27L80 27L92 49Z',rim);
        r(6,47,88,15,5,shell);l('M13 59H87',shade,2);p('M43 58H57V67H43Z',rim);l('M41 35H66',L(c,.60),2);break;
      case 'carton':
        p('M22 17L74 16L86 28L72 40H16Z',rim);p('M72 39L86 28V85L72 95Z',edge);
        r(15,37,57,58,3,shell);p('M31 17H72L65 8H35Z',edge);r(30,6,43,6,2,rim);label(23,52,41,31);break;
      case 'water':
        r(34,4,32,13,4,edge);r(38,14,24,13,5,rim);
        p('M37 22H63Q63 29 72 35Q78 39 76 51L73 58Q76 75 75 89Q74 95 66 96H34Q26 95 25 89Q24 73 27 58L24 51Q22 39 28 35Q37 29 37 22Z',shell);
        l('M32 60Q49 64 68 60M31 68Q50 73 69 68M31 76Q50 81 69 76',shade,2);l('M32 42V54M32 81V88',L(c,.65),3);break;
      case 'ring':
        g.save();g.strokeStyle=edge;g.lineWidth=11;g.beginPath();g.ellipse(50,60,34,25,0,0,Math.PI*2);g.stroke();g.strokeStyle=rim;g.lineWidth=6;g.beginPath();g.ellipse(50,58,34,25,0,0,Math.PI*2);g.stroke();g.restore();
        p('M37 26L43 15H59L66 26L51 43Z',rim);p('M43 15L51 26L59 15Z',bright);p('M37 26H66L51 43Z',glass);l('M37 26H66',L(c,.63),1.5);break;
    }
    g.restore();
  }; }
  var FORMS = {
    perfume: { ar: 0.8, draw: drawPerfume },
    glass: { ar: 0.6, draw: drawGlass },
    box: { ar: 0.95, draw: drawBox },
    can: { ar: 0.66, draw: drawCan },
    screen: { ar: 1.12, draw: drawScreen },
    headphones: { ar: 1.0, draw: drawPhones },
    sneaker: { ar: 1.85, draw: drawSneaker },
    phone: { ar: 0.56, draw: model("phone") },
    shirt: { ar: 1.05, draw: model("shirt") },
    mug: { ar: 1.03, draw: model("mug") },
    laptop: { ar: 1.55, draw: model("laptop") },
    tablet: { ar: 0.77, draw: model("tablet") },
    watch: { ar: 0.68, draw: model("watch") },
    sunglasses: { ar: 1.74, draw: model("sunglasses") },
    cap: { ar: 1.32, draw: model("cap") },
    tote: { ar: 0.87, draw: model("tote") },
    book: { ar: 0.76, draw: model("book") },
    candle: { ar: 0.75, draw: model("candle") },
    soap: { ar: 1.36, draw: model("soap") },
    tube: { ar: 0.58, draw: model("tube") },
    jar: { ar: 1.05, draw: model("jar") },
    lipstick: { ar: 0.46, draw: model("lipstick") },
    coffee: { ar: 0.72, draw: model("coffee") },
    burger: { ar: 1.45, draw: model("burger") },
    carton: { ar: 0.64, draw: model("carton") },
    water: { ar: 0.53, draw: model("water") },
    camera: { ar: 1.24, draw: model("camera") },
    speaker: { ar: 0.76, draw: model("speaker") },
    keyboard: { ar: 2.03, draw: model("keyboard") },
    ring: { ar: 1.05, draw: model("ring") }
  };

  var CATEGORIES = {
    beauty: ['perfume','glass','tube','jar','lipstick','soap','candle'],
    devices: ['screen','headphones','phone','laptop','tablet','camera','speaker','keyboard'],
    style: ['sneaker','shirt','watch','sunglasses','cap','tote','ring'],
    packaging: ['box','can','carton','water','coffee','burger','mug','book']
  };
  function categoryFor(form) {
    return Object.keys(CATEGORIES).filter(function(k){return CATEGORIES[k].indexOf(form)>=0;})[0] || 'beauty';
  }

  function drawProduct(g, W, H, key) {
    var o = state.objs[key];
    if (!o || !o.visible) return;
    var f = FORMS[o.form] || FORMS.perfume;
    var maxW = o.w * W * o.scale, maxH = o.h * H * o.scale;
    var h = Math.min(maxH, maxW / f.ar), w = h * f.ar;
    var x = o.x * W - w / 2, y = o.y * H - h / 2;
    contactShadow(g, o.x * W, y + h * (o.form === "sneaker" ? .82 : .985), w * .55, h * .045);
    f.draw(g, x, y, w, h, o.colour);
  }

  /* ---------- product data block ---------- */
  function copyOf(o) {
    var en = (document.documentElement.lang || "ar") === "en";
    return {
      name: (en && o.enName ? o.enName : o.name) || (en ? "Product name" : "اسم المنتج"),
      sub: (en && o.enSub ? o.enSub : o.sub) || (en ? "One short line about it" : "سطر قصير يشرح المنتج")
    };
  }

  function drawData(g, W, H) {
    var o = state.objs.data;
    if (!o.visible) return;
    var w = o.w * W, h = o.h * W;
    var x = o.x * W - w / 2, y = o.y * H - h / 2;
    if (o.mode !== "caption") {
    g.save();
    g.shadowColor = "rgba(20,17,15,.14)";
    g.shadowBlur = W * 0.02;
    g.shadowOffsetY = W * 0.006;
    g.fillStyle = o.colour;
    roundRect(g, x, y, w, h, h * 0.18);
    g.fill();
    g.restore();
    }

    var c = copyOf(o);
    var en = (document.documentElement.lang || "ar") === "en";
    var pad = w * 0.055;
    var nameSize = Math.round(h * (o.mode === "caption" ? .51 : .42)), subSize = Math.round(h * (o.mode === "caption" ? .17 : .22));
    var baseY = y + h * 0.48;
    var subY = baseY + subSize * 1.6;
    var ink = o.mode === "caption" ? o.colour : (lum(o.colour) > 0.62 ? "#14110F" : "#FFFFFF");

    g.save();
    roundRect(g, x, y, w, h, h * 0.18);
    g.clip();
    g.direction = en ? "ltr" : "rtl";
    g.textAlign = en ? "left" : "right";
    g.textBaseline = "alphabetic";
    var tx = en ? x + pad : x + w - pad;
    g.fillStyle = ink;

    var avail = w - pad * 2;
    function fit(text, size, weight, family) {
      g.font = weight + " " + size + "px " + family;
      var wd = g.measureText(text).width;
      if (wd > avail && wd > 0) size = Math.max(Math.round(size * 0.5), Math.floor(size * avail / wd));
      g.font = weight + " " + size + "px " + family;
      return size;
    }

    g.globalAlpha = state.editing && !o.name ? 0.5 : 1;
    nameSize = fit(c.name, nameSize, "700", '"Tajawal","IBM Plex Sans Arabic",system-ui,sans-serif');
    g.save();
    if (o.textStyle === "outlineText") {
      g.strokeStyle=ink; g.lineWidth=Math.max(1.3,nameSize*.034); g.lineJoin="round";
      g.strokeText(c.name,tx,baseY);
    } else {
      if (o.textStyle === "gradientText") g.fillStyle=vgrad(g,baseY-nameSize,baseY,[[0,L(ink,.55)],[.56,ink],[1,D(ink,.22)]]);
      if (o.textStyle === "shadowText") { g.shadowColor="rgba(0,0,0,.68)"; g.shadowBlur=nameSize*.12; g.shadowOffsetY=nameSize*.05; }
      g.fillText(c.name,tx,baseY);
    }
    g.restore();
    var nameW = g.measureText(c.name).width;

    g.globalAlpha = state.editing && !o.sub ? 0.5 : 0.84;
    subSize = fit(c.sub, subSize, "400", '"IBM Plex Sans Arabic","Tajawal",system-ui,sans-serif');
    g.fillText(c.sub, tx, subY);
    var subW = g.measureText(c.sub).width;

    if (state.editing && caretOn && !state.exporting) {
      var onSub = state.focusLine === "sub";
      var size = onSub ? subSize : nameSize;
      var cy = onSub ? subY : baseY;
      var cw = onSub ? subW : nameW;
      var cxp = en ? tx + cw : tx - cw;
      g.globalAlpha = 1;
      g.fillStyle = ink;
      g.fillRect(cxp - Math.max(1, W * 0.0012), cy - size * 0.74, Math.max(2, W * 0.0024), size * 0.92);
    }
    g.restore();
  }

  /* ---------- logo ---------- */
  function drawLogo(g, W, H) {
    var o = state.objs.logo;
    if (!o.visible) return;
    var size = o.s * W, k = size / 512;
    g.save();
    g.translate(o.x * W, o.y * H);
    g.scale(k, k);
    g.translate(-256, -256);
    g.lineJoin = "round";
    g.lineCap = "round";
    g.fillStyle = o.colour;
    LG.forEach(function (p) { g.fill(new Path2D(p.d)); });
    g.restore();
  }

  /* ---------- geometry ---------- */
  function bounds(key, W, H) {
    var o = state.objs[key];
    if (!o) return { x: -1, y: -1, w: 0, h: 0 };
    if (key === "logo") { var s = o.s * W; return { x: o.x * W - s / 2, y: o.y * H - s / 2, w: s, h: s }; }
    if (key === "data") { var bw = o.w * W, bh = o.h * W; return { x: o.x * W - bw / 2, y: o.y * H - bh / 2, w: bw, h: bh }; }
    var f = FORMS[o.form] || FORMS.perfume;
    var ph = Math.min(o.h * H, o.w * W / f.ar) * o.scale, pw = ph * f.ar;
    return { x: o.x * W - pw / 2, y: o.y * H - ph / 2, w: pw, h: ph };
  }

  var ORDER = ["data", "product2", "product", "logo"];

  function hit(p, W, H) {
    for (var i = 0; i < ORDER.length; i++) {
      var k = ORDER[i], o = state.objs[k];
      if (!o || !o.visible) continue;
      var b = bounds(k, W, H), m = W * 0.015;
      if (p.x * W >= b.x - m && p.x * W <= b.x + b.w + m && p.y * H >= b.y - m && p.y * H <= b.y + b.h + m) return k;
    }
    return null;
  }

  function drawRing(g, W, H) {
    var k = state.selected;
    if (!k || k === "bg" || state.editing || state.exporting) return;
    var o = state.objs[k];
    if (!o || !o.visible) return;
    var b = bounds(k, W, H), pad = W * 0.014;
    g.save();
    g.setLineDash([W * 0.011, W * 0.009]);
    g.lineWidth = Math.max(1.5, W * 0.003);
    g.strokeStyle = "rgba(20,17,15,.3)";
    roundRect(g, b.x - pad, b.y - pad, b.w + pad * 2, b.h + pad * 2, W * 0.012);
    g.stroke();
    g.restore();
  }

  function draw() {
    var d = dims(), W = d.w, H = d.h;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
      canvas.style.aspectRatio = W + " / " + H;
    }
    renderScene(ctx,W,H);
    drawRing(ctx,W,H);
  }
  function renderScene(g,W,H) {
    g.clearRect(0,0,W,H);
    drawBG(g,W,H);
    if (obj('bg').visible && obj('bg').preset === 'studioBackdrop' && obj('product').visible) {
      var p = obj('product');
      contactShadow(g,p.x*W,(p.y+p.h*p.scale/2)*H,W*p.w*.34,W*.032);
    }
    drawLogo(g,W,H);
    drawProduct(g,W,H,"product");
    drawProduct(g,W,H,"product2");
    drawData(g,W,H);
  }

  /* ---------- inline editor (canvas draws the text, the field takes keys) ---------- */
  var editor = document.createElement("div");
  editor.className = "st-edit";
  editor.hidden = true;
  editor.style.display = "none";
  editor.innerHTML = '<input class="st-edit-h" type="text" maxlength="42" autocomplete="off"><input class="st-edit-s" type="text" maxlength="64" autocomplete="off">';
  canvas.parentNode.appendChild(editor);
  var inName = editor.querySelector(".st-edit-h");
  var inSub = editor.querySelector(".st-edit-s");

  function startCaret() {
    caretOn = true;
    if (caretTimer) clearInterval(caretTimer);
    caretTimer = setInterval(function () { caretOn = !caretOn; draw(); }, 530);
  }
  function stopCaret() {
    if (caretTimer) { clearInterval(caretTimer); caretTimer = null; }
    caretOn = true;
  }

  function placeEditor() {
    var d = dims(), b = bounds("data", d.w, d.h);
    var r = canvas.getBoundingClientRect();
    var k = r.width / d.w;
    var en = (document.documentElement.lang || "ar") === "en";
    editor.style.left = b.x * k + "px";
    editor.style.top = b.y * (r.height / d.h) + "px";
    editor.style.width = b.w * k + "px";
    editor.style.height = b.h * k + "px";
    inName.style.fontSize = Math.round(b.h * 0.42 * k) + "px";
    inSub.style.fontSize = Math.round(b.h * 0.22 * k) + "px";
    editor.style.direction = en ? "ltr" : "rtl";
  }

  function openEditor() {
    var o = state.objs.data;
    if (!o.visible) return;
    mark();
    state.editing = true;
    state.selected = "data";
    placeEditor();
    var en = document.documentElement.lang === "en";
    inName.value = (en && o.enName) || o.name;
    inSub.value = (en && o.enSub) || o.sub;
    editor.hidden = false;
    editor.style.display = "flex";
    state.focusLine = "name";
    startCaret();
    draw();
    try { inName.focus(); inName.setSelectionRange(inName.value.length, inName.value.length); } catch (e) {}
  }
  function closeEditor() {
    if (!state.editing) return;
    state.editing = false;
    editor.hidden = true;
    editor.style.display = "none";
    stopCaret();
    commit();
    draw();
  }
  inName.addEventListener("input", function () { state.objs.data.name = inName.value; delete state.objs.data.enName; state.focusLine = "name"; caretOn = true; draw(); });
  inSub.addEventListener("input", function () { state.objs.data.sub = inSub.value; delete state.objs.data.enSub; state.focusLine = "sub"; caretOn = true; draw(); });
  inName.addEventListener("focus", function () { state.focusLine = "name"; draw(); });
  inSub.addEventListener("focus", function () { state.focusLine = "sub"; draw(); });
  [inName, inSub].forEach(function (el) {
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === "Escape") { e.preventDefault(); el.blur(); }
    });
    el.addEventListener("blur", function () {
      setTimeout(function () {
        if (document.activeElement !== inName && document.activeElement !== inSub) closeEditor();
      }, 140);
    });
  });

  /* ---------- pointer ---------- */
  function point(e) {
    var r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  }
  var drag = null;
  var moveBtn = document.getElementById("stMove");
  var moveOn = false;
  var touchTap = null;
  function setMove(on) {
    moveOn = on;
    moveBtn.setAttribute("aria-pressed", String(on));
    canvas.classList.toggle("st-canvas-move", on);
  }
  if (moveBtn) moveBtn.addEventListener("click", function () { setMove(!moveOn); });
  canvas.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "touch" && !e.isPrimary) return;
    if (e.pointerType === "touch" && !moveOn) {
      touchTap = { id: e.pointerId, x: e.clientX, y: e.clientY };
      return; // Let the browser scroll from the canvas; still handle taps below.
    }
    e.preventDefault();
    var d = dims(), p = point(e), k = hit(p, d.w, d.h);
    if (!k) return;
    if (state.editing && k !== "data") closeEditor();
    state.selected = k;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    mark();
    drag = { key: k, dx: state.objs[k].x - p.x, dy: state.objs[k].y - p.y, x0: p.x, y0: p.y, moved: false };
    refreshSelection();
    draw();
  });
  canvas.addEventListener("pointermove", function (e) {
    if (touchTap && touchTap.id === e.pointerId && Math.hypot(e.clientX-touchTap.x,e.clientY-touchTap.y)>8) touchTap = null;
    if (!drag) return;
    e.preventDefault();
    var p = point(e), o = state.objs[drag.key];
    if (!drag.moved && Math.abs(p.x - drag.x0) + Math.abs(p.y - drag.y0) > 0.012) drag.moved = true;
    if (!drag.moved) return;
    o.x = Math.min(0.96, Math.max(0.04, p.x + drag.dx));
    o.y = Math.min(0.96, Math.max(0.04, p.y + drag.dy));
    draw();
  });
  canvas.addEventListener("pointerup", function (e) {
    if (touchTap && touchTap.id === e.pointerId) {
      touchTap = null;
      var d = dims(), tapped = hit(point(e), d.w, d.h);
      if (!tapped) return;
      if (state.editing && tapped !== "data") closeEditor();
      state.selected = tapped;
      if (tapped === "data") openEditor();
      refreshSelection();
      draw();
      return;
    }
    if (!drag || (e.pointerType === "touch" && !e.isPrimary)) return;
    var key = drag.key, wasTap = !drag.moved;
    drag = null;
    if (wasTap) {
      state.pending = null;
      if (key === "data") openEditor();
    } else {
      commit();
      if (moveOn && e.pointerType === "touch") setMove(false);
    }
  });
  canvas.addEventListener("pointercancel", function () { touchTap = null; if (drag) { drag = null; state.pending = null; } });

  /* ---------- controls ---------- */
  var sizesRow = document.getElementById("stSizes");
  var formRow = document.getElementById("stForms");
  var categoryRow = document.getElementById("stCategories");
  var formName = document.getElementById("stFormName");
  var pickerCategory = categoryFor(obj('product').form);
  var lastSelected = state.selected, lastForm = obj('product').form;
  var presetRow = document.getElementById("stPresets");
  var swatchRow = document.getElementById("stSwatches");
  var custom = document.getElementById("stCustom");
  var sizeGroup = document.getElementById("stSizeGroup");
  var sizeInput = document.getElementById("stSize");
  var dataW = document.getElementById("stW");
  var dataH = document.getElementById("stH");
  var layersRow = document.getElementById("stLayers");
  var undoBtn = document.getElementById("stUndo");
  var resetBtn = document.getElementById("stReset");
  var saveBtn = document.getElementById("stSave");
  var colourFor = document.getElementById("stColourFor");
  var note = document.querySelector(".st-note");

  var NAME = { bg: "bgName", logo: "logoName", product: "prodName", product2: "prod2Name", data: "dataName" };

  var SIZE_RANGE = { logo: [6, 32], product: [30, 175], product2: [30, 200], bg: [45, 200] };
  var SIZE_KEY = { logo: "s", product: "scale", product2: "scale", bg: "texture" };
  var sizeLabel = document.getElementById("stSizeLabel");
  var sizeFor = document.getElementById("stSizeFor");

  function refreshUndo() {
    if (undoBtn) undoBtn.disabled = !state.history.length;
  }

  var templateRow = document.getElementById('stTemplates');
  var textStyles = document.getElementById('stTextStyles');
  var textKeys=['solidText','outlineText','gradientText','shadowText'];
  function refreshSelection() {
    if (templateRow) templateRow.querySelectorAll('[data-scene]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.scene === state.scene ? 'true' : 'false'); });
    if (textStyles) textStyles.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.textStyle === obj('data').textStyle ? 'true' : 'false'); });
    canvas.parentNode.classList.toggle("st-transparent", !state.objs.bg.visible);
    if (colourFor) colourFor.textContent = t(NAME[state.selected] || "colourLabel", "");
    if (swatchRow) {
      var hex = (state.objs[state.selected] || {}).colour;
      [].slice.call(swatchRow.children).forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-hex").toLowerCase() === String(hex).toLowerCase() ? "true" : "false");
      });
    }
    if (custom) custom.value = (state.objs[state.selected] || {}).colour || "#000000";
    if (sizeGroup) sizeGroup.hidden = state.selected === "data" || (state.selected === "bg" && obj("bg").preset === "plain");
    if (sizeLabel) sizeLabel.textContent = t(state.selected === "bg" ? "textureLabel" : "sizeLabel");
    if (sizeFor) sizeFor.textContent = state.selected === "bg" ? "" : t(NAME[state.selected]);
    if (sizeInput) {
      var k = SIZE_KEY[state.selected], r = SIZE_RANGE[state.selected];
      if (k && r) {
        sizeInput.min = r[0]; sizeInput.max = r[1];
        sizeInput.value = Math.round(state.objs[state.selected][k] * 100);
      }
    }
    if (dataW) dataW.value = Math.round(state.objs.data.w * 100);
    if (dataH) dataH.value = Math.round(state.objs.data.h * 100);
    if (layersRow) {
      [].slice.call(layersRow.children).forEach(function (row) {
        var k = row.getAttribute("data-key");
        row.classList.toggle("on", k === state.selected);
        var eye = row.querySelector(".lyr-eye");
        if (eye) eye.setAttribute("aria-pressed", state.objs[k].visible ? "true" : "false");
        var dot = row.querySelector(".lyr-dot");
        if (dot) dot.style.background = state.objs[k].colour;
      });
    }
    if (formRow) {
      var form = state.selected === 'product2' ? obj('product2').form : obj('product').form;
      if (((state.selected==='product'||state.selected==='product2') && lastSelected!==state.selected) || lastForm!==form) pickerCategory=categoryFor(form);
      lastSelected=state.selected; lastForm=form;
      [].slice.call(formRow.children).forEach(function(b){
        var f=b.getAttribute('data-form');
        b.hidden=categoryFor(f)!==pickerCategory;
        b.setAttribute('aria-pressed',f===form?'true':'false');
      });
      if(formName) formName.textContent=t(form,form);
      if(categoryRow) categoryRow.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.category===pickerCategory?'true':'false');});
      var add = document.querySelector(".st-add");
      if (add) {
        add.setAttribute("aria-pressed", state.objs.product2.visible ? "true" : "false");
        add.title = t(state.objs.product2.visible ? "removeProduct" : "addProduct");
        add.setAttribute("aria-label", add.title);
      }
    }
    if (presetRow) {
      [].slice.call(presetRow.children).forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-preset") === state.objs.bg.preset ? "true" : "false");
      });
    }
  }

  function syncAll() {
    if (sizesRow) [].slice.call(sizesRow.children).forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-size") === state.size ? "true" : "false");
    });
    refreshSelection();
    draw();
    if (state.editing) placeEditor();
  }

  if (templateRow) Object.keys(SCENES).forEach(function (key) {
    var b=document.createElement('button'); b.type='button'; b.className='st-template'; b.dataset.scene=key;
    var thumb=document.createElement('canvas'); thumb.width=108; thumb.height=135; thumb.setAttribute('aria-hidden','true');
    var previous=state.objs; state.objs=makeScene(key); state.objs.data.visible=false;
    renderScene(thumb.getContext('2d'),108,135); state.objs=previous;
    b.appendChild(thumb); var label=document.createElement('span'); label.textContent=t(key); b.appendChild(label);
    b.addEventListener('click',function(){
      if(state.editing) closeEditor();
      mark(); state.objs=makeScene(key); state.scene=key; state.size='post'; state.selected='product'; commit(); syncAll(); fitCanvas();
    });
    templateRow.appendChild(b);
  });
  if (textStyles) textKeys.forEach(function(key){
    var b=document.createElement('button'); b.type='button'; b.dataset.textStyle=key; b.textContent=t(key);
    b.addEventListener('click',function(){
      if (state.editing) closeEditor();
      if (obj('data').textStyle===key) return;
      mark(); obj('data').textStyle=key; state.selected='data'; commit(); syncAll();
    });
    textStyles.appendChild(b);
  });
  var project=document.getElementById('stProject');
  var projectStatus=document.getElementById('stProjectStatus');
  var statusTimer;
  function projectToast(key) {
    if (!projectStatus) return;
    projectStatus.textContent=t(key); projectStatus.hidden=false;
    clearTimeout(statusTimer);
    statusTimer=setTimeout(function(){projectStatus.hidden=true;},4500);
  }
  if(project) project.addEventListener('click',function(){
    if(state.editing) closeEditor();
    try {
      localStorage.setItem(SAVE_KEY,JSON.stringify({v:1,size:state.size,scene:state.scene,objs:state.objs}));
      projectToast('savedProject');
    } catch(e){projectToast('projectSaveFail');}
  });

  /* export sizes */
  if (sizesRow) {
    ["post", "story", "square"].forEach(function (key) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("data-size", key);
      b.setAttribute("aria-pressed", key === state.size ? "true" : "false");
      b.textContent = t(key, key);
      b.addEventListener("click", function () {
        if (state.size === key) return;
        mark();
        state.size = key;
        commit();
        syncAll();
      });
      sizesRow.appendChild(b);
    });
  }

  /* product forms */
  function drawThumb(g, key, size, colour) {
    var f = FORMS[key];
    g.clearRect(0, 0, size, size);
    var pad = size * 0.12, box = size - pad * 2;
    var w = Math.min(box, box * f.ar), h = w / f.ar;
    if (h > box) { h = box; w = h * f.ar; }
    f.draw(g, (size - w) / 2, (size - h) / 2, w, h, colour);
  }

  if (categoryRow) Object.keys(CATEGORIES).forEach(function(key){
    var b=document.createElement('button'); b.type='button'; b.dataset.category=key; b.textContent=t(key);
    b.addEventListener('click',function(){pickerCategory=key;refreshSelection();}); categoryRow.appendChild(b);
  });
  if (formRow) {
    Object.keys(FORMS).forEach(function (key) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("data-form", key);
      b.setAttribute("aria-label", t(key, key));
      b.title = t(key, key);
      var thumb = document.createElement("canvas");
      thumb.width = 96; thumb.height = 96;
      drawThumb(thumb.getContext("2d"), key, 96, "#DDD6CA");
      b.appendChild(thumb);
      b.addEventListener("click", function () {
        var target = state.selected === "product2" ? state.objs.product2 : state.objs.product;
        if (target.form === key) return;
        mark();
        target.form = key;
        if (state.selected !== "product2") state.selected = "product";
        commit();
        syncAll();
      });
      formRow.appendChild(b);
    });
    var add = document.createElement("button");
    add.type = "button";
    add.className = "st-add";
    add.textContent = "+";
    add.setAttribute("aria-label", t("addProduct", "add product"));
    add.addEventListener("click", function () {
      mark();
      state.objs.product2.visible = !state.objs.product2.visible;
      state.selected = state.objs.product2.visible ? "product2" : "product";
      commit();
      syncAll();
    });
    var extra=document.getElementById("stExtraForm");
    if(extra) extra.appendChild(add);
  }

  /* background presets */
  if (presetRow) {
    ["studioBackdrop", "roomBackdrop", "gradient", "plain", "marble", "wood"].forEach(function (key) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("data-preset", key);
      b.setAttribute("aria-label", t(key, key));
      b.title = t(key, key);
      var thumb = document.createElement("canvas");
      thumb.width = 96; thumb.height = 96;
      var tg = thumb.getContext("2d");
      var keepBG = state.objs.bg;
      state.objs.bg={preset:key,visible:true,colour:key==='studioBackdrop'?'#674253':key==='roomBackdrop'?'#A5947A':key==='gradient'?'#9A79C5':'#C9B79A',texture:1};
      drawBG(tg,96,96); state.objs.bg=keepBG;
      b.appendChild(thumb);
      var label = document.createElement("span");
      label.textContent = t(key, key);
      b.appendChild(label);
      b.addEventListener("click", function () {
        if (state.objs.bg.preset === key && state.objs.bg.visible) { state.selected = "bg"; syncAll(); return; }
        mark();
        state.objs.bg.preset = key;
        state.objs.bg.visible = true;
        if (state.selected !== "bg") state.selected = "bg";
        commit();
        syncAll();
      });
      presetRow.appendChild(b);
    });
  }

  /* colour swatches: they paint the selected element only */
  if (swatchRow) {
    COLOURS.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "sw";
      b.style.background = c.hex;
      b.setAttribute("data-hex", c.hex);
      b.setAttribute("aria-label", t(c.key, c.key));
      b.addEventListener("click", function () {
        var o = state.objs[state.selected];
        if (!o || o.colour === c.hex) return;
        mark();
        o.colour = c.hex;
        commit();
        syncAll();
      });
      swatchRow.appendChild(b);
    });
  }
  if (custom) {
    custom.addEventListener("input", function () {
      var o = state.objs[state.selected];
      if (!o) return;
      mark();
      o.colour = custom.value;
      draw();
      refreshSelection();
    });
    custom.addEventListener("change", function () { commit(); });
  }

  /* size slider for the selected element */
  if (sizeInput) {
    sizeInput.addEventListener("input", function () {
      var k = SIZE_KEY[state.selected], o = state.objs[state.selected];
      if (!k || !o) return;
      mark();
      o[k] = Math.max(+sizeInput.min, Math.min(+sizeInput.max, Number(sizeInput.value))) / 100;
      draw();
    });
    sizeInput.addEventListener("change", function () { commit(); });
  }

  /* data block width and height */
  if (dataW) {
    dataW.addEventListener("input", function () {
      mark();
      state.objs.data.w = Number(dataW.value) / 100;
      draw();
    });
    dataW.addEventListener("change", function () { commit(); });
  }
  if (dataH) {
    dataH.addEventListener("input", function () {
      mark();
      state.objs.data.h = Number(dataH.value) / 100;
      draw();
    });
    dataH.addEventListener("change", function () { commit(); });
  }

  /* layers */
  if (layersRow) {
    ["data", "product2", "product", "logo", "bg"].forEach(function (key) {
      var row = document.createElement("div");
      row.className = "lyr";
      row.setAttribute("data-key", key);
      var eye = document.createElement("button");
      eye.type = "button";
      eye.className = "lyr-eye";
      eye.setAttribute("aria-pressed", "true");
      eye.dataset.vis = key;
      eye.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.6"/></svg>';
      eye.addEventListener("click", function (e) {
        e.stopPropagation();
        mark();
        state.objs[key].visible = !state.objs[key].visible;
        commit();
        syncAll();
      });
      var name = document.createElement("button");
      name.type = "button";
      name.className = "lyr-name";
      name.dataset.layerName = key;
      name.textContent = t(NAME[key], key);
      var dot = document.createElement("span");
      dot.className = "lyr-dot";
      row.appendChild(eye);
      row.appendChild(name);
      row.appendChild(dot);
      row.addEventListener("click", function () {
        if (state.editing) closeEditor();
        state.selected = key;
        syncAll();
      });
      layersRow.appendChild(row);
    });
  }

  if (undoBtn) undoBtn.addEventListener("click", undo);
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      mark();
      state.objs = makeScene(state.scene);
      state.selected = "product";
      if (state.editing) closeEditor();
      commit();
      syncAll();
    });
  }
  /* ---------- the one export path ----------
     Everything that needs the finished image goes through here: the download
     button, and the order handoff in studio-order.js. It draws without the
     selection guides first, so what leaves the page is what the visitor made. */
  function exportPNG(cb) {
    try {
      if (state.editing) closeEditor();
      if (state.exporting) { cb(null); return; }
      var d = dims();
      state.exporting = true;
      draw();
      canvas.toBlob(function (blob) {
        state.exporting = false;
        draw();
        cb(blob || null, d);
      }, "image/png");
    } catch (e) {
      state.exporting = false;
      draw();
      cb(null);
    }
  }
  function savePNG(blob, d, filename) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename || ("DESF-" + d.w + "x" + d.h + ".png");
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  /* a fresh copy of the design, taken from the same closure the export uses */
  function snapshot() {
    return { v: 1, size: state.size, scene: state.scene, objs: JSON.parse(JSON.stringify(state.objs)) };
  }
  /* the design in plain words, with the same labels the visitor just used */
  function summary() {
    var o = state.objs, rows = [], d = dims();
    rows.push([t("sizeLabel", "Size"), d.w + " \u00d7 " + d.h]);
    rows.push([t("templatesLabel", "Template"), t(state.scene, state.scene)]);
    if (o.product && o.product.visible) rows.push([t("productLabel", "Product"), t(o.product.form, o.product.form) + " \u00b7 " + o.product.colour]);
    if (o.product2 && o.product2.visible) rows.push([t("product2Label", "Second product"), t(o.product2.form, o.product2.form) + " \u00b7 " + o.product2.colour]);
    if (o.data && o.data.visible) {
      var en = document.documentElement.lang === "en";
      if (o.data.name) rows.push([t("nameInput", en ? "Headline" : "\u0627\u0633\u0645 \u0627\u0644\u0645\u0646\u062a\u062c"), o.data.name]);
      if (o.data.sub) rows.push([t("subInput", en ? "Subline" : "\u0627\u0644\u0633\u0637\u0631 \u0627\u0644\u062a\u0627\u0646\u064a"), o.data.sub]);
      rows.push([t("textStyles", "Text style"), t(o.data.textStyle, o.data.textStyle)]);
    }
    if (o.bg) rows.push([t("bgLabel", "Background"), (o.bg.preset ? t(o.bg.preset, o.bg.preset) + " \u00b7 " : "") + o.bg.colour]);
    return rows;
  }
  window.DESF_STUDIO = { exportPNG: exportPNG, savePNG: savePNG, snapshot: snapshot, summary: summary, dims: dims };

  if (saveBtn) {
    saveBtn.addEventListener("click", function () {
      exportPNG(function (blob, d) {
        if (!blob) { if (note) note.textContent = t("saveFail", ""); return; }
        savePNG(blob, d);
      });
    });
  }

  document.addEventListener("keydown", function (e) {
    var tag = (e.target && e.target.tagName) || "";
    if (/INPUT|TEXTAREA/.test(tag)) return;
    if ((e.ctrlKey || e.metaKey) && (e.key === "z" || e.key === "Z")) { e.preventDefault(); undo(); }
  });

  /* keep the whole studio in one screen: the canvas takes what is left */
  function fitCanvas() {
    if (window.innerWidth < 1000) { canvas.style.maxHeight = ""; return; }
    var top = canvas.getBoundingClientRect().top + window.scrollY;
    canvas.style.maxHeight = Math.max(360, Math.round(window.innerHeight - top - 26)) + "px";
  }
  window.addEventListener("resize", fitCanvas);

  function localize() {
    document.querySelectorAll('#stTemplates [data-scene]').forEach(function(b){b.lastChild.textContent=t(b.dataset.scene);});
    document.querySelectorAll('#stTextStyles [data-text-style]').forEach(function(b){b.textContent=t(b.dataset.textStyle);});
    document.querySelectorAll('#stSizes [data-size]').forEach(function (b) { b.textContent = t(b.dataset.size); });
    document.querySelectorAll('#stCategories [data-category]').forEach(function(b){b.textContent=t(b.dataset.category);});
    document.querySelectorAll('#stForms [data-form]').forEach(function (b) { b.title = t(b.dataset.form); b.setAttribute('aria-label', b.title); });
    document.querySelectorAll('#stPresets [data-preset]').forEach(function (b) { b.title = t(b.dataset.preset); b.setAttribute('aria-label', b.title); b.lastChild.textContent = b.title; });
    document.querySelectorAll('[data-layer-name]').forEach(function (b) { b.textContent = t(NAME[b.dataset.layerName]); });
    document.querySelectorAll('[data-vis]').forEach(function (b) { b.setAttribute('aria-label', t('visibility') + ': ' + t(NAME[b.dataset.vis])); });
    document.querySelectorAll('#stSwatches [data-hex]').forEach(function (b, i) { b.title = t(COLOURS[i].key); b.setAttribute('aria-label', b.title); });
    inName.setAttribute('aria-label', t('nameInput'));
    inSub.setAttribute('aria-label', t('subInput'));
    syncAll();
    fitCanvas();
  }
  new MutationObserver(localize).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  localize();
  refreshUndo();
  if(saved) projectToast('restoredProject');
  setTimeout(fitCanvas, 400);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { draw(); });
  }
  window.addEventListener("resize", function () { draw(); fitCanvas(); if (state.editing) placeEditor(); });
})();
