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
  function loadProgress() {
    try {
      const raw = window.localStorage.getItem(STORE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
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
    const cur = all[tourId];
    return {
      visited: Array.isArray(cur?.visited) ? Array.from(new Set(cur.visited)) : [],
      stamped: Array.isArray(cur?.stamped) ? Array.from(new Set(cur.stamped)) : [],
      revealed: Array.isArray(cur?.revealed) ? Array.from(new Set(cur.revealed)) : [],
      done: cur?.done === true,
    };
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
        badge.textContent = `✓ Abgeschlossen (${st.stamped.length}/${total} Stempel)`;
        badge.classList.add("is-done");
        badge.hidden = false;
      } else if (st.stamped.length > 0 || st.visited.length > 0) {
        badge.textContent = `🏅 ${st.stamped.length}/${total} Stempel`;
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

  /* ---------- Audio-Tour + Marcel-Zeitstrahl-Begleiter (0 Videos, nur Tonspur + animiertes WebP) ---------- */
  const MARCEL_ACTIONS = {
    skifahren: { de: "🎿 Marcel fährt Ski", en: "🎿 Marcel is skiing" },
    sitzen: { de: "🪑 Marcel schaut zu", en: "🪑 Marcel watches" },
    haengen: { de: "🤸 Marcel hängt am Zeitstrahl", en: "🤸 Marcel hangs on" },
    essen: { de: "🥨 Marcel macht Snack-Pause", en: "🥨 Marcel grabs a snack" },
    schlafen: { de: "😴 Marcel entspannt kurz", en: "😴 Marcel takes a breather" },
  };

  function marcelImgSrc(action) {
    const safe = Object.prototype.hasOwnProperty.call(MARCEL_ACTIONS, action) ? action : "skifahren";
    const suffix = prefersReducedMotion.matches ? "_static" : "";
    return `../../assets/marcel/marcel_${safe}${suffix}.webp`;
  }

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
  let currentSegKey = "";
  let currentNarratedIdx = -1;
  let marcelBeaconEl = null;
  let marcelBeaconImgEl = null;
  let marcelBeaconActionEl = null;
  let marcelBeaconTitleEl = null;
  let audioDockRefs = null;
  const audioStopChipEls = [];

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

  function syncAudioUI(forceScroll = false) {
    const track = getActiveTrack();
    if (!track || !audioEl || !audioDockRefs) return;

    const dur = Number.isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : (track.duration || 60);
    const cur = Math.min(dur, Math.max(0, audioEl.currentTime || 0));
    const isPlaying = !audioEl.paused && !audioEl.ended;

    audioDockRefs.dock.classList.toggle("is-playing", isPlaying);
    audioDockRefs.playBtn.setAttribute("aria-pressed", String(isPlaying));
    audioDockRefs.playBtn.textContent = isPlaying
      ? (audioLang === "de" ? "⏸ Pause" : "⏸ Pause")
      : (audioLang === "de" ? "▶ Tour anhören" : "▶ Play audio tour");

    if (audioDockRefs.heroAudioBtn) {
      audioDockRefs.heroAudioBtn.textContent = isPlaying
        ? (audioLang === "de" ? "⏸ Audio-Tour pausieren" : "⏸ Pause audio tour")
        : (audioLang === "de" ? "🎧 Audio-Tour mit Marcel starten" : "🎧 Start audio tour with Marcel");
    }

    audioDockRefs.scrub.max = String(Math.round(dur * 10) / 10);
    audioDockRefs.scrub.value = String(Math.round(cur * 10) / 10);
    audioDockRefs.timeEl.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;

    // Live-Untertitel aus WebVTT-Cues
    const cueText = findCueAt(track, cur);
    if (audioDockRefs.captionEl) {
      audioDockRefs.captionEl.hidden = !showCaptions;
      if (cueText) {
        audioDockRefs.captionTextEl.textContent = cueText;
      } else if (!isPlaying && cur < 0.2) {
        audioDockRefs.captionTextEl.textContent = audioLang === "de"
          ? "Drücke auf „Tour anhören“ – Marcel begleitet dich live über den Zeitstrahl und zeigt dir, bei wem der Erzähler gerade ist!"
          : "Press “Play audio tour” – Marcel guides you live along the timeline so you always see who the narrator is talking about!";
      }
    }

    // Aktives Segment + Marcel-Position auf dem Zeitstrahl
    const found = findSegmentAt(track, cur);
    if (!found) return;
    const { seg, index } = found;
    const segKey = `${audioLang}:${index}:${seg.stationSlug || "overview"}`;
    const segChanged = segKey !== currentSegKey;

    if (segChanged) {
      currentSegKey = segKey;
      const action = seg.marcel || "skifahren";
      const src = marcelImgSrc(action);
      const actionMeta = MARCEL_ACTIONS[action] || MARCEL_ACTIONS.skifahren;
      const actionTxt = audioLang === "de" ? actionMeta.de : actionMeta.en;

      if (audioDockRefs.marcelImg.getAttribute("src") !== src) {
        audioDockRefs.marcelImg.setAttribute("src", src);
      }
      audioDockRefs.marcelImg.setAttribute("alt", `Marcel der Hirsch – ${actionTxt}`);
      audioDockRefs.marcelTag.textContent = actionTxt;

      const targetIdx = seg.stationSlug && stationIdxBySlug.has(seg.stationSlug)
        ? stationIdxBySlug.get(seg.stationSlug)
        : -1;
      currentNarratedIdx = targetIdx;

      audioDockRefs.focusYear.textContent = seg.year;
      audioDockRefs.focusLabel.textContent = seg.label;
      audioDockRefs.focusBtn.disabled = targetIdx < 0;

      // Highlight auf Zeitstrahl-Knoten & Jahres-Pills aktualisieren
      nodeEls.forEach((node, i) => {
        if (!node) return;
        node.classList.toggle("is-narrating", i === targetIdx);
        const listenBtn = node.querySelector(".tl-node__listen");
        if (listenBtn) {
          listenBtn.classList.toggle("is-playing-here", i === targetIdx && isPlaying);
          listenBtn.textContent = i === targetIdx && isPlaying
            ? (audioLang === "de" ? "🔊 Läuft gerade" : "🔊 Playing now")
            : (audioLang === "de" ? "🔊 Ab hier hören" : "🔊 Listen here");
        }
      });
      pillEls.forEach((pill, i) => {
        if (pill) pill.classList.toggle("is-narrating", i === targetIdx);
      });
      audioStopChipEls.forEach((chip) => {
        const chipIdx = Number(chip.getAttribute("data-seg-idx"));
        chip.classList.toggle("is-active", chipIdx === index);
      });

      // Marcel-Beacon direkt an die aktuell erzählte Zeitstrahl-Station hängen!
      if (marcelBeaconEl) {
        if (targetIdx >= 0 && nodeEls[targetIdx]) {
          if (marcelBeaconImgEl.getAttribute("src") !== src) {
            marcelBeaconImgEl.setAttribute("src", src);
          }
          marcelBeaconImgEl.setAttribute("alt", `Marcel der Hirsch bei ${seg.label}`);
          marcelBeaconActionEl.textContent = actionTxt;
          marcelBeaconTitleEl.textContent = audioLang === "de"
            ? `Erzähler ist hier · ${seg.year} · ${seg.label}`
            : `Narrator is here · ${seg.year} · ${seg.label}`;
          marcelBeaconEl.hidden = false;
          if (marcelBeaconEl.parentElement !== nodeEls[targetIdx]) {
            nodeEls[targetIdx].prepend(marcelBeaconEl);
          }
          if ((isPlaying && autoFollow && !popup.open) || forceScroll) {
            scrollNodeIntoView(targetIdx);
          }
        } else {
          marcelBeaconEl.hidden = true;
        }
      }
    } else if (currentNarratedIdx >= 0 && nodeEls[currentNarratedIdx]) {
      const listenBtn = nodeEls[currentNarratedIdx].querySelector(".tl-node__listen");
      if (listenBtn) {
        listenBtn.classList.toggle("is-playing-here", isPlaying);
        listenBtn.textContent = isPlaying
          ? (audioLang === "de" ? "🔊 Läuft gerade" : "🔊 Playing now")
          : (audioLang === "de" ? "🔊 Ab hier hören" : "🔊 Listen here");
      }
    }
  }

  function jumpAudioTo(timeSec, autoPlay = true) {
    const track = getActiveTrack();
    if (!track || !audioEl) return;
    const seekAndPlay = () => {
      try { audioEl.currentTime = Math.max(0, timeSec); } catch { /* ignorieren */ }
      currentSegKey = "";
      if (autoPlay) {
        audioEl.play().catch(() => { /* Autoplay blockiert */ });
      }
      syncAudioUI(true);
    };
    if (audioEl.readyState >= 1) {
      seekAndPlay();
    } else {
      audioEl.addEventListener("loadedmetadata", seekAndPlay, { once: true });
      audioEl.load();
    }
  }

  function switchAudioLang(newLang) {
    if (!tourAudio || !tourAudio[newLang] || newLang === audioLang) return;
    const prevTrack = getActiveTrack();
    const wasPlaying = audioEl && !audioEl.paused && !audioEl.ended;
    const ratio = prevTrack && audioEl && (audioEl.duration || prevTrack.duration)
      ? (audioEl.currentTime / (audioEl.duration || prevTrack.duration))
      : 0;

    audioLang = newLang;
    const nextTrack = getActiveTrack();
    currentSegKey = "";
    audioEl.src = nextTrack.src;
    audioEl.load();

    if (audioDockRefs) {
      audioDockRefs.langBtns.forEach((b) => {
        const active = b.getAttribute("data-audio-lang") === audioLang;
        b.setAttribute("aria-pressed", String(active));
        b.classList.toggle("is-active", active);
      });
      rebuildStopChips();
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
    if (!track) return;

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

  function createAudioDock(heroAudioBtn) {
    if (!tourAudio) return null;
    const initTrack = getActiveTrack();
    audioEl = new Audio(initTrack.src);
    audioEl.preload = "metadata";

    const marcelImg = el("img", {
      class: "tl-audio__marcel-img",
      src: marcelImgSrc("skifahren"),
      alt: "Marcel der Hirsch begleitet die Audio-Tour",
      width: "84",
      height: "84",
      decoding: "async",
    });
    const marcelTag = el("span", { class: "tl-audio__marcel-tag" }, MARCEL_ACTIONS.skifahren.de);
    const marcelStage = el("div", { class: "tl-audio__marcel" }, marcelImg, marcelTag);

    const playBtn = el("button", {
      type: "button",
      class: "qa-btn qa-btn--go tl-audio__play",
      "aria-pressed": "false",
    }, "▶ Tour anhören");
    playBtn.addEventListener("click", () => {
      if (audioEl.paused || audioEl.ended) {
        if (audioEl.ended) audioEl.currentTime = 0;
        audioEl.play().catch(() => { /* ignorieren */ });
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
    }, "DE · Helmut");
    const langEnBtn = el("button", {
      type: "button",
      class: "tl-audio__pill",
      "data-audio-lang": "en",
      "aria-pressed": "false",
    }, "EN · Alex");
    langDeBtn.addEventListener("click", () => switchAudioLang("de"));
    langEnBtn.addEventListener("click", () => switchAudioLang("en"));

    const followBtn = el("button", {
      type: "button",
      class: "tl-audio__pill is-active",
      "aria-pressed": "true",
      title: "Zeitstrahl automatisch zum Erzähler mitscrollen",
    }, "🧭 Auto-Folgen");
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
    }, "CC Untertitel");
    ccBtn.addEventListener("click", () => {
      showCaptions = !showCaptions;
      ccBtn.setAttribute("aria-pressed", String(showCaptions));
      ccBtn.classList.toggle("is-active", showCaptions);
      if (audioDockRefs?.captionEl) audioDockRefs.captionEl.hidden = !showCaptions;
    });

    const focusYear = el("span", { class: "tl-audio__focus-year" }, initTrack.segments[0]?.year || tour.span || "");
    const focusLabel = el("span", { class: "tl-audio__focus-label" }, initTrack.segments[0]?.label || tour.title);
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
      if (Number.isFinite(t)) {
        audioEl.currentTime = t;
        syncAudioUI(false);
      }
    });

    const timeEl = el("span", { class: "tl-audio__time" }, `0:00 / ${formatTime(initTrack.duration || 60)}`);
    const stopsWrap = el("div", { class: "tl-audio__stops", role: "group", "aria-label": "Direkt zu einer Person in der Tonspur springen" });

    const captionTextEl = el("span", { class: "tl-audio__caption-text" },
      "Drücke auf „Tour anhören“ – Marcel begleitet dich live über den Zeitstrahl und zeigt dir, bei wem der Erzähler gerade ist!");
    const captionEl = el("p", { class: "tl-audio__caption", "aria-live": "polite" }, captionTextEl);

    const dock = el("section", {
      id: "tl-audio-dock",
      class: "tl-audio-dock",
      "aria-label": "Audio-Tour mit Marcel am Zeitstrahl",
    },
      el("div", { class: "tl-audio__top" },
        marcelStage,
        el("div", { class: "tl-audio__main" },
          el("div", { class: "tl-audio__head" },
            el("span", { class: "tl-audio__badge" }, "🎧 Audio-Tour · Nur Tonspur + Marcel"),
            focusBtn),
          el("div", { class: "tl-audio__controls" },
            playBtn,
            el("div", { class: "tl-audio__pills", role: "group", "aria-label": "Audio-Optionen" },
              langDeBtn, langEnBtn, followBtn, ccBtn)),
          el("div", { class: "tl-audio__progress-row" }, scrub, timeEl))),
      captionEl,
      stopsWrap);

    // Wiederverwendbarer Marcel-Beacon direkt am aktiven Zeitstrahl-Knoten
    marcelBeaconImgEl = el("img", {
      class: "tl-marcel-beacon__img",
      src: marcelImgSrc("skifahren"),
      alt: "Marcel der Hirsch am Zeitstrahl",
      width: "76",
      height: "76",
      decoding: "async",
    });
    marcelBeaconActionEl = el("span", { class: "tl-marcel-beacon__action" }, MARCEL_ACTIONS.skifahren.de);
    marcelBeaconTitleEl = el("strong", { class: "tl-marcel-beacon__title" }, "Erzähler ist hier");
    marcelBeaconEl = el("div", {
      class: "tl-marcel-beacon",
      hidden: true,
      "aria-live": "polite",
    },
      marcelBeaconImgEl,
      el("div", { class: "tl-marcel-beacon__bubble" },
        el("span", { class: "tl-marcel-beacon__live" }, "🔊 LIVE AM ZEITSTRAHL"),
        marcelBeaconTitleEl,
        marcelBeaconActionEl));

    audioDockRefs = {
      dock,
      playBtn,
      heroAudioBtn,
      langBtns: [langDeBtn, langEnBtn],
      marcelImg,
      marcelTag,
      focusBtn,
      focusYear,
      focusLabel,
      scrub,
      timeEl,
      stopsWrap,
      captionEl,
      captionTextEl,
    };

    rebuildStopChips();

    audioEl.addEventListener("timeupdate", () => syncAudioUI(false));
    audioEl.addEventListener("loadedmetadata", () => syncAudioUI(false));
    audioEl.addEventListener("play", () => syncAudioUI(false));
    audioEl.addEventListener("pause", () => syncAudioUI(false));
    audioEl.addEventListener("ended", () => syncAudioUI(false));
    audioEl.addEventListener("seeked", () => syncAudioUI(false));

    return dock;
  }

  function syncTimelineUI() {
    if (stepLabel) stepLabel.textContent = tour.span ? `${tour.num} · ${tour.span}` : tour.num;
    if (stampCounterEl) stampCounterEl.textContent = `🏅 ${tState.stamped.length}/${total} Stempel`;
    if (visitedCounterEl) visitedCounterEl.textContent = `🧭 ${tState.visited.length}/${total} Stationen geöffnet`;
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
          status.textContent = isStamped ? "✓ Gestempelt" : isVisited ? "👁 Gesehen · Tippen" : "Antippen →";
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

    stampCounterEl = el("span", { class: "ta-chip ta-chip--stamp", "aria-live": "polite" }, `🏅 ${tState.stamped.length}/${total} Stempel`);
    visitedCounterEl = el("span", { class: "ta-chip" }, `🧭 ${tState.visited.length}/${total} Stationen geöffnet`);

    const startBtn = el("button", { type: "button", class: "qa-btn qa-btn--go tl-hero__btn" },
      `▶ Zeitreise starten (ab ${tour.stations[0].yearLabel})`);
    startBtn.addEventListener("click", () => openStationPopup(0));

    let heroAudioBtn = null;
    if (tourAudio) {
      heroAudioBtn = el("button", { type: "button", class: "qa-btn qa-btn--ghost tl-hero__audio-btn" },
        "🎧 Audio-Tour mit Marcel starten");
      heroAudioBtn.addEventListener("click", () => {
        if (!audioEl) return;
        if (audioEl.paused || audioEl.ended) {
          if (audioEl.ended) audioEl.currentTime = 0;
          audioEl.play().catch(() => { /* ignorieren */ });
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
          ? "Starte die Audio-Tour mit Marcel direkt am Zeitstrahl (ohne Video, nur Tonspur) oder tippe auf eine Station für das Foto-Pop-up mit Biografie, Fakten & Mini-Check."
          : "Tippe auf eine Station am Zeitstrahl: Es öffnet sich ein Pop-up mit Foto & Infos. Mit einem Klick im Pop-up klappst du die ganze Geschichte, Fakten, Lebens-Zeitstrahl & den Mini-Check auf."),
      el("div", { class: "tl-hero__actions" }, startBtn, heroAudioBtn),
      yearBar);

    // Visueller chronologischer Zeitstrahl (klickbare Foto-Knoten)
    const track = el("ol", { class: "tl-track", role: "list" });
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
        : el("span", { class: "tl-node__emblem", "aria-hidden": "true" }, "★");

      const teaser = st.story.length > 135 ? `${st.story.slice(0, 132).trim()} …` : st.story;
      const trackForBtns = getActiveTrack();
      const firstSeg = trackForBtns
        ? trackForBtns.segments.find((s) => s.stationSlug === st.slug)
        : null;
      const listenChip = firstSeg
        ? el("span", {
            class: "tl-node__listen",
            role: "button",
            tabindex: "0",
            "data-station-slug": st.slug,
            "aria-label": `Audio-Tour ab ${st.name} abspielen`,
          }, "🔊 Ab hier hören")
        : null;

      if (listenChip) {
        const triggerListen = (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          const activeTr = getActiveTrack();
          const segMatch = activeTr?.segments.find((s) => s.stationSlug === st.slug);
          if (segMatch) jumpAudioTo(segMatch.start, true);
        };
        listenChip.addEventListener("click", triggerListen);
        listenChip.addEventListener("keydown", (ev) => {
          if (ev.key === "Enter" || ev.key === " ") triggerListen(ev);
        });
      }

      const btn = el("button", {
        type: "button",
        class: "tl-node__card",
        "aria-label": `${st.yearLabel} – ${st.name}: Pop-up mit Foto und Infos öffnen`,
      },
        el("div", { class: "tl-node__media" },
          thumb,
          st.type === "event" ? el("span", { class: "tl-node__ev-tag", "aria-hidden": "true" }, "★ Moment") : null),
        el("div", { class: "tl-node__body" },
          el("div", { class: "tl-node__meta" },
            el("span", { class: "tl-node__year" }, st.yearLabel),
            el("span", { class: "tl-node__type" }, st.type === "event" ? "Historischer Moment" : "Persönlichkeit"),
            listenChip,
            el("span", { class: "tl-node__status" }, "Antippen →")),
          el("h3", { class: "tl-node__title" }, st.name),
          st.subtitle ? el("p", { class: "tl-node__sub" }, st.subtitle) : null,
          el("p", { class: "tl-node__teaser" }, teaser)));

      btn.addEventListener("click", () => openStationPopup(i));

      const li = el("li", { class: `tl-node ${i % 2 === 0 ? "tl-node--left" : "tl-node--right"}` },
        el("span", { class: "tl-node__dot", "aria-hidden": "true" }, String(i + 1)),
        btn);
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
        const openBtn = el("button", { type: "button", class: "tl-takeaway__btn" }, "Im Pop-up öffnen →");
        openBtn.addEventListener("click", () => openStationPopup(i));
        li.append(openBtn);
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

    const topBar = el("div", { class: "ta-popup__bar" },
      el("span", { class: "ta-popup__step" }, `Station ${idx + 1}/${total} · ${st.yearLabel}`),
      el("div", { class: "ta-popup__bar-actions" }, closeBtn));

    // Foto + Kern-Infos (draufklickbar für mehr Infos!)
    const stampBadge = el("span", {
      class: `ta-stamp-pill${isStampedNow ? " is-earned" : ""}`,
    }, isStampedNow ? "✓ Gestempelt" : "○ Stempel offen");

    const photo = st.portraitSrc
      ? el("img", {
          class: "ta-popup__photo",
          src: st.portraitSrc,
          alt: st.portraitAlt || st.name,
          width: "112",
          height: "148",
          decoding: "async",
        })
      : el("span", { class: "ta-station__emblem", "aria-hidden": "true" }, "★");

    const moreBox = el("div", { id: "ta-popup-more", class: "ta-popup__more", hidden: !isExpanded });
    const moreBtn = el("button", {
      type: "button",
      class: "ta-popup__more-btn",
      "aria-expanded": String(isExpanded),
      "aria-controls": "ta-popup-more",
    }, isExpanded ? "− Weniger Infos anzeigen" : "＋ Draufklicken für mehr Infos (Biografie, Fakten & Zeitstrahl)");

    const photoCap = el("span", { class: "ta-popup__photo-cap", "aria-hidden": "true" },
      isExpanded ? "− Weniger Infos" : "＋ Mehr Infos");

    // Auch Klick direkt auf das Foto klappt die vertiefenden Infos auf!
    const photoWrap = el("button", {
      type: "button",
      class: "ta-popup__photo-btn",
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

    const hero = el("div", { class: "ta-popup__hero" },
      photoWrap,
      el("div", { class: "ta-popup__head" },
        el("div", { class: "ta-station__meta-row" },
          el("span", { class: "ta-chip ta-chip--type" }, st.type === "event" ? "★ Historischer Moment" : "Persönlichkeit"),
          st.dates ? el("span", { class: "ta-chip" }, st.dates) : null,
          stampBadge),
        heading,
        st.subtitle ? el("p", { class: "ta-station__sub" }, st.subtitle) : null,
        st.location ? el("p", { class: "ta-station__loc" }, `📍 ${st.location}`) : null));

    const story = el("p", { class: "ta-station__story" }, st.story);

    const wowBox = st.wowFact
      ? el("div", { class: "ta-popup__wow" },
          el("strong", null, "💡 Wusstest du …? "),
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
        el("h3", { class: "ta-popup__subhead" }, st.type === "event" ? "📖 Ausführliche Geschichte" : "📖 Ausführliche Biografie"),
        ...st.bio.map((para) => el("p", { class: "ta-popup__para" }, para)));
    }
    if (st.facts && st.facts.length) {
      moreBox.append(
        el("h3", { class: "ta-popup__subhead" }, "✨ Wichtige Fakten auf einen Blick"),
        el("ul", { class: "ta-popup__facts" }, ...st.facts.map((f) => el("li", null, f))));
    }
    if (st.timeline && st.timeline.length) {
      moreBox.append(
        el("h3", { class: "ta-popup__subhead" }, "🗓️ Wichtige Meilensteine"),
        el("ol", { class: "ta-popup__tl", role: "list" },
          ...st.timeline.map(([yr, txt]) => el("li", null,
            el("strong", null, yr),
            el("span", null, txt)))));
    }
    if (st.context) {
      moreBox.append(
        el("h3", { class: "ta-popup__subhead" }, "🌍 Historischer Zusammenhang"),
        el("p", { class: "ta-popup__para" }, st.context));
    }
    if (st.legacy) {
      moreBox.append(
        el("h3", { class: "ta-popup__subhead" }, "🌟 Bedeutung & Wirkung bis heute"),
        el("p", { class: "ta-popup__para" }, st.legacy));
    }
    if (st.reflection) {
      moreBox.append(
        el("div", { class: "ta-popup__think" },
          el("strong", null, "💬 Zum Weiterdenken: "),
          st.reflection));
    }
    if (st.sources && st.sources.length) {
      moreBox.append(
        el("h3", { class: "ta-popup__subhead" }, "📚 Geprüfte Quellen"),
        el("ul", { class: "ta-popup__sources" },
          ...st.sources.map(([lbl, url]) => el("li", null,
            el("a", { href: url, target: "_blank", rel: "noopener noreferrer" }, `${lbl} ↗`)))));
    }

    // Mini-Check direkt im Pop-up (Stempel holen!)
    let checkBox = null;
    if (check) {
      const alreadyDone = tState.stamped.includes(st.slug);
      const feedback = el("p", { class: "ta-check__fb", role: "status", "aria-live": "polite" });
      const hintEl = el("p", { class: "ta-check__hint", hidden: true }, el("strong", null, "💡 Tipp: "), check.hint || "");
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
            feedback.textContent = `✓ Stark! ${check.explanation}`;
            stampBadge.textContent = "✓ Gestempelt";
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
        feedback.textContent = `✓ Schon gestempelt! ${check.explanation}`;
      }

      checkBox = el("section", { class: "ta-check", "aria-labelledby": "ta-pop-check-title" },
        el("h3", { id: "ta-pop-check-title", class: "ta-check__title" }, "⚡ Mini-Check – hol dir den Stations-Stempel"),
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
    }, nextSt ? `${nextSt.yearLabel}: Weiter →` : "🏆 Zum Tour-Pass");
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
