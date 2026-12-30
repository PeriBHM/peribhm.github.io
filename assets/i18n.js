/* Mehrsprachigkeit (18 Sprachen, Wien-Fokus) – 100 % lokal (assets/i18n/*.json), 0 Tracker, CSP-sicher.
   Nutzt gestochen scharfe Inline-SVG-Flaggen (funktioniert auf Windows, macOS, iOS & Android!).
   Unterstützt: DE, EN, TR, UK, RU, CE (Tschetschenisch), FA (Persisch, RTL), AR (Syrisch/Arabisch, RTL),
   ZH, SR, HR, BS, PL, RO, HU, SQ, FR, ES.
*/
(function initBhmI18n() {
  "use strict";

  const STORAGE_KEY = "bhm_lang";
  const SVG_NS = "http://www.w3.org/2000/svg";

  const LANGUAGES = [
    { code: "de", native: "Deutsch", short: "DE", dir: "ltr" },
    { code: "en", native: "English", short: "EN", dir: "ltr" },
    { code: "tr", native: "Türkçe", short: "TR", dir: "ltr" },
    { code: "uk", native: "Українська", short: "UK", dir: "ltr" },
    { code: "ru", native: "Русский", short: "RU", dir: "ltr" },
    { code: "ce", native: "Нохчийн мотт", short: "CE", dir: "ltr" },
    { code: "fa", native: "فارسی", short: "FA", dir: "rtl" },
    { code: "ar", native: "العربية (سوريا)", short: "AR", dir: "rtl" },
    { code: "zh", native: "中文", short: "ZH", dir: "ltr" },
    { code: "sr", native: "Српски", short: "SR", dir: "ltr" },
    { code: "hr", native: "Hrvatski", short: "HR", dir: "ltr" },
    { code: "bs", native: "Bosanski", short: "BS", dir: "ltr" },
    { code: "pl", native: "Polski", short: "PL", dir: "ltr" },
    { code: "ro", native: "Română", short: "RO", dir: "ltr" },
    { code: "hu", native: "Magyar", short: "HU", dir: "ltr" },
    { code: "sq", native: "Shqip", short: "SQ", dir: "ltr" },
    { code: "fr", native: "Français", short: "FR", dir: "ltr" },
    { code: "es", native: "Español", short: "ES", dir: "ltr" },
  ];

  const LANG_MAP = new Map(LANGUAGES.map((l) => [l.code, l]));
  const origTextMap = new WeakMap();
  const origAttrMap = new WeakMap();
  const dictCache = new Map();
  let currentLang = "de";
  let observer = null;
  let applying = false;

  /* ---------- Gestochen scharfe Inline-SVG-Flaggen (24x16, Windows/Mac/Mobile 100 % identisch) ---------- */
  function sEl(tag, attrs) {
    const n = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
    return n;
  }

  function makeFlagSvg(code) {
    const svg = sEl("svg", {
      class: "lang-flag-svg",
      viewBox: "0 0 24 16",
      width: "24",
      height: "16",
      "aria-hidden": "true",
      focusable: "false",
    });
    const add = (tag, attrs) => svg.appendChild(sEl(tag, attrs));
    const rect = (x, y, w, h, fill) => add("rect", { x, y, width: w, height: h, fill });

    switch (code) {
      case "de": // Österreich (Rot-Weiß-Rot)
        rect(0, 0, 24, 5.34, "#ED2939");
        rect(0, 5.34, 24, 5.33, "#FFFFFF");
        rect(0, 10.67, 24, 5.33, "#ED2939");
        break;
      case "en": // UK Union Jack
        rect(0, 0, 24, 16, "#012169");
        add("path", { d: "M0,0 L24,16 M24,0 L0,16", stroke: "#FFFFFF", "stroke-width": 3.2 });
        add("path", { d: "M0,0 L24,16 M24,0 L0,16", stroke: "#C8102E", "stroke-width": 1.6 });
        add("path", { d: "M12,0 V16 M0,8 H24", stroke: "#FFFFFF", "stroke-width": 5 });
        add("path", { d: "M12,0 V16 M0,8 H24", stroke: "#C8102E", "stroke-width": 2.8 });
        break;
      case "tr": // Türkei
        rect(0, 0, 24, 16, "#E30A17");
        add("circle", { cx: 10, cy: 8, r: 4, fill: "#FFFFFF" });
        add("circle", { cx: 11.2, cy: 8, r: 3.2, fill: "#E30A17" });
        add("polygon", { points: "14.5,6.2 15.1,7.6 16.6,7.7 15.4,8.6 15.8,10 14.5,9.1 13.2,10 13.6,8.6 12.4,7.7 13.9,7.6", fill: "#FFFFFF" });
        break;
      case "uk": // Ukraine
        rect(0, 0, 24, 8, "#005BBB");
        rect(0, 8, 24, 8, "#FFD500");
        break;
      case "ru": // Russland
        rect(0, 0, 24, 5.34, "#FFFFFF");
        rect(0, 5.34, 24, 5.33, "#0039A6");
        rect(0, 10.67, 24, 5.33, "#D52B1E");
        break;
      case "ce": // Tschetschenisch (Grün-Weiß-Rot + goldener Ornamentstreifen links)
        rect(0, 0, 24, 9.6, "#2B7338");
        rect(0, 9.6, 24, 1.8, "#FFFFFF");
        rect(0, 11.4, 24, 4.6, "#D52B1E");
        rect(0, 0, 3.6, 16, "#FFFFFF");
        add("path", { d: "M1.8,1.5 V14.5", stroke: "#D4AF37", "stroke-width": 1.6, "stroke-dasharray": "2 1.2" });
        break;
      case "fa": // Iran / Persisch
        rect(0, 0, 24, 5.34, "#239F40");
        rect(0, 5.34, 24, 5.33, "#FFFFFF");
        rect(0, 10.67, 24, 5.33, "#DA0000");
        add("circle", { cx: 12, cy: 8, r: 1.7, fill: "#DA0000" });
        break;
      case "ar": // Syrien (Grün-Weiß-Schwarz + 3 rote Sterne)
        rect(0, 0, 24, 5.34, "#007A3D");
        rect(0, 5.34, 24, 5.33, "#FFFFFF");
        rect(0, 10.67, 24, 5.33, "#111111");
        add("circle", { cx: 7.5, cy: 8, r: 1.25, fill: "#CE1126" });
        add("circle", { cx: 12, cy: 8, r: 1.25, fill: "#CE1126" });
        add("circle", { cx: 16.5, cy: 8, r: 1.25, fill: "#CE1126" });
        break;
      case "zh": // China
        rect(0, 0, 24, 16, "#DE2910");
        add("polygon", { points: "5.2,3 5.9,5.1 8.1,5.1 6.3,6.4 7,8.5 5.2,7.2 3.4,8.5 4.1,6.4 2.3,5.1 4.5,5.1", fill: "#FFDE00" });
        add("circle", { cx: 9.8, cy: 3.2, r: 0.75, fill: "#FFDE00" });
        add("circle", { cx: 10.8, cy: 5.2, r: 0.75, fill: "#FFDE00" });
        add("circle", { cx: 10.6, cy: 7.4, r: 0.75, fill: "#FFDE00" });
        add("circle", { cx: 9.5, cy: 9.2, r: 0.75, fill: "#FFDE00" });
        break;
      case "sr": // Serbien
        rect(0, 0, 24, 5.34, "#C6363C");
        rect(0, 5.34, 24, 5.33, "#0C4076");
        rect(0, 10.67, 24, 5.33, "#FFFFFF");
        rect(6.5, 4.5, 3.4, 5.2, "#E5B543");
        break;
      case "hr": // Kroatien
        rect(0, 0, 24, 5.34, "#FF0000");
        rect(0, 5.34, 24, 5.33, "#FFFFFF");
        rect(0, 10.67, 24, 5.33, "#171796");
        rect(9.8, 5, 4.4, 5.2, "#FF0000");
        rect(11.2, 6.2, 1.6, 1.6, "#FFFFFF");
        rect(11.2, 8.2, 1.6, 1.6, "#FFFFFF");
        break;
      case "bs": // Bosnien & Herzegowina
        rect(0, 0, 24, 16, "#002395");
        add("polygon", { points: "7,0 19,0 19,16", fill: "#FECB00" });
        add("circle", { cx: 6.2, cy: 2.5, r: 0.85, fill: "#FFFFFF" });
        add("circle", { cx: 8.6, cy: 5.5, r: 0.85, fill: "#FFFFFF" });
        add("circle", { cx: 11, cy: 8.5, r: 0.85, fill: "#FFFFFF" });
        add("circle", { cx: 13.4, cy: 11.5, r: 0.85, fill: "#FFFFFF" });
        add("circle", { cx: 15.8, cy: 14.2, r: 0.85, fill: "#FFFFFF" });
        break;
      case "pl": // Polen
        rect(0, 0, 24, 8, "#FFFFFF");
        rect(0, 8, 24, 8, "#DC143C");
        break;
      case "ro": // Rumänien
        rect(0, 0, 8, 16, "#002B7F");
        rect(8, 0, 8, 16, "#FCD116");
        rect(16, 0, 8, 16, "#CE1126");
        break;
      case "hu": // Ungarn
        rect(0, 0, 24, 5.34, "#CD2A3E");
        rect(0, 5.34, 24, 5.33, "#FFFFFF");
        rect(0, 10.67, 24, 5.33, "#436F4D");
        break;
      case "sq": // Albanien
        rect(0, 0, 24, 16, "#E41E20");
        add("path", { d: "M12,4 L9,6.5 L7.5,5.5 L8.8,8.5 L7.5,10.5 L10.2,10 L12,12.5 L13.8,10 L16.5,10.5 L15.2,8.5 L16.5,5.5 L15,6.5 Z", fill: "#111111" });
        break;
      case "fr": // Frankreich
        rect(0, 0, 8, 16, "#0055A4");
        rect(8, 0, 8, 16, "#FFFFFF");
        rect(16, 0, 8, 16, "#EF4135");
        break;
      case "es": // Spanien
        rect(0, 0, 24, 4, "#AA151B");
        rect(0, 4, 24, 8, "#F1BF00");
        rect(0, 12, 24, 4, "#AA151B");
        rect(6, 5.6, 3.2, 4.4, "#AA151B");
        break;
      default:
        rect(0, 0, 24, 16, "#1E5650");
    }
    return svg;
  }

  function getAssetsBase() {
    const sc = document.querySelector('script[src*="i18n.js"]');
    if (sc) {
      const src = sc.getAttribute("src") || "";
      const idx = src.indexOf("i18n.js");
      if (idx >= 0) return src.slice(0, idx);
    }
    const css = document.querySelector('link[href*="style.css"]');
    if (css) {
      const href = css.getAttribute("href") || "";
      const idx = href.indexOf("style.css");
      if (idx >= 0) return href.slice(0, idx);
    }
    return "assets/";
  }

  function normKey(str) {
    return String(str || "").replace(/\s+/g, " ").trim();
  }

  function getSavedLang() {
    try {
      const urlLang = new URLSearchParams(window.location.search).get("lang");
      if (urlLang && LANG_MAP.has(urlLang.toLowerCase())) {
        const clean = urlLang.toLowerCase();
        window.localStorage.setItem(STORAGE_KEY, clean);
        return clean;
      }
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && LANG_MAP.has(saved)) return saved;
    } catch {
      // ignore storage restrictions
    }
    return "de";
  }

  async function loadDict(lang) {
    if (lang === "de") return {};
    if (dictCache.has(lang)) return dictCache.get(lang);
    const base = getAssetsBase();
    try {
      const res = await fetch(`${base}i18n/${lang}.json?v=20261229b`);
      if (!res.ok) return {};
      const data = await res.json();
      dictCache.set(lang, data || {});
      return data || {};
    } catch {
      return {};
    }
  }

  function lookup(dict, raw) {
    const key = normKey(raw);
    if (!key) return null;
    // Niemals reine 2-Buchstaben-Kürzel (Monogramme / Ländercodes wie AT, DE, US, NA, ML) übersetzen!
    if (/^[A-ZÄÖÜ]{2}$/.test(key)) return null;
    if (Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
    return null;
  }

  function preserveSpacing(raw, translated) {
    const lead = (raw.match(/^\s*/) || [""])[0];
    const trail = (raw.match(/\s*$/) || [""])[0];
    return lead + translated + trail;
  }

  function translateTree(root, dict, lang) {
    if (!root) return;
    applying = true;
    try {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          const parent = node.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          const tag = parent.tagName;
          if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT" || tag === "CODE" || tag === "PRE") {
            return NodeFilter.FILTER_REJECT;
          }
          if (parent.closest(".lang-switcher, [data-audio-lang], .jz-monogram-seal")) {
            return NodeFilter.FILTER_REJECT;
          }
          const txt = node.nodeValue || "";
          if (!txt.trim()) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        },
      });

      const nodes = [];
      let n;
      while ((n = walker.nextNode())) nodes.push(n);

      for (const tn of nodes) {
        if (!origTextMap.has(tn)) {
          origTextMap.set(tn, tn.nodeValue);
        }
        const orig = origTextMap.get(tn);
        if (lang === "de") {
          if (tn.nodeValue !== orig) tn.nodeValue = orig;
        } else {
          const hit = lookup(dict, orig);
          if (hit) {
            const nextVal = preserveSpacing(orig, hit);
            if (tn.nodeValue !== nextVal) tn.nodeValue = nextVal;
          } else if (tn.nodeValue !== orig) {
            tn.nodeValue = orig;
          }
        }
      }

      const els = root.querySelectorAll
        ? root.querySelectorAll("[placeholder], [title], [aria-label]")
        : [];
      for (const el of els) {
        if (el.closest(".lang-switcher, [data-audio-lang]")) continue;
        let saved = origAttrMap.get(el);
        if (!saved) {
          saved = {};
          for (const attr of ["placeholder", "title", "aria-label"]) {
            if (el.hasAttribute(attr)) saved[attr] = el.getAttribute(attr);
          }
          origAttrMap.set(el, saved);
        }
        for (const [attr, origVal] of Object.entries(saved)) {
          if (lang === "de") {
            if (el.getAttribute(attr) !== origVal) el.setAttribute(attr, origVal);
          } else {
            const hit = lookup(dict, origVal);
            el.setAttribute(attr, hit || origVal);
          }
        }
      }
    } finally {
      applying = false;
    }
  }

  function syncTourVideoLang(lang) {
    const targetAudio = lang === "de" ? "de" : "en";
    const btn = document.querySelector(`.tl-audio__pill[data-audio-lang="${targetAudio}"]`);
    if (btn && btn.getAttribute("aria-pressed") !== "true") {
      btn.click();
    }
  }

  function updateSwitcherUI(lang) {
    const info = LANG_MAP.get(lang) || LANGUAGES[0];
    document.querySelectorAll(".lang-switcher__btn").forEach((btn) => {
      const flagSlot = btn.querySelector(".lang-switcher__flag");
      const codeEl = btn.querySelector(".lang-switcher__code");
      if (flagSlot) flagSlot.replaceChildren(makeFlagSvg(info.code));
      if (codeEl) codeEl.textContent = info.short;
      btn.setAttribute("aria-label", `Sprache / Language: ${info.native}`);
    });
    document.querySelectorAll(".lang-switcher__item").forEach((item) => {
      const isActive = item.getAttribute("data-lang") === lang;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-checked", String(isActive));
    });
  }

  async function applyLanguage(lang, persist = true) {
    const info = LANG_MAP.get(lang) || LANGUAGES[0];
    currentLang = info.code;

    document.documentElement.lang = info.code === "de" ? "de-AT" : info.code;
    document.documentElement.dir = info.dir;
    document.body.classList.toggle("is-rtl", info.dir === "rtl");

    if (persist) {
      try { window.localStorage.setItem(STORAGE_KEY, info.code); } catch { /* ignore */ }
    }

    updateSwitcherUI(info.code);
    const dict = await loadDict(info.code);
    translateTree(document.body, dict, info.code);

    if (!document.documentElement.dataset.origTitle) {
      document.documentElement.dataset.origTitle = document.title;
    }
    const origTitle = document.documentElement.dataset.origTitle;
    if (info.code === "de") {
      document.title = origTitle;
    } else {
      const tHit = lookup(dict, origTitle);
      if (tHit) document.title = tHit;
    }

    if (info.code === "en" || info.code === "de") {
      syncTourVideoLang(info.code);
    }

    if (!observer && "MutationObserver" in window) {
      let mutTimer = null;
      observer = new MutationObserver(() => {
        if (applying || currentLang === "de") return;
        if (mutTimer) window.clearTimeout(mutTimer);
        mutTimer = window.setTimeout(async () => {
          const d = await loadDict(currentLang);
          translateTree(document.body, d, currentLang);
        }, 60);
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }

  function buildSwitcher() {
    const wrap = document.createElement("div");
    wrap.className = "lang-switcher";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lang-switcher__btn";
    btn.setAttribute("aria-haspopup", "menu");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", "Sprache wählen / Choose language");

    const flagSpan = document.createElement("span");
    flagSpan.className = "lang-switcher__flag";
    flagSpan.setAttribute("aria-hidden", "true");
    flagSpan.appendChild(makeFlagSvg("de"));

    const codeSpan = document.createElement("span");
    codeSpan.className = "lang-switcher__code";
    codeSpan.textContent = "DE";

    const caretSpan = document.createElement("span");
    caretSpan.className = "lang-switcher__caret";
    caretSpan.setAttribute("aria-hidden", "true");
    caretSpan.textContent = "▾";

    btn.append(flagSpan, codeSpan, caretSpan);

    const menu = document.createElement("div");
    menu.className = "lang-switcher__menu";
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", "Sprachen / Languages");
    menu.hidden = true;

    for (const l of LANGUAGES) {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "lang-switcher__item";
      item.setAttribute("role", "menuitemradio");
      item.setAttribute("data-lang", l.code);
      item.setAttribute("aria-checked", String(l.code === "de"));
      if (l.dir === "rtl") item.setAttribute("dir", "rtl");

      const f = document.createElement("span");
      f.className = "lang-switcher__item-flag";
      f.setAttribute("aria-hidden", "true");
      f.appendChild(makeFlagSvg(l.code));

      const label = document.createElement("span");
      label.className = "lang-switcher__item-name";
      label.textContent = l.native;

      item.append(f, label);
      item.addEventListener("click", () => {
        menu.hidden = true;
        btn.setAttribute("aria-expanded", "false");
        applyLanguage(l.code, true);
      });
      menu.append(item);
    }

    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const willOpen = menu.hidden;
      menu.hidden = !willOpen;
      btn.setAttribute("aria-expanded", String(willOpen));
    });

    document.addEventListener("click", (ev) => {
      if (!menu.hidden && !wrap.contains(ev.target)) {
        menu.hidden = true;
        btn.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && !menu.hidden) {
        menu.hidden = true;
        btn.setAttribute("aria-expanded", "false");
        btn.focus();
      }
    });

    wrap.append(btn, menu);
    return wrap;
  }

  function mountSwitcher() {
    const switcher = buildSwitcher();
    const menuBtn = document.getElementById("nav-drawer-open");
    if (menuBtn && menuBtn.parentElement) {
      menuBtn.parentElement.insertBefore(switcher, menuBtn);
      return;
    }
    const headerActions = document.querySelector(".header-controls") || document.querySelector(".site-header__actions") || document.querySelector(".site-header__inner");
    if (headerActions) {
      headerActions.append(switcher);
      return;
    }
    const taBar = document.querySelector(".ta-appbar");
    if (taBar) {
      const lastChild = taBar.lastElementChild;
      if (lastChild && lastChild.tagName === "SPAN" && !lastChild.textContent.trim()) {
        taBar.replaceChild(switcher, lastChild);
      } else {
        taBar.append(switcher);
      }
      return;
    }
    const qaBar = document.querySelector(".qa-appbar");
    if (qaBar) {
      const soundBtn = document.getElementById("qa-sound");
      if (soundBtn && soundBtn.parentElement === qaBar) {
        qaBar.insertBefore(switcher, soundBtn);
      } else {
        qaBar.append(switcher);
      }
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    mountSwitcher();
    const initial = getSavedLang();
    if (initial !== "de") {
      applyLanguage(initial, false);
    } else {
      updateSwitcherUI("de");
    }
  });
})();
