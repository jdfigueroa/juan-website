/* =====================================================
   Home: scroll animation TEST for the project cards.
   Off unless the URL has ?anim=… :
     ?anim=tilt      cards start tilted back 20° and lie flat as they reach the
                     middle of the screen (Aceternity "Container Scroll Animation")
     ?anim=window    images open like windows from the corner nearest the
                     middle each time they enter (like "Window Grid")
     ?anim=parallax  images drift inside their frames + cards rise in
   With ?anim present, a small switcher appears at the bottom of the screen.
   ===================================================== */
(function () {
  "use strict";
  var MODES = ["none", "tilt", "window", "parallax"];
  var params = new URLSearchParams(location.search);
  if (!params.has("anim")) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var root = document.documentElement;
  var cards = Array.prototype.slice.call(document.querySelectorAll(".work-grid .card"));
  var mode = "none";
  var io = null;
  var ticking = false;

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  /* ---------- scroll-linked modes (tilt, parallax) */
  function update() {
    ticking = false;
    var vh = window.innerHeight;
    cards.forEach(function (c) {
      if (!c.offsetParent) return;
      var frame = c.querySelector(".frame");
      var r = frame.getBoundingClientRect();
      if (mode === "tilt") {
        // values from the reference (Aceternity "Container Scroll"): rotateX 20° → 0,
        // scale 1.05 → 1 (mobile 0.9 → 1), perspective 1000px, linear with scroll.
        // 0 when the frame's top enters at the bottom, 1 when its centre reaches the screen centre
        var start = vh, end = vh / 2 - r.height / 2;
        var p = clamp((start - r.top) / (start - end), 0, 1);
        var mob = root.classList.contains("mobile");
        frame.style.setProperty("--rx", (20 * (1 - p)).toFixed(2) + "deg");
        frame.style.setProperty("--sc", ((mob ? 0.9 : 1.05) + ((mob ? 1 : 1) - (mob ? 0.9 : 1.05)) * p).toFixed(4));
      } else if (mode === "parallax") {
        // -1 (frame below centre) … 1 (above): image moves against the scroll
        var mid = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
        frame.style.setProperty("--py", (clamp(mid, -1, 1) * 7).toFixed(2) + "%");
      }
    });
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }

  function clear() {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    if (io) { io.disconnect(); io = null; }
    cards.forEach(function (c) {
      c.classList.remove("in-view");
      var f = c.querySelector(".frame");
      ["--rx", "--sc", "--py"].forEach(function (p) { f.style.removeProperty(p); });
    });
    MODES.forEach(function (m) { root.classList.remove("anim-" + m); });
  }

  function apply(m) {
    clear();
    mode = MODES.indexOf(m) > -1 ? m : "none";
    if (reduce || mode === "none") { syncUI(); return; }
    root.classList.add("anim-" + mode);
    if (mode === "tilt" || mode === "parallax") {
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      update();
    }
    if (mode === "window" || mode === "parallax") {
      // replays every time a card comes back into view
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting && en.intersectionRatio >= 0.26) en.target.classList.add("in-view");
          else if (!en.isIntersecting) en.target.classList.remove("in-view");
        });
      }, { threshold: [0, 0.26] });
      cards.forEach(function (c) { io.observe(c); });
    }
    syncUI();
  }

  /* ---------- switcher */
  var bar = document.createElement("div");
  bar.className = "anim-switch";
  bar.innerHTML = "<span>Scroll test:</span>" + MODES.map(function (m) {
    return '<button type="button" data-mode="' + m + '">' + m + "</button>";
  }).join("");
  document.body.appendChild(bar);
  bar.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var m = b.getAttribute("data-mode");
    params.set("anim", m);
    history.replaceState(null, "", location.pathname + "?" + params.toString() + location.hash);
    apply(m);
  });
  function syncUI() {
    bar.querySelectorAll("button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-mode") === mode));
    });
  }

  // re-measure when the Commercial / Artwork filter swaps the grid
  document.querySelectorAll(".work-head [data-filter]").forEach(function (b) {
    b.addEventListener("click", function () { setTimeout(function () { apply(mode); }, 0); });
  });

  apply(params.get("anim"));
})();
