/* Interaktive Verbesserungen (Progressive Enhancement):
   - 3-Streifen-Menü & animierter Navigation-Drawer (<dialog> + Swipe-to-Dismiss)
   - Live-Suche & Kategoriefilter auf Übersichtsseiten
   - Teilen-Button (Web Share API / Zwischenablage)
*/

document.addEventListener("DOMContentLoaded", () => {
  initNavDrawer();
  initActiveNavCentering();
  initOverviewFilters();
  initShareButton();
  initScrollProgressFallback();
  initPrintButton();
});

function initNavDrawer() {
  const drawer = document.getElementById("nav-drawer");
  const openBtn = document.getElementById("nav-drawer-open");
  const closeBtn = document.getElementById("nav-drawer-close");
  if (!drawer || !openBtn) return;

  const scroller = drawer.querySelector(".nav-drawer__scroller");
  const sheet = drawer.querySelector(".nav-drawer__sheet");
  if (!scroller || !sheet) return;

  const prefersReducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const supportsScrollTimeline = CSS.supports("animation-timeline", "scroll()");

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
    if (drawer.open) return;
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
        scroller.scrollTo({ left: 0, behavior: "smooth" });
      });
    });
  }

  function closeDrawer() {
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
    window.setTimeout(() => {
      if (drawer.open && !drawer.classList.contains("is-open")) {
        drawer.close();
      }
    }, 420);
  }

  openBtn.addEventListener("click", () => {
    if (drawer.open) {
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
      setExpanded(false);
      return;
    }
    event.preventDefault();
    closeDrawer();
  });

  drawer.addEventListener("close", () => {
    setExpanded(false);
    drawer.style.removeProperty("--drawer-backdrop");
  });

  // IntersectionObserver erkennt, wenn der Drawer per Swipe oder Close komplett aus dem Viewport ist
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (drawer.open && !entry.isIntersecting) {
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

  const syncFade = () => {
    const maxScroll = nav.scrollWidth - nav.clientWidth;
    if (maxScroll <= 4) {
      nav.classList.remove("has-scroll-left", "has-scroll-right");
      return;
    }
    nav.classList.toggle("has-scroll-left", nav.scrollLeft > 8);
    nav.classList.toggle("has-scroll-right", nav.scrollLeft < maxScroll - 8);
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
  window.addEventListener("resize", syncFade, { passive: true });
}

function initPrintButton() {
  const btn = document.getElementById("print-btn");
  if (btn) btn.addEventListener("click", () => window.print());
}

function initOverviewFilters() {
  const searchInput = document.getElementById("search-input");
  const clearBtn = document.getElementById("search-clear-btn");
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
    const rawQuery = (searchInput?.value || "").trim();
    if (clearBtn) {
      clearBtn.hidden = rawQuery.length === 0;
    }
    const tokens = rawQuery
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

  if (clearBtn && searchInput) {
    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      applyFilter();
      searchInput.focus();
    });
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


function initScrollProgressFallback() {
  const bar = document.getElementById("scroll-progress");
  if (!bar) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (window.CSS && CSS.supports && CSS.supports("animation-timeline", "scroll()")) return;
  const update = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const pct = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    bar.style.transform = `scaleX(${pct})`;
  };
  window.addEventListener("scroll", update, { passive: true });
  update();
}
