/* Mehrsprachigkeit (18 Sprachen, Wien-Fokus) – 100 % lokal (assets/i18n/*.json), 0 Tracker, CSP-sicher.
   Unterstützt: DE, EN, TR, UK, RU, CE (Tschetschenisch), FA (Persisch, RTL), AR (Syrisch/Arabisch, RTL),
   ZH, SR, HR, BS, PL, RO, HU, SQ, FR, ES.
*/
(function initBhmI18n() {
  "use strict";

  const STORAGE_KEY = "bhm_lang";

  const LANGUAGES = [
    { code: "de", flag: "🇦🇹", native: "Deutsch", short: "DE", dir: "ltr" },
    { code: "en", flag: "🇬🇧", native: "English", short: "EN", dir: "ltr" },
    { code: "tr", flag: "🇹🇷", native: "Türkçe", short: "TR", dir: "ltr" },
    { code: "uk", flag: "🇺🇦", native: "Українська", short: "UK", dir: "ltr" },
    { code: "ru", flag: "🇷🇺", native: "Русский", short: "RU", dir: "ltr" },
    { code: "ce", flag: "🏔️", native: "Нохчийн мотт", short: "CE", dir: "ltr" },
    { code: "fa", flag: "🇮🇷", native: "فارسی", short: "FA", dir: "rtl" },
    { code: "ar", flag: "🇸🇾", native: "العربية (سوريا)", short: "AR", dir: "rtl" },
    { code: "zh", flag: "🇨🇳", native: "中文", short: "ZH", dir: "ltr" },
    { code: "sr", flag: "🇷🇸", native: "Српски", short: "SR", dir: "ltr" },
    { code: "hr", flag: "🇭🇷", native: "Hrvatski", short: "HR", dir: "ltr" },
    { code: "bs", flag: "🇧🇦", native: "Bosanski", short: "BS", dir: "ltr" },
    { code: "pl", flag: "🇵🇱", native: "Polski", short: "PL", dir: "ltr" },
    { code: "ro", flag: "🇷🇴", native: "Română", short: "RO", dir: "ltr" },
    { code: "hu", flag: "🇭🇺", native: "Magyar", short: "HU", dir: "ltr" },
    { code: "sq", flag: "🇦🇱", native: "Shqip", short: "SQ", dir: "ltr" },
    { code: "fr", flag: "🇫🇷", native: "Français", short: "FR", dir: "ltr" },
    { code: "es", flag: "🇪🇸", native: "Español", short: "ES", dir: "ltr" },
  ];

  const LANG_MAP = new Map(LANGUAGES.map((l) => [l.code, l]));
  const origTextMap = new WeakMap();
  const origAttrMap = new WeakMap();
  const dictCache = new Map();
  let currentLang = "de";
  let observer = null;
  let applying = false;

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
      const res = await fetch(`${base}i18n/${lang}.json`);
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
          if (parent.closest(".lang-switcher, [data-audio-lang]")) return NodeFilter.FILTER_REJECT;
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

      // Attributes (placeholder, title, aria-label)
      const els = root.querySelectorAll
        ? root.querySelectorAll("[placeholder], [title], [aria-label]")
        : [];
      for (const el of els) {
        if (el.closest(".lang-switcher")) continue;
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
    // On Tour pages, auto-switch video between DE and EN when user picks English or German
    const targetAudio = lang === "de" ? "de" : "en";
    const btn = document.querySelector(`.tl-audio__pill[data-audio-lang="${targetAudio}"]`);
    if (btn && btn.getAttribute("aria-pressed") !== "true") {
      btn.click();
    }
  }

  function updateSwitcherUI(lang) {
    const info = LANG_MAP.get(lang) || LANGUAGES[0];
    document.querySelectorAll(".lang-switcher__btn").forEach((btn) => {
      const flagEl = btn.querySelector(".lang-switcher__flag");
      const codeEl = btn.querySelector(".lang-switcher__code");
      if (flagEl) flagEl.textContent = info.flag;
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

    // Document title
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

    // Observe dynamic DOM updates (e.g., tour popups, quiz questions, 3D map sheets)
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
    flagSpan.textContent = "🇦🇹";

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
      f.textContent = l.flag;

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
    // Standard site header (insert directly into menuBtn's actual parent, e.g. .header-controls)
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
    // Tour appbar (/touren/<tour-id>/)
    const taBar = document.querySelector(".ta-appbar");
    if (taBar) {
      const lastChild = taBar.lastElementChild;
      if (lastChild && lastChild.tagName === "SPAN" && !lastChild.textContent.trim()) {
        taBar.replaceChild(switcher, lastChild);
      } else {
        taBar.append(switcher);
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
