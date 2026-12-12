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
    var cr = cover.getBoundingClientRect();
    var vh = window.innerHeight, h = info.offsetHeight;
    var stick = parseFloat(getComputedStyle(info).top) || 0;   // where the text block sits once pinned
    // Dimming starts early — as soon as the images come up from the bottom of the screen — and is
    // done by the time they reach the middle of the pinned text, so it fades before it's covered.
    // (never before the page is scrolled: on short-hero / no-hero pages the images already start high up)
    var start = Math.min(vh * 0.9, cr.top + window.scrollY);   // cover top here → p = 0
    var end = stick + h * 0.5;                   // cover top here → p = 1
    if (start - end < 40) { info.style.opacity = ""; info.style.transform = ""; return; }
    var p = (start - cr.top) / (start - end);
    p = Math.max(0, Math.min(1, p));
    var e = p * p * (3 - 2 * p);                 // smoothstep: soft at both ends
    info.style.opacity = (1 - 0.88 * e).toFixed(3);
    info.style.transform = "translate3d(0," + Math.round(-40 * e) + "px,0)";
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  /* ---------- gallery reveal: each image slides up + fades in once, when ~10% of it is on screen */
  // (the first row is left out: it just slides up with the page over the text)
  var frames = Array.prototype.slice.call(document.querySelectorAll(".p-gallery > .row:not(:first-child) .pf"));
  if (!reduce && frames.length && "IntersectionObserver" in window) {
    document.documentElement.classList.add("reveal");
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        // reveal the whole row at once, so images side by side always start together
        var row = en.target.closest(".row");
        var figs = row ? Array.prototype.slice.call(row.querySelectorAll(".pf")) : [en.target];
        figs.forEach(function (f) { rio.unobserve(f); });
        // wait until every image in the row is downloaded + decoded, so none of them pops in late
        Promise.all(figs.map(function (f) {
          var img = f.querySelector("img");
          if (!img) return true;
          img.loading = "eager";
          return img.decode ? img.decode().catch(function () {}) : true;
        })).then(function () {
          requestAnimationFrame(function () { figs.forEach(function (f) { f.classList.add("in"); }); });
        });
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });
    frames.forEach(function (f) { rio.observe(f); });
  }

  /* ---------- looping videos (.pvid): play only while on screen (saves battery, keeps scrolling smooth) */
  var vids = Array.prototype.slice.call(document.querySelectorAll(".pvid video"));
  if (vids.length && "IntersectionObserver" in window) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.01 });
    vids.forEach(function (v) { v.muted = true; vio.observe(v); });
  }

  setStick(); update();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { setStick(); onScroll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setStick(); update(); });
})();
