/**
 * Vanilla JS effects for landing page:
 * - Typing animation (hero)
 * - Number ticker (hero stats + inline in bento)
 * - Scroll-based velocity (velocity section)
 */
(function () {
  "use strict";

  var TYPING_SPEED = 90;
  var TYPING_PAUSE = 1200;
  var TYPING_DELETE = 45;
  var TICKER_DURATION = 1500;
  var VELOCITY_BASE_PX = 0.4;
  var VELOCITY_SCROLL_MULTIPLIER = 0.012;

  // ----- Typing animation -----
  function initTyping() {
    var el = document.getElementById("hero-typing");
    if (!el) return;
    var raw = el.getAttribute("data-typing-words");
    var words = [];
    try {
      words = JSON.parse(raw || "[]");
    } catch (e) {
      words = ["Transparent", "Fair", "On-Chain"];
    }
    if (!words.length) return;

    var cursor = el.parentElement && el.parentElement.querySelector(".hero-typing-cursor");
    var index = 0;
    var phase = "typing"; // typing | pause | deleting
    var charIndex = 0;
    var currentWord = words[0];
    var timeoutId = null;

    function run() {
      currentWord = words[index] || "";
      var graphemes = Array.from(currentWord);

      if (phase === "typing") {
        if (charIndex < graphemes.length) {
          el.textContent = graphemes.slice(0, charIndex + 1).join("");
          charIndex++;
          timeoutId = setTimeout(run, TYPING_SPEED);
        } else {
          phase = "pause";
          timeoutId = setTimeout(run, TYPING_PAUSE);
        }
      } else if (phase === "pause") {
        phase = "deleting";
        timeoutId = setTimeout(run, TYPING_DELETE);
      } else {
        if (charIndex > 0) {
          charIndex--;
          el.textContent = graphemes.slice(0, charIndex).join("");
          timeoutId = setTimeout(run, TYPING_DELETE);
        } else {
          index = (index + 1) % words.length;
          phase = "typing";
          timeoutId = setTimeout(run, TYPING_SPEED);
        }
      }
    }

    if (cursor) cursor.style.visibility = "visible";
    run();

    return function cancel() {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }

  // ----- Number ticker -----
  function animateValue(el, start, end, suffix, duration, callback) {
    var startTime = null;
    suffix = suffix || "";

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var elapsed = timestamp - startTime;
      var progress = Math.min(elapsed / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = Math.round(start + (end - start) * eased);
      el.textContent = value.toLocaleString() + suffix;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else if (callback) {
        callback();
      }
    }

    requestAnimationFrame(step);
  }

  function initNumberTickers() {
    var tickers = document.querySelectorAll(".number-ticker, .number-ticker-inline");
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          if (el.dataset.tickerDone) return;
          el.dataset.tickerDone = "1";
          var value = parseInt(el.getAttribute("data-value"), 10) || 0;
          var suffix = (el.getAttribute("data-suffix") || "").trim();
          var start = 0;
          animateValue(el, start, value, suffix, TICKER_DURATION);
        });
      },
      { threshold: 0.2, rootMargin: "0px" }
    );

    tickers.forEach(function (el) {
      var value = parseInt(el.getAttribute("data-value"), 10);
      if (value === 0) return;
      el.textContent = "0" + (el.getAttribute("data-suffix") || "");
      observer.observe(el);
    });
  }

  // ----- Scroll-based velocity -----
  function initScrollVelocity() {
    var container = document.querySelector(".velocity-container");
    if (!container) return;

    var rows = container.querySelectorAll(".velocity-row");
    if (!rows.length) return;

    var scrollTop = 0;
    var lastScrollTop = 0;
    var velocity = 0;
    var rafId = null;
    var transforms = [];

    var COPY_COUNT = 12;

    function buildRow(row) {
      var textEl = row.querySelector(".velocity-text");
      if (!textEl) return null;
      var text = textEl.textContent;
      var wrap = document.createElement("div");
      wrap.className = "velocity-row-inner";
      wrap.style.cssText = "display: inline-flex; white-space: nowrap; will-change: transform;";
      for (var i = 0; i < COPY_COUNT; i++) {
        var span = document.createElement("span");
        span.className = "velocity-text";
        span.textContent = text;
        span.style.paddingRight = "2rem";
        wrap.appendChild(span);
      }
      row.innerHTML = "";
      row.appendChild(wrap);
      return wrap;
    }

    rows.forEach(function (row, i) {
      var inner = buildRow(row);
      if (inner) {
        var direction = i % 2 === 0 ? 1 : -1;
        transforms.push({ el: inner, direction: direction, width: 0 });
      }
    });

    function measureWidths() {
      transforms.forEach(function (t) {
        t.width = t.el ? t.el.scrollWidth / COPY_COUNT : 0;
      });
    }

    function onScroll() {
      scrollTop = window.scrollY || document.documentElement.scrollTop;
      velocity = scrollTop - lastScrollTop;
      lastScrollTop = scrollTop;
    }

    function tick() {
      var damped = velocity * 0.92;
      velocity = damped;

      transforms.forEach(function (t) {
        if (!t.el || !t.width) return;
        var w = t.width;
        var scrollDx = t.direction * velocity * VELOCITY_SCROLL_MULTIPLIER;
        var baseDx = -t.direction * VELOCITY_BASE_PX;
        var dx = baseDx + scrollDx;
        var current = parseFloat(t.el.dataset.translateX || "0") + dx;
        while (current > 0) current -= w;
        while (current < -w) current += w;
        t.el.dataset.translateX = current;
        t.el.style.transform = "translateX(" + current + "px)";
      });

      rafId = requestAnimationFrame(tick);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measureWidths);
    setTimeout(measureWidths, 100);
    rafId = requestAnimationFrame(tick);

    return function cancel() {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measureWidths);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }

  // ----- Hero carousel: scroll only when hovered, no scrollbar, smooth -----
  function initCarouselScrollOnHover() {
    var panel = document.getElementById("hero-carousel-panel");
    var track = document.getElementById("hero-carousel-track");
    if (!panel || !track) return;
    panel.addEventListener("wheel", function (e) {
      var atTop = track.scrollTop <= 0;
      var atBottom = track.scrollTop >= track.scrollHeight - track.clientHeight - 1;
      if (e.deltaY < 0 && atTop) return; /* allow page scroll when at top and scrolling up */
      if (e.deltaY > 0 && atBottom) return; /* allow page scroll when at bottom and scrolling down */
      track.scrollTop += e.deltaY;
      e.preventDefault();
    }, { passive: false });
  }

  // ----- Init on DOM ready -----
  function init() {
    initTyping();
    initNumberTickers();
    initScrollVelocity();
    initCarouselScrollOnHover();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
