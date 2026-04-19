(function () {
  "use strict";

  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;

  gsap.registerPlugin(ScrollTrigger);

  var wrapper = document.querySelector(".cloud-reveal .wrapper");
  var img = document.querySelector(".cloud-reveal .image-container .cloud-reveal-img");
  var bg = document.querySelector(".cloud-reveal .section.cloud-reveal-bg");
  var texts = document.querySelectorAll(".cloud-reveal .cloud-reveal-text");

  if (!wrapper || !img || !bg || !texts.length) return;

  /* Reset text states */
  gsap.set(texts, { opacity: 0, visibility: "hidden" });

  var tl = gsap.timeline({
    scrollTrigger: {
      trigger: wrapper,
      start: "top top",
      end: "+=150%",
      pin: true,
      scrub: true,
      markers: false,
    },
  });

  tl.to(img, {
    scale: 2,
    z: 350,
    transformOrigin: "center center",
    ease: "power1.inOut",
  }).to(
    bg,
    {
      scale: 1.1,
      transformOrigin: "center center",
      ease: "power1.inOut",
    },
    "<"
  );

  /* Show each text block for a portion of the timeline */
  var n = texts.length;
  var step = 1 / n;
  for (var i = 0; i < n; i++) {
    var start = i * step;
    var end = start + step;
    tl.fromTo(
      texts[i],
      { opacity: 0, visibility: "hidden" },
      { opacity: 1, visibility: "visible", duration: 0.001 },
      start
    );
    tl.to(texts[i], { opacity: 0, visibility: "hidden", duration: 0.001 }, end);
  }
})();
