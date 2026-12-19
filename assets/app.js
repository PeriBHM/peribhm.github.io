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

function initReadAloud() {
  const btn = document.getElementById("read-aloud-btn");
  if (!btn) return;

  if (!("speechSynthesis" in window)) {
    btn.hidden = true;
    return;
  }

  let speaking = false;

  const stopSpeech = () => {
    window.speechSynthesis.cancel();
    speaking = false;
    btn.setAttribute("aria-pressed", "false");
    btn.textContent = "Vorlesen";
  };

  btn.addEventListener("click", () => {
    if (speaking) {
      stopSpeech();
      return;
    }

    const article =
      document.getElementById("person-content") ||
      document.getElementById("event-content");
    if (!article) return;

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

    const utterance = new SpeechSynthesisUtterance(textParts.join(". "));
    utterance.lang = "de-AT";
    utterance.rate = 0.98;
    utterance.onend = stopSpeech;
    utterance.onerror = stopSpeech;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    speaking = true;
    btn.setAttribute("aria-pressed", "true");
    btn.textContent = "Stopp";
  });

  window.addEventListener("pagehide", stopSpeech);
  window.addEventListener("beforeunload", stopSpeech);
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
