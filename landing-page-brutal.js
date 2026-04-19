(function () {
    "use strict";

    // --- TEXT SPLITTING ---
    var words = document.querySelectorAll(".hero h1 .word");
    words.forEach(function (word) {
        var text = word.innerText;
        word.innerHTML = "";
        text.split("").forEach(function (char) {
            var span = document.createElement("span");
            span.classList.add("char");
            span.innerText = char;
            word.appendChild(span);
        });
    });

    // --- MAGNET & CURSOR ---
    var cursor = document.getElementById("cursor");
    var magneticElements = document.querySelectorAll(".magnetic");

    var mouseX = 0, mouseY = 0;
    var cursorX = 0, cursorY = 0;

    window.addEventListener("mousemove", function (e) {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    function lerp(start, end, factor) {
        return start + (end - start) * factor;
    }

    function animateCursor() {
        cursorX = lerp(cursorX, mouseX, 0.15);
        cursorY = lerp(cursorY, mouseY, 0.15);
        cursor.style.transform = "translate(" + cursorX + "px, " + cursorY + "px) translate(-50%, -50%)";
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    magneticElements.forEach(function (el) {
        el.addEventListener("mousemove", function (e) {
            var rect = el.getBoundingClientRect();
            var centerX = rect.left + rect.width / 2;
            var centerY = rect.top + rect.height / 2;
            var dist = 0.5;

            var moveX = (e.clientX - centerX) * dist;
            var moveY = (e.clientY - centerY) * dist;

            el.style.transform = "translate(" + moveX + "px, " + moveY + "px)";
            cursor.classList.add("magnet");
        });

        el.addEventListener("mouseleave", function () {
            el.style.transform = "translate(0, 0)";
            cursor.classList.remove("magnet");
        });
    });

    // --- NAVBAR STATE & 3D TILT ---
    var nav = document.querySelector(".brutal-nav");
    var isScrolled = false;

    window.addEventListener("scroll", function () {
        if (window.scrollY > 100) {
            if (!isScrolled) {
                nav.classList.add("scrolled");
                isScrolled = true;
            }
        } else {
            if (isScrolled) {
                nav.classList.remove("scrolled");
                nav.style.transform = "";
                isScrolled = false;
            }
        }
    });

    document.addEventListener("mousemove", function (e) {
        if (!isScrolled) return;
        var cx = window.innerWidth / 2;
        var cy = 100;

        var rx = (e.clientY - cy) * 0.02;
        var ry = (e.clientX - cx) * 0.02;

        var clamp = function (num, min, max) {
            return Math.min(Math.max(num, min), max);
        };

        nav.style.transform = "translateX(-50%) perspective(1000px) rotateX(" + (-clamp(rx, -10, 10)) + "deg) rotateY(" + clamp(ry, -10, 10) + "deg)";
    });

    // --- SCROLL VELOCITY SKEW ---
    var content = document.getElementById("scroll-content");
    var lastScrollTop = 0;
    var skew = 0;

    function scrollLoop() {
        var scrollTop = window.scrollY;
        var velocity = scrollTop - lastScrollTop;
        lastScrollTop = scrollTop;

        var maxSkew = 5.0;
        var speed = Math.min(Math.max(velocity * 0.1, -maxSkew), maxSkew);

        skew = lerp(skew, speed, 0.1);

        if (Math.abs(skew) > 0.01) {
            content.style.transform = "skewY(" + skew + "deg)";
        } else {
            content.style.transform = "skewY(0deg)";
        }

        requestAnimationFrame(scrollLoop);
    }
    scrollLoop();

    // --- HACKER TEXT RE-INIT ---
    var alpha = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    document.querySelectorAll("[data-text]").forEach(function (link) {
        link.addEventListener("mouseenter", function (event) {
            var iter = 0;
            var original = event.target.getAttribute("data-text");
            if (event.target.interval) clearInterval(event.target.interval);

            event.target.interval = setInterval(function () {
                event.target.innerText = original.split("").map(function (l, i) {
                    if (i < iter) return original[i];
                    return alpha[Math.floor(Math.random() * 26)];
                }).join("");

                if (iter >= original.length) clearInterval(event.target.interval);
                iter += 1 / 3;
            }, 30);
        });

        link.addEventListener("mouseleave", function (e) {
            clearInterval(e.target.interval);
            e.target.innerText = e.target.getAttribute("data-text");
        });
    });
})();
