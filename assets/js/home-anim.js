/* =====================================================
   Home: project image motion
   - parallax: each image (.pan) drifts inside its frame against the scroll.
     The movement is smoothed (eased toward its target every frame), so it
     glides instead of snapping to the scrollbar. No scaling here: the hover
     zoom lives on the <img> in CSS, so the two never fight.
   - rise-in: cards fade/slide up when they come into view (replays on re-entry).
   Turned off for people who ask their system for reduced motion.
   ===================================================== */
(function () {
  "use strict";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var root = document.documentElement;
  var cards = Array.prototype.slice.call(document.querySelectorAll(".work-grid .card"));
  if (!cards.length) return;
  root.classList.add("motion");

  var RANGE = 0.08;   // max travel = 8% of the frame height each way (the .pan is 9% taller each side)
  var EASE = 0.085;   // 0–1: lower = softer, slower follow
  var items = cards.map(function (c) {
    return { card: c, frame: c.querySelector(".frame"), pan: c.querySelector(".pan"), cur: 0, target: 0 };
  });

  var running = false;
  function measure() {
    var vh = window.innerHeight;
    items.forEach(function (it) {
      if (!it.card.offsetParent) return;
      var r = it.frame.getBoundingClientRect();
      // -1 when the frame is below the screen centre … +1 above it
      var t = (vh / 2 - (r.top + r.height / 2)) / (vh / 2 + r.height / 2);
      t = Math.max(-1, Math.min(1, t));
      it.target = t * RANGE * r.height;
    });
  }
  function frame() {
    var moving = false;
    items.forEach(function (it) {
      var d = it.target - it.cur;
      if (Math.abs(d) > 0.05) { it.cur += d * EASE; moving = true; } else { it.cur = it.target; }
      it.pan.style.setProperty("--py", it.cur.toFixed(2) + "px");
    });
    if (moving) requestAnimationFrame(frame); else running = false;
  }
  function kick() {
    measure();
    if (!running) { running = true; requestAnimationFrame(frame); }
  }
  window.addEventListener("scroll", kick, { passive: true });
  window.addEventListener("resize", kick);
  // start each image already at its resting place
  measure(); items.forEach(function (it) { it.cur = it.target; it.pan.style.setProperty("--py", it.cur.toFixed(2) + "px"); });

  // rise-in
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting && en.intersectionRatio >= 0.15) en.target.classList.add("in-view");
      else if (!en.isIntersecting) en.target.classList.remove("in-view");
    });
  }, { threshold: [0, 0.15] });
  cards.forEach(function (c) { io.observe(c); });

  // the Commercial / Artwork filter swaps which grid is visible
  document.querySelectorAll(".work-head [data-filter]").forEach(function (b) {
    b.addEventListener("click", function () {
      setTimeout(function () {
        measure(); items.forEach(function (it) { it.cur = it.target; });
        kick();
      }, 0);
    });
  });
})();
