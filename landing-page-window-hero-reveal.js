(function () {
  "use strict";

  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;

  gsap.registerPlugin(ScrollTrigger);

  var hero = document.getElementById("hero-window");
  if (!hero) return;

  var wrap = hero.querySelector(".hero-window-reveal-wrap");
  var frame = hero.querySelector(".hero-window-frame");
  var view = document.getElementById("hero-window-view");
  var windowMotto = document.getElementById("hero-window-motto");
  var mottoLines = hero.querySelectorAll(".hero-motto-line");
  var cta = hero.querySelector(".hero-window-cta");
  var outerContent = hero.querySelectorAll(
    ".hero-motto, .hero-tagline, .hero-typing-wrap, .hero-stats, .hero-window-cta, .hero-scroll-hint"
  );

  if (!wrap || !frame) return;

  /* Initial state: elements ready to be revealed */
  gsap.set(frame, { opacity: 0, scale: 0.92 });
  gsap.set(mottoLines, { opacity: 0, x: function (i) { return i < 2 ? -24 : 24; } });
  if (windowMotto) gsap.set(windowMotto, { opacity: 0, scale: 0.85, xPercent: -50, yPercent: -50 });
  if (cta) gsap.set(cta, { opacity: 0, y: 20 });

  /* Reveal on load */
  function playReveal() {
    var tl = gsap.timeline({ overwrite: true });
    tl.to(frame, {
      opacity: 1,
      scale: 1,
      duration: 1,
      ease: "power2.out",
    });
    tl.to(
      mottoLines,
      {
        opacity: 1,
        x: 0,
        duration: 0.6,
        stagger: 0.06,
        ease: "power2.out",
      },
      "-=0.6"
    );
    if (cta) {
      tl.to(cta, {
        opacity: 1,
        y: 0,
        duration: 0.5,
        ease: "power2.out",
      }, "-=0.3");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", playReveal);
  } else {
    playReveal();
  }

  /* Scroll: pin hero; zoom into window, hide outer content and show only motto inside window */
  if (view) {
    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: hero,
        start: "top top",
        end: "+=200%",
        pin: true,
        scrub: true,
        anticipatePin: 1,
      },
    });
    tl.to(view, {
      scale: 6,
      z: 280,
      transformOrigin: "center center",
      ease: "none",
    }, 0);
    if (outerContent.length) {
      tl.to(outerContent, {
        opacity: 0,
        ease: "none",
        duration: 0.22,
      }, 0);
    }
    if (windowMotto) {
      tl.to(windowMotto, {
        opacity: 1,
        xPercent: -50,
        yPercent: -50,
        ease: "none",
      }, 0.25);
      tl.to(windowMotto, {
        scale: 2 / 6,
        xPercent: -50,
        yPercent: -50,
        ease: "none",
      }, 0);
    }
  }
})();
