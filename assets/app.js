/* Interaktive Verbesserungen (Progressive Enhancement):
   - 3-Streifen-Menü & animierter Navigation-Drawer (<dialog> + Swipe-to-Dismiss)
   - Live-Suche & Kategoriefilter auf Übersichtsseiten
   - Teilen-Button (Web Share API / Zwischenablage)
*/

document.addEventListener("DOMContentLoaded", () => {
  initNavDrawer();
  initActiveNavCentering();
  initFilterPillsScrollAffordance();
  initOverviewFilters();
  initGlobalSearchShortcut();
  initShareButton();
  initScrollProgressFallback();
  initPrintButton();
  initImageResilience();
});

function initNavDrawer() {
  const drawer = document.getElementById("nav-drawer");
  const openBtn = document.getElementById("nav-drawer-open");
  const closeBtn = document.getElementById("nav-drawer-close");
  if (!drawer || !openBtn) return;

  const scroller = drawer.querySelector(".nav-drawer__scroller");
  const sheet = drawer.querySelector(".nav-drawer__sheet");
  if (!scroller || !sheet) return;

  let closeTimer = null;

  const prefersReducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const supportsScrollTimeline =
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("animation-timeline", "scroll()");

  function clearCloseTimer() {
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
  }

  function setExpanded(expanded) {
    openBtn.setAttribute("aria-expanded", String(expanded));
    openBtn.classList.toggle("is-open", expanded);
    drawer.classList.toggle("is-open", expanded);
  }

  function updateBackdropFallback() {
    if (supportsScrollTimeline) return;
    const maxScroll = scroller.scrollWidth - scroller.clientWidth;
    if (maxScroll <= 0) return;
    const ratio = 1 - Math.min(1, Math.max(0, scroller.scrollLeft / maxScroll));
    drawer.style.setProperty("--drawer-backdrop", ratio.toFixed(3));
  }

  function openDrawer() {
    clearCloseTimer();
    if (drawer.open) {
      setExpanded(true);
      return;
    }
    drawer.showModal();
    setExpanded(true);

    // Fallback für Browser ohne CSS scroll-initial-target: sofort auf geschlossen starten, dann sanft hereingleiten
    const maxScroll = scroller.scrollWidth - scroller.clientWidth;
    if (prefersReducedMotion()) {
      scroller.scrollTo({ left: 0, behavior: "instant" });
      updateBackdropFallback();
      return;
    }

    scroller.scrollTo({ left: maxScroll, behavior: "instant" });
    updateBackdropFallback();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (drawer.open && drawer.classList.contains("is-open")) {
          scroller.scrollTo({ left: 0, behavior: "smooth" });
        }
      });
    });
  }

  function closeDrawer() {
    clearCloseTimer();
    if (!drawer.open) return;
    setExpanded(false);
    if (prefersReducedMotion()) {
      drawer.close();
      return;
    }
    const maxScroll = scroller.scrollWidth - scroller.clientWidth;
    if (maxScroll <= 0) {
      drawer.close();
      return;
    }
    scroller.scrollTo({ left: maxScroll, behavior: "smooth" });
    // Sicherheits-Fallback falls scrollend / IntersectionObserver verzögert feuert
    closeTimer = window.setTimeout(() => {
      closeTimer = null;
      if (drawer.open && !drawer.classList.contains("is-open")) {
        drawer.close();
      }
    }, 420);
  }

  openBtn.addEventListener("click", () => {
    if (drawer.open && drawer.classList.contains("is-open")) {
      closeDrawer();
    } else {
      openDrawer();
    }
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", closeDrawer);
  }

  // Klick auf das abgedunkelte Backdrop außerhalb des Drawer-Sheets schließt den Drawer
  drawer.addEventListener("click", (event) => {
    if (!sheet.contains(event.target)) {
      closeDrawer();
    }
  });

  // Escape-Taste: sanft ausfahren lassen (außer bei prefers-reduced-motion)
  drawer.addEventListener("cancel", (event) => {
    if (prefersReducedMotion()) {
      clearCloseTimer();
      setExpanded(false);
      return;
    }
    event.preventDefault();
    closeDrawer();
  });

  drawer.addEventListener("close", () => {
    clearCloseTimer();
    setExpanded(false);
    drawer.style.removeProperty("--drawer-backdrop");
  });

  // IntersectionObserver erkennt, wenn der Drawer per Swipe oder Close komplett aus dem Viewport ist
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (drawer.open && !entry.isIntersecting && !drawer.classList.contains("is-open")) {
            drawer.close();
          }
        }
      },
      { root: scroller, threshold: 0.02 }
    );
    observer.observe(sheet);
  }

  if (!supportsScrollTimeline) {
    scroller.addEventListener("scroll", updateBackdropFallback, { passive: true });
  }
}

