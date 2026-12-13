/* How Did I Get Here — image trail that follows the cursor + click to open the film (see hdi.css). */
(function () {
  var play = document.querySelector(".hdi-play");
  if (!play) return;
  var cards = Array.prototype.slice.call(play.querySelectorAll(".hdi-card"));
  var hint = play.querySelector(".hdi-hint");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  var EASE_LEAD = reduce ? 1 : 0.11;   // how fast the front card catches the cursor
  var EASE_TRAIL = reduce ? 1 : 0.16;  // how fast each card catches the one in front of it
  var pos = cards.map(function () { return { x: 0, y: 0 }; });
  var order = cards.map(function (_, i) { return i; }); // order[0] = front card
  var mouse = null;          // last pointer position in viewport coords (null = never moved here)
  var travel = 0, placed = false, running = false, t0 = performance.now();

  function size() { var r = cards[0].getBoundingClientRect(); return { w: r.width, h: r.height }; }

  function target(rect, s) {
    var W = rect.width, H = rect.height, x, y;
    if (mouse && finePointer) {
      x = mouse.x - rect.left; y = mouse.y - rect.top;
    } else {
      // no mouse: drift around the part of the play area that is on screen
      var t = (performance.now() - t0) / 1000, vh = window.innerHeight;
      x = W / 2 + Math.sin(t * 0.55) * W * 0.3;
      y = (vh / 2 - rect.top) + Math.sin(t * 0.8 + 1.3) * vh * 0.16;
      if (reduce) { x = W / 2; y = vh / 2 - rect.top; }
    }
    // keep the whole card inside the play area
    x = Math.max(s.w / 2, Math.min(W - s.w / 2, x));
    y = Math.max(s.h / 2, Math.min(H - s.h / 2, y));
    return { x: x, y: y };
  }

  function bringBackToFront() {
    var back = order.pop();
    pos[back].x = pos[order[0]].x; pos[back].y = pos[order[0]].y;
    order.unshift(back);
    order.forEach(function (ci, k) { cards[ci].style.zIndex = String(cards.length - k); });
  }
  order.forEach(function (ci, k) { cards[ci].style.zIndex = String(cards.length - k); });

  function frame() {
    if (!running) return;
    var rect = play.getBoundingClientRect(), s = size(), tg = target(rect, s);
    if (!placed) { pos.forEach(function (p) { p.x = tg.x; p.y = tg.y; }); placed = true; }
    var lead = pos[order[0]], px = lead.x, py = lead.y;
    lead.x += (tg.x - lead.x) * EASE_LEAD; lead.y += (tg.y - lead.y) * EASE_LEAD;
    travel += Math.hypot(lead.x - px, lead.y - py);
    if (travel > s.w * 0.45 && !reduce) { travel = 0; bringBackToFront(); }
    for (var k = 1; k < order.length; k++) {
      var p = pos[order[k]], q = pos[order[k - 1]];
      p.x += (q.x - p.x) * EASE_TRAIL; p.y += (q.y - p.y) * EASE_TRAIL;
    }
    for (var i = 0; i < cards.length; i++) {
      cards[i].style.transform = "translate3d(" + (pos[i].x - s.w / 2).toFixed(1) + "px," + (pos[i].y - s.h / 2).toFixed(1) + "px,0)";
    }
    if (hint) {
      var f = pos[order[0]];
      hint.style.transform = "translate3d(" + (f.x - s.w / 2).toFixed(1) + "px," + (f.y + s.h / 2 + 12).toFixed(1) + "px,0)";
    }
    requestAnimationFrame(frame);
  }

  // only animate while the play area is on screen
  new IntersectionObserver(function (en) {
    var vis = en[0].isIntersecting;
    if (vis && !running) { running = true; requestAnimationFrame(frame); }
    else if (!vis) running = false;
  }, { rootMargin: "200px 0px" }).observe(play);

  window.addEventListener("pointermove", function (e) {
    if (e.pointerType === "mouse") mouse = { x: e.clientX, y: e.clientY };
  }, { passive: true });

  /* ---------- pop-up with the film ---------- */
  var id = play.getAttribute("data-vimeo");
  var ratio = play.getAttribute("data-ratio") || "1";
  var modal = document.createElement("div");
  modal.className = "hdi-modal";
  modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true"); modal.setAttribute("aria-label", "Film");
  modal.innerHTML = '<button class="hdi-close" type="button">Close ✕</button><div class="hdi-frame" style="aspect-ratio:' + ratio + '"></div>';
  document.body.appendChild(modal);
  var box = modal.querySelector(".hdi-frame");

  function open() {
    box.innerHTML = '<iframe src="https://player.vimeo.com/video/' + id +
      '?autoplay=1&title=0&byline=0&portrait=0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="How Did I Get Here"></iframe>';
    modal.classList.add("open"); document.documentElement.classList.add("hdi-lock");
    modal.querySelector(".hdi-close").focus();
  }
  function close() {
    modal.classList.remove("open"); document.documentElement.classList.remove("hdi-lock");
    setTimeout(function () { if (!modal.classList.contains("open")) box.innerHTML = ""; }, 400); // stops the video
  }
  play.addEventListener("click", open);
  play.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  modal.addEventListener("click", function (e) { if (e.target === modal || e.target.classList.contains("hdi-close")) close(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && modal.classList.contains("open")) close(); });
})();
