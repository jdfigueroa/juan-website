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
  /* ---------- snap: if you stop scrolling while the images are part-way over the text,
     glide the rest of the way: down → images land right under the nav (text fully covered),
     up → back to the text fully showing. */
  var lastY = window.scrollY, dir = 0, idle = null, anim = null;
  function ease(t) { return t < .5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; } // easeInOutQuart
  function stopAnim() { if (anim) { cancelAnimationFrame(anim); anim = null; } }
  function glideTo(target) {   // target() is re-read every frame (the nav shrinks while we move)
    var from = window.scrollY, t0 = null;
    var dur = Math.min(850, Math.max(450, Math.abs(target() - from) * 1.4));
    function step(ts) {
      if (t0 === null) t0 = ts;
      var k = Math.min(1, (ts - t0) / dur);
      window.scrollTo(0, from + (target() - from) * ease(k));
      anim = k < 1 ? requestAnimationFrame(step) : null;
    }
    anim = requestAnimationFrame(step);
  }
  function snapZone() {
    var navH = nav ? nav.getBoundingClientRect().height : 0;
    var stick = parseFloat(getComputedStyle(info).top) || 0;
    var coverTop = cover.getBoundingClientRect().top + window.scrollY;
    return { a: coverTop - stick - info.offsetHeight, b: coverTop - navH };
  }
  if (!reduce) {
    window.addEventListener("scroll", function () {
      var y = window.scrollY;
      if (anim) { lastY = y; return; }
      if (y !== lastY) dir = y > lastY ? 1 : -1;
      lastY = y;
      clearTimeout(idle);
      idle = setTimeout(function () {
        var z = snapZone(), y = window.scrollY;
        if (y > z.a + 2 && y < z.b - 2) glideTo(function () { var q = snapZone(); return dir > 0 ? q.b : q.a; });
      }, 120);
    }, { passive: true });
    ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (ev) {
      window.addEventListener(ev, stopAnim, { passive: true });
    });
  }

  setStick(); update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { setStick(); onScroll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setStick(); update(); });
})();
