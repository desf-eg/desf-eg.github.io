/* DESF studio handoff — turns the design on the canvas into an order.
   One tap does three things: it saves the PNG with the order reference in the
   file name, it sends the order to the same inbox as the order page, and it
   offers the WhatsApp message that carries the reference and the settings.
   The image itself is not attached on the free Web3Forms plan; the visitor
   sends it from their own WhatsApp, which is why the last line of that
   message tells them to attach the picture they just saved. */
(function () {
  "use strict";
  var btn = document.getElementById("stOrder");
  if (!btn) return;
  var view = document.getElementById("stOrderView");
  var api = window.DESF_STUDIO;

  var S = {
    ar: {
      label: "اطلب من DESF",
      subject: "طلب استوديو",
      sending: "بنجهّز التصميم وبنبعت الطلب…",
      okTitle: "الطلب وصلني",
      okLead: "التصميم اتنزّل على جهازك. ابعتهولي على واتساب بالمرجع اللي تحت، وأنا برد عليك في يوم.",
      badTitle: "الطلب ما اتبعتش",
      badLead: "التصميم اتنزّل على جهازك، لكن الطلب ما وصلش. ابعتهولي على واتساب وأنا هرد عليك في يوم.",
      unkTitle: "مش متأكد إن الطلب وصل",
      unkLead: "الاتصال قطع قبل ما يرجعلنا رد. التصميم اتنزّل على جهازك — ابعتهولي على واتساب وأنا أتأكد لك.",
      refLabel: "مرجع الطلب",
      keep: "احتفظ بالمرجع، واذكره لو راسلتني عن الطلب.",
      wa: "ابعت التصميم على واتساب",
      again: "جرّب تاني",
      mail: "إيميل",
      title: "طلب استوديو",
      size: "المقاس",
      waLine: "ارفق الصورة اللي نزّلتها دلوقتي.",
      fail: "مش قادر أجهّز التصميم. جرّب تنزّله وتكلمني على واتساب."
    },
    en: {
      label: "Order this from DESF",
      subject: "Studio order",
      sending: "Preparing the design and sending the order…",
      okTitle: "Your order reached me",
      okLead: "The design saved to your device. Send it to me on WhatsApp with the reference below and I reply within a day.",
      badTitle: "The order did not send",
      badLead: "The design saved to your device, but the order did not reach me. Send it on WhatsApp and I reply within a day.",
      unkTitle: "Not sure the order arrived",
      unkLead: "The connection dropped before we got an answer. The design saved to your device - send it on WhatsApp and I will check.",
      refLabel: "Order reference",
      keep: "Keep the reference and quote it if you write to me about the order.",
      wa: "Send the design on WhatsApp",
      again: "Try again",
      mail: "Email",
      title: "Studio order",
      size: "Size",
      waLine: "Attach the picture you just saved.",
      fail: "Could not prepare the design. Try the download and message me on WhatsApp."
    }
  };
  var lang = function () { return document.documentElement.lang === "en" ? "en" : "ar"; };
  var L = function () { return S[lang()]; };

  var REF_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  function newRef() {
    var out = "DESF-", i, a;
    if (window.crypto && crypto.getRandomValues) {
      a = new Uint8Array(4);
      crypto.getRandomValues(a);
      for (i = 0; i < 4; i++) out += REF_CHARS.charAt(a[i] % REF_CHARS.length);
    } else {
      for (i = 0; i < 4; i++) out += REF_CHARS.charAt(Math.floor(Math.random() * REF_CHARS.length));
    }
    return out;
  }

  function clip(s, n) {
    s = String(s == null ? "" : s).replace(/\s+/g, " ").trim();
    return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, "") + "\u2026" : s;
  }

  function waHref(ref, rows) {
    var l = L(), head = l.title + " \u2014 " + ref, parts = [head];
    rows.forEach(function (r) { parts.push(clip(r[0], 24) + ": " + clip(r[1], 60)); });
    parts.push(l.waLine);
    var msg = parts.join("\n");
    while (encodeURIComponent(msg).length > 1900 && parts.length > 3) {
      parts.splice(parts.length - 2, 1);
      msg = parts.join("\n");
    }
    return "https://wa.me/" + (typeof SITE !== "undefined" ? SITE.phone : "") + "?text=" + encodeURIComponent(msg);
  }

  function clear() { if (view) { view.hidden = true; view.innerHTML = ""; view.setAttribute("data-state", ""); } }

  var last = null;
  function render(state, ref, rows) {
    if (!view) return;
    last = { state: state, ref: ref, rows: rows || [] };
    var l = L();
    var title = state === "ok" ? l.okTitle : state === "unk" ? l.unkTitle : state === "bad" ? l.badTitle : l.sending;
    var lead = state === "ok" ? l.okLead : state === "unk" ? l.unkLead : state === "bad" ? l.badLead : "";
    var html = '<p class="sto-title">' + title + "</p>";
    if (lead) html += '<p class="sto-lead">' + lead + "</p>";
    if (state === "sending") html += '<span class="sto-dots" aria-hidden="true"><i></i><i></i><i></i></span>';
    if (state !== "sending") {
      html += '<p class="sto-ref"><span>' + l.refLabel + "</span> <b dir=\"ltr\">" + ref + "</b></p>";
      if (state === "ok") html += '<p class="sto-keep">' + l.keep + "</p>";
      html += '<div class="sto-act">';
      html += '<a class="btn btn--brand" id="stOrderWa" href="' + waHref(ref, rows || []) + '" target="_blank" rel="noopener">' + l.wa + "</a>";
      if (state !== "ok") html += '<button class="btn btn--ghost" type="button" id="stOrderAgain">' + l.again + "</button>";
      if (state !== "ok") html += '<a class="btn btn--ghost" href="mailto:' + (typeof SITE !== "undefined" ? SITE.email : "") + '">' + l.mail + "</a>";
      html += "</div>";
    }
    view.innerHTML = html;
    view.setAttribute("data-state", state);
    view.hidden = false;
    var again = document.getElementById("stOrderAgain");
    if (again) again.addEventListener("click", function () { clear(); });
    try { view.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (e) { view.scrollIntoView(); }
  }

  function submit(ref, dims, rows) {
    var W3 = (typeof SITE !== "undefined" && typeof SITE.web3formsKey === "string") ? SITE.web3formsKey : "";
    var endpoint = W3 ? "https://api.web3forms.com/submit" : (typeof SITE !== "undefined" ? SITE.formEndpoint : "");
    var settings = rows.map(function (r) { return r[0] + ": " + r[1]; }).join("\n");
    var subject = L().subject + " \u00b7 " + ref;
    var project = api && api.snapshot ? api.snapshot() : null;
    var withImage = !!(typeof SITE !== "undefined" && SITE.studioAttachments);
    var body, headers = { Accept: "application/json" };

    if (withImage) {
      /* Web3Forms Pro only: the same field name the docs use for uploads */
      body = new FormData();
      body.append("access_key", W3);
      body.append("subject", subject);
      body.append("from_name", "DESF");
      body.append("reference", ref);
      body.append("size", dims.w + " \u00d7 " + dims.h);
      body.append("settings", settings);
      body.append("project", JSON.stringify(project));
    } else {
      var payload = {
        access_key: W3,
        subject: subject,
        from_name: "DESF",
        reference: ref,
        size: dims.w + " \u00d7 " + dims.h,
        settings: settings,
        project: JSON.stringify(project)
      };
      body = JSON.stringify(payload);
      headers["Content-Type"] = "application/json";
    }

    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) { try { ctrl.abort(); } catch (e) {} } }, 60000);
    return fetch(endpoint, { method: "POST", headers: headers, body: body, signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) {
          var sent = r.ok && d && (d.success === true || d.success === "true");
          clearTimeout(timer);
          if (sent) return "ok";
          return "bad";
        });
      })
      .catch(function () {
        clearTimeout(timer);
        return navigator.onLine === false ? "bad" : "unk";
      });
  }

  var busy = false;
  function order() {
    if (busy) return;
    if (!api || typeof api.exportPNG !== "function") { render("bad", newRef(), []); return; }
    busy = true;
    btn.disabled = true;
    var ref = newRef();
    render("sending", ref, []);
    api.exportPNG(function (blob, d) {
      if (!blob) {
        busy = false; btn.disabled = false;
        render("bad", ref, []);
        return;
      }
      api.savePNG(blob, d, "DESF-" + ref.slice(5) + "-" + d.w + "x" + d.h + ".png");
      var rows = api.summary ? api.summary() : [];
      submit(ref, d, rows).then(function (state) {
        busy = false; btn.disabled = false;
        render(state, ref, rows);
      });
    });
  }

  function label() { btn.textContent = L().label; }
  label();
  btn.addEventListener("click", order);
  var lb = document.getElementById("langBtn");
  if (lb) lb.addEventListener("click", function () {
    setTimeout(function () {
      label();
      if (last && view && !view.hidden) render(last.state, last.ref, last.rows);
    }, 60);
  });
})();
