/* How Did I Get Here — image trail that follows the cursor + click to open the film (see hdi.css). */
(function () {
  var play = document.querySelector(".hdi-play");
  if (!play) return;
  var cards = Array.prototype.slice.call(play.querySelectorAll(".hdi-card"));
  var hint = play.querySelector(".hdi-hint");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  var EASE_LEAD = reduce ? 1 : 0.11;   // how fast the front card catches the cursor
  var EASE_TRAIL = reduce ? 1 : 0.1;   // how fast each card catches the one in front (lower = longer trail)
  var GAP = 0.5;                       // the back image jumps to the front every GAP image-widths of travel
  var pos = cards.map(function () { return { x: 0, y: 0 }; });
  var order = cards.map(function (_, i) { return i; }); // order[0] = front card
  var mouse = null;          // last pointer position in viewport coords (null = never moved here)
  var travel = 0, placed = false, running = false, t0 = performance.now();

  function size() { var r = cards[0].getBoundingClientRect(); return { w: r.width, h: r.height }; }

  // positions are kept in screen coordinates, so the trail stays on screen and travels down the page as you scroll
  function target(rect) {
    var W = rect.width, x, y, vh = window.innerHeight;
    if (mouse && finePointer) {
      x = mouse.x - rect.left; y = mouse.y;
    } else {
      // no mouse: drift around the screen on its own
      var t = (performance.now() - t0) / 1000;
      x = W / 2 + Math.sin(t * 0.55) * W * 0.3;
      y = vh / 2 + Math.sin(t * 0.8 + 1.3) * vh * 0.2;
      if (reduce) { x = W / 2; y = vh / 2; }
    }
    return { x: x, y: y };
  }
  // screen position -> position inside the play area, keeping the whole card inside it
  function toLocal(p, rect, s) {
    return {
      x: Math.max(s.w / 2, Math.min(rect.width - s.w / 2, p.x)),
      y: Math.max(s.h / 2, Math.min(rect.height - s.h / 2, p.y - rect.top))
    };
  }

  function bringBackToFront() {
    // the card at the back jumps to the front (to the lead card's place), so the images keep cycling
    var back = order.pop();
    pos[back].x = pos[order[0]].x; pos[back].y = pos[order[0]].y;
    order.unshift(back);
    order.forEach(function (ci, k) { cards[ci].style.zIndex = String(cards.length - k); });
  }
  order.forEach(function (ci, k) { cards[ci].style.zIndex = String(cards.length - k); });

  function frame() {
    if (!running) return;
    var rect = play.getBoundingClientRect(), s = size(), tg = target(rect);
    if (!placed) {
      // start as a short diagonal fan so the stack reads as a trail straight away
      order.forEach(function (ci, k) { pos[ci].x = tg.x - k * s.w * GAP * 0.7; pos[ci].y = tg.y - k * s.w * GAP * 0.35; });
      placed = true;
    }
    var lead = pos[order[0]], px = lead.x, py = lead.y;
    lead.x += (tg.x - lead.x) * EASE_LEAD; lead.y += (tg.y - lead.y) * EASE_LEAD;
    travel += Math.hypot(lead.x - px, lead.y - py);
    if (travel > s.w * GAP && !reduce) { travel = 0; bringBackToFront(); }
    // every other card eases toward the one in front of it: the trail stretches out while you move
    // and gathers back into a stack when you stop
    for (var k = 1; k < order.length; k++) {
      var p = pos[order[k]], q = pos[order[k - 1]];
      p.x += (q.x - p.x) * EASE_TRAIL; p.y += (q.y - p.y) * EASE_TRAIL;
    }
    for (var i = 0; i < cards.length; i++) {
      var l = toLocal(pos[i], rect, s);
      cards[i].style.transform = "translate3d(" + (l.x - s.w / 2).toFixed(1) + "px," + (l.y - s.h / 2).toFixed(1) + "px,0)";
    }
    if (hint) {
      var f = toLocal(pos[order[0]], rect, s);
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
