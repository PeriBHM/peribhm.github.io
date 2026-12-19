/* Interaktive Verbesserungen (Progressive Enhancement):
   - Live-Suche & Kategoriefilter auf Persönlichkeiten- (56) und Ereignisse-Übersicht (20)
   - Vorlesefunktion (Web Speech API, de-AT / de-DE) auf Detailseiten
   - Teilen-Button (Web Share API / Zwischenablage)
*/

document.addEventListener("DOMContentLoaded", () => {
  initOverviewFilters();
  initReadAloud();
  initShareButton();
  initPrintButton();
});

function initPrintButton() {
  const btn = document.getElementById("print-btn");
  if (btn) btn.addEventListener("click", () => window.print());
}

function initOverviewFilters() {
  const searchInput = document.getElementById("search-input");
  const filterButtons = Array.from(document.querySelectorAll(".filter-pill"));
  const grid = document.querySelector("[data-filter-grid]");
  const statusEl = document.getElementById("results-status");
  const emptyEl = document.getElementById("empty-state");
  const resetBtn = document.getElementById("reset-filters-btn");

  if (!grid) return;

  const cards = Array.from(grid.querySelectorAll("[data-filter-item]"));
  if (!cards.length) return;

  const itemPlural = grid.dataset.itemPlural || "Einträge";
  const itemOf = grid.dataset.itemOf || itemPlural;
  let activeCategory = "alle";

  function applyFilter() {
    const tokens = (searchInput?.value || "")
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    let visibleCount = 0;

    for (const card of cards) {
      const cat = card.dataset.category || "";
      const hay = (card.dataset.search || "").toLowerCase();
      const matchesCat = activeCategory === "alle" || cat === activeCategory;
      const matchesQuery =
        tokens.length === 0 || tokens.every((tok) => hay.includes(tok));
      const show = matchesCat && matchesQuery;
      card.hidden = !show;
      if (show) visibleCount++;
    }

    if (statusEl) {
      statusEl.textContent =
        visibleCount === cards.length
          ? `Alle ${cards.length} ${itemPlural} im Überblick`
          : `${visibleCount} von ${cards.length} ${itemOf} angezeigt`;
    }

    if (emptyEl) {
      emptyEl.hidden = visibleCount > 0;
    }
  }

  for (const btn of filterButtons) {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.filter || "alle";
      for (const other of filterButtons) {
        other.setAttribute("aria-pressed", String(other === btn));
      }
      applyFilter();
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", applyFilter);
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      activeCategory = "alle";
      if (searchInput) searchInput.value = "";
      for (const btn of filterButtons) {
        btn.setAttribute("aria-pressed", String(btn.dataset.filter === "alle"));
      }
      applyFilter();
      searchInput?.focus();
    });
  }
}

