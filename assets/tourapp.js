/* Interaktive Zeitstrahl-Touren (/touren/<tour-id>/ + Fortschritts-Badges auf /touren/)
   CSP-sicher, 0 Inline-Skripte, 0 Drittanbieter.
   Nutzt natives <dialog> mit showModal(), closedby="any" + Safari-Backdrop-Fallback.
   Speichert nur besuchte Stationen & Stempel rein lokal in localStorage ("bhm_tour_progress").
*/

(function initBhmTourTimeline() {
  "use strict";

  const STORE_KEY = "bhm_tour_progress";
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Lokaler Speicher (nur Tour-Stempel & besuchte Stationen) ---------- */
  function sanitizeSlugList(raw) {
    if (!Array.isArray(raw)) return [];
    const out = [];
    const seen = new Set();
    for (const item of raw) {
      if (typeof item !== "string") continue;
      const clean = item.trim();
      if (!clean || clean.length > 120 || seen.has(clean)) continue;
      seen.add(clean);
      out.push(clean);
    }
    return out;
  }

  function loadProgress() {
    try {
      const raw = window.localStorage.getItem(STORE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveProgress(data) {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch {
      // Speicher blockiert – Tour funktioniert trotzdem
    }
  }

  function getTourState(all, tourId) {
    const cur = all && typeof all[tourId] === "object" && all[tourId] ? all[tourId] : {};
    return {
      visited: sanitizeSlugList(cur.visited),
      stamped: sanitizeSlugList(cur.stamped),
      revealed: sanitizeSlugList(cur.revealed),
      done: cur.done === true,
    };
  }

  /* ---------- Poster-SVG-Helfer (ausschließlich createElementNS, 0 HTML-Strings) ---------- */
  const SVG_NS = "http://www.w3.org/2000/svg";

  function svgEl(tag, attrs, ...children) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === undefined || v === false) continue;
        node.setAttribute(k, String(v));
      }
    }
    for (const child of children) {
      if (child) node.appendChild(child);
    }
    return node;
  }

  const ICON_SPECS = {
    medal: () => [
      svgEl("circle", { cx: 12, cy: 14, r: 6 }),
      svgEl("path", { d: "M9 3h6l-1.5 5h-3L9 3Z" }),
      svgEl("path", { d: "M12 11.2l1.1 2.1 2.3.3-1.7 1.6.4 2.3-2.1-1.1-2.1 1.1.4-2.3-1.7-1.6 2.3-.3 1.1-2.1Z", fill: "currentColor", stroke: "none" }),
    ],
    compass: () => [
      svgEl("circle", { cx: 12, cy: 12, r: 9 }),
      svgEl("polygon", { points: "16 8 13.8 13.8 8 16 10.2 10.2 16 8", fill: "currentColor", stroke: "none" }),
    ],
    play: () => [
      svgEl("polygon", { points: "7 5 19 12 7 19 7 5", fill: "currentColor" }),
    ],
    pause: () => [
      svgEl("rect", { x: 6.5, y: 5, width: 4, height: 14, rx: 1, fill: "currentColor" }),
      svgEl("rect", { x: 13.5, y: 5, width: 4, height: 14, rx: 1, fill: "currentColor" }),
    ],
    headphones: () => [
      svgEl("path", { d: "M4 13a8 8 0 0 1 16 0" }),
      svgEl("rect", { x: 3.5, y: 12.5, width: 3.5, height: 6.5, rx: 1.5, fill: "currentColor" }),
      svgEl("rect", { x: 17, y: 12.5, width: 3.5, height: 6.5, rx: 1.5, fill: "currentColor" }),
    ],
    speaker: () => [
      svgEl("polygon", { points: "4 9.5 8.5 9.5 13 5.5 13 18.5 8.5 14.5 4 14.5 4 9.5", fill: "currentColor" }),
      svgEl("path", { d: "M16.2 9.2a4 4 0 0 1 0 5.6" }),
      svgEl("path", { d: "M18.8 6.8a7.4 7.4 0 0 1 0 10.4" }),
    ],
    eye: () => [
      svgEl("path", { d: "M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" }),
      svgEl("circle", { cx: 12, cy: 12, r: 2.8, fill: "currentColor" }),
    ],
    star: () => [
      svgEl("path", { d: "M12 3l2.7 5.8 6.3.7-4.7 4.4 1.3 6.2L12 17l-5.6 3.1 1.3-6.2L3 9.5l6.3-.7L12 3Z", fill: "currentColor" }),
    ],
    pin: () => [
      svgEl("path", { d: "M12 21s6.5-5.8 6.5-11a6.5 6.5 0 0 0-13 0c0 5.2 6.5 11 6.5 11Z" }),
      svgEl("circle", { cx: 12, cy: 10, r: 2.4, fill: "currentColor" }),
    ],
    bulb: () => [
      svgEl("path", { d: "M9 18h6M10 21h4" }),
      svgEl("path", { d: "M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.2 2.2h4.8c.1-.8.5-1.6 1.2-2.2A6 6 0 0 0 12 3Z" }),
    ],
    book: () => [
      svgEl("path", { d: "M4 6a2.5 2.5 0 0 1 2.5-2.5H12v16H6.5A2.5 2.5 0 0 0 4 22V6Z" }),
      svgEl("path", { d: "M20 6a2.5 2.5 0 0 0-2.5-2.5H12v16h5.5A2.5 2.5 0 0 1 20 22V6Z" }),
    ],
    spark: () => [
      svgEl("path", { d: "M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6Z", fill: "currentColor" }),
    ],
    calendar: () => [
      svgEl("rect", { x: 4, y: 5.5, width: 16, height: 14.5, rx: 2 }),
      svgEl("path", { d: "M8 3.5v4M16 3.5v4M4 10h16" }),
    ],
    globe: () => [
      svgEl("circle", { cx: 12, cy: 12, r: 8.5 }),
      svgEl("ellipse", { cx: 12, cy: 12, rx: 3.8, ry: 8.5 }),
      svgEl("path", { d: "M3.8 12h16.4" }),
    ],
    chat: () => [
      svgEl("path", { d: "M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7A2.5 2.5 0 0 1 17.5 16H10l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5v-7Z" }),
    ],
    library: () => [
      svgEl("path", { d: "M4 19.5V5.5A1.5 1.5 0 0 1 5.5 4H9v15.5M9 19.5V7h4v12.5M13 19.5V4.5l5 1v14" }),
      svgEl("path", { d: "M3 19.5h18" }),
    ],
    bolt: () => [
      svgEl("polygon", { points: "13 2.5 4.5 13.5 11.5 13.5 10.5 21.5 19.5 10.5 12.5 10.5 13 2.5", fill: "currentColor" }),
    ],
    trophy: () => [
      svgEl("path", { d: "M7 4h10v5a5 5 0 0 1-10 0V4Z" }),
      svgEl("path", { d: "M7 6H4.5a2 2 0 0 0 0 4H7M17 6h2.5a2 2 0 0 1 0 4H17M12 14v4M8.5 20h7" }),
    ],
    check: () => [
      svgEl("path", { d: "M5 12.5l4.8 4.8L19 7.5" }),
    ],
    alert: () => [
      svgEl("circle", { cx: 12, cy: 12, r: 9 }),
      svgEl("path", { d: "M12 7.5v5.5" }),
      svgEl("circle", { cx: 12, cy: 16.5, r: 0.9, fill: "currentColor", stroke: "none" }),
    ],
  };

  function posterIcon(name, extraClass) {
    const build = ICON_SPECS[name] || ICON_SPECS.star;
    const cls = extraClass ? `ta-icon ${extraClass}` : "ta-icon";
    return svgEl(
      "svg",
      {
        class: cls,
        viewBox: "0 0 24 24",
        width: "16",
        height: "16",
        fill: "none",
        stroke: "currentColor",
        "stroke-width": "2.1",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "aria-hidden": "true",
        focusable: "false",
      },
      ...build()
    );
  }

  function setButtonIconLabel(target, iconName, text, iconClass) {
    if (!target) return;
    target.replaceChildren(posterIcon(iconName, iconClass || "ta-icon--sm"), document.createTextNode(" " + text));
  }

  /* ---------- 1. Fortschritts-Badges auf /touren/ (Übersichtsseite) ---------- */
  const overviewCards = document.querySelectorAll("[data-tour-progress]");
  if (overviewCards.length) {
    const allProg = loadProgress();
    overviewCards.forEach((badge) => {
      const tid = badge.getAttribute("data-tour-progress");
      const total = Number(badge.getAttribute("data-tour-total") || "0");
      if (!tid || !total) return;
      const st = getTourState(allProg, tid);
      if (st.done || (st.stamped.length >= total && total > 0)) {
        setButtonIconLabel(badge, "check", `Abgeschlossen (${st.stamped.length}/${total} Stempel)`);
        badge.classList.add("is-done");
        badge.hidden = false;
      } else if (st.stamped.length > 0 || st.visited.length > 0) {
        setButtonIconLabel(badge, "medal", `${st.stamped.length}/${total} Stempel`);
        badge.hidden = false;
      }
    });
  }

  /* ---------- 2. Interaktiver Zeitstrahl (/touren/<tour-id>/) ---------- */
  const shell = document.getElementById("ta-shell");
  const screen = document.getElementById("ta-screen");
  const popup = document.getElementById("ta-popup");
  const popupContent = document.getElementById("ta-popup-content");
  if (!shell || !screen || !popup || !popupContent) return;

  const tourId = shell.getAttribute("data-tour-id");
  const allTours = window.BHM_TOURS_DATA || {};
  const tour = tourId ? allTours[tourId] : null;
  if (!tour || !Array.isArray(tour.stations) || !tour.stations.length) return;

  const tourAudioMap = window.BHM_TOUR_AUDIO_DATA || {};
  const tourAudio = tourId ? tourAudioMap[tourId] : null;

  const stepLabel = document.getElementById("ta-appbar-step");

  const allProgress = loadProgress();
  const tState = getTourState(allProgress, tour.id);
  const total = tour.stations.length;

  function persist() {
    if (tState.visited.length >= total) tState.done = true;
    allProgress[tour.id] = {
      visited: tState.visited,
      stamped: tState.stamped,
      revealed: tState.revealed,
      done: tState.done,
    };
    saveProgress(allProgress);
  }

  /* ---------- Kleine Helfer ---------- */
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

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function buzz(pattern) {
    if (navigator.vibrate && !prefersReducedMotion.matches) {
      try { navigator.vibrate(pattern); } catch { /* ignorieren */ }
    }
  }

  let activeIdx = 0;

  // Fallback für click-outside in Browsern ohne native closedBy-Unterstützung (Safari)
  if (!("closedBy" in window.HTMLDialogElement.prototype)) {
    const isOutside = (e) => {
      const r = popup.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    popup.addEventListener("pointerdown", (e) => { pressedOutside = isOutside(e); });
    popup.addEventListener("pointercancel", () => { pressedOutside = false; });
    popup.addEventListener("pointerup", (e) => {
      const shouldClose = pressedOutside && isOutside(e);
      pressedOutside = false;
      if (shouldClose) popup.close();
    });
  }

  popup.addEventListener("close", () => {
    popup.returnValue = "";
  });

  /* ---------- Gemischte Mini-Checks je Station ---------- */
  const preparedChecks = tour.stations.map((st) => {
    if (!st.miniCheck || !Array.isArray(st.miniCheck.options)) return null;
    const tagged = st.miniCheck.options.map((text, idx) => ({ text, ok: idx === st.miniCheck.correctIndex }));
    const mixed = shuffle(tagged);
    return {
      ...st.miniCheck,
      options: mixed.map((o) => o.text),
      correctIndex: mixed.findIndex((o) => o.ok),
    };
  });

  function markVisited(slug) {
    if (!tState.visited.includes(slug)) {
      tState.visited.push(slug);
      persist();
    }
  }

  function markStamped(slug) {
    if (!tState.stamped.includes(slug)) {
      tState.stamped.push(slug);
      persist();
      return true;
    }
    return false;
  }

  function markRevealed(slug) {
    if (!tState.revealed.includes(slug)) {
      tState.revealed.push(slug);
      persist();
    }
  }

  /* ---------- Referenzen für Live-Updates am Zeitstrahl ---------- */
  let stampCounterEl = null;
  let visitedCounterEl = null;
  let ringEl = null;
  let ringNumEl = null;
  const nodeEls = [];
  const pillEls = [];
  const stationIdxBySlug = new Map();
  tour.stations.forEach((st, i) => stationIdxBySlug.set(st.slug, i));

  /* ---------- Kompakte Audio-Tour am Zeitstrahl (0 Videos, animierter Stations-Fokus) ---------- */
  function formatTime(secs) {
    const s = Math.max(0, Math.floor(Number.isFinite(secs) ? secs : 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r < 10 ? "0" : ""}${r}`;
  }

  let audioLang = "de";
  let audioEl = null;
  let autoFollow = true;
  let showCaptions = true;
  const SPEED_STEPS = [1, 1.25, 1.5, 0.8];
  let speedIdx = 0;
  let currentSegKey = "";
  let currentNarratedIdx = -1;
  let lastCueText = "";
  let lastPlayStateKey = "";
  let lastHeroStateKey = "";
  let lastFollowLang = "";
  let audioDockRefs = null;
  let audioLoadToken = 0;
  let audioLoadAbort = null;
  let audioErrorMessage = "";
  let lastRetryTime = 0;
  const audioStopChipEls = [];
  const transcriptCueEls = [];
  let activeTranscriptCueIdx = -1;

  function getActiveTrack() {
    if (!tourAudio) return null;
    return tourAudio[audioLang] || tourAudio.de || null;
  }

  function findSegmentAt(track, t) {
    if (!track || !Array.isArray(track.segments) || !track.segments.length) return null;
    for (let i = 0; i < track.segments.length; i++) {
      const seg = track.segments[i];
      if (t >= seg.start && t < seg.end) return { seg, index: i };
    }
    const lastIdx = track.segments.length - 1;
    return { seg: track.segments[lastIdx], index: lastIdx };
  }

  function findCueAt(track, t) {
    if (!track || !Array.isArray(track.cues)) return "";
    for (let i = 0; i < track.cues.length; i++) {
      const c = track.cues[i];
      if (t >= c[0] && t <= c[1]) return c[2];
    }
    return "";
  }

  function scrollNodeIntoView(idx) {
    const node = nodeEls[idx];
    if (!node) return;
    node.scrollIntoView({
      behavior: prefersReducedMotion.matches ? "auto" : "smooth",
      block: "center",
    });
  }

  function setAudioError(msg) {
    audioErrorMessage = msg || "";
    if (!audioDockRefs || !audioDockRefs.errorBox) return;
    if (audioErrorMessage) {
      audioDockRefs.errorText.textContent = audioErrorMessage;
      audioDockRefs.errorBox.hidden = false;
    } else {
      audioDockRefs.errorBox.hidden = true;
      audioDockRefs.errorText.textContent = "";
    }
  }

  function clearPendingAudioLoad() {
    if (audioLoadAbort) {
      try { audioLoadAbort.abort(); } catch { /* ignorieren */ }
      audioLoadAbort = null;
    }
  }

  function attemptPlay(retryAtSec) {
    if (!audioEl) return;
    lastRetryTime = Number.isFinite(retryAtSec) ? retryAtSec : (audioEl.currentTime || 0);
    setAudioError("");
    const playPromise = audioEl.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch((err) => {
        if (!err || err.name === "AbortError") return;
        if (err.name === "NotAllowedError") {
          setAudioError(
            audioLang === "en"
              ? "Playback was blocked by the browser. Please tap Listen again."
              : "Die Wiedergabe wurde vom Browser blockiert. Bitte tippe erneut auf Anhören."
          );
          return;
        }
        setAudioError(
          audioLang === "en"
            ? "Audio track could not be loaded. Check your connection and retry."
            : "Die Tonspur konnte nicht geladen werden. Bitte erneut versuchen."
        );
      });
    }
  }

  function syncListenButton(listenBtn, activeHere, isPlaying, isEn) {
    if (!listenBtn) return;
    listenBtn.classList.toggle("is-playing-here", activeHere && isPlaying);
    listenBtn.setAttribute("aria-pressed", String(activeHere && isPlaying));
    const nextText = activeHere && isPlaying
      ? (isEn ? "Narrator here" : "Erzähler hier")
      : (isEn ? "Listen here" : "Ab hier hören");
    const labelSpan = listenBtn.querySelector(".tl-node__listen-label");
    if (labelSpan) {
      if (labelSpan.textContent !== nextText) {
        labelSpan.textContent = nextText;
      }
    } else if (listenBtn.textContent !== nextText) {
      listenBtn.textContent = nextText;
    }
  }

  function syncAudioUI(forceScroll = false) {
    const track = getActiveTrack();
    if (!track || !audioEl || !audioDockRefs) return;

    const dur = Number.isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : (track.duration || 60);
    const cur = Math.min(dur, Math.max(0, audioEl.currentTime || 0));
    const isPlaying = !audioEl.paused && !audioEl.ended;
    const isEn = audioLang === "en";

    audioDockRefs.dock.classList.toggle("is-playing", isPlaying);
    audioDockRefs.playBtn.setAttribute("aria-pressed", String(isPlaying));

    const playKey = `${audioLang}:${isPlaying}`;
    if (playKey !== lastPlayStateKey) {
      lastPlayStateKey = playKey;
      setButtonIconLabel(
        audioDockRefs.playBtn,
        isPlaying ? "pause" : "play",
        isPlaying ? "Pause" : (isEn ? "Listen" : "Anhören")
      );
    }

    if (audioDockRefs.followBtn && audioLang !== lastFollowLang) {
      lastFollowLang = audioLang;
      setButtonIconLabel(audioDockRefs.followBtn, "compass", isEn ? "Follow" : "Folgen");
      if (audioDockRefs.retryBtn) {
        audioDockRefs.retryBtn.textContent = isEn ? "Retry" : "Erneut laden";
      }
      if (audioDockRefs.transcriptSum) {
        audioDockRefs.transcriptSum.textContent = isEn
          ? "Show transcript"
          : "Transkript anzeigen";
      }
    }

    if (audioDockRefs.heroAudioBtn) {
      const heroKey = `${audioLang}:${isPlaying}`;
      if (heroKey !== lastHeroStateKey) {
        lastHeroStateKey = heroKey;
        setButtonIconLabel(
          audioDockRefs.heroAudioBtn,
          isPlaying ? "pause" : "headphones",
          isPlaying
            ? (isEn ? "Pause audio tour" : "Audio-Tour pausieren")
            : (isEn ? "Start audio tour" : "Audio-Tour starten")
        );
      }
    }

    audioDockRefs.scrub.max = String(Math.round(dur * 10) / 10);
    audioDockRefs.scrub.value = String(Math.round(cur * 10) / 10);
    const timeText = `${formatTime(cur)} / ${formatTime(dur)}`;
    if (audioDockRefs.timeEl.textContent !== timeText) {
      audioDockRefs.timeEl.textContent = timeText;
    }

    // Live-Untertitel aus WebVTT-Cues (bei 0:00 Pause sauber ausgeblendet!)
    const cueText = findCueAt(track, cur);
    if (audioDockRefs.captionEl) {
      const hideCap = !showCaptions || !cueText || (!isPlaying && cur < 0.2);
      audioDockRefs.captionEl.hidden = hideCap;
      if (!hideCap && cueText !== lastCueText) {
        lastCueText = cueText;
        audioDockRefs.captionTextEl.textContent = cueText;
      } else if (hideCap && lastCueText !== "") {
        lastCueText = "";
        audioDockRefs.captionTextEl.textContent = "";
      }
    }

    // Aktiven Cue im klappbaren Transkript synchron hervorheben
    if (transcriptCueEls.length && Array.isArray(track.cues)) {
      let nextCueIdx = -1;
      for (let i = 0; i < track.cues.length; i++) {
        const c = track.cues[i];
        if (cur >= c[0] && cur <= c[1]) {
          nextCueIdx = i;
          break;
        }
      }
      if (nextCueIdx !== activeTranscriptCueIdx) {
        if (activeTranscriptCueIdx >= 0 && transcriptCueEls[activeTranscriptCueIdx]) {
          transcriptCueEls[activeTranscriptCueIdx].classList.remove("is-current");
          transcriptCueEls[activeTranscriptCueIdx].removeAttribute("aria-current");
        }
        activeTranscriptCueIdx = nextCueIdx;
        if (nextCueIdx >= 0 && transcriptCueEls[nextCueIdx]) {
          transcriptCueEls[nextCueIdx].classList.add("is-current");
          transcriptCueEls[nextCueIdx].setAttribute("aria-current", "true");
        }
      }
    }

    // Aktives Segment + animierte Rahmen-Hervorhebung direkt auf dem Zeitstrahl
    const found = findSegmentAt(track, cur);
    if (!found) return;
    const { seg, index } = found;
    const segKey = `${audioLang}:${index}:${seg.stationSlug || "overview"}`;
    const segChanged = segKey !== currentSegKey;

    if (segChanged) {
      currentSegKey = segKey;

      const targetIdx = seg.stationSlug && stationIdxBySlug.has(seg.stationSlug)
        ? stationIdxBySlug.get(seg.stationSlug)
        : -1;
      currentNarratedIdx = targetIdx;

      audioDockRefs.focusYear.textContent = seg.year;
      audioDockRefs.focusLabel.textContent = seg.label;
      audioDockRefs.focusBtn.disabled = targetIdx < 0;

      nodeEls.forEach((node, i) => {
        if (!node) return;
        const activeHere = i === targetIdx;
        node.classList.toggle("is-narrating", activeHere);
        syncListenButton(node.querySelector(".tl-node__listen"), activeHere, isPlaying, isEn);
      });
      pillEls.forEach((pill, i) => {
        if (pill) pill.classList.toggle("is-narrating", i === targetIdx);
      });
      audioStopChipEls.forEach((chip) => {
        const chipIdx = Number(chip.getAttribute("data-seg-idx"));
        const isActive = chipIdx === index;
        chip.classList.toggle("is-active", isActive);
        if (isActive) chip.setAttribute("aria-current", "true");
        else chip.removeAttribute("aria-current");
      });

      if (targetIdx >= 0 && ((isPlaying && autoFollow && !popup.open) || forceScroll)) {
        scrollNodeIntoView(targetIdx);
      }
    } else if (currentNarratedIdx >= 0 && nodeEls[currentNarratedIdx]) {
      syncListenButton(nodeEls[currentNarratedIdx].querySelector(".tl-node__listen"), true, isPlaying, isEn);
    }
  }

  function jumpAudioTo(timeSec, autoPlay = true) {
    const track = getActiveTrack();
    if (!track || !audioEl) return;
    const safeTime = Math.max(0, Number.isFinite(timeSec) ? timeSec : 0);
    lastRetryTime = safeTime;
    setAudioError("");

    const token = ++audioLoadToken;
    clearPendingAudioLoad();

    const seekAndPlay = () => {
      if (token !== audioLoadToken) return;
      if (audioEl.readyState >= 1) {
        try { audioEl.currentTime = safeTime; } catch { /* ignorieren */ }
      }
      currentSegKey = "";
      if (autoPlay) {
        attemptPlay(safeTime);
      }
      syncAudioUI(true);
    };

    if (audioEl.readyState >= 1) {
      seekAndPlay();
    } else {
      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      audioLoadAbort = controller;
      const opts = controller ? { once: true, signal: controller.signal } : { once: true };
      audioEl.addEventListener("loadedmetadata", seekAndPlay, opts);
      audioEl.addEventListener("error", () => {
        if (token !== audioLoadToken) return;
        setAudioError(
          audioLang === "en"
            ? "Audio track could not be loaded. Check your connection and retry."
            : "Die Tonspur konnte nicht geladen werden. Bitte erneut versuchen."
        );
      }, opts);
      if (!audioEl.getAttribute("src")) {
        audioEl.src = track.src;
      }
      audioEl.load();
    }
  }

  function switchAudioLang(newLang) {
    if (!tourAudio || !tourAudio[newLang] || newLang === audioLang) return;
    const prevTrack = getActiveTrack();
    const wasPlaying = audioEl && !audioEl.paused && !audioEl.ended;
    const prevDur = audioEl && Number.isFinite(audioEl.duration) && audioEl.duration > 0
      ? audioEl.duration
      : (prevTrack?.duration || 0);
    const ratio = prevDur > 0 && audioEl ? (audioEl.currentTime / prevDur) : 0;

    clearPendingAudioLoad();
    audioLoadToken++;
    setAudioError("");

    audioLang = newLang;
    const nextTrack = getActiveTrack();
    currentSegKey = "";
    lastCueText = "";
    audioEl.src = nextTrack.src;
    audioEl.playbackRate = SPEED_STEPS[speedIdx];

    if (audioDockRefs) {
      audioDockRefs.langBtns.forEach((b) => {
        const active = b.getAttribute("data-audio-lang") === audioLang;
        b.setAttribute("aria-pressed", String(active));
        b.classList.toggle("is-active", active);
      });
      rebuildStopChips();
      rebuildTranscript();
    }

    const targetTime = ratio > 0.01 ? ratio * (nextTrack.duration || 50) : 0;
    if (targetTime > 0 || wasPlaying) {
      jumpAudioTo(targetTime, wasPlaying);
    } else {
      syncAudioUI(false);
    }
  }

  function rebuildStopChips() {
    if (!audioDockRefs || !audioDockRefs.stopsWrap) return;
    const track = getActiveTrack();
    audioStopChipEls.length = 0;
    audioDockRefs.stopsWrap.replaceChildren();
    if (!track || !Array.isArray(track.segments)) return;

    track.segments.forEach((seg, segIdx) => {
      if (!seg.stationSlug) return;
      const chip = el("button", {
        type: "button",
        class: "tl-audio__stop-chip",
        "data-seg-idx": String(segIdx),
        "aria-label": `${seg.year}: ${seg.label} ab ${formatTime(seg.start)} anhören`,
      },
        el("span", { class: "tl-audio__stop-year" }, seg.year),
        el("span", { class: "tl-audio__stop-name" }, seg.label));
      chip.addEventListener("click", () => jumpAudioTo(seg.start, true));
      audioStopChipEls.push(chip);
      audioDockRefs.stopsWrap.append(chip);
    });
  }

  function rebuildTranscript() {
    if (!audioDockRefs || !audioDockRefs.transcriptList || !audioDockRefs.transcriptDetails) return;
    const track = getActiveTrack();
    transcriptCueEls.length = 0;
    activeTranscriptCueIdx = -1;
    audioDockRefs.transcriptList.replaceChildren();
    if (!track || !Array.isArray(track.cues) || !track.cues.length) {
      audioDockRefs.transcriptDetails.hidden = true;
      return;
    }
    audioDockRefs.transcriptDetails.hidden = false;
    track.cues.forEach((cue, idx) => {
      const startSec = Number(cue[0]) || 0;
      const cueLine = String(cue[2] || "").trim();
      if (!cueLine) return;
      const btn = el("button", {
        type: "button",
        class: "tl-transcript__cue",
        "data-cue-idx": String(idx),
      },
        el("span", { class: "tl-transcript__time" }, formatTime(startSec)),
        el("span", { class: "tl-transcript__text" }, cueLine));
      btn.addEventListener("click", () => jumpAudioTo(startSec, true));
      transcriptCueEls[idx] = btn;
      audioDockRefs.transcriptList.append(btn);
    });
  }

  function createAudioDock(heroAudioBtn) {
    if (!tourAudio) return null;
    const initTrack = getActiveTrack();
    audioEl = new Audio();
    audioEl.preload = "none";
    audioEl.src = initTrack.src;

    const playBtn = el("button", {
      type: "button",
      class: "qa-btn qa-btn--go tl-audio__play",
      "aria-pressed": "false",
    });
    setButtonIconLabel(playBtn, "play", "Anhören");
    playBtn.addEventListener("click", () => {
      if (audioEl.paused || audioEl.ended) {
        if (audioEl.ended && audioEl.readyState >= 1) audioEl.currentTime = 0;
        attemptPlay(audioEl.currentTime || 0);
      } else {
        audioEl.pause();
      }
      syncAudioUI(false);
    });

    const langDeBtn = el("button", {
      type: "button",
      class: "tl-audio__pill is-active",
      "data-audio-lang": "de",
      "aria-pressed": "true",
    }, "DE");
    const langEnBtn = el("button", {
      type: "button",
      class: "tl-audio__pill",
      "data-audio-lang": "en",
      "aria-pressed": "false",
    }, "EN");
    langDeBtn.addEventListener("click", () => switchAudioLang("de"));
    langEnBtn.addEventListener("click", () => switchAudioLang("en"));

    const followBtn = el("button", {
      type: "button",
      class: "tl-audio__pill is-active",
      "aria-pressed": "true",
      title: "Zeitstrahl automatisch zum Erzähler mitscrollen",
    });
    setButtonIconLabel(followBtn, "compass", "Folgen");
    followBtn.addEventListener("click", () => {
      autoFollow = !autoFollow;
      followBtn.setAttribute("aria-pressed", String(autoFollow));
      followBtn.classList.toggle("is-active", autoFollow);
    });

    const ccBtn = el("button", {
      type: "button",
      class: "tl-audio__pill is-active",
      "aria-pressed": "true",
      title: "Untertitel ein-/ausblenden",
    }, "CC");
    ccBtn.addEventListener("click", () => {
      showCaptions = !showCaptions;
      ccBtn.setAttribute("aria-pressed", String(showCaptions));
      ccBtn.classList.toggle("is-active", showCaptions);
      syncAudioUI(false);
    });

    const skipBackBtn = el("button", {
      type: "button",
      class: "tl-audio__pill tl-audio__skip",
      title: "15 Sekunden zurückspringen",
      "aria-label": "15 Sekunden zurück",
    }, "↺ 15s");
    skipBackBtn.addEventListener("click", () => {
      const nextT = Math.max(0, (audioEl.currentTime || 0) - 15);
      jumpAudioTo(nextT, !audioEl.paused && !audioEl.ended);
    });

    const skipFwdBtn = el("button", {
      type: "button",
      class: "tl-audio__pill tl-audio__skip",
      title: "15 Sekunden vorspringen",
      "aria-label": "15 Sekunden vor",
    }, "15s ↻");
    skipFwdBtn.addEventListener("click", () => {
      const tr = getActiveTrack();
      const maxD = Number.isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : (tr?.duration || 60);
      const nextT = Math.min(maxD, (audioEl.currentTime || 0) + 15);
      jumpAudioTo(nextT, !audioEl.paused && !audioEl.ended);
    });

    const formatSpeedLabel = (rate) => `${String(rate).replace(".", ",")}×`;
    const speedBtn = el("button", {
      type: "button",
      class: "tl-audio__pill tl-audio__speed",
      title: "Abspielgeschwindigkeit wechseln (1× / 1,25× / 1,5× / 0,8×)",
      "aria-label": "Abspielgeschwindigkeit: 1×",
    }, formatSpeedLabel(SPEED_STEPS[speedIdx]));
    speedBtn.addEventListener("click", () => {
      speedIdx = (speedIdx + 1) % SPEED_STEPS.length;
      const rate = SPEED_STEPS[speedIdx];
      audioEl.playbackRate = rate;
      const lbl = formatSpeedLabel(rate);
      speedBtn.textContent = lbl;
      speedBtn.setAttribute("aria-label", `Abspielgeschwindigkeit: ${lbl}`);
      speedBtn.classList.toggle("is-active", rate !== 1);
    });

    const firstSeg = Array.isArray(initTrack.segments) ? initTrack.segments[0] : null;
    const focusYear = el("span", { class: "tl-audio__focus-year" }, firstSeg?.year || tour.span || "");
    const focusLabel = el("span", { class: "tl-audio__focus-label" }, firstSeg?.label || tour.title);
    const focusBtn = el("button", {
      type: "button",
      class: "tl-audio__focus",
      disabled: true,
      title: "Direkt zur aktuellen Station am Zeitstrahl springen",
    },
      el("span", { class: "tl-audio__eq", "aria-hidden": "true" }, el("i"), el("i"), el("i")),
      focusYear,
      focusLabel);
    focusBtn.addEventListener("click", () => {
      if (currentNarratedIdx >= 0) scrollNodeIntoView(currentNarratedIdx);
    });

    const scrub = el("input", {
      type: "range",
      class: "tl-audio__scrub",
      min: "0",
      max: String(initTrack.duration || 60),
      step: "0.1",
      value: "0",
      "aria-label": "Position in der Tour-Tonspur",
    });
    scrub.addEventListener("input", () => {
      const t = parseFloat(scrub.value);
      if (!Number.isFinite(t)) return;
      if (audioEl.readyState >= 1) {
        try { audioEl.currentTime = t; } catch { /* ignorieren */ }
        syncAudioUI(false);
      } else {
        jumpAudioTo(t, false);
      }
    });

    const timeEl = el("span", { class: "tl-audio__time" }, `0:00 / ${formatTime(initTrack.duration || 60)}`);
    const stopsWrap = el("div", { class: "tl-audio__stops", role: "group", "aria-label": "Direkt zu einer Person in der Tonspur springen" });

    // Untertitel während Wiedergabe mit aria-live="off", Status/Fehler separat mit role="status"
    const captionTextEl = el("span", { class: "tl-audio__caption-text" }, "");
    const captionEl = el("p", { class: "tl-audio__caption", "aria-live": "off", hidden: true }, captionTextEl);

    const errorText = el("span", { class: "tl-audio__error-text" }, "");
    const retryBtn = el("button", { type: "button", class: "tl-audio__error-btn" }, "Erneut laden");
    retryBtn.addEventListener("click", () => {
      const track = getActiveTrack();
      if (!track) return;
      setAudioError("");
      audioEl.src = track.src;
      audioEl.load();
      jumpAudioTo(lastRetryTime, true);
    });
    const errorBox = el(
      "div",
      { class: "tl-audio__error", role: "status", "aria-live": "polite", hidden: true },
      posterIcon("alert", "ta-icon--sm"),
      errorText,
      retryBtn
    );

    const transcriptSum = el("summary", { class: "tl-transcript__sum" }, "Transkript anzeigen");
    const transcriptList = el("div", { class: "tl-transcript__list", role: "list" });
    const transcriptDetails = el("details", { class: "tl-transcript" }, transcriptSum, transcriptList);

    const dock = el("section", {
      id: "tl-audio-dock",
      class: "tl-audio-dock",
      "aria-label": "Kompakte Audio-Tour am Zeitstrahl",
    },
      el("div", { class: "tl-audio__bar" },
        playBtn,
        el("div", { class: "tl-audio__progress-row" }, scrub, timeEl),
        el("div", { class: "tl-audio__pills", role: "group", "aria-label": "Audio-Optionen" },
          skipBackBtn, skipFwdBtn, speedBtn, langDeBtn, langEnBtn, followBtn, ccBtn)),
      el("div", { class: "tl-audio__subrow" }, focusBtn, stopsWrap),
      errorBox,
      captionEl,
      transcriptDetails);

    audioDockRefs = {
      dock,
      playBtn,
      heroAudioBtn,
      followBtn,
      ccBtn,
      speedBtn,
      langBtns: [langDeBtn, langEnBtn],
      focusBtn,
      focusYear,
      focusLabel,
      scrub,
      timeEl,
      stopsWrap,
      captionEl,
      captionTextEl,
      errorBox,
      errorText,
      retryBtn,
      transcriptDetails,
      transcriptSum,
      transcriptList,
    };

    rebuildStopChips();
    rebuildTranscript();

    audioEl.addEventListener("timeupdate", () => syncAudioUI(false));
    audioEl.addEventListener("loadedmetadata", () => {
      audioEl.playbackRate = SPEED_STEPS[speedIdx];
      syncAudioUI(false);
    });
    audioEl.addEventListener("play", () => {
      audioEl.playbackRate = SPEED_STEPS[speedIdx];
      setAudioError("");
      syncAudioUI(false);
    });
    audioEl.addEventListener("pause", () => syncAudioUI(false));
    audioEl.addEventListener("ended", () => syncAudioUI(false));
    audioEl.addEventListener("seeked", () => syncAudioUI(false));
    audioEl.addEventListener("error", () => {
      if (!audioEl.getAttribute("src")) return;
      setAudioError(
        audioLang === "en"
          ? "Audio track could not be loaded. Check your connection and retry."
          : "Die Tonspur konnte nicht geladen werden. Bitte erneut versuchen."
      );
      syncAudioUI(false);
    });

    return dock;
  }

  function syncTimelineUI() {
    if (stepLabel) stepLabel.textContent = tour.span ? `${tour.num} · ${tour.span}` : tour.num;
    if (stampCounterEl) {
      setButtonIconLabel(stampCounterEl, "medal", `${tState.stamped.length}/${total} Stempel`);
    }
    if (visitedCounterEl) {
      setButtonIconLabel(visitedCounterEl, "compass", `${tState.visited.length}/${total} Stationen geöffnet`);
    }
    const pct = Math.round((tState.stamped.length / total) * 100);
    if (ringEl) {
      ringEl.setAttribute("value", String(pct));
      ringEl.setAttribute("aria-valuetext", `${tState.stamped.length} von ${total} Stempeln gesammelt`);
      ringEl.style.setProperty("--value", String(pct));
    }
    if (ringNumEl) ringNumEl.textContent = `${tState.stamped.length}/${total}`;

    tour.stations.forEach((st, i) => {
      const isStamped = tState.stamped.includes(st.slug);
      const isVisited = tState.visited.includes(st.slug);
      const node = nodeEls[i];
      if (node) {
        node.classList.toggle("is-stamped", isStamped);
        node.classList.toggle("is-visited", isVisited);
        node.classList.toggle("is-active", i === activeIdx);
        const status = node.querySelector(".tl-node__status");
        if (status) {
          if (isStamped) {
            setButtonIconLabel(status, "check", "Gestempelt", "ta-icon--xs");
          } else if (isVisited) {
            setButtonIconLabel(status, "eye", "Gesehen · Tippen", "ta-icon--xs");
          } else {
            status.textContent = "Antippen →";
          }
        }
      }
      const pill = pillEls[i];
      if (pill) {
        pill.classList.toggle("is-stamped", isStamped);
        pill.classList.toggle("is-visited", isVisited);
        pill.classList.toggle("is-active", i === activeIdx);
      }
    });
  }

  /* ======================= 1. ZEITSTRAHL-SEITE ======================= */
  function renderTimelinePage() {
    if (stepLabel) stepLabel.textContent = tour.span ? `${tour.num} · ${tour.span}` : tour.num;

    stampCounterEl = el("span", { class: "ta-chip ta-chip--stamp", "aria-live": "polite" });
    setButtonIconLabel(stampCounterEl, "medal", `${tState.stamped.length}/${total} Stempel`);
    visitedCounterEl = el("span", { class: "ta-chip" });
    setButtonIconLabel(visitedCounterEl, "compass", `${tState.visited.length}/${total} Stationen geöffnet`);

    const startBtn = el("button", { type: "button", class: "qa-btn qa-btn--go tl-hero__btn" });
    setButtonIconLabel(startBtn, "play", `Zeitreise starten (ab ${tour.stations[0].yearLabel})`);
    startBtn.addEventListener("click", () => openStationPopup(0));

    let heroAudioBtn = null;
    if (tourAudio) {
      heroAudioBtn = el("button", { type: "button", class: "qa-btn qa-btn--ghost tl-hero__audio-btn" });
      setButtonIconLabel(heroAudioBtn, "headphones", "Audio-Tour starten");
      heroAudioBtn.addEventListener("click", () => {
        if (!audioEl) return;
        if (audioEl.paused || audioEl.ended) {
          if (audioEl.ended && audioEl.readyState >= 1) audioEl.currentTime = 0;
          attemptPlay(audioEl.currentTime || 0);
          document.getElementById("tl-audio-dock")?.scrollIntoView({
            behavior: prefersReducedMotion.matches ? "auto" : "smooth",
            block: "nearest",
          });
        } else {
          audioEl.pause();
        }
        syncAudioUI(false);
      });
    }

    const audioDock = createAudioDock(heroAudioBtn);

    // Kompakte Jahres-Sprungleiste oben
    const yearBar = el("nav", { class: "tl-years", "aria-label": "Direkt zu einem Jahr springen" });
    tour.stations.forEach((st, i) => {
      const pill = el("button", {
        type: "button",
        class: "tl-year-pill",
        "aria-label": `${st.yearLabel}: ${st.name} öffnen`,
      },
        el("span", { class: "tl-year-pill__y" }, st.yearLabel),
        el("span", { class: "tl-year-pill__n" }, st.name));
      pill.addEventListener("click", () => openStationPopup(i));
      pillEls[i] = pill;
      yearBar.append(pill);
    });

    const hero = el("section", { class: "tl-hero", "aria-labelledby": "tl-tour-title" },
      el("div", { class: "tl-hero__top" },
        el("div", { class: "tl-hero__chips" }, visitedCounterEl, stampCounterEl)),
      el("h2", { id: "tl-tour-title", class: "tl-hero__title" }, tour.title),
      el("p", { class: "tl-hero__desc" }, tour.description),
      el("p", { class: "tl-hero__hint" },
        tourAudio
          ? "Starte die Audio-Tour direkt am Zeitstrahl (ohne Video, nur Tonspur) – die jeweils erzählte Station leuchtet live auf. Tippe auf eine Station für das Foto-Pop-up mit Biografie, Fakten & Mini-Check."
          : "Tippe auf eine Station am Zeitstrahl: Es öffnet sich ein Pop-up mit Foto & Infos. Mit einem Klick im Pop-up klappst du die ganze Geschichte, Fakten, Lebens-Zeitstrahl & den Mini-Check auf."),
      el("div", { class: "tl-hero__actions" }, startBtn, heroAudioBtn),
      yearBar);

    // Visueller chronologischer Zeitstrahl (WCAG 4.1.2 Vertrag 0.3.1: <article> mit Geschwister-Buttons!)
    const track = el("ol", { class: "tl-track", role: "list" });
    const trackForBtns = getActiveTrack();
    const hasSegments = trackForBtns && Array.isArray(trackForBtns.segments);

    tour.stations.forEach((st, i) => {
      const thumb = st.portraitSrc
        ? el("img", {
            class: "tl-node__img",
            src: st.portraitSrc,
            alt: st.portraitAlt || st.name,
            width: "72",
            height: "92",
            loading: i < 3 ? "eager" : "lazy",
            decoding: "async",
          })
        : el("span", { class: "tl-node__emblem", "aria-hidden": "true" }, posterIcon("star", "ta-icon--lg"));

      const rawStory = typeof st.story === "string" ? st.story : "";
      const teaser = rawStory.length > 135 ? `${rawStory.slice(0, 132).trim()} …` : rawStory;

      // Nullsafe für neu aufgenommene Stationen ohne eigenes Audio-Segment (z. B. carter-g-woodson, marsha-p-johnson)
      const firstSeg = hasSegments
        ? trackForBtns.segments.find((s) => s.stationSlug === st.slug)
        : null;

      const openBtn = el("button", {
        type: "button",
        class: "tl-node__open",
        "aria-label": `${st.yearLabel} – ${st.name}: Pop-up mit Foto und Infos öffnen`,
      },
        el("div", { class: "tl-node__media" },
          thumb,
          st.type === "event"
            ? el("span", { class: "tl-node__ev-tag", "aria-hidden": "true" }, posterIcon("star", "ta-icon--xs"), " Moment")
            : null),
        el("div", { class: "tl-node__body" },
          el("div", { class: "tl-node__meta" },
            el("span", { class: "tl-node__year" }, st.yearLabel),
            el("span", { class: "tl-node__type" }, st.type === "event" ? "Historischer Moment" : "Persönlichkeit"),
            el("span", { class: "tl-node__status" }, "Antippen →")),
          el("h3", { class: "tl-node__title" }, st.name),
          st.subtitle ? el("p", { class: "tl-node__sub" }, st.subtitle) : null,
          el("p", { class: "tl-node__teaser" }, teaser)));

      openBtn.addEventListener("click", () => openStationPopup(i));

      const listenBtn = firstSeg
        ? el("button", {
            type: "button",
            class: "tl-node__listen",
            "data-station-slug": st.slug,
            "aria-pressed": "false",
            "aria-label": `Audio-Tour ab ${st.name} abspielen`,
          },
            posterIcon("speaker", "ta-icon--sm"),
            el("span", { class: "tl-node__listen-label" }, "Ab hier hören"))
        : null;

      if (listenBtn) {
        listenBtn.addEventListener("click", (ev) => {
          ev.stopPropagation();
          const activeTr = getActiveTrack();
          const segMatch = activeTr && Array.isArray(activeTr.segments)
            ? activeTr.segments.find((s) => s.stationSlug === st.slug)
            : null;
          if (segMatch) jumpAudioTo(segMatch.start, true);
        });
      }

      const card = el("article", { class: "tl-node__card" }, openBtn, listenBtn);

      const li = el("li", {
        id: `station-${st.slug}`,
        class: `tl-node ${i % 2 === 0 ? "tl-node--left" : "tl-node--right"}`,
        "data-station-slug": st.slug,
      },
        el("span", { class: "tl-node__dot", "aria-hidden": "true" }, String(i + 1)),
        card);
      nodeEls[i] = li;
      track.append(li);
    });

    // Tour-Pass & Merkliste am Ende des Zeitstrahls
    const pct = Math.round((tState.stamped.length / total) * 100);
    ringEl = el("progress", {
      class: "qa-ring",
      max: "100",
      value: String(pct),
      "aria-label": "Gesammelte Stempel",
      "aria-valuetext": `${tState.stamped.length} von ${total} Stempeln gesammelt`,
    });
    ringEl.style.setProperty("--value", String(pct));
    ringNumEl = el("strong", null, `${tState.stamped.length}/${total}`);

    const takeaways = tour.stations.slice(0, 4);
    const takeList = el("ul", { class: "ta-takeaways", role: "list" },
      ...takeaways.map((st, i) => {
        const li = el("li", { class: "ta-takeaway" },
          el("strong", null, `${st.yearLabel} · ${st.name}`),
          el("p", null, st.wowFact || st.story));
        const openTakeawayBtn = el("button", { type: "button", class: "tl-takeaway__btn ta-takeaway__btn" }, "Im Pop-up öffnen →");
        openTakeawayBtn.addEventListener("click", () => openStationPopup(i));
        li.append(openTakeawayBtn);
        return li;
      }));

    const summaryCard = el("section", { id: "tl-tour-pass", class: "ta-card ta-summary tl-pass", "aria-labelledby": "tl-pass-title" },
      el("div", { class: "qa-ring-wrap" },
        ringEl,
        el("div", { class: "qa-ring__content", "aria-hidden": "true" },
          ringNumEl,
          el("span", null, "Stempel"))),
      el("h2", { id: "tl-pass-title", class: "ta-summary__title" }, `Dein Fortschritt: ${tour.title}`),
      el("p", { class: "ta-summary__msg" },
        "Sammle Stempel über die Mini-Checks in den Pop-ups – oder springe direkt weiter zur nächsten Tour und in die Quiz-App."),
      el("h3", { class: "ta-summary__sub" }, "Merkliste – das nimmst du mit"),
      takeList,
      el("div", { class: "ta-summary__actions" },
        tour.nextId ? el("a", { class: "qa-btn qa-btn--go", href: `../${tour.nextId}/` }, `Weiter: ${tour.nextTitle} →`) : null,
        el("a", { class: "qa-btn qa-btn--ghost", href: "../../quiz/" }, "Wissen in der Quiz-App testen →"),
        el("a", { class: "qa-btn qa-btn--ghost", href: "../" }, "Alle 7 Touren")));

    screen.replaceChildren(hero, audioDock, track, summaryCard);
    syncTimelineUI();
    syncAudioUI(false);
    handleDeepLink();
  }

  function handleDeepLink() {
    let targetSlug = "";
    try {
      const params = new URLSearchParams(window.location.search);
      const qStation = (params.get("station") || "").trim();
      if (qStation && stationIdxBySlug.has(qStation)) {
        targetSlug = qStation;
      } else if (window.location.hash) {
        const hashSlug = window.location.hash.replace(/^#(station-)?/, "").trim();
        if (hashSlug && stationIdxBySlug.has(hashSlug)) {
          targetSlug = hashSlug;
        }
      }
    } catch {
      return;
    }
    if (!targetSlug) return;
    const idx = stationIdxBySlug.get(targetSlug);
    window.requestAnimationFrame(() => {
      scrollNodeIntoView(idx);
      const node = nodeEls[idx];
      if (node) node.classList.add("is-deep-linked");
      openStationPopup(idx);
    });
  }

  /* ======================= 2. FOTO- & INFO-POP-UP (<dialog>) ======================= */
  function openStationPopup(idx, expandedInitially = false) {
    activeIdx = idx;
    const st = tour.stations[idx];
    const check = preparedChecks[idx];
    markVisited(st.slug);

    const isStampedNow = tState.stamped.includes(st.slug);
    let isExpanded = expandedInitially;

    const closeBtn = el("button", {
      type: "button",
      class: "ta-popup__close",
      "aria-label": "Pop-up schließen",
    }, "✕");
    closeBtn.addEventListener("click", () => popup.close());

    // Doppel-Jahreszahl vermeiden: wenn st.dates unten als Chip angezeigt wird, hier nur Stationsnummer
    const stepText = st.dates
      ? `Station ${idx + 1}/${total}`
      : `Station ${idx + 1}/${total} · ${st.yearLabel}`;
    const topBar = el("div", { class: "ta-popup__bar" },
      el("span", { class: "ta-popup__step" }, stepText),
      el("div", { class: "ta-popup__bar-actions" }, closeBtn));

    // Foto + Kern-Infos (Caption/Button sauber unter dem Bild statt als Scrim darüber!)
    const stampBadge = el("span", {
      class: `ta-stamp-pill${isStampedNow ? " is-earned" : ""}`,
    });
    if (isStampedNow) setButtonIconLabel(stampBadge, "check", "Gestempelt", "ta-icon--xs");
    else stampBadge.textContent = "○ Stempel offen";

    const photo = st.portraitSrc
      ? el("img", {
          class: "ta-popup__photo",
          src: st.portraitSrc,
          alt: st.portraitAlt || st.name,
          width: "112",
          height: "148",
          decoding: "async",
        })
      : el("span", { class: "ta-station__emblem", "aria-hidden": "true" }, posterIcon("star", "ta-icon--lg"));

    const moreBox = el("div", { id: "ta-popup-more", class: "ta-popup__more", hidden: !isExpanded });
    const moreBtn = el("button", {
      type: "button",
      class: "ta-popup__more-btn",
      "aria-expanded": String(isExpanded),
      "aria-controls": "ta-popup-more",
    }, isExpanded ? "− Weniger Infos anzeigen" : "＋ Draufklicken für mehr Infos (Biografie, Fakten & Zeitstrahl)");

    const photoCap = el("span", { class: "ta-popup__photo-cap ta-popup__photo-cap--below", "aria-hidden": "true" },
      isExpanded ? "− Weniger Infos" : "＋ Mehr Infos");

    // Auch Klick direkt auf das Foto klappt die vertiefenden Infos auf!
    const photoWrap = el("button", {
      type: "button",
      class: "ta-popup__photo-btn ta-popup__photo-btn--stacked",
      "aria-expanded": String(isExpanded),
      "aria-controls": "ta-popup-more",
      "aria-label": `${st.name}: Foto antippen für mehr Infos`,
      title: "Antippen für mehr Infos",
    },
      photo,
      photoCap);

    function toggleMore() {
      isExpanded = !isExpanded;
      moreBox.hidden = !isExpanded;
      moreBtn.setAttribute("aria-expanded", String(isExpanded));
      photoWrap.setAttribute("aria-expanded", String(isExpanded));
      photoCap.textContent = isExpanded ? "− Weniger Infos" : "＋ Mehr Infos";
      moreBtn.textContent = isExpanded
        ? "− Weniger Infos anzeigen"
        : "＋ Draufklicken für mehr Infos (Biografie, Fakten & Zeitstrahl)";
      if (isExpanded) markRevealed(st.slug);
    }
    moreBtn.addEventListener("click", toggleMore);
    photoWrap.addEventListener("click", toggleMore);

    const heading = el("h2", { id: "ta-popup-title", class: "ta-popup__title" }, st.name);

    const typeChip = el("span", { class: "ta-chip ta-chip--type" });
    if (st.type === "event") {
      setButtonIconLabel(typeChip, "star", "Historischer Moment", "ta-icon--xs");
    } else {
      typeChip.textContent = "Persönlichkeit";
    }

    const locEl = st.location
      ? el("p", { class: "ta-station__loc" }, posterIcon("pin", "ta-icon--xs"), ` ${st.location}`)
      : null;

    const hero = el("div", { class: "ta-popup__hero" },
      photoWrap,
      el("div", { class: "ta-popup__head" },
        el("div", { class: "ta-station__meta-row" },
          typeChip,
          st.dates ? el("span", { class: "ta-chip" }, st.dates) : null,
          stampBadge),
        heading,
        st.subtitle ? el("p", { class: "ta-station__sub" }, st.subtitle) : null,
        locEl));

    const story = el("p", { class: "ta-station__story" }, st.story || "");

    const wowBox = st.wowFact
      ? el("div", { class: "ta-popup__wow" },
          el("strong", null, posterIcon("bulb", "ta-icon--xs"), " Wusstest du …? "),
          st.wowFact)
      : null;

    const quoteFig = st.quote
      ? el("figure", { class: "ta-quote" },
          el("blockquote", null, `„${st.quote}“`),
          st.quoteAttr ? el("figcaption", null, `— ${st.quoteAttr}`) : null)
      : null;

    // Stufe 2: Tiefe Zusatzinfos direkt im Pop-up (Biografie, Fakten, Zeitstrahl, Kontext, Vermächtnis, Quellen)
    if (st.bio && st.bio.length) {
      moreBox.append(
        el("h3", { class: "ta-popup__subhead" },
          posterIcon("book", "ta-icon--sm"),
          st.type === "event" ? " Ausführliche Geschichte" : " Ausführliche Biografie"),
        ...st.bio.map((para) => el("p", { class: "ta-popup__para" }, para)));
    }
    if (st.facts && st.facts.length) {
      moreBox.append(
        el("h3", { class: "ta-popup__subhead" }, posterIcon("spark", "ta-icon--sm"), " Wichtige Fakten auf einen Blick"),
        el("ul", { class: "ta-popup__facts" }, ...st.facts.map((f) => el("li", null, f))));
    }
    if (st.timeline && st.timeline.length) {
      moreBox.append(
        el("h3", { class: "ta-popup__subhead" }, posterIcon("calendar", "ta-icon--sm"), " Wichtige Meilensteine"),
        el("ol", { class: "ta-popup__tl", role: "list" },
          ...st.timeline.map(([yr, txt]) => el("li", null,
            el("strong", null, yr),
            el("span", null, txt)))));
    }
    if (st.context) {
      moreBox.append(
        el("h3", { class: "ta-popup__subhead" }, posterIcon("globe", "ta-icon--sm"), " Historischer Zusammenhang"),
        el("p", { class: "ta-popup__para" }, st.context));
    }
    if (st.legacy) {
      moreBox.append(
        el("h3", { class: "ta-popup__subhead" }, posterIcon("star", "ta-icon--sm"), " Bedeutung & Wirkung bis heute"),
        el("p", { class: "ta-popup__para" }, st.legacy));
    }
    if (st.reflection) {
      moreBox.append(
        el("div", { class: "ta-popup__think" },
          el("strong", null, posterIcon("chat", "ta-icon--xs"), " Zum Weiterdenken: "),
          st.reflection));
    }
    if (st.sources && st.sources.length) {
      moreBox.append(
        el("h3", { class: "ta-popup__subhead" }, posterIcon("library", "ta-icon--sm"), " Geprüfte Quellen"),
        el("ul", { class: "ta-popup__sources" },
          ...st.sources.map(([lbl, url]) => el("li", null,
            el("a", { href: url, target: "_blank", rel: "noopener noreferrer" }, `${lbl} ↗`)))));
    }

    // Mini-Check direkt im Pop-up (Stempel holen!)
    let checkBox = null;
    if (check) {
      const alreadyDone = tState.stamped.includes(st.slug);
      const feedback = el("p", { class: "ta-check__fb", role: "status", "aria-live": "polite" });
      const hintEl = el("p", { class: "ta-check__hint", hidden: true },
        el("strong", null, posterIcon("bulb", "ta-icon--xs"), " Tipp: "),
        check.hint || "");
      const optsWrap = el("div", { class: "ta-check__opts", role: "group", "aria-label": "Antwortmöglichkeiten" });
      let solved = alreadyDone;

      const optBtns = check.options.map((optText, optIdx) => {
        const isCorrectOpt = optIdx === check.correctIndex;
        const btn = el("button", {
          type: "button",
          class: `ta-check__opt${alreadyDone && isCorrectOpt ? " is-correct" : ""}`,
          disabled: alreadyDone,
        },
          el("span", { class: "ta-check__key", "aria-hidden": "true" }, ["A", "B", "C", "D"][optIdx]),
          el("span", { class: "ta-check__text" }, optText));

        btn.addEventListener("click", () => {
          if (solved) return;
          if (optIdx === check.correctIndex) {
            solved = true;
            btn.classList.add("is-correct");
            optBtns.forEach((b) => { b.disabled = true; });
            hintEl.hidden = true;
            const freshly = markStamped(st.slug);
            feedback.className = "ta-check__fb is-correct";
            setButtonIconLabel(feedback, "check", `Stark! ${check.explanation}`, "ta-icon--xs");
            setButtonIconLabel(stampBadge, "check", "Gestempelt", "ta-icon--xs");
            stampBadge.classList.add("is-earned", "is-pop");
            syncTimelineUI();
            if (freshly) buzz(35);
          } else {
            btn.disabled = true;
            btn.classList.add("is-wrong");
            feedback.className = "ta-check__fb is-retry";
            feedback.textContent = "Fast! Probier noch eine Antwort – der Tipp hilft dir.";
            if (check.hint) hintEl.hidden = false;
            buzz(25);
          }
        });
        optsWrap.append(btn);
        return btn;
      });

      if (alreadyDone) {
        feedback.className = "ta-check__fb is-correct";
        setButtonIconLabel(feedback, "check", `Schon gestempelt! ${check.explanation}`, "ta-icon--xs");
      }

      checkBox = el("section", { class: "ta-check", "aria-labelledby": "ta-pop-check-title" },
        el("h3", { id: "ta-pop-check-title", class: "ta-check__title" },
          posterIcon("bolt", "ta-icon--sm"),
          " Mini-Check – hol dir den Stations-Stempel"),
        el("p", { class: "ta-check__q" }, check.question),
        optsWrap,
        feedback,
        hintEl);
    }

    // Fuß-Navigation im Pop-up: direkt zum nächsten / vorherigen Jahr!
    const prevSt = idx > 0 ? tour.stations[idx - 1] : null;
    const nextSt = idx + 1 < total ? tour.stations[idx + 1] : null;

    const prevBtn = el("button", {
      type: "button",
      class: "ta-nav__btn ta-nav__btn--ghost",
      disabled: !prevSt,
    }, prevSt ? `← ${prevSt.yearLabel}` : "← Start");
    prevBtn.addEventListener("click", () => { if (prevSt) openStationPopup(idx - 1); });

    const nextBtn = el("button", {
      type: "button",
      class: "ta-nav__btn ta-nav__btn--go",
    });
    if (nextSt) {
      nextBtn.textContent = `${nextSt.yearLabel}: Weiter →`;
    } else {
      setButtonIconLabel(nextBtn, "trophy", "Zum Tour-Pass", "ta-icon--sm");
    }
    nextBtn.addEventListener("click", () => {
      if (nextSt) {
        openStationPopup(idx + 1);
      } else {
        popup.close();
        document.getElementById("tl-tour-pass")?.scrollIntoView({ behavior: prefersReducedMotion.matches ? "auto" : "smooth" });
      }
    });

    const detailLink = el("a", { class: "ta-detail-link", href: st.detailHref }, "Ganzer Steckbrief →");

    const body = el("div", { class: "ta-popup__body" },
      hero,
      story,
      wowBox,
      moreBtn,
      moreBox,
      quoteFig,
      checkBox,
      el("div", { class: "ta-popup__detail-row" }, detailLink));

    const foot = el("div", { class: "ta-popup__foot" }, prevBtn, nextBtn);

    popupContent.replaceChildren(topBar, body, foot);
    body.scrollTop = 0;

    if (!popup.open) {
      popup.showModal();
    }
    closeBtn.focus({ preventScroll: true });
    syncTimelineUI();
  }

  /* ---------- Tastatur ← / → im offenen Pop-up ---------- */
  document.addEventListener("keydown", (ev) => {
    if (!popup.open || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    const tag = (document.activeElement?.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    if (ev.key === "ArrowRight" && activeIdx + 1 < total) {
      ev.preventDefault();
      openStationPopup(activeIdx + 1);
    } else if (ev.key === "ArrowLeft" && activeIdx > 0) {
      ev.preventDefault();
      openStationPopup(activeIdx - 1);
    }
  });

  renderTimelinePage();
})();
