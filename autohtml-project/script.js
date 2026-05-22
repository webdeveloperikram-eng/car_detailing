/* ============================================================
   Autovault — interactions & GSAP scroll animations
   ============================================================ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ---------- Sticky header ---------- */
  var header = document.getElementById("header");
  var backToTop = document.getElementById("backToTop");

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("scrolled", y > 60);
    if (backToTop) backToTop.classList.toggle("show", y > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile navigation ---------- */
  var navToggle = document.getElementById("navToggle");
  var navMenu = document.getElementById("navMenu");
  var navClose = document.getElementById("navClose");

  function closeMenu() {
    if (!navMenu) return;
    navMenu.classList.remove("is-open");
    navToggle.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  function openMenu() {
    if (!navMenu) return;
    navMenu.classList.add("is-open");
    navToggle.classList.add("is-open");
    navToggle.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", function () {
      if (navMenu.classList.contains("is-open")) closeMenu();
      else openMenu();
    });
    if (navClose) navClose.addEventListener("click", closeMenu);
    navMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
    document.addEventListener("click", function (e) {
      if (
        navMenu.classList.contains("is-open") &&
        !navMenu.contains(e.target) &&
        !navToggle.contains(e.target)
      ) {
        closeMenu();
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navMenu.classList.contains("is-open")) {
        closeMenu();
      }
    });
  }

  /* ---------- Pricing car-type tabs ---------- */
  var carTabs = document.querySelectorAll(".car-tab");
  carTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      carTabs.forEach(function (t) {
        t.classList.remove("is-active");
      });
      tab.classList.add("is-active");
    });
  });

  /* ---------- Testimonial slider ---------- */
  var track = document.getElementById("testimonialTrack");
  var prevBtn = document.getElementById("prevTestimonial");
  var nextBtn = document.getElementById("nextTestimonial");

  if (track && prevBtn && nextBtn) {
    var slides = track.children.length;
    var index = 0;
    var autoTimer;

    function go(i) {
      index = (i + slides) % slides;
      track.style.transform = "translateX(" + -index * 100 + "%)";
    }
    function startAuto() {
      stopAuto();
      autoTimer = setInterval(function () {
        go(index + 1);
      }, 6000);
    }
    function stopAuto() {
      if (autoTimer) clearInterval(autoTimer);
    }

    prevBtn.addEventListener("click", function () {
      go(index - 1);
      startAuto();
    });
    nextBtn.addEventListener("click", function () {
      go(index + 1);
      startAuto();
    });
    track.addEventListener("mouseenter", stopAuto);
    track.addEventListener("mouseleave", startAuto);
    go(0);
    startAuto();
  }

  /* ---------- Animated stat counters ---------- */
  function animateCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    if (reduceMotion) {
      el.textContent = target.toLocaleString();
      return;
    }
    var start = 0;
    var duration = 1800;
    var startTime = null;
    function step(now) {
      if (!startTime) startTime = now;
      var progress = Math.min((now - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(start + (target - start) * eased).toLocaleString();
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString();
    }
    requestAnimationFrame(step);
  }

  var counters = document.querySelectorAll("[data-count]");
  if (counters.length) {
    var counterObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach(function (c) {
      counterObserver.observe(c);
    });
  }

  /* ---------- Contact form (demo handler) ---------- */
  var form = document.querySelector(".contact-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      if (!btn) return;
      var original = btn.textContent;
      btn.textContent = "Message Sent ✓";
      btn.style.background = "#1f1f25";
      form.reset();
      setTimeout(function () {
        btn.textContent = original;
        btn.style.background = "";
      }, 2600);
    });
  }

  /* ---------- Entrance animations ---------- */
  var animated = document.querySelectorAll("[data-anim]");

  function revealAll() {
    animated.forEach(function (el) {
      el.style.opacity = "1";
      el.style.transform = "none";
    });
  }

  if (reduceMotion || !window.gsap) {
    /* No GSAP (CDN blocked) or user prefers reduced motion: show content */
    revealAll();
    return;
  }

  var gsap = window.gsap;

  if (window.ScrollTrigger) {
    gsap.registerPlugin(window.ScrollTrigger);

    gsap.set(animated, { opacity: 0, y: 44 });

    window.ScrollTrigger.batch("[data-anim]", {
      start: "top 88%",
      onEnter: function (batch) {
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.12,
          overwrite: true,
        });
      },
    });

    /* Hero subtle parallax */
    var heroBg = document.querySelector(".hero__bg");
    if (heroBg) {
      gsap.to(heroBg, {
        yPercent: 18,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }
  } else {
    /* GSAP core loaded but ScrollTrigger missing — simple reveal */
    revealAll();
  }
})();
