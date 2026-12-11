/* Project page: text-module clip.
   The info block is sticky; the gallery (.p-cover, solid background) scrolls up over it.
   --stick = where it pins: just under the nav, or lower if the block is taller than the
   screen, so it is always fully readable before it starts getting covered.
   While it's being covered it drifts up a little and dims, for depth. */
(function () {
  "use strict";
  var info = document.querySelector(".p-info");
  var cover = document.querySelector(".p-cover");
  if (!info || !cover) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nav = document.querySelector(".top-nav");

  function setStick() {
    var navH = nav ? nav.getBoundingClientRect().height : 0;
    var h = info.offsetHeight, vh = window.innerHeight;
    var top = Math.min(navH + 24, vh - h - 24);
    info.style.setProperty("--stick", Math.round(top) + "px");
  }
  var ticking = false;
  function update() {
    ticking = false;
    if (reduce) return;
    var ir = info.getBoundingClientRect(), cr = cover.getBoundingClientRect();
    // 0 = cover not touching yet … 1 = cover has passed the block's top
    var p = (ir.bottom - cr.top) / ir.height;
    p = Math.max(0, Math.min(1, p));
    var e = p * p;
    info.style.opacity = (1 - 0.7 * e).toFixed(3);
    info.style.transform = "translate3d(0," + (-60 * e).toFixed(1) + "px,0)";
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  /* ---------- gallery parallax (slight, like the home page): each image drifts against
     the scroll inside its frame. Up to 7% of the frame height each way; the image is scaled
     1.18 in CSS so the edges never show. Direct (no extra smoothing) since smooth.js
     already eases the scroll itself. */
  var frames = Array.prototype.slice.call(document.querySelectorAll(".pf"));
  var RANGE = 0.07, pTick = false, visible = new Set();
  function parallax() {
    pTick = false;
    var vh = window.innerHeight, list = [], i;
    visible.forEach(function (f) { list.push(f); });
    var rects = list.map(function (f) { return f.getBoundingClientRect(); });   // all reads first…
    for (i = 0; i < list.length; i++) {                                           // …then all writes
      var r = rects[i];
      var t = (vh / 2 - (r.top + r.height / 2)) / (vh / 2 + r.height / 2);
      t = Math.max(-1, Math.min(1, t));
      list[i].firstElementChild.style.transform =
        "translate3d(0," + (t * RANGE * r.height).toFixed(1) + "px,0) scale(1.18)";
    }
  }
  if (!reduce && frames.length) {
    // only images on (or near) the screen are worked on
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) visible.add(en.target); else visible.delete(en.target); });
      parallax();
    }, { rootMargin: "150px 0px" });
    frames.forEach(function (f) { vio.observe(f); });
    window.addEventListener("scroll", function () { if (!pTick) { pTick = true; requestAnimationFrame(parallax); } }, { passive: true });
    window.addEventListener("resize", parallax);
  }
  // smooth.js tells us right after it moves the page, so everything moves in the same frame
  window.addEventListener("smoothscroll", function () { if (!reduce) { update(); parallax(); } });

  setStick(); update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { setStick(); onScroll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setStick(); update(); });
})();