function initActiveNavCentering() {
  const nav = document.querySelector(".site-nav");
  if (!nav) return;

  let resizeRaf = 0;

  const syncFade = () => {
    const maxScroll = nav.scrollWidth - nav.clientWidth;
    if (maxScroll <= 4) {
      nav.classList.remove("has-scroll-left", "has-scroll-right");
      return;
    }
    nav.classList.toggle("has-scroll-left", nav.scrollLeft > 8);
    nav.classList.toggle("has-scroll-right", nav.scrollLeft < maxScroll - 8);
  };

  const onResize = () => {
    if (resizeRaf) return;
    resizeRaf = window.requestAnimationFrame(() => {
      resizeRaf = 0;
      syncFade();
    });
  };

  const active = nav.querySelector('.site-nav__link[aria-current="page"]');
  if (active && nav.scrollWidth > nav.clientWidth + 4) {
    try {
      active.scrollIntoView({ inline: "center", block: "nearest", behavior: "instant" });
    } catch {
      const targetLeft = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
      nav.scrollLeft = Math.max(0, targetLeft);
    }
  }

  syncFade();
  nav.addEventListener("scroll", syncFade, { passive: true });
  window.addEventListener("resize", onResize, { passive: true });
}

function initFilterPillsScrollAffordance() {
  const strips = Array.from(document.querySelectorAll(".filter-pills"));
  if (!strips.length) return;

  const syncStrip = (el) => {
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 6) {
      el.classList.remove("is-scrollable");
      el.classList.add("is-scrolled-start", "is-scrolled-end");
      return;
    }
    el.classList.add("is-scrollable");
    el.classList.toggle("is-scrolled-start", el.scrollLeft <= 6);
    el.classList.toggle("is-scrolled-end", el.scrollLeft >= maxScroll - 6);
  };

  strips.forEach((strip) => {
    syncStrip(strip);
    strip.addEventListener("scroll", () => syncStrip(strip), { passive: true });
  });

  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        syncStrip(entry.target);
      }
    });
    strips.forEach((strip) => ro.observe(strip));
  } else {
    let resizeRaf = 0;
    window.addEventListener(
      "resize",
      () => {
        if (resizeRaf) return;
        resizeRaf = window.requestAnimationFrame(() => {
          resizeRaf = 0;
          strips.forEach(syncStrip);
        });
      },
      { passive: true }
    );
  }
}

function initPrintButton() {
  const btn = document.getElementById("print-btn");
  if (btn) btn.addEventListener("click", () => window.print());
}

