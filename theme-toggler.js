(function () {
  "use strict";

  var DURATION = 400;
  var STORAGE_KEY = "muzica-theme";

  function isDark() {
    return document.documentElement.classList.contains("dark");
  }

  function setTheme(dark) {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem(STORAGE_KEY, dark ? "dark" : "light");
    } catch (e) {}
    updateButton();
  }

  function updateButton() {
    var btn = document.getElementById("theme-toggler");
    if (!btn) return;
    var sun = btn.querySelector(".theme-toggler-sun");
    var moon = btn.querySelector(".theme-toggler-moon");
    if (sun) sun.setAttribute("aria-hidden", isDark() ? "false" : "true");
    if (moon) moon.setAttribute("aria-hidden", isDark() ? "true" : "false");
  }

  function applyTheme(dark) {
    setTheme(dark);
  }

  function toggleTheme() {
    var btn = document.getElementById("theme-toggler");
    if (!btn) return;

    var rect = btn.getBoundingClientRect();
    var x = rect.left + rect.width / 2;
    var y = rect.top + rect.height / 2;
    var vw = window.visualViewport ? window.visualViewport.width : window.innerWidth;
    var vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    var maxRadius = Math.hypot(
      Math.max(x, vw - x),
      Math.max(y, vh - y)
    );

    var nextDark = !isDark();

    if (typeof document.startViewTransition === "function") {
      var transition = document.startViewTransition(function () {
        setTheme(nextDark);
      });
      if (transition.ready && typeof transition.ready.then === "function") {
        transition.ready.then(function () {
          document.documentElement.animate(
            {
              clipPath: [
                "circle(0px at " + x + "px " + y + "px)",
                "circle(" + maxRadius + "px at " + x + "px " + y + "px)",
              ],
            },
            {
              duration: DURATION,
              easing: "ease-in-out",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        });
      }
    } else {
      setTheme(nextDark);
    }
  }

  function init() {
    var stored = null;
    try {
      stored = localStorage.getItem(STORAGE_KEY);
    } catch (e) {}
    var preferDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (stored === "dark" || stored === "light") {
      setTheme(stored === "dark");
    } else if (preferDark) {
      setTheme(true);
    } else {
      setTheme(false);
    }

    var btn = document.getElementById("theme-toggler");
    if (btn) {
      btn.addEventListener("click", toggleTheme);
      updateButton();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
