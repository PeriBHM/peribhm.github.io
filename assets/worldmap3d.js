/* Interaktive 3D-Relief-Weltkarte (/weltkarte/) – 100 % lokal, 0 externe CDNs, CYBORG-CSP- & SRI-sicher.
   Funktionen:
   - 3D-Topografie-Relief-Ebene (CSS 3D preserve-3d + schaltbare 3D-Neigung: 34° / 48° / 0°)
   - Alle 56 Persönlichkeiten (mit echten Porträtfotos & Namen) + 50 historische Momente & 30 Gedenk-Kapitel (136 Stationen)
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

  // SVG-Helfer (ausschließlich createElementNS, 0 HTML-Strings)
  const SVG_NS = "http://www.w3.org/2000/svg";
  function makePosterIcon(kind, cls) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "16");
    svg.setAttribute("height", "16");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.setAttribute("class", cls || "map3d-icon");

    const add = (tag, attrs) => {
      const n = document.createElementNS(SVG_NS, tag);
      for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
      svg.appendChild(n);
    };

    if (kind === "memorial") {
      add("path", { d: "M5 19h14M7 19V11a5 5 0 0 1 10 0v8" });
      add("path", { d: "M12 8.5c1.5 1.8 2 3 2 4a2 2 0 0 1-4 0c0-1 .5-2.2 2-4Z", fill: "currentColor", stroke: "none" });
    } else if (kind === "event") {
      add("path", { d: "M12 3l2.7 5.8 6.3.7-4.7 4.4 1.3 6.2L12 17l-5.6 3.1 1.3-6.2L3 9.5l6.3-.7L12 3Z", fill: "currentColor" });
    } else {
      add("circle", { cx: 12, cy: 8.5, r: 3.5, fill: "currentColor" });
      add("path", { d: "M5.5 20a6.5 6.5 0 0 1 13 0" });
    }
    return svg;
  }

  // Cluster-Definitionen für zoom < 1.8 (keine Überlappungen auf Mobile 390px & Desktop 1440px!)
  const MACRO_CLUSTERS = [
    {
      id: "amerika",
      label: "Amerika",
      color: "#8E2B3A",
      target: { cx: 322, cy: 292, zoom: 1.95 },
      match: (r) => r.x < 480,
    },
    {
      id: "europa",
      label: "Europa",
      color: "#1B4D4F",
      target: { cx: 695, cy: 204, zoom: 2.55 },
      match: (r) => r.x >= 480 && r.y < 305,
    },
    {
      id: "afrika",
      label: "Afrika",
      color: "#D99B26",
      target: { cx: 718, cy: 474, zoom: 2.05 },
      match: (r) => r.x >= 480 && r.y >= 305,
    },
  ];

  const REGIONAL_CLUSTERS = [
    {
      id: "nordamerika",
      label: "Nordamerika",
      color: "#8E2B3A",
      target: { cx: 298, cy: 256, zoom: 2.25 },
      match: (r) => r.x < 480 && r.y < 340,
    },
    {
      id: "karibik",
      label: "Karibik",
      color: "#1B4D4F",
      target: { cx: 356, cy: 372, zoom: 2.8 },
      match: (r) => r.x < 480 && r.y >= 340,
    },
    {
      id: "europa",
      label: "Europa & DACH",
      color: "#7A2444",
      target: { cx: 695, cy: 204, zoom: 2.85 },
      match: (r) => r.x >= 480 && r.y < 305,
    },
    {
      id: "west-zentralafrika",
      label: "West-/Zentralafrika",
      color: "#1E5650",
      target: { cx: 660, cy: 422, zoom: 2.4 },
      match: (r) => r.x >= 480 && r.y >= 305 && !(r.x >= 735 || r.y >= 475),
    },
    {
      id: "ost-suedafrika",
      label: "Ost-/Südafrika",
      color: "#D99B26",
      target: { cx: 778, cy: 520, zoom: 2.4 },
      match: (r) => r.x >= 480 && r.y >= 305 && (r.x >= 735 || r.y >= 475),
    },
  ];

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
    renderX: Number(node.dataset.x) || 640,
    renderY: Number(node.dataset.y) || 365,
    visible: true,
    clustered: false,
  }));

  // Cluster-Layer einmalig erzeugen
  const clusterLayer = document.createElement("div");
  clusterLayer.className = "map3d-clusters";
  clusterLayer.setAttribute("aria-label", "Regionen-Gruppen auf der Weltkarte");
  world.appendChild(clusterLayer);
  const clusterNodes = new Map();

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
  let cachedVisCount = pinRecords.length;
  let cachedVisRecords = pinRecords.slice();

  // Gecachtes stageRect (0 getBoundingClientRect() in rAF / pointermove!)
  let stageRect = { width: 1024, height: 640, left: 0, top: 0 };
  function updateStageRect() {
    const r = stage.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      stageRect = { width: r.width, height: r.height, left: r.left, top: r.top };
    }
  }

  // Kamera-Zustand: (camX, camY) = Weltkoordinate in der Mitte des Viewports, zoom = Relativfaktor über Fit-Scale
  let baseFitScale = 1;
  let camX = REGION_VIEWS.alle.cx;
  let camY = REGION_VIEWS.alle.cy;
  let zoom = 1.0;
  let targetCamX = camX;
  let targetCamY = camY;
  let targetZoom = zoom;
  let rafId = null;
  let settleRafId = null;
  let isDragging = false;
  let isClusteredNow = false;
  let lastClusterMode = "";

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isCoarsePointer = () =>
    window.matchMedia && window.matchMedia("(pointer: coarse)").matches;

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function computeFitScale() {
    const w = Math.max(stageRect.width, 320);
    const h = Math.max(stageRect.height, 360);
    // Auf schmalen Smartphones etwas näher starten, damit Kontinente & Cluster sofort groß & plastisch wirken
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

  function syncUrlState() {
    if (!window.history || typeof window.history.replaceState !== "function") return;
    try {
      const url = new URL(window.location.href);
      const activeType = TYPE_CYCLE[typeIndex].id;
      if (activeRegion !== "alle") url.searchParams.set("region", activeRegion);
      else url.searchParams.delete("region");
      if (activeEpoch !== "alle") url.searchParams.set("epoche", activeEpoch);
      else url.searchParams.delete("epoche");
      if (activeType !== "alle") url.searchParams.set("typ", activeType);
      else url.searchParams.delete("typ");
      const trimmedQ = activeQuery.trim();
      if (trimmedQ) url.searchParams.set("q", trimmedQ);
      else url.searchParams.delete("q");
      const next = url.pathname + url.search + url.hash;
      const current = window.location.pathname + window.location.search + window.location.hash;
      if (next !== current) {
        window.history.replaceState(null, "", next);
      }
    } catch {
      // URL-Sync optional
    }
  }

  function clearAllClusters() {
    isClusteredNow = false;
    lastClusterMode = "";
    stage.classList.remove("is-clustered");
    clusterLayer.hidden = true;
    clusterNodes.forEach((node) => {
      node.hidden = true;
    });
    for (const r of pinRecords) {
      if (r.clustered) {
        r.clustered = false;
        r.el.classList.remove("is-in-cluster");
        r.el.removeAttribute("tabindex");
        r.el.removeAttribute("aria-hidden");
      }
    }
  }

  function updateClusters(forceRebuild) {
    const shouldCluster =
      zoom < 1.8 &&
      !selectedRecord &&
      activeRegion === "alle" &&
      !activeQuery.trim() &&
      cachedVisCount > 18;

    if (!shouldCluster) {
      if (isClusteredNow || forceRebuild) {
        clearAllClusters();
      }
      return;
    }

    const effScale = baseFitScale * zoom;
    const useMacro = zoom < 1.45 || stageRect.width < 700 || effScale < 0.72;
    const modeKey = useMacro ? "macro" : "regional";
    const defs = useMacro ? MACRO_CLUSTERS : REGIONAL_CLUSTERS;

    if (!forceRebuild && isClusteredNow && modeKey === lastClusterMode) {
      return;
    }

    isClusteredNow = true;
    lastClusterMode = modeKey;
    stage.classList.add("is-clustered");
    clusterLayer.hidden = false;

    const buckets = new Map();
    defs.forEach((d) => buckets.set(d.id, { def: d, items: [] }));

    for (const r of cachedVisRecords) {
      const def = defs.find((d) => d.match(r)) || defs[0];
      buckets.get(def.id).items.push(r);
    }

    const activeIds = new Set();
    for (const { def, items } of buckets.values()) {
      if (items.length < 4) {
        items.forEach((r) => {
          r.clustered = false;
          r.el.classList.remove("is-in-cluster");
          r.el.removeAttribute("tabindex");
          r.el.removeAttribute("aria-hidden");
        });
        continue;
      }

      activeIds.add(def.id);
      let sumX = 0;
      let sumY = 0;
      items.forEach((r) => {
        sumX += r.x;
        sumY += r.y;
        r.clustered = true;
        r.el.classList.add("is-in-cluster");
        r.el.setAttribute("tabindex", "-1");
        r.el.setAttribute("aria-hidden", "true");
      });
      const cx = sumX / items.length;
      const cy = sumY / items.length;

      let btn = clusterNodes.get(def.id);
      if (!btn) {
        btn = document.createElement("button");
        btn.type = "button";
        btn.className = "map3d-cluster";
        const countSpan = document.createElement("span");
        countSpan.className = "map3d-cluster__count";
        const labelSpan = document.createElement("span");
        labelSpan.className = "map3d-cluster__label";
        btn.appendChild(countSpan);
        btn.appendChild(labelSpan);
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const t = btn._targetView;
          if (t) {
            flyTo(t.cx, t.cy, t.zoom, false);
          }
        });
        clusterNodes.set(def.id, btn);
        clusterLayer.appendChild(btn);
      }

      btn._targetView = { cx: def.target.cx, cy: def.target.cy, zoom: def.target.zoom };
      btn.style.setProperty("--px", cx.toFixed(1));
      btn.style.setProperty("--py", cy.toFixed(1));
      btn.style.setProperty("--cluster-color", def.color);
      btn.querySelector(".map3d-cluster__count").textContent = String(items.length);
      btn.querySelector(".map3d-cluster__label").textContent = def.label;
      btn.setAttribute("aria-label", `${def.label}: ${items.length} Stationen – hineinzoomen`);
      btn.hidden = false;
    }

    clusterNodes.forEach((node, id) => {
      if (!activeIds.has(id)) {
        node.hidden = true;
      }
    });
  }

  function updateLabelDeclutter() {
    const showAllLabels = zoom > 2.55;
    if (showAllLabels || isClusteredNow) {
      for (const r of cachedVisRecords) {
        r.el.classList.remove("is-label-hidden");
      }
      return;
    }

    const effScale = baseFitScale * zoom;
    const tiltRad = (TILT_PRESETS[tiltIndex].deg * Math.PI) / 180;
    const yFactor = Math.max(0.55, Math.cos(tiltRad));
    const cxView = stageRect.width / 2;
    const cyView = stageRect.height / 2;
    const boxW = stageRect.width < 640 ? 96 : 114;
    const boxH = stageRect.width < 640 ? 28 : 30;
    const activeEl = document.activeElement;

    const candidates = cachedVisRecords.filter((r) => !r.clustered);
    candidates.sort((a, b) => {
      const pa = a === selectedRecord ? 0 : a.el === activeEl ? 1 : a.type !== "person" ? 2 : 3;
      const pb = b === selectedRecord ? 0 : b.el === activeEl ? 1 : b.type !== "person" ? 2 : 3;
      return pa - pb;
    });

    const placed = [];
    for (const r of candidates) {
      const sx = cxView + (r.renderX - camX) * effScale;
      const sy = cyView + (r.renderY - camY) * effScale * yFactor;
      const isPinned = r === selectedRecord || r.el === activeEl;

      if (!isPinned && (sx < -40 || sx > stageRect.width + 40 || sy < -40 || sy > stageRect.height + 40)) {
        r.el.classList.add("is-label-hidden");
        continue;
      }

      const halfW = boxW / 2;
      const halfH = boxH / 2;
      let overlaps = false;
      if (!isPinned) {
        for (let i = 0; i < placed.length; i++) {
          const p = placed[i];
          if (Math.abs(sx - p.x) < halfW + p.hw && Math.abs(sy - p.y) < halfH + p.hh) {
            overlaps = true;
            break;
          }
        }
      }

      if (overlaps) {
        r.el.classList.add("is-label-hidden");
      } else {
        r.el.classList.remove("is-label-hidden");
        placed.push({ x: sx, y: sy, hw: halfW, hh: halfH });
      }
    }
  }

  function scheduleLayoutRefine(forceSpread) {
    if (settleRafId) return;
    settleRafId = window.requestAnimationFrame(() => {
      settleRafId = null;
      spreadVisiblePins(Boolean(forceSpread));
      updateClusters(false);
      updateLabelDeclutter();
    });
  }

  function applyTransformNow(deferHeavy) {
    const cxView = stageRect.width / 2;
    const cyView = stageRect.height / 2;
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

    stage.classList.toggle("is-zoomed", zoom > 1.35 || !!selectedRecord);
    stage.classList.toggle("is-close", zoom > 2.15);
    stage.classList.toggle("is-dense-overview", zoom < 1.5 && cachedVisCount > 18 && !selectedRecord);

    updateClusters(false);

    if (!deferHeavy && !isDragging) {
      spreadVisiblePins(false);
      updateLabelDeclutter();
    } else if (!settleRafId && !isDragging) {
      scheduleLayoutRefine(false);
    }

    if (backOverviewBtn) {
      const showBack = zoom > 1.28 || !!selectedRecord || activeRegion !== "alle";
      backOverviewBtn.hidden = !showBack;
    }
  }

  let lastSpreadZoom = -1;
  function spreadVisiblePins(force) {
    if (!force && Math.abs(zoom - lastSpreadZoom) < 0.22) return;
    lastSpreadZoom = zoom;

    const vis = cachedVisRecords;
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
      applyTransformNow(false);
      rafId = null;
      return;
    }
    const ease = 0.16;
    camX += (targetCamX - camX) * ease;
    camY += (targetCamY - camY) * ease;
    zoom += (targetZoom - zoom) * ease;
    applyTransformNow(true);

    const done =
      Math.abs(targetCamX - camX) < 0.35 &&
      Math.abs(targetCamY - camY) < 0.35 &&
      Math.abs(targetZoom - zoom) < 0.004;
    if (done) {
      camX = targetCamX;
      camY = targetCamY;
      zoom = targetZoom;
      applyTransformNow(false);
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
      applyTransformNow(false);
      return;
    }
    if (!rafId) {
      rafId = window.requestAnimationFrame(animateToTarget);
    }
  }

  function getVisibleRecords() {
    return cachedVisRecords;
  }

  function updateRegionHighlights() {
    const countsByRegion = {};
    cachedVisRecords.forEach((r) => {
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

  function applyFilters(autoFocusRegion, skipUrlSync) {
    const activeType = TYPE_CYCLE[typeIndex].id;
    const tokens = activeQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);

    let visTotal = 0;
    let visPeople = 0;
    let visEvents = 0;
    let visMemorials = 0;
    const visList = [];

    for (const rec of pinRecords) {
      const matchEpoch = activeEpoch === "alle" || rec.epoch === activeEpoch;
      const matchRegion = activeRegion === "alle" || rec.regions.includes(activeRegion);
      const matchType = activeType === "alle" || rec.type === activeType;
      const matchQuery = tokens.length === 0 || tokens.every((tok) => rec.search.includes(tok));

      rec.visible = matchEpoch && matchRegion && matchType && matchQuery;
      rec.el.hidden = !rec.visible;
      rec.el.classList.toggle("is-filtered-out", !rec.visible);

      if (rec.visible) {
        visList.push(rec);
        visTotal++;
        if (rec.type === "person") visPeople++;
        else if (rec.type === "memorial") visMemorials++;
        else visEvents++;
      }
    }

    cachedVisRecords = visList;
    cachedVisCount = visTotal;

    // Falls ausgewählter Marker weggefiltert wurde -> Sheet schließen
    if (selectedRecord && !selectedRecord.visible) {
      deselectPin(false);
    }

    updateRegionHighlights();
    spreadVisiblePins(true);
    updateClusters(true);
    applyTransformNow(false);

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

    if (!skipUrlSync) {
      syncUrlState();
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
    clearAllClusters();

    // Ziel-Zoom: nah genug, damit Foto, Nachbar-Pins & Relief glänzen; leicht nach oben versetzt fürs Bottom-Sheet
    const isMobile = stageRect.width < 700;
    const focusZoom = isMobile ? 3.25 : 3.05;
    const sheetOffsetWorldY = (stageRect.height * (isMobile ? 0.16 : 0.12)) / (baseFitScale * focusZoom);
    flyTo(rec.x, rec.y + sheetOffsetWorldY, focusZoom, false);

    // Bottom Sheet befüllen
    if (sheet) {
      sheet.style.setProperty("--sheet-primary", rec.primary);
      sheet.style.setProperty("--sheet-accent", rec.accent);
      if (rec.type === "person" && rec.portrait) {
        if (sheetImg.getAttribute("src") !== rec.portrait) {
          sheetImg.removeAttribute("src");
          sheetImg.src = rec.portrait;
        }
        sheetImg.alt = `Porträt von ${rec.title}`;
        sheetImg.hidden = false;
        if (sheetEmblem) sheetEmblem.hidden = true;
      } else {
        sheetImg.removeAttribute("src");
        sheetImg.hidden = true;
        if (sheetEmblem) {
          sheetEmblem.hidden = false;
          const yrMatch = rec.dates.match(/\d{4}/);
          if (yrMatch) {
            sheetEmblem.textContent = yrMatch[0];
          } else {
            sheetEmblem.replaceChildren(makePosterIcon(rec.type, "map3d-icon--lg"));
          }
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
    updateLabelDeclutter();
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
    } else {
      updateClusters(false);
      updateLabelDeclutter();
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
        badge.appendChild(makePosterIcon(rec.type, "map3d-icon--sm"));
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
      if (rec.clustered) return;
      if (selectedRecord && selectedRecord.id === rec.id) {
        deselectPin(true);
      } else {
        selectPin(rec);
      }
    });
    rec.el.addEventListener("focus", () => {
      rec.el.classList.remove("is-label-hidden");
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
      applyTransformNow(false);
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

  // Pointer Events: 1-Finger-Drag/Pan + 2-Finger-Pinch-Zoom mit Mittelpunkt-Anker & sauberem Finger-Lift!
  const activePointers = new Map();
  let dragStartX = 0;
  let dragStartY = 0;
  let dragCamStartX = 0;
  let dragCamStartY = 0;
  let didDragMove = false;
  let pinchStartDist = 0;
  let pinchStartZoom = 1;
  let pinchPrevMidX = 0;
  let pinchPrevMidY = 0;

  function getPinchGeometry() {
    const pts = Array.from(activePointers.values());
    if (pts.length < 2) return null;
    return {
      dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1,
      midX: (pts[0].x + pts[1].x) / 2,
      midY: (pts[0].y + pts[1].y) / 2,
    };
  }

  function findNearestPinAtClient(clientX, clientY, maxRadiusPx) {
    if (isClusteredNow) return null;
    const effScale = baseFitScale * zoom;
    const tiltRad = (TILT_PRESETS[tiltIndex].deg * Math.PI) / 180;
    const yFactor = Math.max(0.55, Math.cos(tiltRad));
    const cxView = stageRect.left + stageRect.width / 2;
    const cyView = stageRect.top + stageRect.height / 2;

    let best = null;
    let bestDist = maxRadiusPx;
    for (const r of cachedVisRecords) {
      if (r.clustered) continue;
      const sx = cxView + (r.renderX - camX) * effScale;
      const sy = cyView + (r.renderY - camY) * effScale * yFactor;
      const d = Math.hypot(clientX - sx, clientY - sy);
      if (d <= bestDist) {
        bestDist = d;
        best = r;
      }
    }
    return best;
  }

  stage.addEventListener("pointerdown", (e) => {
    // Keine Drag-Geste starten, wenn auf UI-Controls, Sheet, Cluster oder Pin geklickt wird
    if (
      e.target.closest(".map3d-dock, .map3d-hud, .map3d-rail, .map3d-sheet, .map3d-search-panel, .map3d-pin, .map3d-cluster")
    ) {
      return;
    }
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try {
      stage.setPointerCapture(e.pointerId);
    } catch {
      // Synthetische oder bereits freigegebene Pointer ignorieren
    }

    if (activePointers.size === 1) {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      isDragging = true;
      didDragMove = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragCamStartX = camX;
      dragCamStartY = camY;
      stage.classList.add("is-dragging");
    } else if (activePointers.size === 2) {
      const geo = getPinchGeometry();
      if (geo) {
        pinchStartDist = geo.dist;
        pinchStartZoom = zoom;
        pinchPrevMidX = geo.midX;
        pinchPrevMidY = geo.midY;
      }
    }
  });

  stage.addEventListener("pointermove", (e) => {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 2 && pinchStartDist > 10) {
      const geo = getPinchGeometry();
      if (!geo) return;
      const prevZ = zoom;
      const nextZ = clamp(pinchStartZoom * (geo.dist / pinchStartDist), 0.85, 5.2);
      const prevEff = baseFitScale * prevZ;
      const nextEff = baseFitScale * nextZ;
      const tiltRad = (TILT_PRESETS[tiltIndex].deg * Math.PI) / 180;
      const yFactor = Math.max(0.55, Math.cos(tiltRad));

      const prevOx = pinchPrevMidX - (stageRect.left + stageRect.width / 2);
      const prevOy = pinchPrevMidY - (stageRect.top + stageRect.height / 2);
      const curOx = geo.midX - (stageRect.left + stageRect.width / 2);
      const curOy = geo.midY - (stageRect.top + stageRect.height / 2);

      const anchorWorldX = camX + prevOx / prevEff;
      const anchorWorldY = camY + prevOy / (prevEff * yFactor);
      const c = clampCamera(
        anchorWorldX - curOx / nextEff,
        anchorWorldY - curOy / (nextEff * yFactor),
        nextZ
      );

      camX = targetCamX = c.x;
      camY = targetCamY = c.y;
      zoom = targetZoom = c.z;
      pinchPrevMidX = geo.midX;
      pinchPrevMidY = geo.midY;
      didDragMove = true;
      applyTransformNow(true);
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
      applyTransformNow(true);
    }
  });

  function endPointer(e) {
    const wasTracked = activePointers.has(e.pointerId);
    if (wasTracked) {
      activePointers.delete(e.pointerId);
    }
    if (activePointers.size === 1) {
      // Sanfte 2->1-Finger-Stabilisierung: Drag-Anker sofort neu setzen (kein Sprung!)
      const rem = Array.from(activePointers.values())[0];
      pinchStartDist = 0;
      isDragging = true;
      dragStartX = rem.x;
      dragStartY = rem.y;
      dragCamStartX = camX;
      dragCamStartY = camY;
      return;
    }
    if (activePointers.size < 2) {
      pinchStartDist = 0;
    }
    if (activePointers.size === 0) {
      const wasClick = wasTracked && isDragging && !didDragMove;
      isDragging = false;
      stage.classList.remove("is-dragging");
      if (wasClick) {
        if (isCoarsePointer() || e.pointerType === "touch") {
          const hit = findNearestPinAtClient(e.clientX, e.clientY, 26);
          if (hit) {
            selectPin(hit);
            return;
          }
        }
        if (selectedRecord) {
          // Tippen auf freien Ozean -> sanft rauszoomen
          deselectPin(true);
        }
      }
      scheduleLayoutRefine(false);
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

  // Tastatur: ESC schließt Suche oder zoomt sanft zurück (Guard gegen Inputs & offene Modale!)
  document.addEventListener("keydown", (e) => {
    if (document.querySelector("dialog[open]")) return;
    const tgt = e.target;
    const tag = (tgt && tgt.tagName ? tgt.tagName : "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select" || (tgt && tgt.isContentEditable)) {
      return;
    }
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

  // URL-Parameter optional übernehmen (?region=...&epoche=...&typ=...&q=...)
  try {
    const params = new URLSearchParams(window.location.search);
    const qRegion = params.get("region");
    const qEpoch = params.get("epoche");
    const qType = params.get("typ");
    const qText = (params.get("q") || "").trim().slice(0, 120);
    if (qRegion && Object.hasOwn(REGION_VIEWS, qRegion)) {
      activeRegion = qRegion;
      if (regionSelect) regionSelect.value = qRegion;
    }
    if (qEpoch && Object.hasOwn(EPOCH_LABELS, qEpoch)) {
      activeEpoch = qEpoch;
      if (epochSelect) epochSelect.value = qEpoch;
    }
    if (qType) {
      const foundIdx = TYPE_CYCLE.findIndex((t) => t.id === qType);
      if (foundIdx >= 0) {
        typeIndex = foundIdx;
        if (typeToggleBtn) {
          typeToggleBtn.textContent = TYPE_CYCLE[typeIndex].label;
          typeToggleBtn.setAttribute("aria-pressed", String(typeIndex !== 0));
        }
      }
    }
    if (qText) {
      activeQuery = qText;
      if (searchInput) searchInput.value = qText;
      if (searchClearBtn) searchClearBtn.hidden = false;
      if (searchToggleBtn) searchToggleBtn.classList.add("has-query");
    }
  } catch {
    // Standardwerte
  }

  // ResizeObserver & rAF-gedrosselte Viewport-Updates (0 Layout-Thrashing!)
  let resizeRaf = 0;
  const handleViewportChange = () => {
    if (resizeRaf) return;
    resizeRaf = window.requestAnimationFrame(() => {
      resizeRaf = 0;
      updateStageRect();
      computeFitScale();
      applyTransformNow(false);
    });
  };

  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(handleViewportChange);
    ro.observe(stage);
  }
  window.addEventListener("resize", handleViewportChange, { passive: true });
  window.addEventListener("scroll", () => {
    if (resizeRaf) return;
    resizeRaf = window.requestAnimationFrame(() => {
      resizeRaf = 0;
      updateStageRect();
    });
  }, { passive: true });

  updateStageRect();
  computeFitScale();
  applyFilters(false, true);
  const startView = REGION_VIEWS[activeRegion] || REGION_VIEWS.alle;
  flyTo(startView.cx, startView.cy, startView.zoom, true);
})();
