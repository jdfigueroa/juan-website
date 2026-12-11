/* =====================================================
   Smooth (eased) scrolling, like a24films.com: the mouse wheel / trackpad sets a target
   and the page glides toward it every frame. No snapping — it lands wherever you stop.
   Touch screens keep their own native scrolling. Keyboard, scrollbar and links still work
   (the target re-syncs whenever the page is scrolled some other way).
   Off for people who ask their system for reduced motion.
   ===================================================== */
(function () {
  "use strict";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var LERP = 0.085;          // 0–1 per frame: lower = longer, softer glide
  var target = window.scrollY, current = target, running = false, ours = false;

  function max() { return document.documentElement.scrollHeight - window.innerHeight; }
  function frame() {
    current += (target - current) * LERP;
    if (Math.abs(target - current) < 0.4) current = target;
    ours = true;
    window.scrollTo(0, current);
    // let scroll-linked effects update in this same frame (no one-frame lag = no jitter)
    window.dispatchEvent(new Event("smoothscroll"));
    if (current !== target) requestAnimationFrame(frame); else running = false;
  }
  window.addEventListener("wheel", function (e) {
    if (e.ctrlKey || e.defaultPrevented) return;            // pinch-zoom, or someone else handled it
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;    // sideways swipes stay native
    e.preventDefault();
    var d = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
    if (!running) { target = current = window.scrollY; }
    target = Math.max(0, Math.min(max(), target + d));
    if (!running) { running = true; requestAnimationFrame(frame); }
  }, { passive: false });
  window.addEventListener("scroll", function () {
    if (ours) { ours = false; return; }
    if (!running) target = current = window.scrollY;        // keys, scrollbar, anchors, touch
  }, { passive: true });
  window.addEventListener("resize", function () { target = Math.min(target, max()); });
})();
