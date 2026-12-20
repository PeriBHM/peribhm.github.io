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

  const audioBtn = document.getElementById("ta-audio-btn");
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

  /* ---------- Vorlesen (Web Speech API, bevorzugt deutsche Frauenstimme) ---------- */
  const hasSpeech = "speechSynthesis" in window && typeof window.SpeechSynthesisUtterance !== "undefined";
  let isSpeaking = false;
  let activeIdx = 0;

  function pickGermanFemaleVoice() {
    if (!hasSpeech) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    const de = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith("de"));
    if (!de.length) return null;
    const femaleHints = ["anna", "petra", "katja", "hedda", "marlene", "vicki", "amala", "elke", "clara", "sabine", "google deutsch"];
    for (const hint of femaleHints) {
      const match = de.find((v) => (v.name || "").toLowerCase().includes(hint));
      if (match) return match;
    }
    return de.find((v) => v.lang.toLowerCase() === "de-at") || de[0];
  }

  function syncAudioButtons() {
    document.querySelectorAll(".ta-audio-trigger").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(isSpeaking));
      const icon = btn.querySelector(".ta-appbar__audio-icon");
      const txt = btn.querySelector(".ta-appbar__audio-text");
      if (icon) icon.textContent = isSpeaking ? "⏹" : "🔊";
      if (txt) txt.textContent = isSpeaking ? "Stopp" : "Vorlesen";
    });
  }

  function stopSpeech() {
    if (hasSpeech) {
      try { window.speechSynthesis.cancel(); } catch { /* ignorieren */ }
    }
    isSpeaking = false;
    syncAudioButtons();
  }

  function speakText(text) {
    if (!hasSpeech || !text) return;
    if (isSpeaking) {
      stopSpeech();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utt = new window.SpeechSynthesisUtterance(text);
      const voice = pickGermanFemaleVoice();
      if (voice) {
        utt.voice = voice;
        utt.lang = voice.lang;
      } else {
        utt.lang = "de-AT";
      }
      utt.rate = 0.98;
      utt.onend = () => { isSpeaking = false; syncAudioButtons(); };
      utt.onerror = () => { isSpeaking = false; syncAudioButtons(); };
      isSpeaking = true;
      syncAudioButtons();
      window.speechSynthesis.speak(utt);
    } catch {
      isSpeaking = false;
      syncAudioButtons();
    }
  }

  if (audioBtn) {
    audioBtn.classList.add("ta-audio-trigger");
    if (!hasSpeech) {
      audioBtn.hidden = true;
    } else {
      syncAudioButtons();
      audioBtn.addEventListener("click", () => {
        const st = tour.stations[activeIdx];
        if (popup.open && st) {
          speakText(st.audioText || `${st.name}. ${st.story}`);
        } else {
          speakText(`${tour.num}: ${tour.title}. ${tour.description}`);
        }
      });
    }
  }

  window.addEventListener("pagehide", stopSpeech);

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
    stopSpeech();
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
        el("span", { class: "ta-kicker" }, `${tour.num} · Interaktiver Zeitstrahl ${tour.span ? `(${tour.span})` : ""}`),
        el("div", { class: "tl-hero__chips" }, visitedCounterEl, stampCounterEl)),
      el("h2", { id: "tl-tour-title", class: "tl-hero__title" }, tour.title),
      el("p", { class: "tl-hero__desc" }, tour.description),
      el("p", { class: "tl-hero__hint" },
        "Tippe auf eine Station am Zeitstrahl: Es öffnet sich ein Pop-up mit Foto & Infos. Mit einem Klick im Pop-up klappst du die ganze Geschichte, Fakten, Lebens-Zeitstrahl & den Mini-Check auf."),
      el("div", { class: "tl-hero__actions" }, startBtn),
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
      el("p", { class: "ta-kicker" }, `Tour-Pass · ${tour.badgeTitle}`),
      el("h2", { id: "tl-pass-title", class: "ta-summary__title" }, `Dein Fortschritt: ${tour.title}`),
      el("p", { class: "ta-summary__msg" },
        "Sammle Stempel über die Mini-Checks in den Pop-ups – oder springe direkt weiter zur nächsten Tour und in die Quiz-App."),
      el("h3", { class: "ta-summary__sub" }, "Merkliste – das nimmst du mit"),
      takeList,
      el("div", { class: "ta-summary__actions" },
        tour.nextId ? el("a", { class: "qa-btn qa-btn--go", href: `../${tour.nextId}/` }, `Weiter: ${tour.nextTitle} →`) : null,
        el("a", { class: "qa-btn qa-btn--ghost", href: "../../quiz/" }, "Wissen in der Quiz-App testen →"),
        el("a", { class: "qa-btn qa-btn--ghost", href: "../" }, "Alle 7 Touren")));

    screen.replaceChildren(hero, track, summaryCard);
    syncTimelineUI();
  }

  /* ======================= 2. FOTO- & INFO-POP-UP (<dialog>) ======================= */
  function openStationPopup(idx, expandedInitially = false) {
    activeIdx = idx;
    const st = tour.stations[idx];
    const check = preparedChecks[idx];
    stopSpeech();
    markVisited(st.slug);

    const isStampedNow = tState.stamped.includes(st.slug);
    let isExpanded = expandedInitially;

    const closeBtn = el("button", {
      type: "button",
      class: "ta-popup__close",
      "aria-label": "Pop-up schließen",
    }, "✕");
    closeBtn.addEventListener("click", () => popup.close());

    const popAudioBtn = hasSpeech
      ? el("button", {
          type: "button",
          class: "ta-popup__audio ta-audio-trigger",
          "aria-pressed": "false",
          "aria-label": "Station vorlesen",
        },
          el("span", { class: "ta-appbar__audio-icon", "aria-hidden": "true" }, "🔊"),
          el("span", { class: "ta-appbar__audio-text" }, "Vorlesen"))
      : null;
    if (popAudioBtn) {
      popAudioBtn.addEventListener("click", () => speakText(st.audioText || `${st.name}. ${st.story}`));
    }

    const topBar = el("div", { class: "ta-popup__bar" },
      el("span", { class: "ta-popup__step" }, `Station ${idx + 1}/${total} · ${st.yearLabel}`),
      el("div", { class: "ta-popup__bar-actions" }, popAudioBtn, closeBtn));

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
    syncAudioButtons();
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
