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
  /* ---------- snap (page-transition feel): as soon as you scroll a little way into the
     clip zone, the page takes over and slides the rest of the way with a long ease-out
     (fast start, slow settle). Down → images land under the nav; up → text fully showing.
     Wheel/touch/keys are held for the length of the slide so trackpad momentum can't fight it. */
  var SNAP_MS = 1300, NUDGE = 30;
  var lastY = window.scrollY, anim = null, lockUntil = 0;
  function easeOutExpo(t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); }
  function glideTo(target) {   // target() is re-read every frame (the nav shrinks while we move)
    var from = window.scrollY, t0 = null;
    lockUntil = performance.now() + SNAP_MS + 120;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var k = Math.min(1, (ts - t0) / SNAP_MS);
      window.scrollTo(0, from + (target() - from) * easeOutExpo(k));
      if (k < 1) anim = requestAnimationFrame(step);
      else { anim = null; lastY = window.scrollY; }
    }
    anim = requestAnimationFrame(step);
  }
  function snapZone() {
    var navH = nav ? nav.getBoundingClientRect().height : 0;
    var stick = parseFloat(getComputedStyle(info).top) || 0;
    var coverTop = cover.getBoundingClientRect().top + window.scrollY;
    return { a: coverTop - stick - info.offsetHeight, b: coverTop - navH };
  }
  function hold(e) { if (anim || performance.now() < lockUntil) e.preventDefault(); }
  if (!reduce) {
    window.addEventListener("scroll", function () {
      var y = window.scrollY;
      if (anim || performance.now() < lockUntil) { lastY = y; return; }
      var z = snapZone();
      if (y > lastY && y > z.a + NUDGE && y < z.b - 2) {
        glideTo(function () { return snapZone().b; });
      } else if (y < lastY && y < z.b - NUDGE && y > z.a + 2) {
        glideTo(function () { return snapZone().a; });
      }
      lastY = y;
    }, { passive: true });
    window.addEventListener("wheel", hold, { passive: false });
    window.addEventListener("touchmove", hold, { passive: false });
    window.addEventListener("keydown", function (e) {
      if ((anim || performance.now() < lockUntil) && [32, 33, 34, 35, 36, 38, 40].indexOf(e.keyCode) > -1) e.preventDefault();
    });
  }

  setStick(); update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { setStick(); onScroll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setStick(); update(); });
})();
