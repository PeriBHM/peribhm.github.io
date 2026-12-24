/**
 * CYBORG v2.0 – HTTPS & Datenschutz-Wächter (DSGVO-konform, 0 Cookies, 0 Tracking)
 * - Erzwingt HTTPS außerhalb lokaler Entwicklungsserver (localhost / 127.0.0.1 / ::1)
 * - Weltweit frei zugänglich: kein standortbezogenes Geo-IP-Gate, 0 externe API-Abfragen
 * - Entfernt eventuelle alte Sitzungs-Einträge (cyborg_geo_v1) rückstandsfrei
 * - Freiwilliges, rein lokales Browser-Verlaufsprotokoll für /datenschutz/ (ohne IP/Standort)
 */
(function () {
  "use strict";

  const LEGACY_GEO_CACHE_KEY = "cyborg_geo_v1";
  const LOG_KEY = "cyborg_visit_log";
  const MAX_LOG_ENTRIES = 25;

  function isLocalhost(hostname) {
    const host = String(hostname || "").toLowerCase();
    return (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "[::1]" ||
      host === "::1" ||
      host.endsWith(".local")
    );
  }

  // Node/Test-Export für automatisierte Prüfungen
  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      isLocalhost,
      LOG_KEY,
      MAX_LOG_ENTRIES,
    };
  }

  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  // 1. HTTPS-Upgrade-Guard (außerhalb localhost / file:)
  try {
    if (
      window.location.protocol === "http:" &&
      !isLocalhost(window.location.hostname)
    ) {
      const target =
        "https://" +
        window.location.host +
        window.location.pathname +
        window.location.search +
        window.location.hash;
      window.location.replace(target);
      return;
    }
  } catch (_) {
    // Ignore restricted location access
  }

  // 2. Eventuelle Altlasten aus früherem Geo-IP-Session-Cache entfernen
  try {
    sessionStorage.removeItem(LEGACY_GEO_CACHE_KEY);
  } catch (_) {
    // Ignore storage restrictions
  }

  // 3. Rein lokales Browser-Protokoll (verlässt niemals das Gerät; keine IP, kein Standort)
  function readVisitLog() {
    try {
      const raw = localStorage.getItem(LOG_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function recordVisit() {
    try {
      const list = readVisitLog();
      list.unshift({
        ts: new Date().toISOString(),
        path: window.location.pathname || "/",
      });
      if (list.length > MAX_LOG_ENTRIES) {
        list.length = MAX_LOG_ENTRIES;
      }
      localStorage.setItem(LOG_KEY, JSON.stringify(list));
    } catch (_) {
      // Ignore storage restrictions
    }
  }

  function clearVisitLog() {
    try {
      localStorage.removeItem(LOG_KEY);
      sessionStorage.removeItem(LEGACY_GEO_CACHE_KEY);
    } catch (_) {
      // Ignore
    }
  }

  function clearChildren(node) {
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  // 4. Datenschutz-Seite (/datenschutz/): lokales Browser-Protokoll-Widget rendern
  function renderPrivacyLogWidget() {
    const container = document.getElementById("cyborg-local-log-summary");
    if (!container) return;

    const entries = readVisitLog();
    clearChildren(container);

    const stats = document.createElement("p");
    stats.className = "privacy-log-box__stats";

    if (entries.length === 0) {
      stats.textContent =
        "Aktuell sind keine lokalen Einträge in diesem Browser gespeichert.";
      container.appendChild(stats);
      return;
    }

    stats.textContent =
      "Lokale Einträge in diesem Browser: " +
      entries.length +
      " (maximal " +
      MAX_LOG_ENTRIES +
      ", rein lokal – keine IP, kein Standort).";
    container.appendChild(stats);

    const list = document.createElement("ul");
    list.className = "privacy-log-box__list";

    entries.slice(0, 10).forEach(function (entry) {
      const li = document.createElement("li");
      const ts = String(entry.ts || "").replace("T", " ").slice(0, 19) + " UTC";
      const pathStr = String(entry.path || "/");
      li.textContent = ts + " · " + pathStr + " · HTTPS OK";
      list.appendChild(li);
    });

    container.appendChild(list);

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "btn btn--ghost";
    clearBtn.textContent = "Lokales Browser-Protokoll löschen";
    clearBtn.addEventListener("click", function () {
      clearVisitLog();
      renderPrivacyLogWidget();
    });
    container.appendChild(clearBtn);
  }

  recordVisit();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderPrivacyLogWidget, {
      once: true,
    });
  } else {
    renderPrivacyLogWidget();
  }
})();
