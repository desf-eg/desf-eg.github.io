/* قفل تمرير الصفحة ورا أي طبقة مفتوحة (مشغّل الحلقة، معرض التصاميم، قبل وبعد) */
(function () {
  var y = 0, depth = 0;

  function lock() {
    if (depth++ > 0) return;
    y = window.pageYOffset || document.documentElement.scrollTop || 0;
    var sbw = window.innerWidth - document.documentElement.clientWidth;
    var b = document.body.style;
    b.position = "fixed";
    b.top = -y + "px";
    b.left = "0";
    b.right = "0";
    b.width = "100%";
    b.overflow = "hidden";
    if (sbw > 0) b.paddingRight = sbw + "px";
    document.documentElement.style.overflow = "hidden";
    document.documentElement.classList.add("is-locked");
  }

  function unlock() {
    if (depth === 0) return;
    depth--;
    if (depth > 0) return;
    var b = document.body.style;
    b.position = "";
    b.top = "";
    b.left = "";
    b.right = "";
    b.width = "";
    b.overflow = "";
    b.paddingRight = "";
    document.documentElement.style.overflow = "";
    document.documentElement.classList.remove("is-locked");
    var h = document.documentElement, prev = h.style.scrollBehavior;
    h.style.scrollBehavior = "auto";
    window.scrollTo(0, y);
    h.style.scrollBehavior = prev;
  }

  window.lockPageScroll = lock;
  window.unlockPageScroll = unlock;

  function hook(d) {
    var was = d.open;
    new MutationObserver(function () {
      var now = d.open;
      if (now === was) return;
      was = now;
      if (now) lock(); else unlock();
    }).observe(d, { attributes: true, attributeFilter: ["open"] });
  }
  var ds = document.querySelectorAll("dialog");
  for (var i = 0; i < ds.length; i++) hook(ds[i]);
})();
