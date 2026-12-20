/* Interaktive 3D-Relief-Weltkarte (/weltkarte/) – 100 % lokal, 0 externe CDNs, CYBORG-CSP- & SRI-sicher.
   Funktionen:
   - 3D-Topografie-Relief-Ebene (CSS 3D preserve-3d + schaltbare 3D-Neigung: 34° / 48° / 0°)
   - Alle 56 Persönlichkeiten (mit echten Porträtfotos & Namen) + 20 historische Momente
   - Gemeinsame Live-Filterung: Epoche × Ort/Region × Typ + aufklappbare Lupen-Suche (ohne permanente Leiste)
   - Klick/Tap auf Marker -> geschmeidiger Fly-To-Zoom + einhändiges Bottom-Sheet + „Zurück rauszoomen“
   - 1-Finger-Drag/Pan, 2-Finger-Pinch-Zoom, Mausrad-Zoom, Tastatur-Steuerung (ESC zum Rauszoomen)
*/

(function initBhmWorldMap3D() {
  "use strict";

  const stage = document.getElementById("map3d-stage");
  const world = document.getElementById("map3d-world");
  if (!stage || !world) return;

  const WORLD_W = 1400;
  const WORLD_H = 760;

  // Vordefinierte Kamera-Ansichten pro Region (cx, cy in Weltkoordinaten 1400x760, zoom-Faktor)
  const REGION_VIEWS = {
    alle: { cx: 640, cy: 365, zoom: 1.0, label: "Alle Orte" },
    nordamerika: { cx: 295, cy: 255, zoom: 2.05, label: "Nordamerika" },
    karibik: { cx: 382, cy: 372, zoom: 3.1, label: "Karibik" },
    "europa-uk": { cx: 645, cy: 205, zoom: 2.95, label: "UK & Westeuropa" },
    dach: { cx: 724, cy: 204, zoom: 3.35, label: "Österreich & DACH" },
    "west-zentralafrika": { cx: 690, cy: 428, zoom: 2.35, label: "West- & Zentralafrika" },
    "ost-suedafrika": { cx: 785, cy: 520, zoom: 2.35, label: "Ost- & Südafrika" },
  };

  const EPOCH_LABELS = {
    alle: "Alle Epochen",
    "13-18": "13.–18. Jh.",
    "19": "19. Jh.",
    "1900-1969": "1900–1969",
    "ab-1970": "ab 1970",
  };

  const TILT_PRESETS = [
    { deg: 34, label: "3D" },
    { deg: 48, label: "3D+" },
    { deg: 0, label: "2D" },
  ];

  const pins = Array.from(world.querySelectorAll(".map3d-pin"));
  const regionZones = Array.from(world.querySelectorAll("[data-relief-region]"));
  if (!pins.length) return;

  // Controls
  const epochSelect = document.getElementById("map3d-epoch");
  const regionSelect = document.getElementById("map3d-region");
  const typeToggleBtn = document.getElementById("map3d-type-btn");
  const searchToggleBtn = document.getElementById("map3d-search-btn");
  const searchPanel = document.getElementById("map3d-search-panel");
  const searchInput = document.getElementById("map3d-search-input");
  const searchCloseBtn = document.getElementById("map3d-search-close");
  const searchClearBtn = document.getElementById("map3d-search-clear");
  const searchResultsEl = document.getElementById("map3d-search-results");

  const zoomInBtn = document.getElementById("map3d-zoom-in");
  const zoomOutBtn = document.getElementById("map3d-zoom-out");
  const tiltBtn = document.getElementById("map3d-tilt-btn");
  const randomBtn = document.getElementById("map3d-random-btn");
  const backOverviewBtn = document.getElementById("map3d-back-btn");
  const resetFilterBtn = document.getElementById("map3d-reset-btn");
  const hudCountEl = document.getElementById("map3d-hud-count");
  const hudSubEl = document.getElementById("map3d-hud-sub");
  const emptyToastEl = document.getElementById("map3d-empty-toast");
  const emptyResetBtn = document.getElementById("map3d-empty-reset");

  // Bottom Detail Sheet
  const sheet = document.getElementById("map3d-sheet");
  const sheetImg = document.getElementById("map3d-sheet-img");
  const sheetEmblem = document.getElementById("map3d-sheet-emblem");
  const sheetType = document.getElementById("map3d-sheet-type");
  const sheetTitle = document.getElementById("map3d-sheet-title");
  const sheetMeta = document.getElementById("map3d-sheet-meta");
  const sheetDesc = document.getElementById("map3d-sheet-desc");
  const sheetTags = document.getElementById("map3d-sheet-tags");
  const sheetOpenLink = document.getElementById("map3d-sheet-open");
  const sheetZoomOutBtn = document.getElementById("map3d-sheet-zoomout");
  const sheetPrevBtn = document.getElementById("map3d-sheet-prev");
  const sheetNextBtn = document.getElementById("map3d-sheet-next");

  // Pin-Daten vorparsen
  const pinRecords = pins.map((node) => ({
    el: node,
    id: node.dataset.id || "",
    type: node.dataset.type || "person",
    title: node.dataset.title || "",
    shortTitle: node.dataset.shortTitle || node.dataset.title || "",
    dates: node.dataset.dates || "",
    location: node.dataset.location || "",
    desc: node.dataset.desc || "",
    href: node.dataset.href || "#",
    portrait: node.dataset.portrait || "",
    primary: node.dataset.primary || "#1E5650",
    accent: node.dataset.accent || "#E5B543",
    epoch: node.dataset.epoch || "1900-1969",
    epochLabel: node.dataset.epochLabel || "",
    regions: (node.dataset.regions || "").split(",").filter(Boolean),
    regionLabels: (node.dataset.regionLabels || "").split("|").filter(Boolean),
    search: (node.dataset.search || "").toLowerCase(),
    x: Number(node.dataset.x) || 640,
    y: Number(node.dataset.y) || 365,
    visible: true,
  }));

  // State
  const TYPE_CYCLE = [
    { id: "alle", label: "Alle" },
    { id: "person", label: "Personen" },
    { id: "event", label: "Momente" },
    { id: "memorial", label: "Gedenken" },
  ];
  let typeIndex = 0;
  let activeEpoch = "alle";
  let activeRegion = "alle";
  let activeQuery = "";
  let selectedRecord = null;
  let tiltIndex = 0;

  // Kamera-Zustand: (camX, camY) = Weltkoordinate in der Mitte des Viewports, zoom = Relativfaktor über Fit-Scale
  let baseFitScale = 1;
  let camX = REGION_VIEWS.alle.cx;
  let camY = REGION_VIEWS.alle.cy;
  let zoom = 1.0;
  let targetCamX = camX;
  let targetCamY = camY;
  let targetZoom = zoom;
  let rafId = null;
  let isDragging = false;

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function computeFitScale() {
    const rect = stage.getBoundingClientRect();
    const w = Math.max(rect.width, 320);
    const h = Math.max(rect.height, 360);
    // Auf schmalen Smartphones etwas näher starten, damit Kontinente & Fotos sofort groß & plastisch wirken
    const coverFactor = w < 640 ? 1.18 : 0.94;
    baseFitScale = Math.min(w / WORLD_W, h / WORLD_H) * coverFactor;
  }

  function clampCamera(x, y, z) {
    const clampedZ = clamp(z, 0.85, 5.2);
    const padX = Math.max(90, 260 / clampedZ);
    const padY = Math.max(70, 170 / clampedZ);
    return {
      x: clamp(x, padX, WORLD_W - padX),
      y: clamp(y, padY, WORLD_H - padY),
      z: clampedZ,
    };
  }

  function applyTransformNow() {
    const rect = stage.getBoundingClientRect();
    const cxView = rect.width / 2;
    const cyView = rect.height / 2;
    const effScale = baseFitScale * zoom;
    const tx = cxView - camX * effScale;
    const ty = cyView - camY * effScale;
    const tiltDeg = TILT_PRESETS[tiltIndex].deg;

    // Counter-Scale für Marker, damit Fotos beim Reinzoomen gestochen scharf bleiben & sich entzerren
    const pinScale = clamp(1 / Math.pow(zoom, 0.58), 0.38, 1.06);

    world.style.setProperty("--map-tilt", `${tiltDeg}deg`);
    world.style.setProperty("--pin-scale", pinScale.toFixed(4));
    world.style.transform =
      `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) ` +
      `scale(${effScale.toFixed(4)}) ` +
      `rotateX(${tiltDeg}deg)`;

    // Zoom-Klasse für Detail-Labels (im dichten Gesamtüberblick >18 Pins kompakte Foto-Medaillons;
    // ab leichtem Zoom ODER bei aktivem Filter erscheinen automatisch alle Namen!)
    const visCount = pinRecords.reduce((acc, r) => acc + (r.visible ? 1 : 0), 0);
    stage.classList.toggle("is-zoomed", zoom > 1.35 || !!selectedRecord);
    stage.classList.toggle("is-close", zoom > 2.15);
    stage.classList.toggle("is-dense-overview", zoom < 1.5 && visCount > 18 && !selectedRecord);

    // Zoom-abhängige Anti-Overlap-Verteilung für dichte Regionen (US-Ostküste / Europa)
    spreadVisiblePins(false);

    if (backOverviewBtn) {
      const showBack = zoom > 1.28 || !!selectedRecord || activeRegion !== "alle";
      backOverviewBtn.hidden = !showBack;
    }
  }

  let lastSpreadZoom = -1;
  function spreadVisiblePins(force) {
    if (!force && Math.abs(zoom - lastSpreadZoom) < 0.22) return;
    lastSpreadZoom = zoom;

    const vis = pinRecords.filter((r) => r.visible);
    const n = vis.length;
    if (!n) return;

    // Bei Zoom 1.0 großzügig entzerren (~30 px), beim Hineinzoomen präzise zu Original-Koordinaten zurückziehen
    const minDist = clamp(31 / Math.pow(Math.max(zoom, 0.85), 0.72), 10, 32);
    const maxShiftX = clamp(44 / Math.pow(Math.max(zoom, 0.85), 0.65), 14, 46);
    const maxShiftY = clamp(34 / Math.pow(Math.max(zoom, 0.85), 0.65), 11, 36);

    const xs = new Float32Array(n);
    const ys = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      xs[i] = vis[i].x;
      ys[i] = vis[i].y;
    }

    const minDistSq = minDist * minDist;
    const iters = n > 60 ? 8 : 6;
    for (let it = 0; it < iters; it++) {
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          let dx = xs[j] - xs[i];
          let dy = ys[j] - ys[i];
          const dSq = dx * dx + dy * dy;
          if (dSq >= minDistSq) continue;

          if (dSq < 0.01) {
            // Deterministischer Goldener-Winkel-Versatz bei exakt gleichen Koordinaten
            const angle = (i * 2.39996 + j * 1.1) % (Math.PI * 2);
            dx = Math.cos(angle);
            dy = Math.sin(angle);
          }
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const push = (minDist - dist) * 0.52;
          const ux = (dx / dist) * push;
          const uy = (dy / dist) * push;

          xs[i] = clamp(xs[i] - ux, vis[i].x - maxShiftX, vis[i].x + maxShiftX);
          ys[i] = clamp(ys[i] - uy, vis[i].y - maxShiftY, vis[i].y + maxShiftY);
          xs[j] = clamp(xs[j] + ux, vis[j].x - maxShiftX, vis[j].x + maxShiftX);
          ys[j] = clamp(ys[j] + uy, vis[j].y - maxShiftY, vis[j].y + maxShiftY);
        }
      }
    }

    for (let i = 0; i < n; i++) {
      const r = vis[i];
      r.renderX = clamp(xs[i], 36, WORLD_W - 36);
      r.renderY = clamp(ys[i], 42, WORLD_H - 28);
      r.el.style.setProperty("--px", r.renderX.toFixed(1));
      r.el.style.setProperty("--py", r.renderY.toFixed(1));
    }
  }

  function animateToTarget() {
    if (prefersReducedMotion || isDragging) {
      camX = targetCamX;
      camY = targetCamY;
      zoom = targetZoom;
      applyTransformNow();
      rafId = null;
      return;
    }
    const ease = 0.16;
    camX += (targetCamX - camX) * ease;
    camY += (targetCamY - camY) * ease;
    zoom += (targetZoom - zoom) * ease;
    applyTransformNow();

    const done =
      Math.abs(targetCamX - camX) < 0.35 &&
      Math.abs(targetCamY - camY) < 0.35 &&
      Math.abs(targetZoom - zoom) < 0.004;
    if (done) {
      camX = targetCamX;
      camY = targetCamY;
      zoom = targetZoom;
      applyTransformNow();
      rafId = null;
    } else {
      rafId = window.requestAnimationFrame(animateToTarget);
    }
  }

  function flyTo(x, y, z, instant) {
    const c = clampCamera(x, y, z);
    targetCamX = c.x;
    targetCamY = c.y;
    targetZoom = c.z;
    if (instant || prefersReducedMotion) {
      camX = c.x;
      camY = c.y;
      zoom = c.z;
      applyTransformNow();
      return;
    }
    if (!rafId) {
      rafId = window.requestAnimationFrame(animateToTarget);
    }
  }

  function getVisibleRecords() {
    return pinRecords.filter((r) => r.visible);
  }

  function updateRegionHighlights() {
    const countsByRegion = {};
    pinRecords.forEach((r) => {
      if (!r.visible) return;
      r.regions.forEach((rid) => {
        countsByRegion[rid] = (countsByRegion[rid] || 0) + 1;
      });
    });

    regionZones.forEach((zone) => {
      const rid = zone.dataset.reliefRegion || "";
      const isSelected = activeRegion === rid;
      const hasMatches = (countsByRegion[rid] || 0) > 0;
      zone.classList.toggle("is-active", isSelected);
      zone.classList.toggle("is-dimmed", !hasMatches);
    });
  }

  function applyFilters(autoFocusRegion) {
    const activeType = TYPE_CYCLE[typeIndex].id;
    const tokens = activeQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);

    let visTotal = 0;
    let visPeople = 0;
    let visEvents = 0;
    let visMemorials = 0;

    for (const rec of pinRecords) {
      const matchEpoch = activeEpoch === "alle" || rec.epoch === activeEpoch;
      const matchRegion = activeRegion === "alle" || rec.regions.includes(activeRegion);
      const matchType = activeType === "alle" || rec.type === activeType;
      const matchQuery = tokens.length === 0 || tokens.every((tok) => rec.search.includes(tok));

      rec.visible = matchEpoch && matchRegion && matchType && matchQuery;
      rec.el.hidden = !rec.visible;
      rec.el.classList.toggle("is-filtered-out", !rec.visible);

      if (rec.visible) {
        visTotal++;
        if (rec.type === "person") visPeople++;
        else if (rec.type === "memorial") visMemorials++;
        else visEvents++;
      }
    }

    // Falls ausgewählter Marker weggefiltert wurde -> Sheet schließen
    if (selectedRecord && !selectedRecord.visible) {
      deselectPin(false);
    }

    updateRegionHighlights();
    spreadVisiblePins(true);
    applyTransformNow();

    // HUD aktualisieren
    if (hudCountEl) {
      hudCountEl.textContent = `${visTotal} / ${pinRecords.length} Stationen`;
    }
    if (hudSubEl) {
      const parts = [];
      if (activeEpoch !== "alle") parts.push(EPOCH_LABELS[activeEpoch] || activeEpoch);
      if (activeRegion !== "alle") parts.push(REGION_VIEWS[activeRegion]?.label || activeRegion);
      if (activeType !== "alle") parts.push(TYPE_CYCLE[typeIndex].label);
      if (activeQuery.trim()) parts.push(`„${activeQuery.trim()}“`);
      hudSubEl.textContent = parts.length
        ? parts.join(" · ")
        : (visMemorials > 0
            ? `${visPeople} Personen · ${visEvents} Momente · ${visMemorials} Gedenken`
            : `${visPeople} Personen · ${visEvents} Momente`);
    }

    const hasAnyFilter =
      activeEpoch !== "alle" ||
      activeRegion !== "alle" ||
      activeType !== "alle" ||
      activeQuery.trim().length > 0;
    if (resetFilterBtn) {
      resetFilterBtn.hidden = !hasAnyFilter;
    }
    if (emptyToastEl) {
      emptyToastEl.hidden = visTotal > 0;
    }

    // Such-Popover-Treffer aktualisieren, wenn offen
    if (searchPanel && !searchPanel.hidden) {
      renderSearchResults();
    }

    // Bei Regions-Wechsel automatisch weich hinfliegen
    if (autoFocusRegion) {
      const view = REGION_VIEWS[activeRegion] || REGION_VIEWS.alle;
      flyTo(view.cx, view.cy, view.zoom, false);
    }
  }

  function selectPin(rec) {
    if (!rec || !rec.visible) return;

    if (selectedRecord && selectedRecord.el) {
      selectedRecord.el.classList.remove("is-selected");
      selectedRecord.el.setAttribute("aria-pressed", "false");
    }
    selectedRecord = rec;
    rec.el.classList.add("is-selected");
    rec.el.setAttribute("aria-pressed", "true");
    stage.classList.add("has-selection");

    // Ziel-Zoom: nah genug, damit Foto, Nachbar-Pins & Relief glänzen; leicht nach oben versetzt fürs Bottom-Sheet
    const rect = stage.getBoundingClientRect();
    const isMobile = rect.width < 700;
    const focusZoom = isMobile ? 3.25 : 3.05;
    const sheetOffsetWorldY = (rect.height * (isMobile ? 0.16 : 0.12)) / (baseFitScale * focusZoom);
    flyTo(rec.x, rec.y + sheetOffsetWorldY, focusZoom, false);

    // Bottom Sheet befüllen
    if (sheet) {
      sheet.style.setProperty("--sheet-primary", rec.primary);
      sheet.style.setProperty("--sheet-accent", rec.accent);
      if (rec.type === "person" && rec.portrait) {
        sheetImg.src = rec.portrait;
        sheetImg.alt = `Porträt von ${rec.title}`;
        sheetImg.hidden = false;
        if (sheetEmblem) sheetEmblem.hidden = true;
      } else {
        sheetImg.hidden = true;
        if (sheetEmblem) {
          sheetEmblem.hidden = false;
          sheetEmblem.textContent = rec.dates.match(/\d{4}/)?.[0] || "★";
        }
      }
      if (sheetType) {
        sheetType.textContent =
          rec.type === "person"
            ? "Persönlichkeit"
            : rec.type === "memorial"
              ? "Mahnmal & Gedenken"
              : "Historischer Moment";
      }
      if (sheetTitle) sheetTitle.textContent = rec.title;
      if (sheetMeta) {
        sheetMeta.textContent = rec.location ? `${rec.dates} · ${rec.location}` : rec.dates;
      }
      if (sheetDesc) sheetDesc.textContent = rec.desc;
      if (sheetTags) {
        sheetTags.textContent = "";
        if (rec.epochLabel) {
          const epTag = document.createElement("span");
          epTag.className = "map3d-sheet__tag";
          epTag.textContent = rec.epochLabel;
          sheetTags.appendChild(epTag);
        }
        rec.regionLabels.forEach((lbl) => {
          const rTag = document.createElement("span");
          rTag.className = "map3d-sheet__tag map3d-sheet__tag--region";
          rTag.textContent = lbl;
          sheetTags.appendChild(rTag);
        });
      }
      if (sheetOpenLink) {
        sheetOpenLink.setAttribute("href", rec.href);
        sheetOpenLink.textContent =
          rec.type === "person"
            ? "Steckbrief öffnen →"
            : rec.type === "memorial"
              ? "Gedenkseite öffnen →"
              : "Moment öffnen →";
      }
      sheet.hidden = false;
      window.requestAnimationFrame(() => sheet.classList.add("is-open"));
    }
  }

  function deselectPin(zoomOutToContext) {
    if (selectedRecord && selectedRecord.el) {
      selectedRecord.el.classList.remove("is-selected");
      selectedRecord.el.setAttribute("aria-pressed", "false");
    }
    selectedRecord = null;
    stage.classList.remove("has-selection");
    if (sheet) {
      sheet.classList.remove("is-open");
      window.setTimeout(() => {
        if (!selectedRecord) sheet.hidden = true;
      }, prefersReducedMotion ? 0 : 220);
    }
    if (zoomOutToContext) {
      const view = REGION_VIEWS[activeRegion] || REGION_VIEWS.alle;
      flyTo(view.cx, view.cy, view.zoom, false);
    }
  }

  function zoomOutFully() {
    deselectPin(false);
    const view =
      activeRegion !== "alle" && zoom > (REGION_VIEWS[activeRegion]?.zoom || 1) + 0.35
        ? REGION_VIEWS[activeRegion]
        : REGION_VIEWS.alle;
    if (view === REGION_VIEWS.alle && activeRegion !== "alle") {
      activeRegion = "alle";
      if (regionSelect) regionSelect.value = "alle";
      applyFilters(false);
    }
    flyTo(view.cx, view.cy, view.zoom, false);
  }

  function stepStation(delta) {
    const list = getVisibleRecords();
    if (!list.length) return;
    if (!selectedRecord) {
      selectPin(list[0]);
      return;
    }
    const idx = list.findIndex((r) => r.id === selectedRecord.id);
    const nextIdx = (idx + delta + list.length) % list.length;
    selectPin(list[nextIdx]);
  }

  // Such-Popover (Lupen-Icon ohne permanente Suchleiste)
  function openSearch() {
    if (!searchPanel) return;
    searchPanel.hidden = false;
    window.requestAnimationFrame(() => searchPanel.classList.add("is-open"));
    if (searchToggleBtn) searchToggleBtn.setAttribute("aria-expanded", "true");
    renderSearchResults();
    if (searchInput) {
      searchInput.focus({ preventScroll: true });
    }
  }

  function closeSearch(returnFocus) {
    if (!searchPanel) return;
    searchPanel.classList.remove("is-open");
    if (searchToggleBtn) searchToggleBtn.setAttribute("aria-expanded", "false");
    window.setTimeout(() => {
      if (!searchPanel.classList.contains("is-open")) searchPanel.hidden = true;
    }, prefersReducedMotion ? 0 : 180);
    if (returnFocus && searchToggleBtn) {
      searchToggleBtn.focus({ preventScroll: true });
    }
  }

  function renderSearchResults() {
    if (!searchResultsEl) return;
    const q = activeQuery.trim().toLowerCase();
    const list = getVisibleRecords();
    const slice = q ? list.slice(0, 12) : list.slice(0, 8);

    searchResultsEl.textContent = "";
    if (!slice.length) {
      const empty = document.createElement("p");
      empty.className = "map3d-search__empty";
      empty.textContent = "Keine passende Station für diese Filter-Kombination.";
      searchResultsEl.appendChild(empty);
      return;
    }

    slice.forEach((rec) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "map3d-search__item";

      if (rec.type === "person" && rec.portrait) {
        const img = document.createElement("img");
        img.src = rec.portrait;
        img.alt = "";
        img.className = "map3d-search__thumb";
        img.width = 34;
        img.height = 34;
        img.loading = "lazy";
        btn.appendChild(img);
      } else {
        const badge = document.createElement("span");
        badge.className = "map3d-search__emblem";
        badge.style.background = rec.primary;
        badge.textContent = "★";
        btn.appendChild(badge);
      }

      const body = document.createElement("span");
      body.className = "map3d-search__body";
      const titleSpan = document.createElement("strong");
      titleSpan.textContent = rec.title;
      const metaSpan = document.createElement("small");
      metaSpan.textContent = `${rec.dates} · ${rec.regionLabels.join(", ")}`;
      body.appendChild(titleSpan);
      body.appendChild(metaSpan);
      btn.appendChild(body);

      btn.addEventListener("click", () => {
        closeSearch(false);
        selectPin(rec);
      });
      searchResultsEl.appendChild(btn);
    });
  }

  // Event-Listener: Pins
  pinRecords.forEach((rec) => {
    rec.el.addEventListener("click", (e) => {
      e.stopPropagation();
      if (selectedRecord && selectedRecord.id === rec.id) {
        deselectPin(true);
      } else {
        selectPin(rec);
      }
    });
  });

  // Event-Listener: Regionen-Flächen auf der 3D-Karte anklickbar
  regionZones.forEach((zone) => {
    zone.addEventListener("click", (e) => {
      if (didDragMove) return;
      const rid = zone.dataset.reliefRegion;
      if (!rid || !Object.hasOwn(REGION_VIEWS, rid)) return;
      e.stopPropagation();
      activeRegion = activeRegion === rid ? "alle" : rid;
      if (regionSelect) regionSelect.value = activeRegion;
      deselectPin(false);
      applyFilters(true);
    });
  });

  // Event-Listener: Dropdowns (gemeinsame Filterung Epoche + Ort!)
  if (epochSelect) {
    epochSelect.addEventListener("change", () => {
      activeEpoch = epochSelect.value || "alle";
      applyFilters(false);
    });
  }

  if (regionSelect) {
    regionSelect.addEventListener("change", () => {
      activeRegion = regionSelect.value || "alle";
      deselectPin(false);
      applyFilters(true);
    });
  }

  if (typeToggleBtn) {
    typeToggleBtn.addEventListener("click", () => {
      typeIndex = (typeIndex + 1) % TYPE_CYCLE.length;
      typeToggleBtn.textContent = TYPE_CYCLE[typeIndex].label;
      typeToggleBtn.setAttribute("aria-pressed", String(typeIndex !== 0));
      applyFilters(false);
    });
  }

  // Lupen-Suche
  if (searchToggleBtn) {
    searchToggleBtn.addEventListener("click", () => {
      if (searchPanel && !searchPanel.hidden && searchPanel.classList.contains("is-open")) {
        closeSearch(false);
      } else {
        openSearch();
      }
    });
  }
  if (searchCloseBtn) {
    searchCloseBtn.addEventListener("click", () => closeSearch(true));
  }
  if (searchClearBtn) {
    searchClearBtn.addEventListener("click", () => {
      activeQuery = "";
      if (searchInput) {
        searchInput.value = "";
        searchInput.focus();
      }
      if (searchToggleBtn) searchToggleBtn.classList.remove("has-query");
      applyFilters(false);
    });
  }
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      activeQuery = searchInput.value || "";
      if (searchClearBtn) searchClearBtn.hidden = !activeQuery.trim();
      if (searchToggleBtn) searchToggleBtn.classList.toggle("has-query", !!activeQuery.trim());
      applyFilters(false);
    });
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const list = getVisibleRecords();
        if (list.length) {
          e.preventDefault();
          closeSearch(false);
          selectPin(list[0]);
        }
      } else if (e.key === "Escape") {
        e.preventDefault();
        closeSearch(true);
      }
    });
  }

  // Zoom, Neigung, Zufall & Reset
  if (zoomInBtn) {
    zoomInBtn.addEventListener("click", () => flyTo(targetCamX, targetCamY, targetZoom * 1.38, false));
  }
  if (zoomOutBtn) {
    zoomOutBtn.addEventListener("click", () => {
      if (targetZoom <= 1.25 && selectedRecord) {
        deselectPin(true);
      } else {
        flyTo(targetCamX, targetCamY, targetZoom / 1.38, false);
      }
    });
  }
  if (tiltBtn) {
    tiltBtn.addEventListener("click", () => {
      tiltIndex = (tiltIndex + 1) % TILT_PRESETS.length;
      tiltBtn.textContent = TILT_PRESETS[tiltIndex].label;
      tiltBtn.setAttribute(
        "aria-label",
        `3D-Neigung umschalten (aktuell: ${TILT_PRESETS[tiltIndex].label})`
      );
      applyTransformNow();
    });
  }
  if (randomBtn) {
    randomBtn.addEventListener("click", () => {
      const list = getVisibleRecords();
      if (!list.length) return;
      const pool = selectedRecord && list.length > 1
        ? list.filter((r) => r.id !== selectedRecord.id)
        : list;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      selectPin(pick);
    });
  }
  if (backOverviewBtn) {
    backOverviewBtn.addEventListener("click", zoomOutFully);
  }
  if (sheetZoomOutBtn) {
    sheetZoomOutBtn.addEventListener("click", () => deselectPin(true));
  }
  if (sheetPrevBtn) {
    sheetPrevBtn.addEventListener("click", () => stepStation(-1));
  }
  if (sheetNextBtn) {
    sheetNextBtn.addEventListener("click", () => stepStation(1));
  }

  function resetAllFilters() {
    activeEpoch = "alle";
    activeRegion = "alle";
    typeIndex = 0;
    activeQuery = "";
    if (epochSelect) epochSelect.value = "alle";
    if (regionSelect) regionSelect.value = "alle";
    if (typeToggleBtn) {
      typeToggleBtn.textContent = TYPE_CYCLE[0].label;
      typeToggleBtn.setAttribute("aria-pressed", "false");
    }
    if (searchInput) searchInput.value = "";
    if (searchClearBtn) searchClearBtn.hidden = true;
    if (searchToggleBtn) searchToggleBtn.classList.remove("has-query");
    deselectPin(false);
    applyFilters(true);
  }
  if (resetFilterBtn) resetFilterBtn.addEventListener("click", resetAllFilters);
  if (emptyResetBtn) emptyResetBtn.addEventListener("click", resetAllFilters);

  // Pointer Events: 1-Finger-Drag/Pan + 2-Finger-Pinch-Zoom
  const activePointers = new Map();
  let dragStartX = 0;
  let dragStartY = 0;
  let dragCamStartX = 0;
  let dragCamStartY = 0;
  let didDragMove = false;
  let pinchStartDist = 0;
  let pinchStartZoom = 1;

  function getPinchDistance() {
    const pts = Array.from(activePointers.values());
    if (pts.length < 2) return 0;
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  }

  stage.addEventListener("pointerdown", (e) => {
    // Keine Drag-Geste starten, wenn auf UI-Controls, Sheet oder Pin geklickt wird
    if (
      e.target.closest(".map3d-dock, .map3d-hud, .map3d-rail, .map3d-sheet, .map3d-search-panel, .map3d-pin")
    ) {
      return;
    }
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    stage.setPointerCapture(e.pointerId);

    if (activePointers.size === 1) {
      isDragging = true;
      didDragMove = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragCamStartX = camX;
      dragCamStartY = camY;
      stage.classList.add("is-dragging");
    } else if (activePointers.size === 2) {
      pinchStartDist = getPinchDistance();
      pinchStartZoom = zoom;
    }
  });

  stage.addEventListener("pointermove", (e) => {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 2 && pinchStartDist > 10) {
      const dist = getPinchDistance();
      const nextZ = clamp(pinchStartZoom * (dist / pinchStartDist), 0.85, 5.2);
      const c = clampCamera(camX, camY, nextZ);
      camX = targetCamX = c.x;
      camY = targetCamY = c.y;
      zoom = targetZoom = c.z;
      didDragMove = true;
      applyTransformNow();
      return;
    }

    if (activePointers.size === 1 && isDragging) {
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      if (Math.hypot(dx, dy) > 6) didDragMove = true;
      const effScale = baseFitScale * zoom;
      const tiltRad = (TILT_PRESETS[tiltIndex].deg * Math.PI) / 180;
      const yFactor = Math.max(0.55, Math.cos(tiltRad));
      const c = clampCamera(
        dragCamStartX - dx / effScale,
        dragCamStartY - dy / (effScale * yFactor),
        zoom
      );
      camX = targetCamX = c.x;
      camY = targetCamY = c.y;
      applyTransformNow();
    }
  });

  function endPointer(e) {
    if (activePointers.has(e.pointerId)) {
      activePointers.delete(e.pointerId);
    }
    if (activePointers.size < 2) {
      pinchStartDist = 0;
    }
    if (activePointers.size === 0) {
      if (isDragging && !didDragMove && selectedRecord) {
        // Tippen auf freien Ozean -> sanft rauszoomen
        deselectPin(true);
      }
      isDragging = false;
      stage.classList.remove("is-dragging");
    }
  }

  stage.addEventListener("pointerup", endPointer);
  stage.addEventListener("pointercancel", endPointer);

  // Mausrad-Zoom (Desktop)
  stage.addEventListener(
    "wheel",
    (e) => {
      if (e.target.closest(".map3d-search-panel, .map3d-sheet")) return;
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.16 : 1 / 1.16;
      flyTo(targetCamX, targetCamY, targetZoom * factor, false);
    },
    { passive: false }
  );

  // Tastatur: ESC schließt Suche oder zoomt sanft zurück
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (searchPanel && !searchPanel.hidden && searchPanel.classList.contains("is-open")) {
        closeSearch(true);
      } else if (selectedRecord) {
        deselectPin(true);
      } else if (zoom > 1.25) {
        zoomOutFully();
      }
    } else if (e.key === "ArrowRight" && selectedRecord) {
      stepStation(1);
    } else if (e.key === "ArrowLeft" && selectedRecord) {
      stepStation(-1);
    }
  });

  // URL-Parameter optional übernehmen (?region=...&epoche=...)
  try {
    const params = new URLSearchParams(window.location.search);
    const qRegion = params.get("region");
    const qEpoch = params.get("epoche");
    if (qRegion && Object.hasOwn(REGION_VIEWS, qRegion)) {
      activeRegion = qRegion;
      if (regionSelect) regionSelect.value = qRegion;
    }
    if (qEpoch && Object.hasOwn(EPOCH_LABELS, qEpoch)) {
      activeEpoch = qEpoch;
      if (epochSelect) epochSelect.value = qEpoch;
    }
  } catch {
    // Standardwerte
  }

  window.addEventListener("resize", () => {
    computeFitScale();
    applyTransformNow();
  });

  computeFitScale();
  applyFilters(false);
  const startView = REGION_VIEWS[activeRegion] || REGION_VIEWS.alle;
  flyTo(startView.cx, startView.cy, startView.zoom, true);
})();
