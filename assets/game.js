/* DESF studio: a small ad sandbox. A generic product, the DESF logo and a
   headline block, arranged by hand on a white canvas, portrait or landscape.
   Everything is drawn on one canvas so what the visitor sees is what downloads. */
(function () {
  "use strict";
  var S = typeof SITE !== "undefined" ? SITE : window.SITE;
  var LG = typeof LOGO !== "undefined" ? LOGO : window.LOGO;
  var canvas = document.getElementById("stCanvas");
  if (!S || !canvas || !LG) return;

  var ctx = canvas.getContext("2d");
  var PORTRAIT = { w: 1080, h: 1350 };
  var LANDSCAPE = { w: 1080, h: 864 };

  var COLOURS = [
    { key: "ink", hex: "#14110F" },
    { key: "purple", hex: "#6D3BF5" },
    { key: "clay", hex: "#C2542D" },
    { key: "olive", hex: "#5F6B3A" },
    { key: "blue", hex: "#2C5AC7" }
  ];

  var state = {
    shape: "portrait",
    form: "bottle",
    form2: "can",
    colour: COLOURS[1].hex,
    selected: "block",
    touched: false,
    editing: false,
    focusLine: "head",
    head: "",
    sub: "",
    objs: null
  };

  function defaults() {
    return {
      product: { x: 0.5, y: 0.44, w: 0.4, h: 0.42 },
      block: { x: 0.5, y: 0.82, w: 0.74, h: 0.13 },
      logo: { x: 0.16, y: 0.11, s: 0.17 },
      product2: null
    };
  }
  state.objs = defaults();
  var caretOn = true, caretTimer = null;
  function startCaret() {
    caretOn = true;
    if (caretTimer) clearInterval(caretTimer);
    caretTimer = setInterval(function () { caretOn = !caretOn; draw(); }, 530);
  }
  function stopCaret() {
    if (caretTimer) { clearInterval(caretTimer); caretTimer = null; }
    caretOn = true;
  }
  function dims() { return state.shape === "portrait" ? PORTRAIT : LANDSCAPE; }

  /* ---------- drawing helpers ---------- */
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
    g.scale(rx, ry);
    var gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    gr.addColorStop(0, "rgba(20,17,15,.22)");
    gr.addColorStop(0.55, "rgba(20,17,15,.10)");
    gr.addColorStop(1, "rgba(20,17,15,0)");
    g.fillStyle = gr;
    g.beginPath();
    g.arc(0, 0, 1, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  /* ---------- product forms: neutral, generic, no photo ---------- */
  function drawBottle(g, x, y, w, h) {
    var bodyTop = y + h * 0.26, bodyBot = y + h;
    g.save();
    /* cap */
    g.fillStyle = hgrad(g, x + w * 0.28, x + w * 0.72, [[0, "#EDEDED"], [0.45, "#CFCFCF"], [1, "#AFAFAF"]]);
    roundRect(g, x + w * 0.29, y, w * 0.42, h * 0.11, h * 0.018);
    g.fill();
    /* neck */
    g.fillStyle = hgrad(g, x + w * 0.34, x + w * 0.66, [[0, "#F4F4F4"], [0.5, "#DEDEDE"], [1, "#C2C2C2"]]);
    roundRect(g, x + w * 0.35, y + h * 0.09, w * 0.3, h * 0.12, h * 0.012);
    g.fill();
    /* shoulders + body */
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
    g.fillStyle = hgrad(g, x + w * 0.08, x + w * 0.92, [[0, "#FBFBFB"], [0.22, "#F2F2F2"], [0.62, "#DCDCDC"], [1, "#BFBFBF"]]);
    g.fill(path);
    /* label band */
    g.save();
    g.clip(path);
    g.fillStyle = vgrad(g, y + h * 0.52, y + h * 0.84, [[0, "#FCFCFC"], [1, "#F1F1F1"]]);
    g.fillRect(x + w * 0.08, y + h * 0.52, w * 0.84, h * 0.32);
    g.strokeStyle = "rgba(20,17,15,.09)";
    g.lineWidth = Math.max(1, w * 0.006);
    g.beginPath();
    g.moveTo(x + w * 0.08, y + h * 0.52);
    g.lineTo(x + w * 0.92, y + h * 0.52);
    g.moveTo(x + w * 0.08, y + h * 0.84);
    g.lineTo(x + w * 0.92, y + h * 0.84);
    g.stroke();
    g.restore();
    /* glass highlight */
    g.save();
    g.globalAlpha = 0.6;
    g.fillStyle = "#FFFFFF";
    roundRect(g, x + w * 0.16, y + h * 0.36, w * 0.08, h * 0.46, w * 0.04);
    g.fill();
    g.restore();
    g.restore();
  }

  function drawBox(g, x, y, w, h) {
    var fw = w * 0.66, fx = x + w * 0.06, fy = y + h * 0.22, fh = h * 0.78;
    var dx = w * 0.16, dy = -h * 0.12;
    g.save();
    /* top face */
    g.beginPath();
    g.moveTo(fx, fy);
    g.lineTo(fx + dx, fy + dy);
    g.lineTo(fx + fw + dx, fy + dy);
    g.lineTo(fx + fw, fy);
    g.closePath();
    g.fillStyle = "#F7F7F7";
    g.fill();
    /* side face */
    g.beginPath();
    g.moveTo(fx + fw, fy);
    g.lineTo(fx + fw + dx, fy + dy);
    g.lineTo(fx + fw + dx, fy + dy + fh);
    g.lineTo(fx + fw, fy + fh);
    g.closePath();
    g.fillStyle = hgrad(g, fx + fw, fx + fw + dx, [[0, "#D2D2D2"], [1, "#BEBEBE"]]);
    g.fill();
    /* front face */
    g.fillStyle = hgrad(g, fx, fx + fw, [[0, "#FBFBFB"], [0.5, "#EFEFEF"], [1, "#DCDCDC"]]);
    roundRect(g, fx, fy, fw, fh, w * 0.02);
    g.fill();
    /* quiet label lines on the front */
    g.fillStyle = "rgba(20,17,15,.10)";
    roundRect(g, fx + fw * 0.12, fy + fh * 0.3, fw * 0.5, fh * 0.045, fh * 0.02);
    g.fill();
    roundRect(g, fx + fw * 0.12, fy + fh * 0.42, fw * 0.34, fh * 0.04, fh * 0.02);
    g.fill();
    g.strokeStyle = "rgba(20,17,15,.10)";
    g.lineWidth = Math.max(1, w * 0.005);
    roundRect(g, fx, fy, fw, fh, w * 0.02);
    g.stroke();
    g.restore();
  }

  function drawCan(g, x, y, w, h) {
    var bx = x + w * 0.24, bw = w * 0.52, by = y + h * 0.1, bh = h * 0.82;
    g.save();
    /* body */
    g.fillStyle = hgrad(g, bx, bx + bw, [[0, "#F6F6F6"], [0.18, "#FBFBFB"], [0.5, "#E2E2E2"], [0.82, "#C9C9C9"], [1, "#B6B6B6"]]);
    roundRect(g, bx, by, bw, bh, w * 0.035);
    g.fill();
    /* top rim */
    g.fillStyle = "#DEDEDE";
    g.beginPath();
    g.ellipse(bx + bw / 2, by, bw / 2, h * 0.035, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#F4F4F4";
    g.beginPath();
    g.ellipse(bx + bw / 2, by, bw / 2 - w * 0.012, h * 0.024, 0, 0, Math.PI * 2);
    g.fill();
    /* bottom rim */
    g.fillStyle = "#CFCFCF";
    g.beginPath();
    g.ellipse(bx + bw / 2, by + bh, bw / 2, h * 0.03, 0, 0, Math.PI);
    g.fill();
    /* label band */
    g.fillStyle = "rgba(20,17,15,.06)";
    g.fillRect(bx, by + bh * 0.34, bw, bh * 0.3);
    /* highlight */
    g.save();
    g.globalAlpha = 0.75;
    g.fillStyle = "#FFFFFF";
    roundRect(g, bx + bw * 0.16, by + bh * 0.12, bw * 0.07, bh * 0.68, bw * 0.05);
    g.fill();
    g.restore();
    g.restore();
  }

  var FORMS = { bottle: drawBottle, box: drawBox, can: drawCan };

  /* each form keeps its own proportions, so switching portrait to landscape
     changes the space around it, not the shape of the product */
  var ASPECT = { bottle: 0.6, box: 0.92, can: 0.66 };

  function drawProduct(g, W, H, key) {
    var o = state.objs[key];
    if (!o) return;
    var form = key === "product2" ? state.form2 : state.form;
    var maxW = o.w * W, maxH = o.h * H;
    var ar = ASPECT[form] || 0.6;
    var h = Math.min(maxH, maxW / ar), w = h * ar;
    var x = o.x * W - w / 2, y = o.y * H - h / 2;
    contactShadow(g, o.x * W, y + h * 0.99, w * 0.7, h * 0.05);
    (FORMS[form] || drawBottle)(g, x, y, w, h);
  }

  /* ---------- headline block ---------- */
  function copy() {
    var en = (document.documentElement.lang || "ar") === "en";
    return {
      head: state.head || (en ? "Product name" : "اسم المنتج"),
      sub: state.sub || (en ? "One short line about it" : "سطر قصير يشرح المنتج")
    };
  }

  function drawBlock(g, W, H) {
    var o = state.objs.block;
    var w = o.w * W, h = o.h * W;
    var x = o.x * W - w / 2, y = o.y * H - h / 2;
    g.save();
    g.shadowColor = "rgba(20,17,15,.12)";
    g.shadowBlur = W * 0.02;
    g.shadowOffsetY = W * 0.006;
    g.fillStyle = state.colour;
    roundRect(g, x, y, w, h, h * 0.18);
    g.fill();
    g.restore();

    /* the canvas is the only thing that draws this text, while typing as well
       as after: the editor is an invisible field that just takes the keys, so
       nothing is ever drawn twice and the text never shifts on commit */
    var c = copy();
    var en = (document.documentElement.lang || "ar") === "en";
    var pad = w * 0.055;
    var head = Math.round(h * 0.4), sub = Math.round(h * 0.21);
    var baseY = y + h * 0.48;
    var subY = baseY + sub * 1.55;
    g.save();
    roundRect(g, x, y, w, h, h * 0.18);
    g.clip();
    g.direction = en ? "ltr" : "rtl";
    g.textAlign = en ? "left" : "right";
    g.textBaseline = "alphabetic";
    var tx = en ? x + pad : x + w - pad;
    g.fillStyle = "#FFFFFF";

    var avail = w - pad * 2;
    function fit(text, size, weight, family) {
      g.font = weight + " " + size + "px " + family;
      var wd = g.measureText(text).width;
      if (wd > avail && wd > 0) size = Math.max(Math.round(size * 0.55), Math.floor(size * avail / wd));
      g.font = weight + " " + size + "px " + family;
      return size;
    }

    g.globalAlpha = state.editing && !state.head ? 0.55 : 1;
    head = fit(c.head, head, "700", '"Tajawal","IBM Plex Sans Arabic",system-ui,sans-serif');
    g.fillText(c.head, tx, baseY);
    var headW = g.measureText(c.head).width;

    g.globalAlpha = state.editing && !state.sub ? 0.55 : 0.82;
    sub = fit(c.sub, sub, "400", '"IBM Plex Sans Arabic","Tajawal",system-ui,sans-serif');
    g.fillText(c.sub, tx, subY);
    var subW = g.measureText(c.sub).width;

    if (state.editing && caretOn) {
      var onSub = state.focusLine === "sub";
      var size = onSub ? sub : head;
      var cy = onSub ? subY : baseY;
      var cw = onSub ? subW : headW;
      var cxp = en ? tx + cw : tx - cw;
      g.globalAlpha = 1;
      g.fillStyle = "rgba(255,255,255,.92)";
      g.fillRect(cxp - Math.max(1, W * 0.0012), cy - size * 0.74, Math.max(2, W * 0.0024), size * 0.92);
    }
    g.restore();
  }

  function drawLogo(g, W) {
    var o = state.objs.logo;
    var size = o.s * W, k = size / 512;
    g.save();
    g.translate(o.x * W, o.y * dims().h);
    g.scale(k, k);
    g.translate(-256, -256);
    g.lineJoin = "round";
    g.lineCap = "round";
    g.fillStyle = state.colour;
    LG.forEach(function (p) { g.fill(new Path2D(p.d)); });
    g.restore();
  }

  function bounds(key, W, H) {
    var o = state.objs[key];
    if (key === "logo") { var s = o.s * W; return { x: o.x * W - s / 2, y: o.y * H - s / 2, w: s, h: s }; }
    if (key === "block") { var bw = o.w * W, bh = o.h * W; return { x: o.x * W - bw / 2, y: o.y * H - bh / 2, w: bw, h: bh }; }
    if (!o) return { x: -1, y: -1, w: 0, h: 0 };
    var pw = o.w * W, ph = o.h * H;
    return { x: o.x * W - pw / 2, y: o.y * H - ph / 2, w: pw, h: ph };
  }

  function drawRing(g, W, H) {
    if (!state.touched || state.editing) return;
    var b = bounds(state.selected, W, H);
    var pad = W * 0.016;
    g.save();
    g.setLineDash([W * 0.011, W * 0.009]);
    g.lineWidth = Math.max(1.5, W * 0.003);
    g.strokeStyle = "rgba(20,17,15,.32)";
    roundRect(g, b.x - pad, b.y - pad, b.w + pad * 2, b.h + pad * 2, W * 0.012);
    g.stroke();
    g.restore();
  }

  function draw() {
    var d = dims(), W = d.w, H = d.h;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W; canvas.height = H;
      canvas.style.aspectRatio = W + " / " + H;
    }
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, W, H);
    drawProduct(ctx, W, H, "product2");
    drawProduct(ctx, W, H, "product");
    drawBlock(ctx, W, H);
    drawLogo(ctx, W);
    drawRing(ctx, W, H);
  }

  /* ---------- strings ---------- */
  function PS() {
    return (window.PAGE_STRINGS && window.PAGE_STRINGS[document.documentElement.lang || "ar"]) || {};
  }
  function t(k, fallback) { var v = PS()[k]; return v == null ? fallback : v; }

  /* ---------- place and drag with one finger ---------- */
  function point(e) {
    var r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  }
  function hit(p) {
    var d = dims(), order = ["logo", "block", "product2", "product"];
    for (var i = 0; i < order.length; i++) {
      var b = bounds(order[i], d.w, d.h);
      var nx = p.x * d.w, ny = p.y * d.h, m = d.w * 0.02;
      if (nx >= b.x - m && nx <= b.x + b.w + m && ny >= b.y - m && ny <= b.y + b.h + m) return order[i];
    }
    return null;
  }

  var drag = null;
  canvas.addEventListener("pointerdown", function (e) {
    e.preventDefault();
    var p = point(e), k = hit(p);
    if (!k) return;
    state.selected = k;
    state.touched = true;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    if (state.editing) closeEditor();
    drag = { key: k, dx: state.objs[k].x - p.x, dy: state.objs[k].y - p.y, x0: p.x, y0: p.y, moved: false };
    syncSize();
    refreshChips();
    draw();
  });
  canvas.addEventListener("pointermove", function (e) {
    if (!drag) return;
    e.preventDefault();
    var p = point(e), o = state.objs[drag.key];
    if (!drag.moved && Math.abs(p.x - drag.x0) + Math.abs(p.y - drag.y0) > 0.012) drag.moved = true;
    o.x = Math.min(0.94, Math.max(0.06, p.x + drag.dx));
    o.y = Math.min(0.94, Math.max(0.06, p.y + drag.dy));
    draw();
  });
  canvas.addEventListener("pointerup", function () {
    if (!drag) return;
    var key = drag.key, wasTap = !drag.moved;
    drag = null;
    if (wasTap && key === "block") openEditor();
  });
  canvas.addEventListener("pointercancel", function () { drag = null; });
  canvas.addEventListener("pointerleave", function () { if (drag) drag = null; });

  /* ---------- typing straight onto the headline block ---------- */
  var editor = document.createElement("div");
  editor.className = "st-edit";
  editor.hidden = true;
  editor.style.display = "none";
  editor.innerHTML = '<input class="st-edit-h" type="text" maxlength="42" autocomplete="off"><input class="st-edit-s" type="text" maxlength="64" autocomplete="off">';
  canvas.parentNode.appendChild(editor);
  var inH = editor.querySelector(".st-edit-h");
  var inS = editor.querySelector(".st-edit-s");

  function placeEditor() {
    var d = dims(), b = bounds("block", d.w, d.h);
    var r = canvas.getBoundingClientRect();
    var k = r.width / d.w;
    var en = (document.documentElement.lang || "ar") === "en";
    editor.style.left = b.x * k + "px";
    editor.style.top = b.y * (r.height / d.h) + "px";
    editor.style.width = b.w * k + "px";
    editor.style.height = b.h * k + "px";
    inH.style.fontSize = Math.round(b.h * 0.4 * k) + "px";
    inH.style.fontWeight = "700";
    inS.style.fontSize = Math.round(b.h * 0.21 * k) + "px";
    editor.style.direction = en ? "ltr" : "rtl";
    inH.style.textAlign = inS.style.textAlign = en ? "left" : "right";
  }
  function openEditor() {
    state.editing = true;
    state.touched = true;
    placeEditor();
    inH.value = state.head;
    inS.value = state.sub;
    var c = copy();
    inH.placeholder = c.head;
    inS.placeholder = c.sub;
    editor.hidden = false;
    editor.style.display = "flex";
    state.focusLine = "head";
    startCaret();
    draw();
    try { inH.focus(); inH.setSelectionRange(inH.value.length, inH.value.length); } catch (e) {}
  }
  function closeEditor() {
    if (!state.editing) return;
    state.editing = false;
    editor.hidden = true;
    editor.style.display = "none";
    stopCaret();
    draw();
  }
  inH.addEventListener("input", function () { state.head = inH.value; state.focusLine = "head"; caretOn = true; draw(); });
  inS.addEventListener("input", function () { state.sub = inS.value; state.focusLine = "sub"; caretOn = true; draw(); });
  inH.addEventListener("focus", function () { state.focusLine = "head"; draw(); });
  inS.addEventListener("focus", function () { state.focusLine = "sub"; draw(); });
  [inH, inS].forEach(function (el) {
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === "Escape") { e.preventDefault(); el.blur(); }
    });
    el.addEventListener("blur", function () {
      setTimeout(function () {
        if (document.activeElement !== inH && document.activeElement !== inS) closeEditor();
      }, 140);
    });
  });

  /* ---------- controls ---------- */
  var shapeRow = document.getElementById("stShape");
  var formRow = document.getElementById("stForms");
  var swatches = document.getElementById("stSwatches");
  var size = document.getElementById("stSize");
  var reset = document.getElementById("stReset");
  var save = document.getElementById("stSave");
  var note = document.querySelector(".st-note");

  var SIZE_RANGE = { product: [24, 62], product2: [18, 50], block: [34, 92], logo: [8, 26] };
  var SIZE_KEY = { product: "w", product2: "w", block: "w", logo: "s" };

  function syncSize() {
    if (!size) return;
    var r = SIZE_RANGE[state.selected], k = SIZE_KEY[state.selected];
    size.min = r[0]; size.max = r[1];
    size.value = Math.round(state.objs[state.selected][k] * 100);
  }

  [["portrait", "طولي"], ["landscape", "عرضي"]].forEach(function (pair) {
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("data-shape", pair[0]);
    b.setAttribute("aria-pressed", state.shape === pair[0] ? "true" : "false");
    b.textContent = t(pair[0], pair[1]);
    b.addEventListener("click", function () {
      state.shape = pair[0];
      [].slice.call(shapeRow.children).forEach(function (x) {
        x.setAttribute("aria-pressed", x.getAttribute("data-shape") === state.shape ? "true" : "false");
      });
      draw();
      if (state.editing) placeEditor();
    });
    shapeRow.appendChild(b);
  });

  /* product chips, drawn with the same vector forms */
  var addChip = null;
  function activeForm() {
    return state.selected === "product2" && state.objs.product2 ? state.form2 : state.form;
  }
  function refreshChips() {
    [].slice.call(formRow.children).forEach(function (x) {
      var f = x.getAttribute("data-form");
      if (f) x.setAttribute("aria-pressed", f === activeForm() ? "true" : "false");
    });
    if (addChip) addChip.setAttribute("aria-pressed", state.objs.product2 ? "true" : "false");
  }
  Object.keys(FORMS).forEach(function (key) {
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("data-form", key);
    b.setAttribute("aria-pressed", key === state.form ? "true" : "false");
    b.setAttribute("aria-label", t(key, key));
    var thumb = document.createElement("canvas");
    thumb.width = 96; thumb.height = 96;
    var g = thumb.getContext("2d");
    g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, 96, 96);
    FORMS[key](g, 8, 6, 80, 84);
    b.appendChild(thumb);
    b.addEventListener("click", function () {
      if (state.selected === "product2" && state.objs.product2) state.form2 = key;
      else state.form = key;
      refreshChips();
      draw();
    });
    formRow.appendChild(b);
  });

  addChip = document.createElement("button");
  addChip.type = "button";
  addChip.className = "st-add";
  addChip.textContent = "+";
  addChip.setAttribute("aria-pressed", "false");
  addChip.setAttribute("aria-label", t("addProduct", "أضف منتج"));
  addChip.addEventListener("click", function () {
    if (state.objs.product2) {
      state.objs.product2 = null;
      if (state.selected === "product2") state.selected = "product";
    } else {
      state.objs.product2 = { x: 0.72, y: 0.66, w: 0.26, h: 0.3 };
      state.selected = "product2";
      state.touched = true;
    }
    syncSize();
    refreshChips();
    draw();
  });
  formRow.appendChild(addChip);

  COLOURS.forEach(function (c, k) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "sw";
    b.style.background = c.hex;
    b.setAttribute("data-sw", c.key);
    b.setAttribute("aria-pressed", k === 1 ? "true" : "false");
    b.setAttribute("aria-label", t(c.key, c.key));
    b.addEventListener("click", function () {
      state.colour = c.hex;
      [].slice.call(swatches.children).forEach(function (x, j) { x.setAttribute("aria-pressed", j === k ? "true" : "false"); });
      draw();
    });
    swatches.appendChild(b);
  });

  if (size) {
    size.addEventListener("input", function () {
      var v = Math.max(+size.min, Math.min(+size.max, Number(size.value)));
      state.objs[state.selected][SIZE_KEY[state.selected]] = v / 100;
      draw();
    });
  }

  if (reset) {
    reset.addEventListener("click", function () {
      state.objs = defaults();
      state.colour = COLOURS[1].hex;
      state.selected = "block";
      state.touched = false;
      state.head = "";
      state.sub = "";
      state.form2 = "can";
      state.editing = false;
      editor.hidden = true;
      refreshChips();
      [].slice.call(swatches.children).forEach(function (x, j) { x.setAttribute("aria-pressed", j === 1 ? "true" : "false"); });
      if (note) note.textContent = t("note", "");
      syncSize();
      draw();
    });
  }

  if (save) {
    save.addEventListener("click", function () {
      try {
        canvas.toBlob(function (blob) {
          if (!blob) { if (note) note.textContent = t("saveFail", ""); return; }
          var a = document.createElement("a");
          a.href = URL.createObjectURL(blob);
          a.download = "DESF-ad.png";
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
        }, "image/png");
      } catch (e) {
        if (note) note.textContent = t("saveFail", "");
      }
    });
  }

  syncSize();
  draw();

  /* the site fonts load after the first paint: redraw once they are in */
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { draw(); });
  }
  window.addEventListener("resize", draw);
})();
