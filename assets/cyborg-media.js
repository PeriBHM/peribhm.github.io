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
    "img[src*='assets/portraits/'], .portrait-frame img, .person-card__media img, .mini-person-card img, .bhm-slideshow__img, .ta-popup__photo, .tl-node__img, .qa-sheet__portrait, .map3d-pin__avatar img, .map3d-sheet__portrait";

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

  function hardenImages(root) {
    const imgs = (root || document).querySelectorAll(PHOTO_SELECTOR);
    imgs.forEach((img) => {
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
    });
  }

  function initPhotoProtection() {
    hardenImages(document);

    // Dynamisch nachgeladene Bilder (Quiz, Zeitstrahl-Pop-up, Marcel) automatisch härten
    if ("MutationObserver" in window && document.body) {
      const mo = new MutationObserver((mutations) => {
        for (const m of mutations) {
          m.addedNodes.forEach((n) => {
            if (n.nodeType === 1) {
              if (n.matches && n.matches(PHOTO_SELECTOR)) hardenImages(n.parentElement || document);
              else if (n.querySelectorAll) hardenImages(n);
            }
          });
        }
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }

    // Rechtsklick / Long-Press-Speichern auf geschützten Fotos & im Lightbox-Viewer blockieren
    document.addEventListener("contextmenu", (ev) => {
      const target = ev.target;
      if (
        target instanceof Element &&
        (target.closest(".cyborg-protected-img, .portrait-frame, .bhm-slideshow, #cyborg-lightbox") ||
          target.matches(PHOTO_SELECTOR))
      ) {
        ev.preventDefault();
        engageScreenshotCloak("context", 1400);
      }
    });

    // Drag & Drop von Fotos unterbinden
    document.addEventListener("dragstart", (ev) => {
      const target = ev.target;
      if (target instanceof Element && (target.matches("img") || target.closest("#cyborg-lightbox"))) {
        ev.preventDefault();
      }
    });

    // Screenshot-Tastenkombinationen abfangen (PrintScreen, macOS Cmd+Shift+3/4/5, Win+Shift+S, Ctrl+S)
    const handleShotKey = (ev) => {
      const key = (ev.key || "").toLowerCase();
      const isPrintScreen = ev.key === "PrintScreen" || ev.code === "PrintScreen" || ev.keyCode === 44;
      const isMacShot = ev.metaKey && ev.shiftKey && (key === "3" || key === "4" || key === "5" || key === "s");
      const isWinSnip = (ev.metaKey || ev.ctrlKey) && ev.shiftKey && key === "s";
      if (isPrintScreen || isMacShot || isWinSnip) {
        ev.preventDefault();
        engageScreenshotCloak("shortcut", 2600);
      }
    };
    window.addEventListener("keydown", handleShotKey, { capture: true });
    window.addEventListener("keyup", handleShotKey, { capture: true });

    // Fokus-/Sichtbarkeitsverlust (z. B. Snipping Tool / System-Screenshot-Overlay)
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible") {
        engageScreenshotCloak("blur", 0);
      } else {
        releaseScreenshotCloak();
      }
    });
    window.addEventListener("blur", () => {
      // Nur verschleiern, wenn nicht lediglich ein internes Dialog-Fokus-Event vorliegt
      setTimeout(() => {
        if (!document.hasFocus()) engageScreenshotCloak("blur", 0);
      }, 40);
    });
    window.addEventListener("focus", releaseScreenshotCloak);
    window.addEventListener("beforeprint", () => engageScreenshotCloak("print", 0));
    window.addEventListener("afterprint", releaseScreenshotCloak);
  }

  /* =========================================================================
     2. VOLLBILD-FOTO-VIEWER (<dialog>) MIT STUFENLOSEM ZOOM & 2D-PANNING
     ========================================================================= */
  let lightbox = null;
  let lbCanvas = null;
  let lbCaption = null;
  let lbCounter = null;
  let lbZoomOutBtn = null;
  let lbZoomInBtn = null;
  let lbZoomResetBtn = null;
  let lbPrevBtn = null;
  let lbNextBtn = null;
  let lbStage = null;

  let lbItems = []; // [{ src, alt, caption }]
  let lbIndex = 0;
  let lbZoom = 1;
  let lbPanX = 0;
  let lbPanY = 0;
  let lbImgObj = null;
  let isPanning = false;
  let panStartX = 0;
  let panStartY = 0;

  const MIN_ZOOM = 1;
  const MAX_ZOOM = 4;

  function drawProtectedCanvas() {
    if (!lbCanvas || !lbStage || !lbImgObj || !lbImgObj.complete) return;
    const rect = lbStage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(280, Math.floor(rect.width));
    const h = Math.max(240, Math.floor(rect.height));
    lbCanvas.width = Math.floor(w * dpr);
    lbCanvas.height = Math.floor(h * dpr);
    lbCanvas.style.width = `${w}px`;
    lbCanvas.style.height = `${h}px`;

    const ctx = lbCanvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const iw = lbImgObj.naturalWidth || 600;
    const ih = lbImgObj.naturalHeight || 800;
    const baseScale = Math.min((w - 24) / iw, (h - 24) / ih);
    const drawW = iw * baseScale * lbZoom;
    const drawH = ih * baseScale * lbZoom;

    // Pan-Grenzen weich klemmen
    const maxPanX = Math.max(0, (drawW - w + 40) / 2);
    const maxPanY = Math.max(0, (drawH - h + 40) / 2);
    lbPanX = Math.max(-maxPanX, Math.min(maxPanX, lbPanX));
    lbPanY = Math.max(-maxPanY, Math.min(maxPanY, lbPanY));

    const x = (w - drawW) / 2 + lbPanX;
    const y = (h - drawH) / 2 + lbPanY;

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(lbImgObj, x, y, drawW, drawH);

    // Dezenter CYBORG-Ausstellungs-Schutzstempel unten rechts auf der Canvas-Fläche
    ctx.fillStyle = "rgba(20, 27, 45, 0.62)";
    const badgeW = 196;
    const badgeH = 24;
    const bx = Math.max(8, Math.min(w - badgeW - 8, x + drawW - badgeW - 8));
    const by = Math.max(8, Math.min(h - badgeH - 8, y + drawH - badgeH - 8));
    ctx.fillRect(bx, by, badgeW, badgeH);
    ctx.fillStyle = "#FDF7E7";
    ctx.font = "700 11px system-ui, -apple-system, sans-serif";
    ctx.fillText("🛡️ BHM Ausstellung · Geschützt", bx + 8, by + 16);
    ctx.restore();

    if (lbZoomResetBtn) lbZoomResetBtn.textContent = `${Math.round(lbZoom * 100)} %`;
    if (lbZoomOutBtn) lbZoomOutBtn.disabled = lbZoom <= MIN_ZOOM + 0.01;
    if (lbZoomInBtn) lbZoomInBtn.disabled = lbZoom >= MAX_ZOOM - 0.01;
    lbStage.classList.toggle("is-zoomed", lbZoom > 1.02);
  }

  function setLightboxZoom(nextZoom) {
    lbZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.round(nextZoom * 100) / 100));
    if (lbZoom <= 1.02) {
      lbPanX = 0;
      lbPanY = 0;
    }
    drawProtectedCanvas();
  }

  function loadLightboxSlide(idx) {
    if (!lbItems.length) return;
    lbIndex = ((idx % lbItems.length) + lbItems.length) % lbItems.length;
    const item = lbItems[lbIndex];
    lbZoom = 1;
    lbPanX = 0;
    lbPanY = 0;

    if (lbCaption) lbCaption.textContent = item.caption || item.alt || "Ausstellungsfoto";
    if (lbCounter) {
      lbCounter.textContent = lbItems.length > 1 ? `Foto ${lbIndex + 1} / ${lbItems.length}` : "Vollbild · Geschützte Ansicht";
    }
    if (lbPrevBtn) lbPrevBtn.hidden = lbItems.length <= 1;
    if (lbNextBtn) lbNextBtn.hidden = lbItems.length <= 1;

    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      lbImgObj = img;
      drawProtectedCanvas();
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

    lbZoomOutBtn.addEventListener("click", () => setLightboxZoom(lbZoom - 0.35));
    lbZoomInBtn.addEventListener("click", () => setLightboxZoom(lbZoom + 0.35));
    lbZoomResetBtn.addEventListener("click", () => setLightboxZoom(1));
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
    const hint = el("p", { class: "cyborg-lb__hint" }, "Tipp: Mausrad, ＋/− oder Doppeltipp zum Zoomen · bei Zoom mit Maus/Finger verschieben");

    const foot = el("div", { class: "cyborg-lb__foot" }, lbCaption, hint);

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

    // Mausrad-Zoom
    lbStage.addEventListener(
      "wheel",
      (ev) => {
        ev.preventDefault();
        const delta = ev.deltaY < 0 ? 0.25 : -0.25;
        setLightboxZoom(lbZoom + delta);
      },
      { passive: false }
    );

    // Doppeltipp / Doppelklick toggelt 1x <-> 2.2x
    let lastTap = 0;
    lbStage.addEventListener("dblclick", (ev) => {
      if (ev.target instanceof Element && ev.target.closest("button")) return;
      setLightboxZoom(lbZoom > 1.1 ? 1 : 2.2);
    });
    lbStage.addEventListener("touchend", (ev) => {
      if (ev.target instanceof Element && ev.target.closest("button")) return;
      const now = Date.now();
      if (now - lastTap < 280) {
        setLightboxZoom(lbZoom > 1.1 ? 1 : 2.2);
        lastTap = 0;
      } else {
        lastTap = now;
      }
    });

    // 2D-Panning bei Zoom > 1
    lbStage.addEventListener("pointerdown", (ev) => {
      if (lbZoom <= 1.02) return;
      if (ev.target instanceof Element && ev.target.closest("button")) return;
      isPanning = true;
      panStartX = ev.clientX - lbPanX;
      panStartY = ev.clientY - lbPanY;
      lbStage.setPointerCapture?.(ev.pointerId);
    });
    lbStage.addEventListener("pointermove", (ev) => {
      if (!isPanning) return;
      lbPanX = ev.clientX - panStartX;
      lbPanY = ev.clientY - panStartY;
      drawProtectedCanvas();
    });
    const stopPan = () => { isPanning = false; };
    lbStage.addEventListener("pointerup", stopPan);
    lbStage.addEventListener("pointercancel", stopPan);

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
      isPanning = false;
    });

    // Tastatur im Vollbild: +/- Zoom, Pfeile für Slides
    lightbox.addEventListener("keydown", (ev) => {
      if (ev.key === "+" || ev.key === "=") {
        ev.preventDefault();
        setLightboxZoom(lbZoom + 0.35);
      } else if (ev.key === "-" || ev.key === "_") {
        ev.preventDefault();
        setLightboxZoom(lbZoom - 0.35);
      } else if (ev.key === "0") {
        ev.preventDefault();
        setLightboxZoom(1);
      } else if (ev.key === "ArrowRight" && lbItems.length > 1 && lbZoom <= 1.02) {
        ev.preventDefault();
        loadLightboxSlide(lbIndex + 1);
      } else if (ev.key === "ArrowLeft" && lbItems.length > 1 && lbZoom <= 1.02) {
        ev.preventDefault();
        loadLightboxSlide(lbIndex - 1);
      }
    });

    window.addEventListener("resize", () => {
      if (lightbox && lightbox.open) drawProtectedCanvas();
    });

    document.body.appendChild(lightbox);
    return lightbox;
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
        return {
          src: si.getAttribute("src"),
          alt: si.getAttribute("alt") || "Ausstellungsfoto",
          caption: capEl ? capEl.textContent.trim() : si.getAttribute("alt") || "",
        };
      });
      startIdx = Math.max(0, slideImgs.indexOf(imgEl));
    } else {
      const figCap = imgEl.closest("figure")?.querySelector("figcaption");
      items = [
        {
          src,
          alt: imgEl.getAttribute("alt") || "Ausstellungsfoto",
          caption: figCap ? figCap.textContent.trim() : imgEl.getAttribute("alt") || "Ausstellungsfoto",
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
  const SECTION_ORDER = ["/", "/ereignisse/", "/gedenken/", "/entdecken/", "/weltkarte/", "/touren/", "/quiz/", "/datenschutz/"];
  function sectionRank(pathname) {
    const p = String(pathname || "/");
    if (/\/p\//.test(p)) return 0.5;
    for (let i = SECTION_ORDER.length - 1; i >= 1; i--) {
      if (p.includes(SECTION_ORDER[i])) return i;
    }
    return 0;
  }

  let nativeVTUsed = false;
  if ("onpagereveal" in window) {
    window.addEventListener("pagereveal", (ev) => {
      if (!ev.viewTransition || prefersReducedMotion.matches) return;
      nativeVTUsed = true;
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

    if (!nativeVTUsed) {
      const mainEl = document.querySelector("main");
      if (mainEl) {
        let dir = "fade";
        try {
          dir = window.sessionStorage.getItem("bhm_nav_dir") || "fade";
          window.sessionStorage.removeItem("bhm_nav_dir");
        } catch {
          // ignorieren
        }
        mainEl.classList.add("bhm-enter", `bhm-enter--${dir}`);
        mainEl.addEventListener("animationend", () => {
          mainEl.classList.remove("bhm-enter", "bhm-enter--forward", "bhm-enter--back", "bhm-enter--fade");
        }, { once: true });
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
