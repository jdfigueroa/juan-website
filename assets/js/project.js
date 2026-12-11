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
  setStick(); update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { setStick(); onScroll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setStick(); update(); });
})();
