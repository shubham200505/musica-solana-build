(function () {
  "use strict";

  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;

  gsap.registerPlugin(ScrollTrigger);

  var hero = document.getElementById("hero-window");
  if (!hero) return;

  var wrap = hero.querySelector(".hero-window-reveal-wrap");
  var frame = hero.querySelector(".hero-window-frame");
  var mottoLines = hero.querySelectorAll(".hero-motto-line");
  var cta = hero.querySelector(".hero-window-cta");

  if (!wrap || !frame) return;

  /* Initial state: elements ready to be revealed */
  gsap.set(frame, { opacity: 0, scale: 0.92 });
  gsap.set(mottoLines, { opacity: 0, x: function (i) { return i < 2 ? -24 : 24; } });
  if (cta) gsap.set(cta, { opacity: 0, y: 24 });

  /* Scroll-triggered reveal: when hero is at top of viewport (e.g. on load), animate in */
  var tl = gsap.timeline({
    scrollTrigger: {
      trigger: hero,
      start: "top top",
      end: "top 20%",
      toggleActions: "play none none none",
    },
  });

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
      duration: 0.7,
      stagger: 0.08,
      ease: "power2.out",
    },
    "-=0.6"
  );

  if (cta) {
    tl.to(
      cta,
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: "power2.out",
      },
      "-=0.3"
    );
  }
})();