function initOverviewFilters() {
  const searchInput = document.getElementById("search-input");
  const clearBtn = document.getElementById("search-clear-btn");
  const filterButtons = Array.from(document.querySelectorAll(".filter-pill[data-filter]"));
  const topicButtons = Array.from(document.querySelectorAll(".filter-pill[data-topic-filter]"));
  const grid = document.querySelector("[data-filter-grid]");
  const statusEl = document.getElementById("results-status");
  const emptyEl = document.getElementById("empty-state");
  const resetBtn = document.getElementById("reset-filters-btn");

  if (!grid) return;

  const cards = Array.from(grid.querySelectorAll("[data-filter-item]"));
  if (!cards.length) return;

  const allowedCategories = new Set(
    filterButtons.map((btn) => btn.dataset.filter || "").filter(Boolean)
  );
  allowedCategories.add("alle");

  const allowedTopics = new Set(
    topicButtons.map((btn) => btn.dataset.topicFilter || "").filter(Boolean)
  );
  allowedTopics.add("alle");

  const TOPIC_PATTERNS = {
    antirassismus: /antirassism|rassismuskrit|black lives|black voices|empowerment|dekolonial/i,
    feminismus: /feminism|intersektional|queer|frauen|womanism/i,
    podcast: /podcast|radio|audio|youtube|video-essay|stream|moderation/i,
    politik: /politik|bundestag|landtag|parlament|abgeordnete|verfassungsgericht|bürgerrecht|menschenrecht|aktivis/i,
    kultur: /buch|literatur|autor|musik|kunst|kultur|film|schauspiel|kabarett|comedy|journalis|kolumn/i,
  };

  const itemPlural = grid.dataset.itemPlural || "Einträge";
  const itemOf = grid.dataset.itemOf || itemPlural;
  let activeCategory = "alle";
  let activeTopic = "alle";
  let searchDebounceTimer = null;

  function syncUrlState(rawQuery) {
    if (!window.history || typeof window.history.replaceState !== "function") return;
    try {
      const url = new URL(window.location.href);
      if (activeCategory && activeCategory !== "alle") {
        url.searchParams.set("kategorie", activeCategory);
      } else {
        url.searchParams.delete("kategorie");
      }
      if (activeTopic && activeTopic !== "alle") {
        url.searchParams.set("thema", activeTopic);
      } else {
        url.searchParams.delete("thema");
      }
      if (rawQuery) {
        url.searchParams.set("q", rawQuery);
      } else {
        url.searchParams.delete("q");
      }
      const next = url.pathname + url.search + url.hash;
      const current = window.location.pathname + window.location.search + window.location.hash;
      if (next !== current) {
        window.history.replaceState(null, "", next);
      }
    } catch {
      // URL-Sync optional
    }
  }

  function restoreUrlState() {
    try {
      const params = new URLSearchParams(window.location.search);
      const qCat = params.get("kategorie") || "";
      const qTopic = params.get("thema") || "";
      const qText = (params.get("q") || "").trim().slice(0, 120);
      let changed = false;
      if (qCat && allowedCategories.has(qCat)) {
        activeCategory = qCat;
        changed = true;
      }
      if (qTopic && allowedTopics.has(qTopic)) {
        activeTopic = qTopic;
        changed = true;
      }
      if (qText && searchInput) {
        searchInput.value = qText;
        changed = true;
      }
      if (changed) {
        for (const btn of filterButtons) {
          btn.setAttribute("aria-pressed", String((btn.dataset.filter || "alle") === activeCategory));
        }
        for (const btn of topicButtons) {
          btn.setAttribute("aria-pressed", String((btn.dataset.topicFilter || "alle") === activeTopic));
        }
      }
      return changed;
    } catch {
      return false;
    }
  }

  const section = document.body?.dataset?.section || "";
  const PAGE_SIZES = { people: 16, events: 18, memorials: 18, jetztzeit: 20 };
  const pageSize = cards.length > 24 ? (PAGE_SIZES[section] || 20) : cards.length;
  let visibleLimit = pageSize;

  // Deep-link hash support (e.g. #jz-tupoka-ogette) automatically reveals all cards
  if (window.location.hash && window.location.hash.length > 1) {
    visibleLimit = cards.length;
  }

  let loadMoreBar = null;
  let loadMoreMeta = null;
  let loadMoreBtn = null;
  let showAllBtn = null;

  if (cards.length > pageSize) {
    loadMoreBar = document.createElement("div");
    loadMoreBar.className = "bhm-loadmore";
    loadMoreBar.hidden = true;
    loadMoreMeta = document.createElement("p");
    loadMoreMeta.className = "bhm-loadmore__meta";
    const actions = document.createElement("div");
    actions.className = "bhm-loadmore__actions";
    loadMoreBtn = document.createElement("button");
    loadMoreBtn.type = "button";
    loadMoreBtn.className = "btn btn--primary";
    showAllBtn = document.createElement("button");
    showAllBtn.type = "button";
    showAllBtn.className = "btn btn--ghost";
    actions.append(loadMoreBtn, showAllBtn);
    loadMoreBar.append(loadMoreMeta, actions);
    grid.insertAdjacentElement("afterend", loadMoreBar);

    loadMoreBtn.addEventListener("click", () => {
      visibleLimit += pageSize;
      applyFilter(false, false);
    });
    showAllBtn.addEventListener("click", () => {
      visibleLimit = cards.length;
      applyFilter(false, false);
    });
  }

  function applyFilter(updateUrl = true, resetLimit = true) {
    const rawQuery = (searchInput?.value || "").trim();
    if (clearBtn) {
      clearBtn.hidden = rawQuery.length === 0;
    }
    const tokens = rawQuery
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    const isFiltering = activeCategory !== "alle" || activeTopic !== "alle" || tokens.length > 0;
    if (resetLimit) {
      visibleLimit = isFiltering ? cards.length : pageSize;
    }

    const matched = [];
    for (const card of cards) {
      const cat = card.dataset.category || "";
      const hay = (card.dataset.search || "").toLowerCase();
      const matchesCat = activeCategory === "alle" || cat === activeCategory;
      const matchesTopic =
        activeTopic === "alle" ||
        (TOPIC_PATTERNS[activeTopic] ? TOPIC_PATTERNS[activeTopic].test(hay) : hay.includes(activeTopic));
      const matchesQuery =
        tokens.length === 0 || tokens.every((tok) => hay.includes(tok));
      const show = matchesCat && matchesTopic && matchesQuery;
      if (show) {
        matched.push(card);
      } else {
        card.hidden = true;
      }
    }

    const visibleCount = matched.length;
    const shownCount = Math.min(visibleCount, visibleLimit);
    for (let i = 0; i < matched.length; i++) {
      matched[i].hidden = i >= visibleLimit;
    }

    if (loadMoreBar && loadMoreMeta && loadMoreBtn && showAllBtn) {
      const remaining = visibleCount - shownCount;
      if (remaining > 0) {
        loadMoreBar.hidden = false;
        loadMoreMeta.textContent = `${shownCount} von ${visibleCount} ${itemOf} sichtbar`;
        loadMoreBtn.textContent = `Weitere ${Math.min(pageSize, remaining)} laden`;
        showAllBtn.textContent = `Alle ${visibleCount} anzeigen`;
      } else {
        loadMoreBar.hidden = true;
      }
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

    if (updateUrl) {
      syncUrlState(rawQuery);
    }
  }

  function cancelDebounce() {
    if (searchDebounceTimer) {
      window.clearTimeout(searchDebounceTimer);
      searchDebounceTimer = null;
    }
  }

  for (const btn of filterButtons) {
    btn.addEventListener("click", () => {
      cancelDebounce();
      activeCategory = btn.dataset.filter || "alle";
      for (const other of filterButtons) {
        other.setAttribute("aria-pressed", String(other === btn));
      }
      applyFilter(true);
    });
  }

  for (const btn of topicButtons) {
    btn.addEventListener("click", () => {
      cancelDebounce();
      activeTopic = btn.dataset.topicFilter || "alle";
      for (const other of topicButtons) {
        other.setAttribute("aria-pressed", String(other === btn));
      }
      applyFilter(true);
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      if (clearBtn) {
        clearBtn.hidden = (searchInput.value || "").trim().length === 0;
      }
      cancelDebounce();
      searchDebounceTimer = window.setTimeout(() => {
        searchDebounceTimer = null;
        applyFilter(true);
      }, 80);
    });

    searchInput.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && searchInput.value.length > 0) {
        event.preventDefault();
        cancelDebounce();
        searchInput.value = "";
        applyFilter(true);
        searchInput.focus();
      }
    });
  }

  if (clearBtn && searchInput) {
    clearBtn.addEventListener("click", () => {
      cancelDebounce();
      searchInput.value = "";
      applyFilter(true);
      searchInput.focus();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      cancelDebounce();
      activeCategory = "alle";
      activeTopic = "alle";
      if (searchInput) searchInput.value = "";
      for (const btn of filterButtons) {
        btn.setAttribute("aria-pressed", String(btn.dataset.filter === "alle"));
      }
      for (const btn of topicButtons) {
        btn.setAttribute("aria-pressed", String(btn.dataset.topicFilter === "alle"));
      }
      applyFilter(true);
      searchInput?.focus();
    });
  }

  const restored = restoreUrlState();
  applyFilter(false, restored);
}

