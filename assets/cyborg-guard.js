/* CYBORG Guard (v1.0)
 * - HTTPS-Upgrade-Guard (sofortige Weiterleitung von http:// auf https://)
 * - Anti-Flash Cloak (verhindert Content-Leak während der regionalen Prüfung)
 * - Regionaler Zugriffsschutz: Österreich (Wien & Umgebung, Radius 65 km)
 * - Fail-Closed bei fehlgeschlagenen Geo-Abfragen (kein stilles Umgehen)
 * - Datensparsames lokales Zugriffs- & Sitzungs-Log (keine IP, keine Cookies)
 */
(function initCyborgGuard() {
  "use strict";

  const VIENNA_LAT = 48.2082;
  const VIENNA_LON = 16.3738;
  const MAX_DISTANCE_KM = 65;
  const CACHE_KEY = "cyborg_geo_v1";
  const CACHE_TTL_MS = 30 * 60 * 1000;
  const LOG_KEY = "cyborg_visit_log";
  const LOG_MAX_ENTRIES = 100;
  const API_TIMEOUT_MS = 2500;

  const VIENNA_AREA_FALLBACK_RE =
    /\b(wien|vienna|nieder[öo]sterreich|lower\s+austria|burgenland|m[öo]dling|schwechat|klosterneuburg|korneuburg|baden|tulln|g[äa]nserndorf|bruck|wiener\s+neustadt|st\.?\s*p[öo]lten|eisenstadt)\b/i;

  const GEO_ENDPOINTS = [
    {
      name: "geojs",
      url: "https://get.geojs.io/v1/ip/geo.json",
      parse(data) {
        if (!data || typeof data !== "object") return null;
        return {
          country_code: data.country_code,
          latitude: data.latitude,
          longitude: data.longitude,
          city: data.city,
          region: data.region,
        };
      },
    },
    {
      name: "ipwho",
      url: "https://ipwho.is/",
      parse(data) {
        if (!data || typeof data !== "object" || data.success === false) return null;
        return {
          country_code: data.country_code,
          latitude: data.latitude,
          longitude: data.longitude,
          city: data.city,
          region: data.region,
        };
      },
    },
    {
      name: "ipapi",
      url: "https://ipapi.co/json/",
      parse(data) {
        if (!data || typeof data !== "object" || data.error) return null;
        return {
          country_code: data.country_code,
          latitude: data.latitude,
          longitude: data.longitude,
          city: data.city,
          region: data.region,
        };
      },
    },
  ];

  function toRad(deg) {
    return (deg * Math.PI) / 180;
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  function sanitizeLabel(val, maxLen) {
    if (typeof val !== "string") return "";
    return val.replace(/[^\p{L}\p{N}\s.,\-/()]/gu, "").trim().slice(0, maxLen || 60);
  }

  function isLocalhost(hostname) {
    const h = String(hostname || "").toLowerCase();
    return h === "localhost" || h === "127.0.0.1" || h === "[::1]" || h === "::1";
  }

  function parseCoordinate(val) {
    if (val === null || val === undefined || val === "") return NaN;
    const n = Number(val);
    return Number.isFinite(n) ? n : NaN;
  }

  function evaluateGeoAccess(rawGeo) {
    if (!rawGeo || typeof rawGeo !== "object") {
      return {
        allowed: false,
        reason: "lookup_failed",
        countryCode: "UNBEKANNT",
        regionLabel: "Nicht ermittelbar",
        distanceKm: null,
      };
    }

    const countryCode = String(rawGeo.country_code || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z]/g, "")
      .slice(0, 4);
    const region = sanitizeLabel(rawGeo.region, 48);
    const city = sanitizeLabel(rawGeo.city, 48);
    const regionCode = countryCode
      ? region
        ? countryCode + " · " + region
        : countryCode
      : "UNBEKANNT";

    if (countryCode !== "AT") {
      return {
        allowed: false,
        reason: "outside_austria",
        countryCode: countryCode || "UNBEKANNT",
        regionLabel: regionCode,
        distanceKm: null,
      };
    }

    const lat = parseCoordinate(rawGeo.latitude);
    const lon = parseCoordinate(rawGeo.longitude);
    const hasCoords =
      Number.isFinite(lat) &&
      Number.isFinite(lon) &&
      Math.abs(lat) <= 90 &&
      Math.abs(lon) <= 180 &&
      !(lat === 0 && lon === 0);

    if (hasCoords) {
      const dist = Math.round(haversineKm(VIENNA_LAT, VIENNA_LON, lat, lon) * 10) / 10;
      if (dist <= MAX_DISTANCE_KM) {
        return {
          allowed: true,
          reason: "vienna_radius_ok",
          countryCode: "AT",
          regionLabel: regionCode,
          distanceKm: dist,
        };
      }
      return {
        allowed: false,
        reason: "outside_vienna_radius",
        countryCode: "AT",
        regionLabel: regionCode,
        distanceKm: dist,
      };
    }

    const combinedArea = (city + " " + region).trim();
    if (combinedArea && VIENNA_AREA_FALLBACK_RE.test(combinedArea)) {
      return {
        allowed: true,
        reason: "vienna_region_fallback_ok",
        countryCode: "AT",
        regionLabel: regionCode,
        distanceKm: null,
      };
    }

    return {
      allowed: false,
      reason: "outside_vienna_fallback",
      countryCode: "AT",
      regionLabel: regionCode,
      distanceKm: null,
    };
  }

  // Export pure logic for automated Node.js unit tests
  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      VIENNA_LAT,
      VIENNA_LON,
      MAX_DISTANCE_KM,
      haversineKm,
      evaluateGeoAccess,
      isLocalhost,
    };
  }

  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  // 1. HTTPS-Upgrade-Guard
  if (
    window.location.protocol === "http:" &&
    !isLocalhost(window.location.hostname)
  ) {
    window.location.replace(
      "https://" +
        window.location.host +
        window.location.pathname +
        window.location.search +
        window.location.hash
    );
    return;
  }

  const currentScript = document.currentScript;
  const privacyMode =
    (currentScript && currentScript.dataset && currentScript.dataset.cyborgMode === "privacy") ||
    /\/datenschutz(\/index\.html|\/)?$/i.test(window.location.pathname);

  const privacyHref =
    (currentScript && currentScript.dataset && currentScript.dataset.privacyHref) ||
    "/datenschutz/";

  function readSessionCache() {
    try {
      const raw = window.sessionStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.ts !== "number") return null;
      if (Date.now() - parsed.ts > CACHE_TTL_MS) {
        window.sessionStorage.removeItem(CACHE_KEY);
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }

  function writeSessionCache(result) {
    try {
      window.sessionStorage.setItem(
        CACHE_KEY,
        JSON.stringify({
          ts: Date.now(),
          allowed: Boolean(result.allowed),
          reason: result.reason,
          countryCode: result.countryCode,
          regionLabel: result.regionLabel,
          distanceKm: result.distanceKm,
        })
      );
    } catch {
      // sessionStorage blockiert – weiter ohne Cache
    }
  }

  function readVisitLog() {
    try {
      const raw = window.localStorage.getItem(LOG_KEY);
      if (!raw) {
        return {
          schema: "cyborg-visit-log-v1",
          totalVisits: 0,
          allowedCount: 0,
          blockedCount: 0,
          lastUpdated: null,
          entries: [],
        };
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.entries)) throw new Error("invalid");
      return parsed;
    } catch {
      return {
        schema: "cyborg-visit-log-v1",
        totalVisits: 0,
        allowedCount: 0,
        blockedCount: 0,
        lastUpdated: null,
        entries: [],
      };
    }
  }

  function recordVisit(status, regionCode) {
    try {
      const log = readVisitLog();
      const now = new Date().toISOString();
      log.totalVisits = (log.totalVisits || 0) + 1;
      if (status === "allowed") {
        log.allowedCount = (log.allowedCount || 0) + 1;
      } else {
        log.blockedCount = (log.blockedCount || 0) + 1;
      }
      log.lastUpdated = now;
      log.entries.unshift({
        ts: now,
        path: window.location.pathname || "/",
        status: status === "allowed" ? "allowed" : "blocked",
        region: String(regionCode || "UNBEKANNT").slice(0, 32),
      });
      if (log.entries.length > LOG_MAX_ENTRIES) {
        log.entries = log.entries.slice(0, LOG_MAX_ENTRIES);
      }
      window.localStorage.setItem(LOG_KEY, JSON.stringify(log));
    } catch {
      // localStorage nicht verfügbar
    }
  }

  function onDomReady(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn, { once: true });
    } else {
      fn();
    }
  }

  function renderPrivacyLogWidget() {
    const box = document.getElementById("cyborg-local-log-summary");
    if (!box) return;

    const refresh = () => {
      const log = readVisitLog();
      while (box.firstChild) box.removeChild(box.firstChild);

      const stats = document.createElement("p");
      stats.className = "privacy-log-box__stats";
      stats.textContent =
        "Gespeicherte lokale Sitzungsaufrufe in diesem Browser: " +
        log.totalVisits +
        " (freigegeben: " +
        log.allowedCount +
        ", blockiert: " +
        log.blockedCount +
        ").";
      box.appendChild(stats);

      if (log.entries.length > 0) {
        const list = document.createElement("ul");
        list.className = "privacy-log-box__list";
        log.entries.slice(0, 6).forEach((entry) => {
          const li = document.createElement("li");
          const dt = entry.ts ? entry.ts.replace("T", " ").slice(0, 19) + " UTC" : "";
          li.textContent =
            dt + " · " + entry.path + " · Status: " + entry.status + " · Region: " + entry.region;
          list.appendChild(li);
        });
        box.appendChild(list);
      }

      const actions = document.createElement("div");
      actions.className = "privacy-log-box__actions";

      const clearBtn = document.createElement("button");
      clearBtn.type = "button";
      clearBtn.id = "cyborg-clear-log-btn";
      clearBtn.className = "btn btn--ghost";
      clearBtn.textContent = "Lokales Browser-Protokoll & Standort-Cache löschen";
      clearBtn.addEventListener("click", () => {
        try {
          window.localStorage.removeItem(LOG_KEY);
          window.sessionStorage.removeItem(CACHE_KEY);
        } catch {
          // ignore
        }
        refresh();
      });
      actions.appendChild(clearBtn);
      box.appendChild(actions);
    };

    refresh();
  }

  function renderBlockedGate(result, isFailure) {
    onDomReady(() => {
      const existingMain = document.querySelector("main");
      const headerEl = document.querySelector("header.site-header");
      if (existingMain) existingMain.remove();

      const gate = document.createElement("main");
      gate.id = "cyborg-gate";
      gate.className = "cyborg-gate";
      gate.setAttribute("aria-labelledby", "cyborg-gate-title");

      const card = document.createElement("section");
      card.className = "cyborg-gate__card";

      const kicker = document.createElement("p");
      kicker.className = "cyborg-gate__kicker";
      kicker.textContent = "CYBORG · Regionaler Zugriffsschutz";

      const title = document.createElement("h1");
      title.id = "cyborg-gate-title";
      title.className = "cyborg-gate__title";
      title.textContent = isFailure
        ? "Standortprüfung derzeit nicht möglich"
        : "Regionaler Zugriffsschutz aktiv";

      const lead = document.createElement("p");
      lead.className = "cyborg-gate__lead";
      if (isFailure) {
        lead.textContent =
          "Diese digitale Ausstellung ist ausschließlich für Besucher:innen in Wien und Umgebung (Österreich) freigeschaltet. Die automatische Standortprüfung konnte aktuell nicht abgeschlossen werden (z. B. fehlende Internetverbindung oder blockierte Sicherheitsabfrage).";
      } else {
        lead.textContent =
          "Diese digitale Ausstellung ist aktuell ausschließlich für Besucher:innen in Wien und Umgebung (Österreich) freigeschaltet.";
      }

      const meta = document.createElement("p");
      meta.className = "cyborg-gate__meta";
      if (isFailure) {
        meta.textContent = "Status: Standortprüfung fehlgeschlagen (Fail-Closed-Schutz aktiv)";
      } else {
        const distInfo =
          result.countryCode === "AT" && typeof result.distanceKm === "number"
            ? " (außerhalb des 65-km-Radius um Wien)"
            : "";
        meta.textContent = "Erkannte Region: " + (result.regionLabel || result.countryCode) + distInfo;
      }

      const hint = document.createElement("p");
      hint.className = "cyborg-gate__lead";
      hint.textContent =
        "Falls du dich in Wien oder Umgebung befindest und ein VPN oder einen Inhaltsblocker nutzt, deaktiviere diesen kurzzeitig und prüfe deinen Standort erneut.";

      const actions = document.createElement("div");
      actions.className = "cyborg-gate__actions";

      const retryBtn = document.createElement("button");
      retryBtn.type = "button";
      retryBtn.className = "btn btn--primary";
      retryBtn.textContent = "Standort erneut prüfen";
      retryBtn.addEventListener("click", () => {
        try {
          window.sessionStorage.removeItem(CACHE_KEY);
        } catch {
          // ignore
        }
        window.location.reload();
      });

      const privacyLink = document.createElement("a");
      privacyLink.className = "btn btn--ghost";
      privacyLink.href = privacyHref;
      privacyLink.textContent = "Datenschutz & Sicherheit";

      actions.appendChild(retryBtn);
      actions.appendChild(privacyLink);

      card.appendChild(kicker);
      card.appendChild(title);
      card.appendChild(lead);
      card.appendChild(meta);
      card.appendChild(hint);
      card.appendChild(actions);
      gate.appendChild(card);

      if (headerEl && headerEl.parentNode) {
        headerEl.insertAdjacentElement("afterend", gate);
      } else {
        document.body.prepend(gate);
      }

      document.documentElement.classList.remove("cyborg-checking");
      document.documentElement.classList.add("cyborg-blocked");
    });
  }

  async function fetchEndpointWithAbort(api, controller, timeoutMs) {
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const resp = await fetch(api.url, {
        method: "GET",
        mode: "cors",
        cache: "no-store",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        signal: controller.signal,
      });
      if (!resp.ok) {
        throw new Error("http_" + resp.status);
      }
      const raw = await resp.json();
      const normalized = api.parse(raw);
      if (!normalized || !normalized.country_code) {
        throw new Error("invalid_payload");
      }
      return evaluateGeoAccess(normalized);
    } finally {
      clearTimeout(timer);
    }
  }

  function raceAny(promises) {
    if (typeof Promise.any === "function") {
      return Promise.any(promises);
    }
    return new Promise((resolve, reject) => {
      let pending = promises.length;
      if (!pending) {
        reject(new Error("no_endpoints"));
        return;
      }
      const errors = [];
      promises.forEach((p, idx) => {
        Promise.resolve(p).then(resolve, (err) => {
          errors[idx] = err;
          pending -= 1;
          if (pending === 0) reject(errors);
        });
      });
    });
  }

  async function resolveGeoFromApis() {
    const controllers = GEO_ENDPOINTS.map(() =>
      typeof AbortController !== "undefined" ? new AbortController() : { signal: undefined, abort() {} }
    );
    const tasks = GEO_ENDPOINTS.map((api, idx) =>
      fetchEndpointWithAbort(api, controllers[idx], API_TIMEOUT_MS).then((res) => {
        controllers.forEach((ctrl, j) => {
          if (j !== idx) {
            try {
              ctrl.abort();
            } catch {
              // Abort ignorieren
            }
          }
        });
        return res;
      })
    );
    try {
      return await raceAny(tasks);
    } catch {
      return null;
    } finally {
      controllers.forEach((ctrl) => {
        try {
          ctrl.abort();
        } catch {
          // Abort ignorieren
        }
      });
    }
  }

  // Datenschutzseite bleibt DSGVO-konform immer lesbar (ohne Geo-Sperre)
  if (privacyMode) {
    recordVisit("allowed", "DATENSCHUTZ");
    onDomReady(renderPrivacyLogWidget);
    return;
  }

  // Lokaler Testmodus (localhost / 127.0.0.1)
  if (isLocalhost(window.location.hostname)) {
    recordVisit("allowed", "LOCALHOST");
    return;
  }

  // 30-Minuten-Session-Cache prüfen (keine Cookies, keine Klartext-IP)
  const cached = readSessionCache();
  if (cached) {
    if (cached.allowed) {
      recordVisit("allowed", cached.countryCode || "AT");
      return;
    }
    document.documentElement.classList.add("cyborg-checking");
    recordVisit("blocked", cached.countryCode || "UNBEKANNT");
    renderBlockedGate(cached, cached.reason === "lookup_failed");
    return;
  }

  // Anti-Flash Cloak sofort aktivieren bis Geo-Prüfung abgeschlossen ist
  document.documentElement.classList.add("cyborg-checking");

  function handleGeoFailure() {
    // Fail-Closed: keine stille Umgehung bei Offline/Adblocker!
    const failResult = {
      allowed: false,
      reason: "lookup_failed",
      countryCode: "UNBEKANNT",
      regionLabel: "Nicht ermittelbar",
      distanceKm: null,
    };
    recordVisit("blocked", "LOOKUP-FEHLER");
    renderBlockedGate(failResult, true);
  }

  resolveGeoFromApis()
    .then((result) => {
      if (!result) {
        handleGeoFailure();
        return;
      }

      writeSessionCache(result);
      if (result.allowed) {
        recordVisit("allowed", result.regionLabel || result.countryCode);
        document.documentElement.classList.remove("cyborg-checking");
        return;
      }

      recordVisit("blocked", result.countryCode || "UNBEKANNT");
      renderBlockedGate(result, false);
    })
    .catch(() => {
      handleGeoFailure();
    });
})();
