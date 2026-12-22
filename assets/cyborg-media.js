/* CYBORG Photo Shield, Zoom Lightbox & Slideshow Engine (v1.0)
   - CYBORG Foto- & Screenshot-Schutz:
     * Blockiert Rechtsklick/Kontextmenü, Drag & Drop und Direkt-Kopie auf Ausstellungsfotos
     * Erkennt Screenshot-Shortcuts (PrintScreen, Cmd+Shift+3/4/5, Win+Shift+S, Ctrl+P)
       sowie Fokus-/Tab-Verlust (Snipping Tool / OS-Overlay) und blendet sofort den
       CYBORG-Schutzschleier über alle Fotos & Vollbild-Ansichten
     * Verhindert das Mitdrucken geschützter Fotos über beforeprint / @media print
   - Vollbild-Foto-Viewer (<dialog>) mit stufenlosem Zoom (100 % bis 400 %, Mausrad,
     Buttons, Doppeltipp & 2D-Drag-Panning) für alle Ausstellungsfotos
   - Barrierefreie Slideshows (Scroll-Snap + Vor/Zurück + Punkte + Vollbild-Zoom)
   CSP-sicher, 0 Inline-Skripte, kein dynamisches Code-Ausführen, 0 Drittanbieter.
*/
(function initCyborgMediaAndViewer() {
  "use strict";

  if (typeof window === "undefined" || typeof document === "undefined") return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const PHOTO_SELECTOR =
    "img[src*='assets/portraits/'], img[src*='assets/photos/'], .event-card__photo, .portrait-frame img, .person-card__media img, .mini-person-card img, .bhm-slideshow__img, .ta-popup__photo, .tl-node__img, .qa-sheet__portrait, .map3d-pin__avatar img, .map3d-sheet__portrait";

  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === undefined || v === false) continue;
        node.setAttribute(k, v === true ? "" : String(v));
      }
    }
    for (const child of children) {
      if (child === null || child === undefined || child === false) continue;
      node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
    return node;
  }

  /* =========================================================================
     1. CYBORG FOTO- & SCREENSHOT-SCHUTZ
     ========================================================================= */
  let shieldTimer = null;
  let toastEl = null;

  function ensureShieldToast() {
    if (toastEl) return toastEl;
    toastEl = el(
      "div",
      {
        id: "cyborg-photo-toast",
        class: "cyborg-photo-toast",
        role: "status",
        "aria-live": "polite",
        hidden: true,
      },
      el("span", { class: "cyborg-photo-toast__badge" }, "🛡️ CYBORG FOTO-SCHUTZ"),
      el("span", { class: "cyborg-photo-toast__text" }, "Ausstellungsfotos sind gegen Screenshots & Kopieren geschützt.")
    );
    document.body.appendChild(toastEl);
    return toastEl;
  }

  function engageScreenshotCloak(reason, durationMs) {
    document.documentElement.classList.add("cyborg-photo-cloaked");
    if (shieldTimer) clearTimeout(shieldTimer);

    if (reason === "shortcut" || reason === "context") {
      const t = ensureShieldToast();
      t.hidden = false;
      // Optional Zwischenablage neutralisieren (nur bei Nutzer-Tastendruck möglich)
      if (reason === "shortcut" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard.writeText("CYBORG Foto-Schutz: Screenshots der Ausstellungsfotos sind deaktiviert.").catch(() => {});
      }
    }

    if (durationMs > 0) {
      shieldTimer = setTimeout(() => {
        if (document.hasFocus() && document.visibilityState === "visible") {
          releaseScreenshotCloak();
        }
      }, durationMs);
    }
  }

  function releaseScreenshotCloak() {
    if (shieldTimer) {
      clearTimeout(shieldTimer);
      shieldTimer = null;
    }
    document.documentElement.classList.remove("cyborg-photo-cloaked");
    if (toastEl) toastEl.hidden = true;
  }

  function hardenSingleImage(img) {
    if (!img || !img.matches || !img.matches(PHOTO_SELECTOR)) return;
    img.setAttribute("draggable", "false");
    img.classList.add("cyborg-protected-img");
    // Zoombar-Kennzeichnung auf großen Ausstellungsfotos & Slideshows
    if (
      img.closest(".portrait-frame, .bhm-slideshow__slide") &&
      !img.dataset.zoomBound
    ) {
      img.dataset.zoomBound = "1";
      img.classList.add("cyborg-zoomable-img");
      img.setAttribute("tabindex", "0");
      img.setAttribute("role", "button");
      const baseAlt = img.getAttribute("alt") || "Ausstellungsfoto";
      img.setAttribute("aria-label", `${baseAlt} – anklicken für Vollbild & Zoom`);
    }
  }

  function hardenImages(root) {
    if (!root) return;
    if (root instanceof Element && root.matches(PHOTO_SELECTOR)) {
      hardenSingleImage(root);
    }
    if (typeof root.querySelectorAll === "function") {
      root.querySelectorAll(PHOTO_SELECTOR).forEach(hardenSingleImage);
    }
  }

  function initPhotoProtection() {
    hardenImages(document);

    // Dynamisch nachgeladene Bilder (Quiz, Zeitstrahl-Pop-up, Karten-Sheet) nur im neuen Subtree härten
    if ("MutationObserver" in window && document.body) {
      const mo = new MutationObserver((mutations) => {
        for (const m of mutations) {
          m.addedNodes.forEach((n) => {
            if (n.nodeType === 1) {
              hardenImages(n);
            }
          });
        }
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }

    // Rechtsklick / Long-Press-Speichern auf geschützten Fotos & Canvas blockieren,
    // aber echte externe CC-Quellenlinks innerhalb von Bildcontainern/Lightbox erlauben!
    document.addEventListener("contextmenu", (ev) => {
      const target = ev.target;
      if (!(target instanceof Element)) return;
      const isDirectMedia = target.matches("img, canvas") || target.matches(PHOTO_SELECTOR);
      const sourceLink = target.closest('a[href^="http"], .photo-credit a[href], .cyborg-lb__source a[href]');
      if (sourceLink && !isDirectMedia) {
        return;
      }
      if (
        isDirectMedia ||
        target.closest(".cyborg-protected-img, .portrait-frame, .bhm-slideshow, #cyborg-lightbox")
      ) {
        ev.preventDefault();
        engageScreenshotCloak("context", 1400);
      }
    });

    // Drag & Drop von Fotos unterbinden
    document.addEventListener("dragstart", (ev) => {
      const target = ev.target;
      if (target instanceof Element && (target.matches("img, canvas") || target.closest("#cyborg-lightbox"))) {
        ev.preventDefault();
      }
    });

    // Screenshot-Tastenkombinationen abfangen (PrintScreen, macOS Cmd+Shift+3/4/5, Win+Shift+S)
    const handleShotKey = (ev) => {
      const key = (ev.key || "").toLowerCase();
      const isPrintScreen = ev.key === "PrintScreen" || ev.code === "PrintScreen";
      const isMacShot = ev.metaKey && ev.shiftKey && (key === "3" || key === "4" || key === "5" || key === "s");
      const isWinSnip = (ev.metaKey || ev.ctrlKey) && ev.shiftKey && key === "s";
      if (isPrintScreen || isMacShot || isWinSnip) {
        ev.preventDefault();
        engageScreenshotCloak("shortcut", 2600);
      } else if (
        ev.type === "keydown" &&
        document.documentElement.classList.contains("cyborg-photo-cloaked") &&
        document.hasFocus() &&
        document.visibilityState === "visible"
      ) {
        releaseScreenshotCloak();
      }
    };
    window.addEventListener("keydown", handleShotKey, { capture: true });
    window.addEventListener("keyup", handleShotKey, { capture: true });

    // Fokus-/Sichtbarkeitsverlust (z. B. Snipping Tool / System-Screenshot-Overlay)
    const releaseIfVisibleAndFocused = () => {
      if (document.visibilityState === "visible" && document.hasFocus()) {
        releaseScreenshotCloak();
      }
    };
    let blurTimer = null;
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible") {
        engageScreenshotCloak("blur", 0);
      } else {
        if (blurTimer) {
          clearTimeout(blurTimer);
          blurTimer = null;
        }
        releaseScreenshotCloak();
      }
    });
    window.addEventListener("blur", () => {
      if (blurTimer) clearTimeout(blurTimer);
      // Nur verschleiern, wenn nicht lediglich ein internes Dialog-Fokus-Event vorliegt
      blurTimer = setTimeout(() => {
        blurTimer = null;
        if (!document.hasFocus() || document.visibilityState !== "visible") {
          engageScreenshotCloak("blur", 0);
        }
      }, 60);
    });
    window.addEventListener("focus", () => {
      if (blurTimer) {
        clearTimeout(blurTimer);
        blurTimer = null;
      }
      releaseScreenshotCloak();
    });
    window.addEventListener("pageshow", () => {
      if (blurTimer) {
        clearTimeout(blurTimer);
        blurTimer = null;
      }
      releaseIfVisibleAndFocused();
    });
    document.addEventListener("pointerdown", releaseIfVisibleAndFocused, { passive: true });
    window.addEventListener("beforeprint", () => engageScreenshotCloak("print", 0));
    window.addEventListener("afterprint", releaseScreenshotCloak);
  }

  /* =========================================================================
     2. VOLLBILD-FOTO-VIEWER (<dialog>) MIT NAHTLOSEM GPU-ZOOM, PINCH & QUELLE
     ========================================================================= */
  let lightbox = null;
  let lbCanvas = null;
  let lbCaption = null;
  let lbSourceWrap = null;
  let lbCounter = null;
  let lbZoomOutBtn = null;
  let lbZoomInBtn = null;
  let lbZoomResetBtn = null;
  let lbPrevBtn = null;
  let lbNextBtn = null;
  let lbStage = null;

  let lbItems = []; // [{ src, alt, caption, sourceUrl, sourceLabel }]
  let lbIndex = 0;
  let lbImgObj = null;
  let lbLoadToken = 0;
  const MAX_CANVAS_DIM = 2048;

  // Nahtloser 60/120fps GPU-Zoom-State (Current -> Target mit weicher Lerp-Interpolation)
  let curZoom = 1;
  let targetZoom = 1;
  let curPanX = 0;
  let targetPanX = 0;
  let curPanY = 0;
  let targetPanY = 0;
  let baseDrawW = 400;
  let baseDrawH = 400;
  let stageW = 400;
  let stageH = 400;
  let lbRafId = null;

  // Multi-Touch Pinch & Single-Pointer Pan
  const activePointers = new Map();
  let isPanning = false;
  let panStartX = 0;
  let panStartY = 0;
  let pinchStartDist = 0;
  let pinchStartZoom = 1;

  const MIN_ZOOM = 1;
  const MAX_ZOOM = 4.5;

  function clampTargetPan(z, px, py) {
    if (z <= 1.01) return { x: 0, y: 0 };
    const scaledW = baseDrawW * z;
    const scaledH = baseDrawH * z;
    const maxPanX = Math.max(0, (scaledW - stageW + 48) / 2);
    const maxPanY = Math.max(0, (scaledH - stageH + 48) / 2);
    return {
      x: Math.max(-maxPanX, Math.min(maxPanX, px)),
      y: Math.max(-maxPanY, Math.min(maxPanY, py)),
    };
  }

  function applyCanvasTransform() {
    if (!lbCanvas || !lbStage) return;
    lbCanvas.style.transform = `translate3d(${curPanX.toFixed(2)}px, ${curPanY.toFixed(2)}px, 0) scale(${curZoom.toFixed(4)})`;
    if (lbZoomResetBtn) lbZoomResetBtn.textContent = `${Math.round(targetZoom * 100)} %`;
    if (lbZoomOutBtn) lbZoomOutBtn.disabled = targetZoom <= MIN_ZOOM + 0.02;
    if (lbZoomInBtn) lbZoomInBtn.disabled = targetZoom >= MAX_ZOOM - 0.02;
    lbStage.classList.toggle("is-zoomed", targetZoom > 1.03);
  }

  function tickZoomAnimation() {
    const ease = prefersReducedMotion.matches || isPanning || activePointers.size >= 2 ? 0.52 : 0.22;
    curZoom += (targetZoom - curZoom) * ease;
    curPanX += (targetPanX - curPanX) * ease;
    curPanY += (targetPanY - curPanY) * ease;

    const done =
      Math.abs(targetZoom - curZoom) < 0.002 &&
      Math.abs(targetPanX - curPanX) < 0.25 &&
      Math.abs(targetPanY - curPanY) < 0.25;

    if (done) {
      curZoom = targetZoom;
      curPanX = targetPanX;
      curPanY = targetPanY;
      applyCanvasTransform();
      lbRafId = null;
    } else {
      applyCanvasTransform();
      lbRafId = window.requestAnimationFrame(tickZoomAnimation);
    }
  }

  function scheduleZoomTick(instant) {
    const clamped = clampTargetPan(targetZoom, targetPanX, targetPanY);
    targetPanX = clamped.x;
    targetPanY = clamped.y;
    if (instant || prefersReducedMotion.matches) {
      curZoom = targetZoom;
      curPanX = targetPanX;
      curPanY = targetPanY;
      applyCanvasTransform();
      if (lbRafId) {
        window.cancelAnimationFrame(lbRafId);
        lbRafId = null;
      }
      return;
    }
    if (!lbRafId) {
      lbRafId = window.requestAnimationFrame(tickZoomAnimation);
    }
  }

  // Fokus-Zoom: Hält exakt den Pixel unter Mauszeiger / Pinch-Mitte verankert!
  function zoomAroundPoint(nextZoom, clientX, clientY, instant) {
    const prevZ = targetZoom;
    const clampedZ = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, nextZoom));
    if (clampedZ <= 1.02) {
      targetZoom = 1;
      targetPanX = 0;
      targetPanY = 0;
      scheduleZoomTick(instant);
      return;
    }

    if (lbStage && typeof clientX === "number" && typeof clientY === "number") {
      const rect = lbStage.getBoundingClientRect();
      const ox = clientX - (rect.left + rect.width / 2);
      const oy = clientY - (rect.top + rect.height / 2);
      const ratio = clampedZ / prevZ;
      targetPanX = ox - (ox - targetPanX) * ratio;
      targetPanY = oy - (oy - targetPanY) * ratio;
    } else {
      const ratio = clampedZ / prevZ;
      targetPanX *= ratio;
      targetPanY *= ratio;
    }
    targetZoom = clampedZ;
    scheduleZoomTick(instant);
  }

  // Zeichnet das geschützte High-DPI-Canvas EINMAL pro Bild-Load; danach läuft Zoom 100 % auf der GPU!
  function renderHighResCanvasBase() {
    if (!lbCanvas || !lbStage || !lbImgObj || !lbImgObj.complete) return;
    const rect = lbStage.getBoundingClientRect();
    stageW = Math.max(280, Math.floor(rect.width));
    stageH = Math.max(240, Math.floor(rect.height));

    const iw = lbImgObj.naturalWidth || 600;
    const ih = lbImgObj.naturalHeight || 800;
    const fitScale = Math.min((stageW - 24) / iw, (stageH - 24) / ih);
    baseDrawW = Math.max(120, Math.round(iw * fitScale));
    baseDrawH = Math.max(120, Math.round(ih * fitScale));

    // Bis zu 2048px Kantenlänge cappen (verhindert VRAM-OOM auf mobilen Safari-Geräten)
    const rawDpr = Math.min((window.devicePixelRatio || 1) * 1.6, 3);
    const maxEdge = Math.max(baseDrawW, baseDrawH);
    const dpr = maxEdge * rawDpr > MAX_CANVAS_DIM ? MAX_CANVAS_DIM / maxEdge : rawDpr;
    lbCanvas.width = Math.max(1, Math.floor(baseDrawW * dpr));
    lbCanvas.height = Math.max(1, Math.floor(baseDrawH * dpr));
    lbCanvas.style.width = `${baseDrawW}px`;
    lbCanvas.style.height = `${baseDrawH}px`;

    const ctx = lbCanvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, baseDrawW, baseDrawH);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(lbImgObj, 0, 0, baseDrawW, baseDrawH);

    // Dezenter CYBORG-Ausstellungs-Schutzstempel unten rechts auf der Canvas-Fläche
    const badgeW = Math.min(194, baseDrawW - 12);
    const badgeH = 22;
    const bx = Math.max(6, baseDrawW - badgeW - 6);
    const by = Math.max(6, baseDrawH - badgeH - 6);
    ctx.fillStyle = "rgba(20, 27, 45, 0.62)";
    ctx.fillRect(bx, by, badgeW, badgeH);
    ctx.fillStyle = "#FDF7E7";
    ctx.font = "700 10.5px system-ui, -apple-system, sans-serif";
    ctx.fillText("🛡️ BHM Ausstellung · Geschützt", bx + 7, by + 15);

    scheduleZoomTick(true);
  }

  function renderCanvasLoadError() {
    if (!lbCanvas || !lbStage) return;
    const w = 360;
    const h = 220;
    baseDrawW = w;
    baseDrawH = h;
    lbCanvas.width = w;
    lbCanvas.height = h;
    lbCanvas.style.width = `${w}px`;
    lbCanvas.style.height = `${h}px`;
    const ctx = lbCanvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#1C1F33";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#D99B26";
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = "#FAF7F0";
    ctx.font = "700 14px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Bild konnte nicht geladen werden.", w / 2, h / 2 - 4);
    ctx.font = "500 12px system-ui, -apple-system, sans-serif";
    ctx.fillStyle = "#DDD2BC";
    ctx.fillText("Bitte versuche es erneut.", w / 2, h / 2 + 18);
    scheduleZoomTick(true);
  }

  function loadLightboxSlide(idx) {
    if (!lbItems.length) return;
    const token = ++lbLoadToken;
    lbIndex = ((idx % lbItems.length) + lbItems.length) % lbItems.length;
    const item = lbItems[lbIndex];
    targetZoom = 1;
    targetPanX = 0;
    targetPanY = 0;
    curZoom = 1;
    curPanX = 0;
    curPanY = 0;
    lbImgObj = null;

    if (lbCaption) lbCaption.textContent = item.caption || item.alt || "Ausstellungsfoto";
    if (lbSourceWrap) {
      lbSourceWrap.textContent = "";
      if (item.sourceUrl) {
        lbSourceWrap.hidden = false;
        lbSourceWrap.appendChild(document.createTextNode("Bildquelle: "));
        lbSourceWrap.appendChild(
          el(
            "a",
            {
              href: item.sourceUrl,
              target: "_blank",
              rel: "noopener noreferrer",
              class: "cyborg-lb__source-link",
            },
            `${item.sourceLabel || "Quelle öffnen"} ↗`
          )
        );
      } else {
        lbSourceWrap.hidden = true;
      }
    }
    if (lbCounter) {
      lbCounter.textContent = lbItems.length > 1 ? `Foto ${lbIndex + 1} / ${lbItems.length}` : "Vollbild · Geschützte Ansicht";
    }
    if (lbPrevBtn) lbPrevBtn.hidden = lbItems.length <= 1;
    if (lbNextBtn) lbNextBtn.hidden = lbItems.length <= 1;

    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      if (token !== lbLoadToken || !lightbox || !lightbox.open) return;
      lbImgObj = img;
      renderHighResCanvasBase();
    };
    img.onerror = () => {
      if (token !== lbLoadToken || !lightbox || !lightbox.open) return;
      renderCanvasLoadError();
    };
    img.src = item.src;
    if (lbCanvas) lbCanvas.setAttribute("aria-label", item.alt || item.caption || "Ausstellungsfoto");
  }

  function ensureLightbox() {
    if (lightbox) return lightbox;

    lbCounter = el("span", { class: "cyborg-lb__counter" }, "Vollbild");
    lbZoomOutBtn = el("button", { type: "button", class: "cyborg-lb__ctrl", "aria-label": "Verkleinern" }, "−");
    lbZoomResetBtn = el("button", { type: "button", class: "cyborg-lb__ctrl cyborg-lb__ctrl--pct", "aria-label": "Zoom auf 100 Prozent zurücksetzen" }, "100 %");
    lbZoomInBtn = el("button", { type: "button", class: "cyborg-lb__ctrl", "aria-label": "Vergrößern" }, "＋");
    const closeBtn = el("button", { type: "button", class: "cyborg-lb__close", "aria-label": "Vollbild schließen" }, "✕");

    lbZoomOutBtn.addEventListener("click", () => zoomAroundPoint(targetZoom / 1.35));
    lbZoomInBtn.addEventListener("click", () => zoomAroundPoint(targetZoom * 1.35));
    lbZoomResetBtn.addEventListener("click", () => zoomAroundPoint(1));
    closeBtn.addEventListener("click", () => lightbox.close());

    const bar = el(
      "div",
      { class: "cyborg-lb__bar" },
      el("div", { class: "cyborg-lb__bar-left" },
        el("span", { class: "cyborg-lb__shield", "aria-hidden": "true" }, "🛡️"),
        lbCounter),
      el("div", { class: "cyborg-lb__zoom", role: "group", "aria-label": "Zoom-Steuerung" },
        lbZoomOutBtn,
        lbZoomResetBtn,
        lbZoomInBtn),
      closeBtn
    );

    lbCanvas = el("canvas", { class: "cyborg-lb__canvas", role: "img", "aria-label": "Ausstellungsfoto" });
    lbPrevBtn = el("button", { type: "button", class: "cyborg-lb__nav cyborg-lb__nav--prev", "aria-label": "Vorheriges Foto" }, "‹");
    lbNextBtn = el("button", { type: "button", class: "cyborg-lb__nav cyborg-lb__nav--next", "aria-label": "Nächstes Foto" }, "›");
    lbPrevBtn.addEventListener("click", () => loadLightboxSlide(lbIndex - 1));
    lbNextBtn.addEventListener("click", () => loadLightboxSlide(lbIndex + 1));

    const shieldOverlay = el(
      "div",
      { class: "cyborg-lb__cloak", "aria-hidden": "true" },
      el("strong", null, "🛡️ CYBORG Foto-Schutz aktiv"),
      el("span", null, "Screenshots und Bildkopien sind in dieser Ausstellung deaktiviert.")
    );

    lbStage = el("div", { class: "cyborg-lb__stage" }, lbPrevBtn, lbCanvas, lbNextBtn, shieldOverlay);
    lbCaption = el("p", { id: "cyborg-lb-title", class: "cyborg-lb__caption" }, "");
    lbSourceWrap = el("p", { class: "cyborg-lb__source", hidden: true });
    const hint = el("p", { class: "cyborg-lb__hint" }, "Nahtlos zoomen: Mausrad, 2-Finger-Pinch, ＋/− oder Doppeltipp · bei Zoom ziehen");

    const foot = el("div", { class: "cyborg-lb__foot" }, lbCaption, lbSourceWrap, hint);

    lightbox = el(
      "dialog",
      {
        id: "cyborg-lightbox",
        class: "cyborg-lb",
        closedby: "any",
        "aria-labelledby": "cyborg-lb-title",
      },
      bar,
      lbStage,
      foot
    );

    // Stufenloser Mausrad- & Trackpad-Zoom exakt zum Cursor
    lbStage.addEventListener(
      "wheel",
      (ev) => {
        ev.preventDefault();
        const factor = Math.exp(-ev.deltaY * 0.0022);
        zoomAroundPoint(targetZoom * factor, ev.clientX, ev.clientY, false);
      },
      { passive: false }
    );

    // Doppeltipp / Doppelklick toggelt weich 1x <-> 2.4x auf den angetippten Punkt
    let lastTapTime = 0;
    lbStage.addEventListener("dblclick", (ev) => {
      if (ev.target instanceof Element && ev.target.closest("button, a")) return;
      zoomAroundPoint(targetZoom > 1.15 ? 1 : 2.4, ev.clientX, ev.clientY, false);
    });

    // Multi-Touch 2-Finger-Pinch + 1-Finger-Panning
    lbStage.addEventListener("pointerdown", (ev) => {
      if (ev.target instanceof Element && ev.target.closest("button, a")) return;
      activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      try {
        lbStage.setPointerCapture?.(ev.pointerId);
      } catch {
        // Synthetische oder bereits beendete Pointer ignorieren
      }

      if (activePointers.size === 2) {
        isPanning = false;
        const pts = Array.from(activePointers.values());
        pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        pinchStartZoom = targetZoom;
      } else if (activePointers.size === 1) {
        if (ev.pointerType === "touch") {
          const now = Date.now();
          if (now - lastTapTime < 280) {
            zoomAroundPoint(targetZoom > 1.15 ? 1 : 2.4, ev.clientX, ev.clientY, false);
            lastTapTime = 0;
            return;
          }
          lastTapTime = now;
        }
        if (targetZoom > 1.03) {
          isPanning = true;
          panStartX = ev.clientX - targetPanX;
          panStartY = ev.clientY - targetPanY;
        }
      }
    });

    lbStage.addEventListener("pointermove", (ev) => {
      if (!activePointers.has(ev.pointerId)) return;
      activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

      if (activePointers.size === 2 && pinchStartDist > 0) {
        const pts = Array.from(activePointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        const midX = (pts[0].x + pts[1].x) / 2;
        const midY = (pts[0].y + pts[1].y) / 2;
        const nextZ = pinchStartZoom * (dist / pinchStartDist);
        zoomAroundPoint(nextZ, midX, midY, false);
      } else if (isPanning && activePointers.size === 1) {
        targetPanX = ev.clientX - panStartX;
        targetPanY = ev.clientY - panStartY;
        scheduleZoomTick(false);
      }
    });

    const endPointer = (ev) => {
      activePointers.delete(ev.pointerId);
      if (activePointers.size < 2) pinchStartDist = 0;
      if (activePointers.size === 1 && targetZoom > 1.03) {
        const remaining = Array.from(activePointers.values())[0];
        isPanning = true;
        panStartX = remaining.x - targetPanX;
        panStartY = remaining.y - targetPanY;
      } else if (activePointers.size === 0) {
        isPanning = false;
      }
    };
    lbStage.addEventListener("pointerup", endPointer);
    lbStage.addEventListener("pointercancel", endPointer);

    // Safari closedby="any" Fallback
    if (!("closedBy" in window.HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = lightbox.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let downOut = false;
      lightbox.addEventListener("pointerdown", (e) => { downOut = outside(e); });
      lightbox.addEventListener("pointercancel", () => { downOut = false; });
      lightbox.addEventListener("pointerup", (e) => {
        if (downOut && outside(e)) lightbox.close();
        downOut = false;
      });
    }

    lightbox.addEventListener("close", () => {
      lightbox.returnValue = "";
      lbLoadToken++;
      isPanning = false;
      activePointers.clear();
      if (lbRafId) {
        window.cancelAnimationFrame(lbRafId);
        lbRafId = null;
      }
    });

    // Tastatur im Vollbild: +/- Zoom, Pfeile für Slides
    lightbox.addEventListener("keydown", (ev) => {
      if (ev.key === "+" || ev.key === "=") {
        ev.preventDefault();
        zoomAroundPoint(targetZoom * 1.3);
      } else if (ev.key === "-" || ev.key === "_") {
        ev.preventDefault();
        zoomAroundPoint(targetZoom / 1.3);
      } else if (ev.key === "0") {
        ev.preventDefault();
        zoomAroundPoint(1);
      } else if (ev.key === "ArrowRight" && lbItems.length > 1 && targetZoom <= 1.03) {
        ev.preventDefault();
        loadLightboxSlide(lbIndex + 1);
      } else if (ev.key === "ArrowLeft" && lbItems.length > 1 && targetZoom <= 1.03) {
        ev.preventDefault();
        loadLightboxSlide(lbIndex - 1);
      }
    });

    let resizeRaf = 0;
    window.addEventListener(
      "resize",
      () => {
        if (!lightbox || !lightbox.open || resizeRaf) return;
        resizeRaf = window.requestAnimationFrame(() => {
          resizeRaf = 0;
          if (lightbox && lightbox.open) renderHighResCanvasBase();
        });
      },
      { passive: true }
    );

    document.body.appendChild(lightbox);
    return lightbox;
  }

  function extractSourceMeta(imgEl) {
    const url = imgEl.getAttribute("data-source-url") || "";
    const label = imgEl.getAttribute("data-source-label") || "";
    if (url) return { sourceUrl: url, sourceLabel: label || "Bildquelle" };
    const fig = imgEl.closest("figure, .bhm-slideshow__slide");
    const link = fig ? fig.querySelector(".photo-credit a[href]") : null;
    if (link) {
      return {
        sourceUrl: link.getAttribute("href") || "",
        sourceLabel: link.textContent.replace(/\s*↗\s*$/, "").trim(),
      };
    }
    return { sourceUrl: "", sourceLabel: "" };
  }

  function openLightboxForImage(imgEl) {
    const src = imgEl.getAttribute("src");
    if (!src) return;

    // Falls Teil einer Slideshow -> alle Slides als Galerie übergeben!
    const slideshow = imgEl.closest(".bhm-slideshow");
    let items = [];
    let startIdx = 0;
    if (slideshow) {
      const slideImgs = Array.from(slideshow.querySelectorAll(".bhm-slideshow__img"));
      items = slideImgs.map((si) => {
        const capEl = si.closest(".bhm-slideshow__slide")?.querySelector(".bhm-slideshow__caption");
        const meta = extractSourceMeta(si);
        return {
          src: si.getAttribute("src"),
          alt: si.getAttribute("alt") || "Ausstellungsfoto",
          caption: capEl ? capEl.textContent.trim() : si.getAttribute("alt") || "",
          sourceUrl: meta.sourceUrl,
          sourceLabel: meta.sourceLabel,
        };
      });
      startIdx = Math.max(0, slideImgs.indexOf(imgEl));
    } else {
      const figCap = imgEl.closest("figure")?.querySelector("figcaption:not(.photo-credit)");
      const meta = extractSourceMeta(imgEl);
      items = [
        {
          src,
          alt: imgEl.getAttribute("alt") || "Ausstellungsfoto",
          caption: figCap ? figCap.textContent.trim() : imgEl.getAttribute("alt") || "Ausstellungsfoto",
          sourceUrl: meta.sourceUrl,
          sourceLabel: meta.sourceLabel,
        },
      ];
    }

    const dlg = ensureLightbox();
    lbItems = items;
    if (!dlg.open) dlg.showModal();
    loadLightboxSlide(startIdx);
    dlg.querySelector(".cyborg-lb__close")?.focus({ preventScroll: true });
  }

  function initZoomTriggers() {
    // Klick auf große Porträts, Slideshow-Fotos oder dedizierte Vollbild-Buttons
    document.addEventListener("click", (ev) => {
      const target = ev.target;
      if (!(target instanceof Element)) return;

      const zoomBtn = target.closest("[data-zoom-target], [data-cyborg-zoom]");
      if (zoomBtn) {
        const sel = zoomBtn.getAttribute("data-zoom-target");
        const img = sel ? document.querySelector(sel) : zoomBtn.closest("figure, .bhm-slideshow__slide")?.querySelector("img");
        if (img) {
          ev.preventDefault();
          openLightboxForImage(img);
        }
        return;
      }

      const img = target.closest(".portrait-frame img, .bhm-slideshow__img");
      if (img && !target.closest("a")) {
        ev.preventDefault();
        openLightboxForImage(img);
      }
    });

    document.addEventListener("keydown", (ev) => {
      if (ev.key !== "Enter" && ev.key !== " ") return;
      const target = ev.target;
      if (target instanceof HTMLImageElement && target.classList.contains("cyborg-zoomable-img")) {
        ev.preventDefault();
        openLightboxForImage(target);
      }
    });
  }

  /* =========================================================================
     3. BARRIEREFREIE SLIDESHOWS (Scroll-Snap + Marker + Vollbild-Zoom)
     ========================================================================= */
  function initSlideshows() {
    const carousels = document.querySelectorAll(".bhm-slideshow");
    carousels.forEach((carousel) => {
      const track = carousel.querySelector(".bhm-slideshow__track");
      const slides = Array.from(carousel.querySelectorAll(".bhm-slideshow__slide"));
      const prevBtn = carousel.querySelector("[data-slide-dir='prev']");
      const nextBtn = carousel.querySelector("[data-slide-dir='next']");
      const markersNav = carousel.querySelector(".bhm-slideshow__markers");
      const statusEl = carousel.querySelector(".bhm-slideshow__status");
      if (!track || slides.length === 0) return;

      let active = 0;
      const markers = [];

      if (markersNav && slides.length > 1) {
        slides.forEach((slide, idx) => {
          const label = slide.getAttribute("data-marker-name") || `Folie ${idx + 1} von ${slides.length}`;
          const dot = el("button", {
            type: "button",
            class: "bhm-slideshow__dot",
            "aria-label": label,
            "aria-current": idx === 0 ? "true" : "false",
          });
          dot.addEventListener("click", () => scrollToSlide(idx));
          markersNav.appendChild(dot);
          markers.push(dot);
        });
      }

      function syncActive(idx, announce) {
        active = idx;
        markers.forEach((m, i) => m.setAttribute("aria-current", i === idx ? "true" : "false"));
        if (announce && statusEl) {
          statusEl.textContent = `Bild ${idx + 1} von ${slides.length}`;
        }
      }

      function scrollToSlide(idx) {
        const next = ((idx % slides.length) + slides.length) % slides.length;
        const target = slides[next];
        if (!target) return;
        const offset = target.offsetLeft - track.offsetLeft;
        track.scrollTo({
          left: offset,
          behavior: prefersReducedMotion.matches ? "auto" : "smooth",
        });
        syncActive(next, true);
      }

      if (prevBtn) prevBtn.addEventListener("click", () => scrollToSlide(active - 1));
      if (nextBtn) nextBtn.addEventListener("click", () => scrollToSlide(active + 1));

      let raf = 0;
      track.addEventListener("scroll", () => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          const center = track.scrollLeft + track.clientWidth / 2;
          let best = 0;
          let bestDist = Infinity;
          slides.forEach((s, i) => {
            const sc = s.offsetLeft - track.offsetLeft + s.clientWidth / 2;
            const d = Math.abs(sc - center);
            if (d < bestDist) {
              bestDist = d;
              best = i;
            }
          });
          if (best !== active) syncActive(best, false);
        });
      }, { passive: true });
    });
  }

  /* =========================================================================
     4. SEITEN-ÜBERGÄNGE (Cross-Document View Transitions + Universal-Fallback)
     ========================================================================= */
  const SECTION_ORDER = [
    "/",
    "/ereignisse/",
    "/gedenken/",
    "/jetztzeit/",
    "/podcasts/",
    "/entdecken/",
    "/weltkarte/",
    "/touren/",
    "/quiz/",
    "/datenschutz/",
  ];
  function sectionRank(pathname) {
    const p = String(pathname || "/");
    if (/\/p\//.test(p)) return 0.5;
    for (let i = SECTION_ORDER.length - 1; i >= 1; i--) {
      if (p.includes(SECTION_ORDER[i])) return i;
    }
    return 0;
  }

  let nativeVTUsed = false;
  function clearFallbackEnterClasses() {
    const mainEl = document.querySelector("main");
    if (mainEl) {
      mainEl.classList.remove("bhm-enter", "bhm-enter--forward", "bhm-enter--back", "bhm-enter--fade");
    }
  }

  if ("onpagereveal" in window) {
    window.addEventListener("pagereveal", (ev) => {
      if (!ev.viewTransition || prefersReducedMotion.matches) return;
      nativeVTUsed = true;
      clearFallbackEnterClasses();
      try {
        const fromUrl = window.navigation?.activation?.from?.url;
        if (fromUrl) {
          const fromRank = sectionRank(new URL(fromUrl).pathname);
          const toRank = sectionRank(window.location.pathname);
          ev.viewTransition.types.add(toRank >= fromRank ? "nav-forward" : "nav-back");
        } else {
          ev.viewTransition.types.add("nav-fade");
        }
      } catch {
        // Fallback auf CSS Standard-Übergang
      }
    });
  }

  function initUniversalPageTransitions() {
    if (prefersReducedMotion.matches) return;

    // Sanfter Gold-Fortschrittsbalken am oberen Rand + sanfter Seiten-Einblend-Glide
    // (greift auch in Android Chrome Custom Tabs, Firefox & WebViews ohne Cross-Document-VT)
    let navBar = document.getElementById("bhm-nav-bar");
    if (!navBar) {
      navBar = el("div", { id: "bhm-nav-bar", class: "bhm-nav-bar", "aria-hidden": "true" });
      document.body.appendChild(navBar);
    }

    const maybeRunFallbackEnter = () => {
      if (nativeVTUsed) return;
      const mainEl = document.querySelector("main");
      if (!mainEl) return;
      let dir = "fade";
      try {
        dir = window.sessionStorage.getItem("bhm_nav_dir") || "fade";
        window.sessionStorage.removeItem("bhm_nav_dir");
      } catch {
        // ignorieren
      }
      mainEl.classList.add("bhm-enter", `bhm-enter--${dir}`);
      mainEl.addEventListener("animationend", clearFallbackEnterClasses, { once: true });
    };

    if (!nativeVTUsed) {
      if ("onpagereveal" in window) {
        window.requestAnimationFrame(maybeRunFallbackEnter);
      } else {
        maybeRunFallbackEnter();
      }
    }

    // Bei Klick auf interne Links: Richtung merken & dezenten Gold-Balken starten
    document.addEventListener("click", (ev) => {
      if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      const a = ev.target instanceof Element ? ev.target.closest("a[href]") : null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const href = a.getAttribute("href") || "";
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      let dest;
      try {
        dest = new URL(a.href, window.location.href);
      } catch {
        return;
      }
      if (dest.origin !== window.location.origin) return;
      if (dest.pathname === window.location.pathname && dest.search === window.location.search) return;

      const fromRank = sectionRank(window.location.pathname);
      const toRank = sectionRank(dest.pathname);
      const dir = toRank >= fromRank ? "forward" : "back";
      try {
        window.sessionStorage.setItem("bhm_nav_dir", dir);
      } catch {
        // ignorieren
      }
      navBar.classList.add("is-active");
    });

    window.addEventListener("pageshow", () => {
      navBar.classList.remove("is-active");
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      initPhotoProtection();
      initZoomTriggers();
      initSlideshows();
      initUniversalPageTransitions();
    });
  } else {
    initPhotoProtection();
    initZoomTriggers();
    initSlideshows();
    initUniversalPageTransitions();
  }
})();