function initGlobalSearchShortcut() {
  const searchInput = document.getElementById("search-input");
  if (!searchInput) return;

  document.addEventListener("keydown", (event) => {
    if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
    const active = document.activeElement;
    if (
      active &&
      (active.tagName === "INPUT" ||
        active.tagName === "TEXTAREA" ||
        active.tagName === "SELECT" ||
        active.isContentEditable)
    ) {
      return;
    }
    event.preventDefault();
    searchInput.focus();
    if (typeof searchInput.select === "function") searchInput.select();
    searchInput.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

function initShareButton() {
  const btn = document.getElementById("share-btn");
  if (!btn) return;

  const labelEl = btn.querySelector(".header-share-btn__label") || btn.querySelector("span") || btn;
  const defaultLabel = (labelEl.textContent || "").trim() || "Teilen";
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
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(url);
        labelEl.textContent = "Link kopiert";
        btn.classList.add("is-copied");
        if (resetTimer) clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          labelEl.textContent = defaultLabel;
          btn.classList.remove("is-copied");
          resetTimer = null;
        }, 2000);
      } catch {
        // Zwischenablage nicht verfügbar
      }
    }
  });
}

function initScrollProgressFallback() {
  const bar = document.getElementById("scroll-progress");
  if (!bar) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (window.CSS && CSS.supports && CSS.supports("animation-timeline", "scroll()")) return;
  let scrollRaf = 0;
  const update = () => {
    scrollRaf = 0;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const pct = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    bar.style.transform = `scaleX(${pct})`;
  };
  const onScroll = () => {
    if (scrollRaf) return;
    scrollRaf = window.requestAnimationFrame(update);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  update();
}

function initImageResilience() {
  document.addEventListener(
    "error",
    (event) => {
      const img = event.target;
      if (!(img instanceof HTMLImageElement)) return;
      if (img.dataset.bhmRetried === "1") {
        img.classList.add("is-img-fallback");
        return;
      }
      img.dataset.bhmRetried = "1";
      const origSrc = img.getAttribute("src");
      if (!origSrc || origSrc.startsWith("data:")) {
        img.classList.add("is-img-fallback");
        return;
      }
      const sep = origSrc.includes("?") ? "&" : "?";
      window.setTimeout(() => {
        img.src = `${origSrc}${sep}retry=1`;
      }, 600);
    },
    true
  );
}

