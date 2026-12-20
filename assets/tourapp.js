/* Interaktive Erlebnis-Touren (/touren/<tour-id>/ + Fortschritts-Badges auf /touren/)
   CSP-sicher, 0 Inline-Skripte, 0 Drittanbieter.
   Speichert nur besuchte Stationen & Stempel rein lokal in localStorage ("bhm_tour_progress").
*/

(function initBhmTourApp() {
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

  /* ---------- 2. Interaktive Tour-App (/touren/<tour-id>/) ---------- */
  const shell = document.getElementById("ta-shell");
  const screen = document.getElementById("ta-screen");
  if (!shell || !screen) return;

  const tourId = shell.getAttribute("data-tour-id");
  const allTours = window.BHM_TOURS_DATA || {};
  const tour = tourId ? allTours[tourId] : null;
  if (!tour || !Array.isArray(tour.stations) || !tour.stations.length) return;

  const audioBtn = document.getElementById("ta-audio-btn");
  const stepLabel = document.getElementById("ta-appbar-step");

  const allProgress = loadProgress();
  const tState = getTourState(allProgress, tour.id);

  function persist() {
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

  function navigate(update, direction) {
    stopSpeech();
    if (!document.startViewTransition || prefersReducedMotion.matches) {
      update();
      return;
    }
    try {
      document.startViewTransition({ update, types: [direction || "forward"] });
    } catch {
      update();
    }
  }

  /* ---------- Vorlesen (Web Speech API, bevorzugt deutsche Frauenstimme) ---------- */
  const hasSpeech = "speechSynthesis" in window && typeof window.SpeechSynthesisUtterance !== "undefined";
  let isSpeaking = false;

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

  function syncAudioBtn() {
    if (!audioBtn) return;
    audioBtn.setAttribute("aria-pressed", String(isSpeaking));
    const icon = audioBtn.querySelector(".ta-appbar__audio-icon");
    const txt = audioBtn.querySelector(".ta-appbar__audio-text");
    if (icon) icon.textContent = isSpeaking ? "⏹" : "🔊";
    if (txt) txt.textContent = isSpeaking ? "Stopp" : "Vorlesen";
  }

  function stopSpeech() {
    if (hasSpeech) {
      try { window.speechSynthesis.cancel(); } catch { /* ignorieren */ }
    }
    isSpeaking = false;
    syncAudioBtn();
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
      utt.onend = () => { isSpeaking = false; syncAudioBtn(); };
      utt.onerror = () => { isSpeaking = false; syncAudioBtn(); };
      isSpeaking = true;
      syncAudioBtn();
      window.speechSynthesis.speak(utt);
    } catch {
      isSpeaking = false;
      syncAudioBtn();
    }
  }

  if (audioBtn) {
    if (!hasSpeech) {
      audioBtn.hidden = true;
    } else {
      syncAudioBtn();
      audioBtn.addEventListener("click", () => {
        const st = tour.stations[pos];
        if (inSummary) {
          speakText(`${tour.title} abgeschlossen! Du hast ${tState.stamped.length} von ${tour.stations.length} Stempeln gesammelt.`);
        } else if (st) {
          speakText(st.audioText || `${st.name}. ${st.story}`);
        }
      });
      window.addEventListener("pagehide", stopSpeech);
    }
  }

  /* ---------- Spielzustand ---------- */
  const total = tour.stations.length;
  // Gemischte Mini-Checks pro Station einmalig pro Sitzung vorbereiten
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

  let pos = 0;
  let inSummary = false;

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

  function setScreen(node, focusTarget) {
    screen.replaceChildren(node);
    try {
      window.scrollTo({ top: 0, behavior: "instant" });
    } catch {
      window.scrollTo(0, 0);
    }
    if (focusTarget) focusTarget.focus({ preventScroll: true });
  }

  function buildSegments(activeIdx) {
    const list = el("ol", { class: "ta-segments", role: "list" });
    tour.stations.forEach((st, i) => {
      const isStamped = tState.stamped.includes(st.slug);
      const isVisited = tState.visited.includes(st.slug);
      let cls = "ta-seg";
      if (!inSummary && i === activeIdx) cls += " is-current";
      else if (isStamped) cls += " is-stamped";
      else if (isVisited) cls += " is-visited";

      const btn = el("button", {
        type: "button",
        class: cls,
        "aria-label": `Station ${i + 1}: ${st.name}${isStamped ? " (gestempelt)" : ""}`,
        "aria-current": !inSummary && i === activeIdx ? "step" : false,
        title: `${i + 1}. ${st.name}`,
      });
      btn.addEventListener("click", () => {
        const dir = inSummary || i < pos ? "backward" : "forward";
        inSummary = false;
        pos = i;
        navigate(() => renderStation(true), dir);
      });
      list.append(el("li", null, btn));
    });
    return list;
  }

  /* ======================= 1. STATIONS-KARTE ======================= */
  function renderStation(moveFocus = false) {
    inSummary = false;
    const st = tour.stations[pos];
    const check = preparedChecks[pos];
    markVisited(st.slug);

    if (stepLabel) stepLabel.textContent = `${tour.num} · ${pos + 1}/${total}`;

    const isStampedNow = tState.stamped.includes(st.slug);
    const stampChip = el(
      "span",
      { class: `ta-chip ta-chip--stamp${isStampedNow ? " is-earned" : ""}`, "aria-live": "polite" },
      `🏅 ${tState.stamped.length}/${total} Stempel`
    );

    const progress = el("progress", {
      class: "visually-hidden",
      max: total,
      value: pos + 1,
      "aria-label": "Tour-Fortschritt",
      "aria-valuetext": `Station ${pos + 1} von ${total}`,
    });

    const segments = buildSegments(pos);

    const media = st.type === "person" && st.portraitSrc
      ? el("img", {
          class: "ta-station__portrait",
          src: st.portraitSrc,
          alt: `Porträt von ${st.name}`,
          width: "96",
          height: "128",
          decoding: "async",
        })
      : el("span", { class: "ta-station__emblem", "aria-hidden": "true" }, "★");

    const title = el("h2", { id: "ta-station-title", class: "ta-station__title", tabindex: "-1" }, st.name);

    const stampBadge = el(
      "span",
      { class: `ta-stamp-pill${isStampedNow ? " is-earned" : ""}` },
      isStampedNow ? "✓ Gestempelt" : "○ Noch offen"
    );

    const hero = el("div", { class: "ta-station__hero" },
      media,
      el("div", { class: "ta-station__head" },
        el("div", { class: "ta-station__meta-row" },
          el("span", { class: "ta-chip ta-chip--type" }, st.type === "event" ? "Historischer Moment" : "Persönlichkeit"),
          st.dates ? el("span", { class: "ta-chip" }, st.dates) : null,
          stampBadge),
        title,
        st.subtitle ? el("p", { class: "ta-station__sub" }, st.subtitle) : null,
        st.location ? el("p", { class: "ta-station__loc" }, `📍 ${st.location}`) : null));

    const story = el("p", { class: "ta-station__story" }, st.story);

    // Interaktion 1: Aha!-Fakt aufdecken (<details>)
    let revealBox = null;
    if (st.wowFact) {
      const wasRevealed = tState.revealed.includes(st.slug);
      revealBox = el("details", { class: "ta-reveal", open: wasRevealed },
        el("summary", null, "💡 Wusstest du …? (Tippen zum Aufdecken)"),
        el("div", { class: "ta-reveal__content" }, el("p", null, st.wowFact)));
      revealBox.addEventListener("toggle", () => {
        if (revealBox.open) markRevealed(st.slug);
      });
    }

    // Interaktion 2: Mini-Check (1 schnelle Frage -> holt den Stations-Stempel!)
    let checkBox = null;
    if (check) {
      const alreadyDone = tState.stamped.includes(st.slug);
      const feedback = el("p", { class: "ta-check__fb", role: "status", "aria-live": "polite" });
      const hintEl = el("p", { class: "ta-check__hint", hidden: true }, el("strong", null, "💡 Tipp: "), check.hint || "");
      const optsWrap = el("div", { class: "ta-check__opts", role: "group", "aria-label": "Antwortmöglichkeiten" });
      let solved = alreadyDone;

      const optBtns = check.options.map((optText, idx) => {
        const isCorrectOpt = idx === check.correctIndex;
        const btn = el("button", {
          type: "button",
          class: `ta-check__opt${alreadyDone && isCorrectOpt ? " is-correct" : ""}`,
          disabled: alreadyDone,
        },
          el("span", { class: "ta-check__key", "aria-hidden": "true" }, ["A", "B", "C", "D"][idx]),
          el("span", { class: "ta-check__text" }, optText));

        btn.addEventListener("click", () => {
          if (solved) return;
          if (idx === check.correctIndex) {
            solved = true;
            btn.classList.add("is-correct");
            optBtns.forEach((b) => { b.disabled = true; });
            hintEl.hidden = true;
            const freshlyStamped = markStamped(st.slug);
            feedback.className = "ta-check__fb is-correct";
            feedback.textContent = `✓ Stark! ${check.explanation}`;
            stampBadge.textContent = "✓ Gestempelt";
            stampBadge.classList.add("is-earned", "is-pop");
            stampChip.textContent = `🏅 ${tState.stamped.length}/${total} Stempel`;
            stampChip.classList.add("is-earned");
            const curSeg = segments.querySelectorAll(".ta-seg")[pos];
            if (curSeg) {
              curSeg.classList.add("is-stamped");
              curSeg.setAttribute("aria-label", `Station ${pos + 1}: ${st.name} (gestempelt)`);
            }
            if (freshlyStamped) buzz(35);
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

      checkBox = el("section", { class: "ta-check", "aria-labelledby": "ta-check-heading" },
        el("h3", { id: "ta-check-heading", class: "ta-check__title" }, "⚡ Mini-Check – hol dir den Stations-Stempel"),
        el("p", { class: "ta-check__q" }, check.question),
        optsWrap,
        feedback,
        hintEl);
    }

    // Interaktion 3: Original-Zitat + Denkanstoß + Ganzer Steckbrief
    let quoteFig = null;
    if (st.quote) {
      quoteFig = el("figure", { class: "ta-quote" },
        el("blockquote", null, `„${st.quote}“` ),
        st.quoteAttr ? el("figcaption", null, `— ${st.quoteAttr}`) : null);
    }

    let thinkBox = null;
    if (st.reflection) {
      thinkBox = el("details", { class: "ta-think" },
        el("summary", null, "💬 Frage zum Weiterdenken"),
        el("div", { class: "ta-think__content" }, el("p", null, st.reflection)));
    }

    const detailLink = el("a", { class: "ta-detail-link", href: st.detailHref }, `Ganzer Steckbrief: ${st.name} →`);

    // Einhändige Bottom-Navigation
    const prevBtn = el("button", { type: "button", class: "ta-nav__btn ta-nav__btn--ghost", disabled: pos === 0 }, "← Zurück");
    prevBtn.addEventListener("click", () => {
      if (pos > 0) {
        pos--;
        navigate(() => renderStation(true), "backward");
      }
    });

    const isLast = pos + 1 >= total;
    const nextBtn = el("button", { type: "button", class: "ta-nav__btn ta-nav__btn--go" },
      isLast ? "Tour-Pass ansehen 🏆" : "Nächste Station →");
    nextBtn.addEventListener("click", () => {
      if (isLast) {
        navigate(renderSummary, "forward");
      } else {
        pos++;
        navigate(() => renderStation(true), "forward");
      }
    });

    const navBar = el("nav", { class: "ta-nav", "aria-label": "Stationen-Navigation" },
      prevBtn,
      el("span", { class: "ta-nav__pos", "aria-hidden": "true" }, `${pos + 1} / ${total}`),
      nextBtn);

    const card = el("article", { class: "ta-card", "aria-labelledby": "ta-station-title" },
      el("div", { class: "ta-top" },
        el("div", { class: "ta-top__row" },
          el("span", { class: "ta-kicker" }, `${tour.num} · ${tour.title}`),
          stampChip),
        segments,
        progress),
      hero,
      story,
      revealBox,
      checkBox,
      quoteFig,
      thinkBox,
      el("div", { class: "ta-card__foot" }, detailLink),
      navBar,
      el("p", { class: "ta-keys-hint", "aria-hidden": "true" }, "Tastatur: ← / → zum Wechseln · am Handy wischen"));

    setScreen(card, moveFocus ? title : null);
  }

  /* ======================= 2. TOUR-PASS (ABSCHLUSS) ======================= */
  function renderSummary() {
    inSummary = true;
    tState.done = true;
    persist();

    if (stepLabel) stepLabel.textContent = `${tour.num} · Geschafft!`;

    const stampedCount = tState.stamped.length;
    const pct = Math.round((stampedCount / total) * 100);
    const ring = el("progress", {
      class: "qa-ring",
      max: "100",
      value: String(pct),
      "aria-label": "Gesammelte Stempel",
      "aria-valuetext": `${stampedCount} von ${total} Stempeln gesammelt`,
    });
    ring.style.setProperty("--value", "0");

    const confetti = el("div", { class: "qa-confetti", "aria-hidden": "true" });
    for (let i = 0; i < 28; i++) {
      const piece = el("span");
      piece.style.setProperty("--x", `${Math.round(Math.random() * 100)}%`);
      piece.style.setProperty("--d", `${(Math.random() * 0.6).toFixed(2)}s`);
      piece.style.setProperty("--r", `${Math.round(Math.random() * 540 - 270)}deg`);
      piece.style.setProperty("--c", ["#E5A93B", "#8F2D36", "#1E5650", "#E9A7B5", "#A9CB80"][i % 5]);
      confetti.append(piece);
    }

    const title = el("h2", { id: "ta-summary-title", class: "ta-summary__title", tabindex: "-1" },
      `Tour geschafft! ${tour.badgeTitle || "Entdecker:in"} 🏆`);

    // 4 stärkste Merk-Fakten für langfristiges Behalten
    const takeaways = tour.stations
      .filter((st) => st.wowFact || (st.miniCheck && st.miniCheck.explanation))
      .slice(0, 4);

    const takeList = el("ul", { class: "ta-takeaways", role: "list" },
      ...takeaways.map((st) => el("li", { class: "ta-takeaway" },
        el("strong", null, st.name),
        el("p", null, st.wowFact || st.miniCheck.explanation),
        el("a", { href: st.detailHref }, "Steckbrief öffnen →"))));

    const restartBtn = el("button", { type: "button", class: "qa-btn qa-btn--ghost" }, "Tour noch einmal starten");
    restartBtn.addEventListener("click", () => {
      pos = 0;
      navigate(() => renderStation(true), "backward");
    });

    const actions = el("div", { class: "ta-summary__actions" },
      tour.nextId ? el("a", { class: "qa-btn qa-btn--go", href: `../${tour.nextId}/` }, `Weiter: ${tour.nextTitle} →`) : null,
      el("a", { class: "qa-btn qa-btn--ghost", href: "../../quiz/" }, "Wissen in der Quiz-App testen →"),
      restartBtn,
      el("a", { class: "qa-btn qa-btn--ghost", href: "../" }, "Alle 7 Touren"));

    const card = el("section", { class: "ta-card ta-summary", "aria-labelledby": "ta-summary-title" },
      confetti,
      el("div", { class: "ta-top" }, buildSegments(total)),
      el("div", { class: "qa-ring-wrap" },
        ring,
        el("div", { class: "qa-ring__content", "aria-hidden": "true" },
          el("strong", null, `${stampedCount}/${total}`),
          el("span", null, "Stempel"))),
      el("p", { class: "ta-kicker" }, `${tour.num} · ${tour.title}`),
      title,
      el("p", { class: "ta-summary__msg" },
        stampedCount === total
          ? "Mega! Du hast alle Stationen besucht und dir jeden einzelnen Stempel geholt."
          : `Stark gemacht! Du hast ${tState.visited.length} von ${total} Stationen entdeckt und ${stampedCount} Stempel gesammelt. Du kannst jederzeit oben auf fehlende Segmente tippen.`),
      el("ul", { class: "qa-result__stats", role: "list" },
        el("li", null, `🧭 ${tState.visited.length}/${total} Stationen`),
        el("li", null, `🏅 ${stampedCount}/${total} Stempel`),
        el("li", null, `💡 ${tState.revealed.length} ${tState.revealed.length === 1 ? "Aha-Fakt" : "Aha-Fakten"}`)),
      el("h3", { class: "ta-summary__sub" }, "Merkliste – das nimmst du mit"),
      takeList,
      actions);

    setScreen(card, title);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => ring.style.setProperty("--value", String(pct)));
    });
  }

  /* ---------- Tastatur & Swipe-Gesten ---------- */
  document.addEventListener("keydown", (ev) => {
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
    const tag = (document.activeElement?.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    if (ev.key === "ArrowRight" && !inSummary) {
      ev.preventDefault();
      if (pos + 1 >= total) navigate(renderSummary, "forward");
      else { pos++; navigate(() => renderStation(true), "forward"); }
    } else if (ev.key === "ArrowLeft") {
      if (inSummary) {
        ev.preventDefault();
        pos = total - 1;
        navigate(() => renderStation(true), "backward");
      } else if (pos > 0) {
        ev.preventDefault();
        pos--;
        navigate(() => renderStation(true), "backward");
      }
    }
  });

  let touchX = null;
  let touchY = null;
  screen.addEventListener("touchstart", (ev) => {
    if (ev.touches.length !== 1) return;
    touchX = ev.touches[0].clientX;
    touchY = ev.touches[0].clientY;
  }, { passive: true });
  screen.addEventListener("touchend", (ev) => {
    if (touchX === null || ev.changedTouches.length !== 1) return;
    const dx = ev.changedTouches[0].clientX - touchX;
    const dy = ev.changedTouches[0].clientY - touchY;
    touchX = null;
    touchY = null;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    if (dx < 0 && !inSummary) {
      if (pos + 1 >= total) navigate(renderSummary, "forward");
      else { pos++; navigate(() => renderStation(true), "forward"); }
    } else if (dx > 0) {
      if (inSummary) { pos = total - 1; navigate(() => renderStation(true), "backward"); }
      else if (pos > 0) { pos--; navigate(() => renderStation(true), "backward"); }
    }
  }, { passive: true });

  renderStation(false);
})();
