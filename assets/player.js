/* ===== مشغّل الحلقات: مشغّل بتاع الموقع، من غير كنترول المتصفح ===== */
(function () {
  var dlg = document.getElementById("epPlayer");
  if (!dlg) return;
  var $ = function (id) { return document.getElementById(id); };
  var vid = $("epVideo"), wrap = $("eppWrap"), poster = $("epPoster");
  var bigPlay = $("epBigPlay"), playBtn = $("epPlay"), timeEl = $("epTime");
  var seek = $("epSeek"), prog = $("epProg"), buf = $("epBuf"), knob = $("epKnob");
  var speedBtn = $("epSpeedBtn"), speedMenu = $("epSpeedMenu");
  var qualBtn = $("epQualBtn"), qualMenu = $("epQualMenu");
  var dlBtn = $("epDlBtn"), dlMenu = $("epDlMenu");
  var fsBtn = $("epFs"), closeBtn = $("epClose"), backBtn = $("epBack"), fwdBtn = $("epFwd");
  var moreBtn = $("epMoreBtn"), moreMenu = $("epMoreMenu");
  var SPEEDS = [0.75, 1, 1.25, 1.5, 2];
  var ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z"/></svg>';
  var ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg>';
  var ICON_FS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6v2.4H6.4V10H4zm10 0h6v6h-2.4V6.4H14zM4 14h2.4v3.6H10V20H4zm13.6 0H20v6h-6v-2.4h3.6z"/></svg>';
  var ICON_EXIT_FS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.4 4v5.4H4V7h2.9V4zM14.6 4H20v3h-3v2.4h-2.4zM4 17h2.9v3h2.5v2H4zm13.1 0H20v5h-5.4v-2h2.5z"/></svg>';
  var ICON_CLOSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.3 5.7 12 12l6.3 6.3-1.4 1.4L10.6 13.4 4.3 19.7 2.9 18.3 9.2 12 2.9 5.7 4.3 4.3l6.3 6.3 6.3-6.3z" transform="translate(2.2 0)"/></svg>';
  var ep = null, quality = "src", dragging = false, lastState = "";

  var AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
  function locDigits(str) {
    return document.documentElement.lang === "ar" ? str.replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; }) : str;
  }
  function fmt(s) {
    if (!isFinite(s) || s < 0) s = 0;
    var m = Math.floor(s / 60), x = Math.floor(s % 60);
    return m + ":" + (x < 10 ? "0" : "") + x;
  }
  function srcFor(q) { return q === "480" ? ep.q480 : q === "360" ? ep.q360 : ep.src; }
  function labelFor(q) { return q === "480" ? T("ep_q480") : q === "360" ? T("ep_q360") : T("ep_q_src"); }

  function closeMenus(except) {
    [[speedMenu, speedBtn], [qualMenu, qualBtn], [dlMenu, dlBtn], [moreMenu, moreBtn]].forEach(function (pair) {
      if (!pair[0] || !pair[1]) return;
      if (pair[0] !== except) { pair[0].hidden = true; pair[1].setAttribute("aria-expanded", "false"); }
    });
  }
  function toggleMenu(menu, btn) {
    var willOpen = menu.hidden;
    closeMenus(willOpen ? menu : null);
    menu.hidden = !willOpen;
    btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
  }

  function paintDur() {
    var el = document.getElementById("epvDur");
    if (el) el.textContent = vid.duration ? locDigits(fmt(vid.duration)) : "";
  }

  function paint() {
    var d = vid.duration || 0, t = vid.currentTime || 0;
    var p = d ? Math.min(100, (t / d) * 100) : 0;
    prog.style.width = p + "%";
    knob.style.left = "calc(" + p + "% - 6px)";
    var b = 0;
    try { if (vid.buffered && vid.buffered.length) b = (vid.buffered.end(vid.buffered.length - 1) / d) * 100; } catch (e) {}
    buf.style.width = Math.min(100, b) + "%";
    seek.setAttribute("aria-valuenow", Math.round(p));
    seek.setAttribute("aria-valuetext", fmt(t) + " / " + fmt(d));
    timeEl.textContent = fmt(t) + " / " + fmt(d);
    var playing = !vid.paused && !vid.ended;
    var state = playing ? "pause" : "play";
    if (state !== lastState) {
      lastState = state;
      playBtn.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
      playBtn.dataset.state = state;
      playBtn.setAttribute("aria-label", T(playing ? "ep_pause" : "ep_play"));
      bigPlay.setAttribute("aria-label", T(playing ? "ep_pause" : "ep_play"));
    }
    bigPlay.hidden = playing;
    poster.classList.toggle("hide", playing || t > 0.15);
  }

  function togglePlay() {
    if (vid.paused || vid.ended) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); }
    else vid.pause();
  }
  function skip(sec) {
    if (!vid.duration) return;
    vid.currentTime = Math.max(0, Math.min(vid.duration, vid.currentTime + sec));
    paint();
  }
  function seekTo(clientX) {
    var r = seek.getBoundingClientRect();
    if (!r.width || !vid.duration) return;
    var ratio = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    vid.currentTime = ratio * vid.duration;
    paint();
  }

  function buildSpeedMenu() {
    speedMenu.textContent = "";
    SPEEDS.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = s + "×";
      if (Math.abs(vid.playbackRate - s) < 0.001) b.className = "on";
      b.addEventListener("click", function () {
        vid.playbackRate = s;
        speedBtn.textContent = s + "×";
        closeMenus(null);
        buildSpeedMenu();
      });
      speedMenu.appendChild(b);
    });
  }
  function buildQualMenu() {
    qualMenu.textContent = "";
    ["src", "480", "360"].forEach(function (q) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = labelFor(q);
      if (q === quality) b.className = "on";
      b.addEventListener("click", function () { setQuality(q); closeMenus(null); });
      qualMenu.appendChild(b);
    });
  }
  function buildDlMenu() {
    dlMenu.textContent = "";
    [["src", "576p"], ["480", "480p"], ["360", "360p"]].forEach(function (row) {
      var a = document.createElement("a");
      a.href = srcFor(row[0]);
      a.download = (ep.dl || "DESF-episode") + "-" + row[1] + ".mp4";
      a.textContent = labelFor(row[0]);
      dlMenu.appendChild(a);
    });
  }

  function buildList(current) {
    var body = $("epListBody");
    if (!body) return;
    body.textContent = "";
    var cards = document.querySelectorAll(".ep[data-src]");
    cards.forEach(function (card) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "epp-row-item" + (card === current ? " on" : "");
      if (card === current) b.setAttribute("aria-current", "true");
      var n = document.createElement("span");
      n.className = "n";
      var num = ((card.querySelector(".ep-num") || {}).textContent || "").match(/\d+/);
      n.textContent = num ? num[0] : "";
      var t = document.createElement("span");
      t.className = "t";
      t.textContent = (card.querySelector("strong") || {}).textContent || "";
      var d = document.createElement("span");
      d.className = "d";
      d.textContent = (card.querySelector(".ep-dur") || {}).textContent || "";
      b.appendChild(n); b.appendChild(t); b.appendChild(d);
      b.addEventListener("click", function () { if (card !== current) open(card); });
      body.appendChild(b);
    });
    var cnt = $("epListCount");
    if (cnt) cnt.textContent = locDigits(String(cards.length));
    var on = body.querySelector(".on");
    if (on && on.scrollIntoView) { try { on.scrollIntoView({ block: "nearest" }); } catch (e) {} }
  }

  function buildMoreMenu() {
    if (!moreMenu) return;
    moreMenu.textContent = "";
    var group = function (key) {
      var g = document.createElement("div");
      g.className = "epp-mgroup";
      g.textContent = T(key);
      moreMenu.appendChild(g);
      var wrap = document.createElement("div");
      wrap.className = "epp-mchips";
      moreMenu.appendChild(wrap);
      return wrap;
    };
    var sp = group("ep_speed");
    SPEEDS.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = s + "×";
      if (Math.abs(vid.playbackRate - s) < 0.001) b.className = "on";
      b.addEventListener("click", function () {
        vid.playbackRate = s;
        speedBtn.textContent = s + "×";
        closeMenus(null);
      });
      sp.appendChild(b);
    });
    var qs = group("ep_quality");
    ["src", "480", "360"].forEach(function (q) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = labelFor(q);
      if (q === quality) b.className = "on";
      b.addEventListener("click", function () { setQuality(q); closeMenus(null); });
      qs.appendChild(b);
    });
    var ds = group("ep_download");
    [["src", "576p"], ["480", "480p"], ["360", "360p"]].forEach(function (row) {
      var a = document.createElement("a");
      a.href = srcFor(row[0]);
      a.download = (ep.dl || "DESF-episode") + "-" + row[1] + ".mp4";
      a.textContent = labelFor(row[0]);
      ds.appendChild(a);
    });
    var extra = document.createElement("div");
    extra.className = "epp-mchips epp-mchips-last";
    var fs = document.createElement("button");
    fs.type = "button";
    fs.textContent = T("ep_fs");
    fs.addEventListener("click", function () { closeMenus(null); toggleFs(); });
    extra.appendChild(fs);
    moreMenu.appendChild(extra);
  }

  function setQuality(q) {
    if (q === quality) return;
    var t = vid.currentTime, wasPlaying = !vid.paused && !vid.ended;
    quality = q;
    qualBtn.textContent = q === "src" ? "576p" : q + "p";
    buildQualMenu();
    var restore = function () {
      vid.removeEventListener("loadedmetadata", restore);
      if (t) { try { vid.currentTime = Math.min(t, (vid.duration || t) - 0.2); } catch (e) {} }
      if (wasPlaying) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); }
      paint();
    };
    vid.addEventListener("loadedmetadata", restore);
    vid.setAttribute("src", srcFor(q));
    vid.load();
    paint();
  }

  function toggleFs() {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      return;
    }
    if (wrap.requestFullscreen) { var p = wrap.requestFullscreen(); if (p && p.catch) p.catch(function () {}); }
    else if (wrap.webkitRequestFullscreen) wrap.webkitRequestFullscreen();
    else if (vid.webkitEnterFullscreen) vid.webkitEnterFullscreen();
  }

  function open(card) {
    ep = {
      src: card.dataset.src, q480: card.dataset.q480, q360: card.dataset.q360,
      poster: card.dataset.poster, dl: (card.dataset.dl || "DESF-episode").replace(/\.mp4$/i, ""), title: card.dataset.t
    };
    quality = "src";
    poster.src = ep.poster || "";
    poster.classList.remove("hide");
    $("epvTitle").textContent = T(ep.title);
    vid.playbackRate = 1;
    speedBtn.textContent = "1×";
    qualBtn.textContent = "576p";
    speedBtn.setAttribute("aria-label", T("ep_speed"));
    qualBtn.setAttribute("aria-label", T("ep_quality"));
    dlBtn.textContent = T("ep_download");
    dlBtn.setAttribute("aria-label", T("ep_download"));
    seek.setAttribute("aria-label", T("ep_seek"));
    backBtn.setAttribute("aria-label", T("ep_back"));
    fwdBtn.setAttribute("aria-label", T("ep_fwd"));
    closeBtn.setAttribute("aria-label", T("ep_close"));
    if (moreBtn) moreBtn.setAttribute("aria-label", T("ep_more"));
    buildSpeedMenu();
    buildQualMenu();
    buildDlMenu();
    lastState = "";
    vid.setAttribute("src", ep.src);
    vid.load();
    if (!dlg.open) dlg.showModal();
    buildList(card);
    paint();
    var p = vid.play(); if (p && p.catch) p.catch(function () {});
  }
  function close() {
    vid.pause();
    vid.removeAttribute("src");
    vid.load();
    closeMenus(null);
    if (dlg.open) dlg.close();
  }

  document.querySelectorAll(".ep").forEach(function (card) {
    card.addEventListener("click", function () { open(card); });
  });
  if (bigPlay) bigPlay.addEventListener("click", togglePlay);
  if (playBtn) playBtn.addEventListener("click", togglePlay);
  if (backBtn) backBtn.addEventListener("click", function () { skip(-10); });
  if (fwdBtn) fwdBtn.addEventListener("click", function () { skip(10); });
  if (fsBtn) fsBtn.addEventListener("click", toggleFs);
  if (closeBtn) closeBtn.addEventListener("click", close);
  speedBtn.addEventListener("click", function () { buildSpeedMenu(); toggleMenu(speedMenu, speedBtn); });
  qualBtn.addEventListener("click", function () { buildQualMenu(); toggleMenu(qualMenu, qualBtn); });
  dlBtn.addEventListener("click", function () { buildDlMenu(); toggleMenu(dlMenu, dlBtn); });
  if (moreBtn) moreBtn.addEventListener("click", function () {
    buildMoreMenu();
    var dr = dlg.getBoundingClientRect(), br = moreBtn.getBoundingClientRect();
    var avail = Math.round(dr.bottom - br.bottom - 16);
    moreMenu.style.maxHeight = Math.max(190, avail) + "px";
    toggleMenu(moreMenu, moreBtn);
  });

  seek.addEventListener("pointerdown", function (e) {
    dragging = true;
    try { seek.setPointerCapture(e.pointerId); } catch (err) {}
    seekTo(e.clientX);
  });
  seek.addEventListener("pointermove", function (e) { if (dragging) seekTo(e.clientX); });
  seek.addEventListener("pointerup", function () { dragging = false; });
  seek.addEventListener("pointercancel", function () { dragging = false; });

  vid.addEventListener("timeupdate", paint);
  vid.addEventListener("progress", paint);
  vid.addEventListener("loadedmetadata", function () { paint(); paintDur(); });
  vid.addEventListener("durationchange", function () { paint(); paintDur(); });
  vid.addEventListener("play", paint);
  vid.addEventListener("pause", paint);
  vid.addEventListener("ended", function () { paint(); closeMenus(null); });
  vid.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  vid.addEventListener("click", togglePlay);

  document.addEventListener("fullscreenchange", function () {
    var on = !!(document.fullscreenElement || document.webkitFullscreenElement);
    fsBtn.innerHTML = on ? ICON_EXIT_FS : ICON_FS;
    fsBtn.setAttribute("aria-pressed", on ? "true" : "false");
  });
  fsBtn.innerHTML = ICON_FS;
  closeBtn.innerHTML = ICON_CLOSE;
  playBtn.innerHTML = ICON_PLAY;

  document.addEventListener("click", function (e) {
    if (!e.target.closest || !e.target.closest(".epp-menu-wrap")) closeMenus(null);
  });

  dlg.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { e.preventDefault(); skip(-10); }
    else if (e.key === "ArrowRight") { e.preventDefault(); skip(10); }
    else if (e.key === " " || e.key === "k") { e.preventDefault(); togglePlay(); }
    else if (e.key === "f") { e.preventDefault(); toggleFs(); }
    else if (e.key === "Escape") { closeMenus(null); }
  });
  seek.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { e.preventDefault(); skip(-10); }
    if (e.key === "ArrowRight") { e.preventDefault(); skip(10); }
  });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
  dlg.addEventListener("close", function () { vid.pause(); closeMenus(null); });
})();
