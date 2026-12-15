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

  /* ---------- footer landing: when you stop scrolling (going down) with only part of the
     footer showing, glide the rest of the way so the page lands on its last line */
  var foot = document.querySelector(".site-foot");
  var lastY = window.scrollY, dir = 0, idle = null, anim = null;
  function easeInOutCubic(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function stopAnim() { if (anim) { cancelAnimationFrame(anim); anim = null; } }
  function glideTo(y) {
    var from = window.scrollY, dist = y - from, t0 = null;
    var dur = Math.min(900, Math.max(450, Math.abs(dist) * 1.6));
    function step(ts) {
      if (t0 === null) t0 = ts;
      var k = Math.min(1, (ts - t0) / dur);
      window.scrollTo(0, from + dist * easeInOutCubic(k));
      anim = k < 1 ? requestAnimationFrame(step) : null;
    }
    anim = requestAnimationFrame(step);
  }
  if (foot) {
    window.addEventListener("scroll", function () {
      if (anim) return;
      var y = window.scrollY;
      if (y !== lastY) dir = y > lastY ? 1 : -1;
      lastY = y;
      clearTimeout(idle);
      idle = setTimeout(function () {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var left = max - window.scrollY;
        // footer partly in view, less than ~85% of it still hidden, and we were heading down
        if (dir > 0 && left > 2 && left < foot.offsetHeight * 0.85) glideTo(max);
      }, 140);
    }, { passive: true });
    ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (ev) {
      window.addEventListener(ev, stopAnim, { passive: true });
    });
  }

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

/* Card videos (e.g. Uniqlo): muted loops that play only while on screen */
(function () {
  var vids = Array.prototype.slice.call(document.querySelectorAll(".frame video"));
  if (!vids.length || !("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      var v = en.target;
      if (en.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause();
    });
  }, { threshold: 0.01 });
  vids.forEach(function (v) { v.muted = true; io.observe(v); });
})();
