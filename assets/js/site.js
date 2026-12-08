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

  /* ---------- home: All / Commercial / Artwork filter + See More
     One .work-grid holds every card (data-cat="commercial|artwork", .extra = behind See More).
     layout() shows the right cards and marks the left one of each row (.is-left draws the
     row rule and the middle divider; .is-solo = alone in the last row, no divider).
     #commercial / #artwork in the URL open that filter. */
  var filterBtns = document.querySelectorAll(".work-head [data-filter]");
  var gridCards = Array.prototype.slice.call(document.querySelectorAll(".work-grid .card"));
  var moreBtn = document.querySelector(".more-link");
  var homeState = { cat: "all", more: false };
  function layout() {
    var shown = [];
    gridCards.forEach(function (c) {
      var vis = (homeState.cat === "all" || c.dataset.cat === homeState.cat) &&
                (!c.classList.contains("extra") || homeState.more);
      c.hidden = !vis;
      c.classList.remove("is-left", "is-solo");
      if (vis) shown.push(c);
    });
    shown.forEach(function (c, i) {
      if (i % 2 === 0) { c.classList.add("is-left"); if (i === shown.length - 1) c.classList.add("is-solo"); }
    });
    filterBtns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.filter === homeState.cat)); });
    if (moreBtn) {
      var hasExtra = gridCards.some(function (c) {
        return c.classList.contains("extra") && (homeState.cat === "all" || c.dataset.cat === homeState.cat);
      });
      moreBtn.hidden = !hasExtra;
      moreBtn.setAttribute("aria-expanded", String(homeState.more));
      moreBtn.querySelector("span").textContent = homeState.more ? "See Less" : "See More";
    }
    window.dispatchEvent(new Event("resize"));  // let the parallax / highlight re-measure
  }
  if (gridCards.length) {
    filterBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        homeState.cat = b.dataset.filter;
        history.replaceState(null, "", homeState.cat === "all" ? location.pathname + location.search : "#" + homeState.cat);
        layout();
      });
    });
    if (moreBtn) {
      moreBtn.addEventListener("click", function () {
        homeState.more = !homeState.more;
        layout();
        if (!homeState.more && moreBtn.getBoundingClientRect().top < 0) moreBtn.scrollIntoView({ block: "center" });
      });
    }
    var h = location.hash.slice(1);
    if (h === "commercial" || h === "artwork") homeState.cat = h;
    layout();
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
