(function () {
  "use strict";

  var gsap = window.gsap;
  var Flip = window.Flip;
  var Draggable = window.Draggable;
  if (!gsap || !Flip || !Draggable) return;

  gsap.registerPlugin(Flip, Draggable);

  var section = document.getElementById("artists");
  if (!section) return;

  var viewport = document.getElementById("ag-viewport");
  var canvasWrapper = document.getElementById("ag-canvas-wrapper");
  var gridContainer = document.getElementById("ag-grid-container");
  var splitScreen = document.getElementById("ag-split-screen");
  var splitLeft = document.getElementById("ag-split-left");
  var splitRight = document.getElementById("ag-split-right");
  var zoomTarget = document.getElementById("ag-zoom-target");
  var titleOverlay = document.getElementById("ag-title-overlay");
  var slideNumberEl = document.getElementById("ag-slide-number");
  var slideTitleEl = document.getElementById("ag-slide-title");
  var slideDescriptionEl = document.getElementById("ag-slide-description");
  var closeBtn = document.getElementById("ag-close-btn");
  var controls = document.getElementById("ag-controls");
  var percentageEl = document.getElementById("ag-percentage");

  if (!viewport || !canvasWrapper || !gridContainer || !zoomTarget) return;

  var config = {
    itemSize: 280,
    gap: 20,
    rows: 18,
    cols: 30,
    currentZoom: 0.6,
  };

  /* Images in same folder as this page: muzica/assets/ */
  var ASSETS = "assets/";
  var PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400'%3E%3Crect fill='%23151515' width='400' height='400'/%3E%3C/svg%3E";

  var gridDimensions = {};
  var gridItems = [];
  var draggable = null;
  var zoomState = { isActive: false, selectedItem: null, scalingOverlay: null, flipAnimation: null };
  var lastPosition = { x: 0, y: 0 };

  var songData = [
    { number: "01", title: "4 Raws", artist: "EsDeeKid", description: "EsDeeKid is an English rapper from Liverpool. \"4 Raws\" is the third single from his debut album Rebel (2025)—a coming-of-age track about street life and upward mobility that went viral on TikTok and charted internationally.", imageUrl: ASSETS + "4raws.png" },
    { number: "02", title: "500.0 LBS", artist: "Lil Tecca", description: "Lil Tecca is an American rapper known for melodic drill-influenced hits. \"500lbs\" dropped July 2023 as the second single from Tec, produced by Rio Leyva and Taz Taylor; it went Gold and peaked at #51 on the Hot 100.", imageUrl: ASSETS + "500lbs.png" },
    { number: "03", title: "In N Out", artist: "Latto feat. City Girls", description: "Latto is an American rapper from Atlanta; City Girls are a hip-hop duo from Miami. \"In N Out\" was released October 2020 from Latto's debut album Queen of da Souf, produced by Murda Beatz.", imageUrl: ASSETS + "in_out.png" },
    { number: "04", title: "Fukumean", artist: "Gunna", description: "Gunna is an American rapper from Atlanta, signed to Young Thug's YSL. \"Fukumean\" is from his 2023 album A Gift & a Curse; it went viral on TikTok, peaked at #7 on the UK chart, and showcases his signature melodic flow.", imageUrl: ASSETS + "fukumean.png" },
    { number: "05", title: "SHE'S A 10 BUT...", artist: "ARTAN & Spencer Elmer", description: "ARTAN and Spencer Elmer are contemporary hip-hop/R&B artists. The track's clean, bright cover and candid title typify the modern viral single—bold typography and a relatable hook.", imageUrl: ASSETS + "shes_a_10.png" },
    { number: "06", title: "Show Me Love", artist: "Robin S.", description: "Robin S. (Robin Stone) is an American singer who defined 90s house with \"Show Me Love.\" The 1993 StoneBridge remix topped US dance charts and went Gold; it remains one of the greatest dance songs of all time.", imageUrl: ASSETS + "showmelove.png" },
    { number: "07", title: "Flex Up", artist: "Lil Yachty feat. Future & Playboi Carti", description: "Lil Yachty, Future, and Playboi Carti link up on \"Flex Up,\" from Lil Boat 3.5 (November 2020). The track is a trap anthem about flaunting wealth and lifestyle over hard-hitting production.", imageUrl: ASSETS + "flexup.png" },
    { number: "08", title: "Bandit", artist: "Juice WRLD & NBA YoungBoy", description: "\"Bandit\" (October 2019) was Juice WRLD's last single released in his lifetime. The Nick Mira–produced collab with NBA YoungBoy peaked at #10 on the Hot 100 and later appeared on Death Race for Love.", imageUrl: ASSETS + "bandit.png" },
    { number: "09", title: "Tampa", artist: "Filho do Zua", description: "Filho do Zua is a prominent Angolan artist in Kizomba and Semba. \"Tampa\" (2025) embodies the romantic, rhythmic, and often melancholic sound that has made him a staple of Lusophone African music.", imageUrl: ASSETS + "tampa.png" },
    { number: "10", title: "Evil Jordan", artist: "Playboi Carti", description: "Playboi Carti is an influential rapper known for experimental trap and vampiric aesthetics. \"Evil J0rdan\" is from his third album Music (2025); he first shared it on Instagram in January 2024 with a Hello Kitty mug visual.", imageUrl: ASSETS + "evil_jordan.png" },
    { number: "11", title: "Kills", artist: "Lil Ugly Mane", description: "Lil Ugly Mane (Travis Miller) is an American rapper and producer known for Memphis-inspired horrorcore, noise, and avant-garde hip-hop. His work pairs dark, atmospheric production with raw, introspective lyrics.", imageUrl: ASSETS + "kills.png" },
    { number: "12", title: "DTMF", artist: "Bad Bunny", description: "Bad Bunny is a Puerto Rican superstar and one of the biggest artists in the world. \"DTMF\" (Debí Tirar Más Fotos) is from his 2025 album of the same name—it blends plena, rap, and reggaeton and hit #1 globally.", imageUrl: ASSETS + "dtmf.png" },
    { number: "13", title: "Cold", artist: "Maroon 5 feat. Future", description: "Maroon 5 teamed with Future for \"Cold\" (February 2017), the second single from Red Pill Blues. The mid-tempo pop ballad about growing apart peaked at #16 on the Hot 100 and blends electronic and hip-hop.", imageUrl: ASSETS + "cold.png" },
    { number: "14", title: "Omens", artist: "Lamb of God", description: "Lamb of God are American metal pioneers from Richmond, Virginia. Their album Omens (2022) debuted at #15 on the Billboard 200 and delivers the band's signature groove-metal and thrash intensity.", imageUrl: ASSETS + "omens.png" },
    { number: "15", title: "Cigarette", artist: "Juice WRLD", description: "Juice WRLD's \"Cigarettes\" appeared on Fighting Demons (2022). The Nick Mira–produced track, which first leaked in 2018, deals with loneliness and addiction and charted in the UK and New Zealand.", imageUrl: ASSETS + "cigarette.png" },
    { number: "16", title: "MarMar", artist: "MarMar", description: "MarMar (Mario Pedron) is an American electronic producer known for chill house and electronica. His work balances danceable grooves with sentimental melodies, as on tracks like \"Try\" and \"Lost In A Crowd.\"", imageUrl: ASSETS + "Marmar.png" },
    { number: "17", title: "Dedication 3", artist: "Lil Wayne", description: "Lil Wayne's Dedication 3 (2008) is the third installment in his Gangsta Grillz series with DJ Drama. The mixtape features Young Money artists and heavy auto-tune; it includes \"Stuntin'\" with Drake and \"Still I Rise\" with Nicki Minaj.", imageUrl: ASSETS + "dedication3.png" },
  ];

  function getGridDimensions() {
    var totalWidth = config.cols * (config.itemSize + config.gap) - config.gap;
    var totalHeight = config.rows * (config.itemSize + config.gap) - config.gap;
    gridDimensions.width = totalWidth;
    gridDimensions.height = totalHeight;
    gridDimensions.scaledWidth = totalWidth * config.currentZoom;
    gridDimensions.scaledHeight = totalHeight * config.currentZoom;
    gridDimensions.gap = config.gap;
    return gridDimensions;
  }

  function fillDescription(el, text) {
    el.innerHTML = "";
    var parts = text.split(/(?<=[.!])\s+/);
    parts.forEach(function (part) {
      var line = document.createElement("span");
      line.className = "ag-description-line";
      line.textContent = part.trim();
      el.appendChild(line);
    });
  }

  function createScalingOverlay(img) {
    var overlay = document.createElement("div");
    overlay.className = "ag-scaling-overlay";
    var clone = document.createElement("img");
    clone.src = img.src;
    clone.alt = img.alt || "";
    overlay.appendChild(clone);
    document.body.appendChild(overlay);
    var rect = img.getBoundingClientRect();
    gsap.set(overlay, {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      opacity: 1,
    });
    return overlay;
  }

  function updatePercentage() {
    if (percentageEl) percentageEl.textContent = Math.round(config.currentZoom * 100) + "%";
  }

  function getBounds() {
    var vw = viewport.offsetWidth;
    var vh = viewport.offsetHeight;
    var sw = gridDimensions.scaledWidth;
    var sh = gridDimensions.scaledHeight;
    var margin = config.gap * config.currentZoom;
    var minX, maxX, minY, maxY;
    if (sw <= vw) minX = maxX = (vw - sw) / 2;
    else { maxX = margin; minX = vw - sw - margin; }
    if (sh <= vh) minY = maxY = (vh - sh) / 2;
    else { maxY = margin; minY = vh - sh - margin; }
    return { minX: minX, maxX: maxX, minY: minY, maxY: maxY };
  }

  function initDraggable() {
    if (draggable) draggable.kill();
    getGridDimensions();
    var bounds = getBounds();
    draggable = Draggable.create(canvasWrapper, {
      type: "x,y",
      bounds: bounds,
      edgeResistance: 0.8,
      onDragStart: function () {
        document.body.classList.add("ag-dragging");
        lastPosition.x = this.x;
        lastPosition.y = this.y;
      },
      onDragEnd: function () {
        document.body.classList.remove("ag-dragging");
      },
    })[0];
  }

  function enterZoomMode(itemData) {
    if (zoomState.isActive) return;
    zoomState.isActive = true;
    zoomState.selectedItem = itemData;
    document.body.classList.add("ag-zoom-mode");
    if (draggable) draggable.disable();

    splitScreen.classList.add("ag-active");
    gsap.to(splitScreen, { opacity: 1, duration: 0.8, ease: "power2.out" });

    zoomState.scalingOverlay = createScalingOverlay(itemData.img);
    gsap.set(itemData.img, { opacity: 0 });

    Flip.fit(zoomState.scalingOverlay, zoomTarget, {
      duration: 1,
      ease: "power2.inOut",
      absolute: true,
      onComplete: function () {
        var data = songData[itemData.index % songData.length];
        if (slideNumberEl) slideNumberEl.textContent = data.number;
        if (slideTitleEl) slideTitleEl.textContent = data.title;
        if (slideDescriptionEl) {
          var desc = (data.artist ? data.artist + " — " : "") + data.description;
          fillDescription(slideDescriptionEl, desc);
        }

        gsap.set(titleOverlay, { opacity: 0 });
        titleOverlay.classList.add("ag-active");
        gsap.to(titleOverlay, { opacity: 1, duration: 0.4, ease: "power2.out" });

        gsap.fromTo(closeBtn, { x: 40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, delay: 0.3, ease: "power2.out" });
        closeBtn.classList.add("ag-active");
      },
    });

    controls.classList.add("ag-split-mode");

    splitLeft.addEventListener("click", exitZoomMode);
    splitRight.addEventListener("click", exitZoomMode);
    document.addEventListener("keydown", onZoomKey);
  }

  function exitZoomMode() {
    if (!zoomState.isActive || !zoomState.selectedItem || !zoomState.scalingOverlay) return;

    splitLeft.removeEventListener("click", exitZoomMode);
    splitRight.removeEventListener("click", exitZoomMode);
    document.removeEventListener("keydown", onZoomKey);

    gsap.to(titleOverlay, { opacity: 0, duration: 0.25 });
    gsap.to(closeBtn, { opacity: 0, x: 40, duration: 0.25 });
    closeBtn.classList.remove("ag-active");

    splitScreen.classList.remove("ag-active");
    controls.classList.remove("ag-split-mode");
    gsap.to(splitScreen, { opacity: 0, duration: 0.6, ease: "power2.out" });

    var origin = zoomState.selectedItem.element;
    var originImg = zoomState.selectedItem.img;

    Flip.fit(zoomState.scalingOverlay, origin, {
      duration: 0.9,
      ease: "power2.inOut",
      absolute: true,
      onComplete: function () {
        gsap.set(originImg, { opacity: 1 });
        if (zoomState.scalingOverlay && zoomState.scalingOverlay.parentNode) {
          zoomState.scalingOverlay.parentNode.removeChild(zoomState.scalingOverlay);
        }
        zoomState.scalingOverlay = null;
        zoomState.selectedItem = null;
        zoomState.isActive = false;
        document.body.classList.remove("ag-zoom-mode");
        if (draggable) draggable.enable();
      },
    });
  }

  function onZoomKey(e) {
    if (!zoomState.isActive) return;
    if (e.key === "Escape") exitZoomMode();
  }

  function setZoom(level) {
    if (zoomState.isActive) return;
    config.currentZoom = level;
    getGridDimensions();
    var vw = viewport.offsetWidth;
    var vh = viewport.offsetHeight;
    var cx = (vw - gridDimensions.scaledWidth) / 2;
    var cy = (vh - gridDimensions.scaledHeight) / 2;
    gsap.to(canvasWrapper, {
      duration: 0.6,
      scale: level,
      x: cx,
      y: cy,
      ease: "power2.inOut",
      onComplete: function () {
        lastPosition.x = cx;
        lastPosition.y = cy;
        initDraggable();
      },
    });
    updatePercentage();
    section.querySelectorAll(".ag-switch-btn").forEach(function (btn) {
      btn.classList.remove("ag-switch-btn-current");
      if (btn.getAttribute("data-zoom") === String(level)) btn.classList.add("ag-switch-btn-current");
    });
  }

  function fitZoom() {
    if (zoomState.isActive) return;
    var vw = viewport.offsetWidth;
    var vh = viewport.offsetHeight - 40;
    var totalW = config.cols * (config.itemSize + config.gap) - config.gap;
    var totalH = config.rows * (config.itemSize + config.gap) - config.gap;
    var fitW = (vw - 40) / totalW;
    var fitH = (vh - 40) / totalH;
    var fit = Math.max(fitW, fitH);
    fit = Math.max(0.3, Math.min(1.2, fit));
    setZoom(fit);
  }

  function buildGrid() {
    getGridDimensions();
    canvasWrapper.style.width = gridDimensions.width + "px";
    canvasWrapper.style.height = gridDimensions.height + "px";
    gridContainer.innerHTML = "";
    gridItems = [];

    var idx = 0;
    for (var row = 0; row < config.rows; row++) {
      for (var col = 0; col < config.cols; col++) {
        var data = songData[idx % songData.length];
        var item = document.createElement("div");
        item.className = "ag-grid-item";
        var x = col * (config.itemSize + config.gap);
        var y = row * (config.itemSize + config.gap);
        item.style.left = x + "px";
        item.style.top = y + "px";

        var imgWrap = document.createElement("div");
        imgWrap.className = "ag-card-img-wrap";

        var img = document.createElement("img");
        img.src = data.imageUrl;
        img.alt = data.title;
        img.onerror = function () {
          this.onerror = null;
          this.src = PLACEHOLDER;
        };
        imgWrap.appendChild(img);

        var label = document.createElement("span");
        label.className = "ag-card-label";
        label.textContent = data.number;
        imgWrap.appendChild(label);

        item.appendChild(imgWrap);

        var titleSpan = document.createElement("span");
        titleSpan.className = "ag-card-title";
        titleSpan.textContent = data.title;
        item.appendChild(titleSpan);

        var itemData = {
          element: item,
          img: img,
          row: row,
          col: col,
          baseX: x,
          baseY: y,
          index: idx,
        };

        item.addEventListener("click", function (ev) {
          if (!zoomState.isActive) enterZoomMode(ev.currentTarget._data);
        });
        item._data = itemData;

        gridContainer.appendChild(item);
        gridItems.push(itemData);
        idx++;
      }
    }

    var vw = viewport.offsetWidth;
    var vh = viewport.offsetHeight;
    var cx = (vw - gridDimensions.scaledWidth) / 2;
    var cy = (vh - gridDimensions.scaledHeight) / 2;
    gsap.set(canvasWrapper, { scale: config.currentZoom, x: cx, y: cy });
    lastPosition.x = cx;
    lastPosition.y = cy;
    updatePercentage();
    initDraggable();
    controls.classList.add("ag-visible");
  }

  closeBtn.addEventListener("click", exitZoomMode);
  section.querySelectorAll(".ag-switch-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var z = btn.getAttribute("data-zoom");
      if (z === "fit") fitZoom();
      else setZoom(parseFloat(z));
    });
  });

  buildGrid();

  window.addEventListener("resize", function () {
    if (zoomState.isActive) return;
    getGridDimensions();
    var vw = viewport.offsetWidth;
    var vh = viewport.offsetHeight;
    var cx = (vw - gridDimensions.scaledWidth) / 2;
    var cy = (vh - gridDimensions.scaledHeight) / 2;
    gsap.set(canvasWrapper, { x: cx, y: cy, scale: config.currentZoom });
    lastPosition.x = cx;
    lastPosition.y = cy;
    initDraggable();
  });
})();