function pickGermanVoice() {
  if (!("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (!voices.length) return null;
  return (
    voices.find((v) => v.lang && v.lang.toLowerCase() === "de-at") ||
    voices.find((v) => v.lang && v.lang.toLowerCase() === "de-de") ||
    voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("de")) ||
    null
  );
}

function collectFallbackReadAloudText() {
  const article =
    document.getElementById("person-content") ||
    document.getElementById("event-content");
  if (!article) return "";

  const textParts = [];
  const selectors = [
    "h1",
    ".person-subtitle",
    ".quote-figure blockquote",
    ".story-panel p",
    ".bio-section__body p",
    ".facts-list li",
  ];
  for (const sel of selectors) {
    article.querySelectorAll(sel).forEach((el) => {
      const t = el.textContent.trim();
      if (t) textParts.push(t);
    });
  }
  return textParts.join(". ");
}

function initReadAloud() {
  const headerBtn = document.getElementById("read-aloud-btn");
  const playBtn = document.getElementById("audioguide-play-btn");
  const stopBtn = document.getElementById("audioguide-stop-btn");
  const statusEl = document.getElementById("audioguide-status");
  const scriptEl = document.getElementById("audioguide-script");

  if (!headerBtn && !playBtn) return;

  const hasSpeech =
    "speechSynthesis" in window &&
    typeof window.SpeechSynthesisUtterance !== "undefined";

  if (!hasSpeech) {
    if (headerBtn) headerBtn.hidden = true;
    if (playBtn) {
      playBtn.disabled = true;
      playBtn.setAttribute("aria-disabled", "true");
    }
    if (stopBtn) {
      stopBtn.disabled = true;
      stopBtn.hidden = true;
    }
    if (statusEl) {
      statusEl.textContent =
        "Hinweis: Dein Browser unterstützt keine automatische Sprachausgabe. Du kannst den vollständigen 60-Sekunden-Hörtext direkt unten aufklappen und mitlesen.";
    }
    return;
  }

  let selectedVoice = pickGermanVoice();
  if (typeof window.speechSynthesis.addEventListener === "function") {
    window.speechSynthesis.addEventListener("voiceschanged", () => {
      selectedVoice = pickGermanVoice();
    });
  }

  let state = "idle"; // "idle" | "playing" | "paused"
  let activeUtterance = null;
  let currentLangLabel = "de-AT / de-DE";

  function syncUi() {
    if (headerBtn) {
      headerBtn.setAttribute("aria-pressed", String(state === "playing"));
      if (state === "playing") headerBtn.textContent = "Pause";
      else if (state === "paused") headerBtn.textContent = "Weiter";
      else headerBtn.textContent = "Vorlesen";
    }
    if (playBtn) {
      playBtn.setAttribute("aria-pressed", String(state === "playing"));
      if (state === "playing") playBtn.textContent = "Pause";
      else if (state === "paused") playBtn.textContent = "Fortsetzen";
      else playBtn.textContent = "Hörtext abspielen";
    }
    if (stopBtn) {
      stopBtn.disabled = state === "idle";
    }
    if (statusEl) {
      if (state === "playing") {
        statusEl.textContent = `Audio-Guide läuft (${currentLangLabel}) …`;
      } else if (state === "paused") {
        statusEl.textContent = "Audio-Guide pausiert.";
      } else {
        statusEl.textContent = "Bereit · Vorlesen lokal im Browser (de-AT / de-DE).";
      }
    }
  }

  function stopSpeech() {
    activeUtterance = null;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignorieren
    }
    state = "idle";
    syncUi();
  }

  function startSpeech() {
    const scriptText = scriptEl ? scriptEl.textContent.trim().replace(/\s+/g, " ") : "";
    const textToRead = scriptText || collectFallbackReadAloudText();
    if (!textToRead) return;

    stopSpeech();

    const utterance = new window.SpeechSynthesisUtterance(textToRead);
    const voice = selectedVoice || pickGermanVoice();
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang || "de-AT";
      currentLangLabel = voice.lang || "de-AT";
    } else {
      utterance.lang = "de-AT";
      currentLangLabel = "de-AT / de-DE";
    }
    utterance.rate = 0.96;
    utterance.pitch = 1;

    utterance.onend = () => {
      if (activeUtterance !== utterance) return;
      activeUtterance = null;
      state = "idle";
      syncUi();
      if (statusEl) {
        statusEl.textContent = "Audio-Guide beendet · Erneut abspielbar.";
      }
    };
    utterance.onerror = () => {
      if (activeUtterance !== utterance) return;
      activeUtterance = null;
      state = "idle";
      syncUi();
      if (statusEl) {
        statusEl.textContent =
          "Sprachausgabe konnte nicht gestartet werden – du kannst den Hörtext unten mitlesen.";
      }
    };

    activeUtterance = utterance;
    try {
      window.speechSynthesis.speak(utterance);
      state = "playing";
      syncUi();
    } catch {
      stopSpeech();
    }
  }

  function togglePlayPause() {
    if (state === "idle") {
      startSpeech();
      return;
    }
    if (state === "playing") {
      try {
        window.speechSynthesis.pause();
        state = "paused";
        syncUi();
      } catch {
        stopSpeech();
      }
      return;
    }
    if (state === "paused") {
      try {
        window.speechSynthesis.resume();
        state = "playing";
        syncUi();
      } catch {
        startSpeech();
      }
    }
  }

  if (headerBtn) headerBtn.addEventListener("click", togglePlayPause);
  if (playBtn) playBtn.addEventListener("click", togglePlayPause);
  if (stopBtn) stopBtn.addEventListener("click", stopSpeech);

  window.addEventListener("pagehide", stopSpeech);
  window.addEventListener("beforeunload", stopSpeech);

  syncUi();
}

function initShareButton() {
  const btn = document.getElementById("share-btn");
  if (!btn) return;

  const defaultLabel = btn.textContent.trim() || "Teilen";
  let resetTimer = null;

  btn.addEventListener("click", async () => {
    const title = document.title;
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(url);
        btn.textContent = "Link kopiert";
        if (resetTimer) clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          btn.textContent = defaultLabel;
          resetTimer = null;
        }, 2000);
      } catch {
        // Zwischenablage nicht verfügbar
      }
    }
  });
}
