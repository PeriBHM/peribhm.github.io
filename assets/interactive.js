/* Interaktive Museums-Erlebnismodule (Progressive Enhancement & CSP-sicher):
   - Feature A: Zeitreise – Gesamt-Zeitstrahl mit gemeinsamem Epoche×Ort-Filter (136 Stationen)
   (Das Ausstellungs-Quiz lebt seit Dezember 2026 als eigene Quiz-App in assets/quizapp.js.)
*/

(function initBhmInteractive() {
  "use strict";

  const REGION_META = {
    alle: {
      label: "Alle Regionen",
      desc: "Alle 6 Schwerpunktregionen der Ausstellung von Westafrika bis Wien & Deutschland.",
    },
    "west-zentralafrika": {
      label: "West- & Zentralafrika",
      desc: "Mali-Reich & Timbuktu, Ghana/Aschanti, Kongo, Burkina Faso, Angola/Ndongo & Borno.",
    },
    "ost-suedafrika": {
      label: "Ost- & Südafrika",
      desc: "Kenia, Südafrika, Soweto-Aufstand & Überwindung der Apartheid.",
    },
    karibik: {
      label: "Karibik",
      desc: "Haiti, Jamaika/Maroons, Trinidad, Martinique & karibische Diaspora.",
    },
    nordamerika: {
      label: "Nordamerika",
      desc: "USA – Abolition, Bürgerrechtsbewegung, Harlem, NASA/STEM & Alltagserfindungen.",
    },
    "europa-uk": {
      label: "Großbritannien & Westeuropa",
      desc: "London/Windrush/Notting Hill, Krimkrieg/Seacole, Paris & transatlantische Brücken.",
    },
    dach: {
      label: "Österreich & Deutschland (DACH)",
      desc: "Wien (Angelo Soliman, Percy Julian), Berlin (May Ayim, Audre Lorde, ISD), Halle (Amo) & Fasia Jansen.",
    },
  };

  function initExploreWorldMapAndTimeline() {
    const timelineList = document.getElementById("explore-timeline");
    if (!timelineList) return;

    const stations = Array.from(timelineList.querySelectorAll("[data-station]"));
    if (!stations.length) return;

    const searchInput = document.getElementById("explore-search");
    const searchToggleBtn = document.getElementById("explore-search-toggle");
    const searchPopover = document.getElementById("explore-search-popover");
    const searchCloseBtn = document.getElementById("explore-search-close");
    const regionSelect = document.getElementById("map-region-select");
    const epochSelect = document.getElementById("map-epoch-select");
    const typeSelect = document.getElementById("map-type-select");
    const launch3dBtn = document.getElementById("launch-3d-map-btn");

    const statusEl = document.getElementById("explore-status");
    const mapStatusEl = document.getElementById("map-region-status");
    const emptyEl = document.getElementById("explore-empty");
    const resetBtn = document.getElementById("reset-explore-btn");
    const resetRegionBtn = document.getElementById("reset-region-btn");

    const mapHotspots = Array.from(document.querySelectorAll("[data-region-select]"));
    const regionButtons = Array.from(document.querySelectorAll(".region-pill[data-region]"));
    const typeButtons = Array.from(document.querySelectorAll(".type-pill[data-type]"));
    const epochButtons = Array.from(document.querySelectorAll(".epoch-pill[data-epoch]"));

    const EPOCH_LABELS = {
      alle: "Alle Epochen",
      "13-18": "13.–18. Jh.",
      "19": "19. Jahrhundert",
      "1900-1969": "1900–1969",
      "ab-1970": "ab 1970",
    };

    let activeRegion = "alle";
    let activeType = "alle";
    let activeEpoch = "alle";

    // Optionaler URL-Parameter-Support (mit strenger Allowlist)
    try {
      const params = new URLSearchParams(window.location.search);
      const qRegion = params.get("region");
      const qType = params.get("typ");
      const qEpoch = params.get("epoche");
      if (qRegion && Object.hasOwn(REGION_META, qRegion)) activeRegion = qRegion;
      if (qType && ["alle", "person", "event", "memorial"].includes(qType)) activeType = qType;
      if (qEpoch && ["alle", "13-18", "19", "1900-1969", "ab-1970"].includes(qEpoch)) {
        activeEpoch = qEpoch;
      }
    } catch {
      // URLSearchParams nicht verfügbar – Standardwerte bleiben aktiv
    }

    function syncUrlParams() {
      if (!window.history || typeof window.history.replaceState !== "function") return;
      try {
        const url = new URL(window.location.href);
        if (activeRegion !== "alle") url.searchParams.set("region", activeRegion);
        else url.searchParams.delete("region");
        if (activeType !== "alle") url.searchParams.set("typ", activeType);
        else url.searchParams.delete("typ");
        if (activeEpoch !== "alle") url.searchParams.set("epoche", activeEpoch);
        else url.searchParams.delete("epoche");
        const next = url.pathname + url.search + url.hash;
        const current = window.location.pathname + window.location.search + window.location.hash;
        if (next !== current) {
          window.history.replaceState(null, "", next);
        }
      } catch {
        // URL-Sync optional
      }
    }

    function syncControls(updateUrl = true) {
      if (regionSelect) regionSelect.value = activeRegion;
      if (epochSelect) epochSelect.value = activeEpoch;
      if (typeSelect) typeSelect.value = activeType;

      regionButtons.forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.dataset.region === activeRegion));
      });
      typeButtons.forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.dataset.type === activeType));
      });
      epochButtons.forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.dataset.epoch === activeEpoch));
      });
      mapHotspots.forEach((node) => {
        const isActive = node.dataset.regionSelect === activeRegion;
        node.setAttribute("aria-pressed", String(isActive));
        node.classList.toggle("is-active", isActive);
      });

      const hasFilter =
        activeRegion !== "alle" ||
        activeEpoch !== "alle" ||
        activeType !== "alle" ||
        Boolean((searchInput?.value || "").trim());
      if (resetRegionBtn) {
        resetRegionBtn.hidden = !hasFilter;
      }

      if (launch3dBtn) {
        const q = new URLSearchParams();
        if (activeRegion !== "alle") q.set("region", activeRegion);
        if (activeEpoch !== "alle") q.set("epoche", activeEpoch);
        if (activeType !== "alle") q.set("typ", activeType);
        const qs = q.toString();
        launch3dBtn.setAttribute("href", qs ? `../weltkarte/?${qs}` : "../weltkarte/");
      }

      if (updateUrl) {
        syncUrlParams();
      }
    }

    const PAGE_SIZE = 24;
    let visibleLimit = PAGE_SIZE;

    const loadMoreBar = document.createElement("div");
    loadMoreBar.className = "bhm-loadmore";
    loadMoreBar.hidden = true;
    const loadMoreMeta = document.createElement("p");
    loadMoreMeta.className = "bhm-loadmore__meta";
    const loadMoreActions = document.createElement("div");
    loadMoreActions.className = "bhm-loadmore__actions";
    const loadMoreBtn = document.createElement("button");
    loadMoreBtn.type = "button";
    loadMoreBtn.className = "btn btn--primary";
    const showAllBtn = document.createElement("button");
    showAllBtn.type = "button";
    showAllBtn.className = "btn btn--ghost";
    showAllBtn.textContent = "Alle anzeigen";
    loadMoreActions.append(loadMoreBtn, showAllBtn);
    loadMoreBar.append(loadMoreMeta, loadMoreActions);
    timelineList.insertAdjacentElement("afterend", loadMoreBar);

    loadMoreBtn.addEventListener("click", () => {
      visibleLimit += PAGE_SIZE;
      applyFilters(false);
    });
    showAllBtn.addEventListener("click", () => {
      visibleLimit = stations.length;
      applyFilters(false);
    });

    function applyFilters(resetLimit = true) {
      if (resetLimit) {
        visibleLimit = PAGE_SIZE;
      }
      const tokens = (searchInput?.value || "")
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean);

      if (searchToggleBtn) {
        searchToggleBtn.classList.toggle("has-query", tokens.length > 0);
      }

      let visibleTotal = 0;
      let visiblePeople = 0;
      let visibleEvents = 0;
      let visibleMemorials = 0;
      const liveRegionCounts = {};
      Object.keys(REGION_META).forEach((rid) => {
        if (rid !== "alle") liveRegionCounts[rid] = 0;
      });

      const matched = [];
      for (const item of stations) {
        const regions = (item.dataset.regions || "").split(",").filter(Boolean);
        const type = item.dataset.type || "";
        const epoch = item.dataset.epoch || "";
        const hay = (item.dataset.search || "").toLowerCase();

        const matchRegion = activeRegion === "alle" || regions.includes(activeRegion);
        const matchType = activeType === "alle" || type === activeType;
        const matchEpoch = activeEpoch === "alle" || epoch === activeEpoch;
        const matchQuery = tokens.length === 0 || tokens.every((tok) => hay.includes(tok));

        // Live-Karten-Zähler pro Region unter Berücksichtigung von Epoche + Typ + Suche
        if (matchType && matchEpoch && matchQuery) {
          regions.forEach((rid) => {
            if (Object.hasOwn(liveRegionCounts, rid)) {
              liveRegionCounts[rid]++;
            }
          });
        }

        const show = matchRegion && matchType && matchEpoch && matchQuery;
        if (show) {
          matched.push(item);
          visibleTotal++;
          if (type === "person") visiblePeople++;
          else if (type === "memorial") visibleMemorials++;
          else if (type === "event") visibleEvents++;
        } else {
          item.hidden = true;
        }
      }

      const shownCount = Math.min(matched.length, visibleLimit);
      for (let i = 0; i < matched.length; i++) {
        matched[i].hidden = i >= visibleLimit;
      }

      const remaining = matched.length - shownCount;
      if (remaining > 0) {
        loadMoreBar.hidden = false;
        loadMoreMeta.textContent = `${shownCount} von ${matched.length} Stationen sichtbar`;
        loadMoreBtn.textContent = `Weitere ${Math.min(PAGE_SIZE, remaining)} Stationen laden`;
        showAllBtn.textContent = `Alle ${matched.length} anzeigen`;
      } else {
        loadMoreBar.hidden = true;
      }

      // SVG-Weltkarte dynamisch aktualisieren (Zahlen + Hervorhebung leerer/aktiver Regionen)
      mapHotspots.forEach((node) => {
        const rid = node.dataset.regionSelect || "";
        const count = liveRegionCounts[rid] || 0;
        const countNode = node.querySelector(".map-region__count");
        if (countNode) countNode.textContent = String(count);
        node.classList.toggle("is-empty", count === 0);
        node.classList.toggle("is-filtered-match", activeEpoch !== "alle" && count > 0);
        const info = REGION_META[rid];
        if (info) {
          node.setAttribute("aria-label", `${info.label}: ${count} passende Stationen`);
        }
      });

      const personWord = visiblePeople === 1 ? "Persönlichkeit" : "Persönlichkeiten";
      const eventWord = visibleEvents === 1 ? "Moment" : "Momente";
      const memSuffix = visibleMemorials > 0 ? ` · ${visibleMemorials} Gedenk-Kapitel` : "";
      const regionInfo = REGION_META[activeRegion] || REGION_META.alle;
      const epochLabel = EPOCH_LABELS[activeEpoch] || activeEpoch;

      if (statusEl) {
        if (visibleTotal === stations.length) {
          statusEl.textContent = `Alle ${stations.length} Stationen (${visiblePeople} ${personWord}, ${visibleEvents} ${eventWord}${memSuffix}) im Überblick`;
        } else {
          const combo = [];
          if (activeRegion !== "alle") combo.push(regionInfo.label);
          if (activeEpoch !== "alle") combo.push(epochLabel);
          const suffix = combo.length ? ` · ${combo.join(" × ")}` : "";
          statusEl.textContent = `${visibleTotal} von ${stations.length} Stationen${suffix} (${visiblePeople} ${personWord}, ${visibleEvents} ${eventWord}${memSuffix})`;
        }
      }

      if (mapStatusEl) {
        if (activeRegion === "alle" && activeEpoch === "alle" && tokens.length === 0) {
          mapStatusEl.textContent = `Alle Regionen & Epochen aktiv · Kombiniere Epoche + Ort oder tippe direkt auf eine Region.`;
        } else {
          const parts = [];
          if (activeEpoch !== "alle") parts.push(`Epoche: ${epochLabel}`);
          if (activeRegion !== "alle") parts.push(`Ort: ${regionInfo.label}`);
          if (tokens.length > 0) parts.push(`Suche: „${(searchInput?.value || "").trim()}“`);
          mapStatusEl.textContent = `${parts.join(" × ")} → ${visibleTotal} Treffer auf Karte & Zeitstrahl.`;
        }
      }

      if (emptyEl) {
        emptyEl.hidden = visibleTotal > 0;
      }
    }

    function selectRegion(regionId, toggleIfSame) {
      if (!Object.hasOwn(REGION_META, regionId)) return;
      if (toggleIfSame && activeRegion === regionId) {
        activeRegion = "alle";
      } else {
        activeRegion = regionId;
      }
      syncControls(true);
      applyFilters();
    }

    if (regionSelect) {
      regionSelect.addEventListener("change", () => {
        selectRegion(regionSelect.value || "alle", false);
      });
    }

    if (epochSelect) {
      epochSelect.addEventListener("change", () => {
        activeEpoch = epochSelect.value || "alle";
        syncControls(true);
        applyFilters();
      });
    }

    if (typeSelect) {
      typeSelect.addEventListener("change", () => {
        activeType = typeSelect.value || "alle";
        syncControls(true);
        applyFilters();
      });
    }

    function toggleSearchPopover(forceOpen) {
      if (!searchPopover || !searchToggleBtn) return;
      const shouldOpen = forceOpen !== undefined ? forceOpen : searchPopover.hidden;
      searchPopover.hidden = !shouldOpen;
      searchToggleBtn.setAttribute("aria-expanded", String(shouldOpen));
      if (shouldOpen && searchInput) {
        searchInput.focus({ preventScroll: true });
      }
    }

    if (searchToggleBtn && searchPopover) {
      searchToggleBtn.addEventListener("click", () => toggleSearchPopover());
      if (searchCloseBtn) {
        searchCloseBtn.addEventListener("click", () => {
          toggleSearchPopover(false);
          searchToggleBtn.focus({ preventScroll: true });
        });
      }
      document.addEventListener("keydown", (e) => {
        if (document.querySelector("dialog[open]")) return;
        if (e.key === "Escape" && !searchPopover.hidden) {
          toggleSearchPopover(false);
          searchToggleBtn.focus({ preventScroll: true });
        }
      });
    }

    regionButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        selectRegion(btn.dataset.region || "alle", false);
      });
    });

    mapHotspots.forEach((node) => {
      const regionId = node.dataset.regionSelect || "alle";
      node.addEventListener("click", () => selectRegion(regionId, true));
      node.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          selectRegion(regionId, true);
        } else if (e.key === " ") {
          e.preventDefault();
        }
      });
      node.addEventListener("keyup", (e) => {
        if (e.key === " ") {
          selectRegion(regionId, true);
        }
      });
    });

    typeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeType = btn.dataset.type || "alle";
        syncControls(true);
        applyFilters();
      });
    });

    epochButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeEpoch = btn.dataset.epoch || "alle";
        syncControls(true);
        applyFilters();
      });
    });

    if (searchInput) {
      let debounceTimer = null;
      searchInput.addEventListener("input", () => {
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          syncControls(false);
          applyFilters();
        }, 80);
      });
    }

    function resetAllExploreFilters() {
      activeRegion = "alle";
      activeType = "alle";
      activeEpoch = "alle";
      if (searchInput) searchInput.value = "";
      syncControls(true);
      applyFilters();
    }

    if (resetRegionBtn) {
      resetRegionBtn.addEventListener("click", resetAllExploreFilters);
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", resetAllExploreFilters);
    }

    syncControls(false);
    applyFilters();
  }

  function initScrollTopButton() {
    const btn = document.getElementById("scroll-top-btn");
    if (!btn) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let hideTimer = null;
    let scrollRaf = 0;

    const clearHideTimer = () => {
      if (hideTimer) {
        window.clearTimeout(hideTimer);
        hideTimer = null;
      }
    };

    const syncVisibility = () => {
      scrollRaf = 0;
      const show = window.scrollY > 320;
      if (show) {
        clearHideTimer();
        if (btn.hidden) {
          btn.hidden = false;
          window.requestAnimationFrame(() => btn.classList.add("is-visible"));
        } else {
          btn.classList.add("is-visible");
        }
      } else {
        btn.classList.remove("is-visible");
        clearHideTimer();
        hideTimer = window.setTimeout(() => {
          hideTimer = null;
          if (window.scrollY <= 320) btn.hidden = true;
        }, 220);
      }
    };

    const onScroll = () => {
      if (scrollRaf) return;
      scrollRaf = window.requestAnimationFrame(syncVisibility);
    };

    btn.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: reduced.matches ? "auto" : "smooth",
      });
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    syncVisibility();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initExploreWorldMapAndTimeline();
    initScrollTopButton();
  });
})();
