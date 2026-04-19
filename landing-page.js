const toastEl = document.querySelector("[data-toast]");
const connectButtons = document.querySelectorAll("[data-connect-button]");

let toastTimer;

function showToast(message, isError = false) {
  if (!toastEl) return;
  window.clearTimeout(toastTimer);
  toastEl.textContent = message;
  toastEl.classList.add("show");
  toastEl.style.borderColor = isError
    ? "rgba(255, 125, 125, 0.5)"
    : "rgba(175, 198, 255, 0.24)";
  toastTimer = window.setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2200);
}

function handleConnectClick() {
  showToast("Wallet connect is ready to integrate.");
}

connectButtons.forEach((button) => {
  button.addEventListener("click", handleConnectClick);
});

/* Weather hero: multiple clouds + reveal animation, one draggable + slider (sun → storm) */
const cloudContainer = document.querySelector(".hero-with-weather .cloud-container");
const cloudDraggable = document.querySelector(".hero-with-weather .cloud-draggable");
const weatherSlider = document.getElementById("weatherSlider");
const skyBackground = document.querySelector(".hero-with-weather .sky-background");
const lightningGlow = document.querySelector(".hero-with-weather .lightning-glow");

/* GSAP reveal: multiple clouds animate in with stagger (like reference) */
if (typeof window.gsap !== "undefined" && cloudContainer) {
  const clouds = cloudContainer.querySelectorAll(".cloud");
  window.gsap.set(clouds, { opacity: 0, scale: 0.82 });
  window.gsap.to(clouds, {
    opacity: 1,
    scale: 1,
    duration: 1,
    stagger: 0.1,
    delay: 0.25,
    ease: "power2.out",
    overwrite: true,
  });
}

if (cloudDraggable && weatherSlider && skyBackground) {
  let isDragging = false;
  let offsetX = 0;
  let offsetY = 0;
  let startMouseX, startMouseY;

  cloudDraggable.addEventListener("mousedown", (e) => {
    isDragging = true;
    startMouseX = e.clientX;
    startMouseY = e.clientY;
  });

  document.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    const deltaX = e.clientX - startMouseX;
    const deltaY = e.clientY - startMouseY;
    cloudDraggable.style.transform = `translate(calc(-50% + ${offsetX + deltaX}px), calc(-50% + ${offsetY + deltaY}px))`;
  });

  document.addEventListener("mouseup", (e) => {
    if (isDragging) {
      const deltaX = e.clientX - startMouseX;
      const deltaY = e.clientY - startMouseY;
      offsetX += deltaX;
      offsetY += deltaY;
    }
    isDragging = false;
  });

  const shadow2 = document.getElementById("shadow2");
  const shadow3 = document.getElementById("shadow3");
  const shadow4 = document.getElementById("shadow4");
  const shadow5 = document.getElementById("shadow5");
  let lightningInterval = null;

  function lerp(start, end, t) {
    return start + (end - start) * t;
  }

  function updateWeather(value) {
    const t = value / 100;
    if (value === 100) {
      if (!lightningInterval && lightningGlow) scheduleLightning();
    } else {
      if (lightningInterval) {
        clearTimeout(lightningInterval);
        lightningInterval = null;
      }
    }
    const saturation = lerp(100, 30, t);
    const brightness = lerp(100, 50, t);
    skyBackground.style.filter = `saturate(${saturation}%) brightness(${brightness}%)`;
    if (shadow2) shadow2.setAttribute("flood-opacity", lerp(0, 0.4, t));
    if (shadow3) shadow3.setAttribute("flood-opacity", lerp(0.1, 0.4, t));
    if (shadow4) shadow4.setAttribute("flood-opacity", lerp(0.2, 0.6, t));
    if (shadow5) shadow5.setAttribute("flood-opacity", lerp(0.2, 0.7, t));
  }

  weatherSlider.addEventListener("input", (e) => {
    updateWeather(Number(e.target.value));
  });
  updateWeather(0);

  function triggerLightning() {
    if (!lightningGlow || !cloudDraggable) return;
    const cloudRect = cloudDraggable.getBoundingClientRect();
    const randomX = (Math.random() - 0.5) * (cloudRect.width * 0.6);
    const randomY = Math.random() * (cloudRect.height * 0.3);
    lightningGlow.style.setProperty("--lightning-x", `${randomX}px`);
    lightningGlow.style.setProperty("--lightning-y", `${randomY}px`);
    lightningGlow.classList.remove("flash");
    void lightningGlow.offsetWidth;
    lightningGlow.classList.add("flash");
    setTimeout(() => lightningGlow.classList.remove("flash"), 800);
  }

  function scheduleLightning() {
    lightningInterval = setTimeout(() => {
      triggerLightning();
      scheduleLightning();
    }, 300 + Math.random() * 1200);
  }
}
