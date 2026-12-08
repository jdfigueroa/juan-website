/* =====================================================
   Juan David Figueroa — site scripts (no dependencies)
   ===================================================== */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");

  /* ---------- mobile layout switch (matches Cargo's mobile view) */
  var MOBILE_BREAKPOINT = 680;
  function setMobile() {
    root.classList.toggle("mobile", window.innerWidth <= MOBILE_BREAKPOINT);
  }
  setMobile();
  window.addEventListener("resize", setMobile);

  /* ---------- old "#info" links (from when Info was an overlay) go to the Info page */
  if (location.hash === "#info") {
    var infoLink = document.querySelector('a[href$="info.html"]');
    if (infoLink) location.replace(infoLink.href);
  }

  /* ---------- mobile menu */
  var toggle = document.querySelector(".menu-toggle");
  var menu = document.getElementById("mobile-menu");
  function closeMenu() {
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
  }
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = menu.hidden;
      menu.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeMenu();
    });
  }

  /* ---------- footer clock + year */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function tick() {
    var now = new Date();
    document.querySelectorAll(".clock").forEach(function (el) {
      var f = el.getAttribute("data-format") || "{hour}:{minute}";
      el.textContent = f
        .replace("{hour}", pad(now.getHours()))
        .replace("{minute}", pad(now.getMinutes()))
        .replace("{second}", pad(now.getSeconds()))
        .replace("{h12}", String(now.getHours() % 12 || 12))
        .replace("{ampm}", now.getHours() < 12 ? "AM" : "PM");
    });
  }
  tick();
  setInterval(tick, 10000);
  document.querySelectorAll(".year").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- scroll reveal for images */
  var revealables = document.querySelectorAll(".pages .media");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -5% 0px" });
    revealables.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top > window.innerHeight) {
        el.classList.add("reveal");
        io.observe(el);
      }
    });
  }

  /* ---------- home: on touch screens, highlight the thumbnail in the
     middle of the screen (port of your Cargo custom script) */
  var homeThumbs = Array.prototype.slice.call(document.querySelectorAll('.work-grid .card'));
  var coarse = window.matchMedia("(hover: none) and (pointer: coarse)");
  var scheduled = false;
  function updateActive() {
    scheduled = false;
    if (!coarse.matches) {
      homeThumbs.forEach(function (t) { t.classList.remove("is-scroll-active"); });
      return;
    }
    var mid = window.innerHeight / 2, best = null, bestD = Infinity;
    homeThumbs.forEach(function (t) {
      var r = t.getBoundingClientRect();
      if (r.bottom <= 0 || r.top >= window.innerHeight) return;
      var d = Math.abs(r.top + r.height / 2 - mid);
      if (d < bestD) { bestD = d; best = t; }
    });
    homeThumbs.forEach(function (t) { t.classList.toggle("is-scroll-active", t === best); });
  }
  if (homeThumbs.length) {
    var schedule = function () {
      if (!scheduled) { scheduled = true; requestAnimationFrame(updateActive); }
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
  }

  /* ---------- home: nav gets a backing once the page is scrolled */
  var topNav = document.querySelector(".top-nav");
  if (topNav) {
    var navState = function () { topNav.classList.toggle("is-scrolled", window.scrollY > 10); };
    window.addEventListener("scroll", navState, { passive: true });
    navState();
  }

  /* ---------- home: Commercial / Artwork filter (#artwork in the URL opens Artwork) */
  var filterBtns = document.querySelectorAll(".work-head [data-filter]");
  function showCat(cat, push) {
    filterBtns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.filter === cat)); });
    document.querySelectorAll(".work-grid[data-cat]").forEach(function (g) { g.hidden = g.dataset.cat !== cat; });
    var more = document.querySelector(".more-link");
    if (more) more.hidden = cat !== "commercial";
    if (push) history.replaceState(null, "", cat === "artwork" ? "#artwork" : location.pathname + location.search);
    if (typeof schedule === "function") schedule();
  }
  if (filterBtns.length) {
    filterBtns.forEach(function (b) {
      b.addEventListener("click", function () { showCat(b.dataset.filter, true); });
    });
    if (location.hash === "#artwork") showCat("artwork", false);
  }

  /* ---------- home: See More shows the extra commercial projects (and See Less hides them) */
  var moreBtn = document.querySelector(".more-link");
  if (moreBtn) {
    moreBtn.addEventListener("click", function () {
      var open = moreBtn.getAttribute("aria-expanded") !== "true";
      var extras = document.querySelectorAll(".work-grid .card.extra");
      extras.forEach(function (c) { c.hidden = !open; });
      moreBtn.setAttribute("aria-expanded", String(open));
      moreBtn.querySelector("span").textContent = open ? "See Less" : "See More";
      if (!open && moreBtn.getBoundingClientRect().top < 0) moreBtn.scrollIntoView({ block: "center" });
      window.dispatchEvent(new Event("resize"));  // let the parallax measure the new cards
    });
  }

  /* ---------- archive: whole row is clickable (port of your Cargo custom script) */
  document.addEventListener("click", function (e) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var row = e.target.closest('[id="O3471381827"] .cs');
    if (!row || e.target.closest("a")) return;
    var link = row.querySelector(".cu:nth-child(2) a[href]") || row.querySelector("a[href]");
    if (link) link.click();
  });

  /* ---------- marquees: duplicate content for a seamless loop */
  document.querySelectorAll(".marquee-inner").forEach(function (el) {
    el.innerHTML += el.innerHTML;
  });
})();
