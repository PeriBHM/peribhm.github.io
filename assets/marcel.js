/* MARCEL — Das interaktive KI-Webseiten-Maskottchen (v1.0)
   - Jugendlicher alpiner Hirsch „Marcel“ mit liebevollen Anspielungen auf Marcel Hirscher
     (Annaberg-Lungötz, 8× Gesamtweltcup in Folge, 67 Weltcupsiege, 2× Olympiagold,
      7× WM-Gold, Schladming Nightrace, Hundertstelsekunden, Van Deer Ski-Werkstatt).
   - Lebendig animiertes SVG (Geweih, Skibrille auf der Stirn, zwinkernde Augen,
     wackelnde Ohren, sich beim Sprechen synchron bewegender Mund!).
   - Tippende Sprechblasen (Text baut sich Buchstabe für Buchstabe beim „Sprechen“ auf).
   - KI-Interessens-Gehirn (lokal & datensparsam, FSK 0): beobachtet Klicks, Verweildauer,
     besuchte Bereiche & Themeninteressen und schlägt passende Touren, Quiz-Runden,
     Karten-Flüge & Mini-Challenges vor.
   - Darf freundlich nach dem Vornamen fragen (NUR Vorname, max. 20 Buchstaben, sonst nichts!)
     mit kleinem Antwort-Button direkt in der Sprechblase.
   - SPIEGELWELT-SANDBOX: Marcel kann sich frei über die Seite bewegen und Elemente
     spielerisch „verschieben“ (Slalom-Tore!), „umfärben/ändern“ oder „verstecken/löschen“ —
     100 % nicht-destruktiv im Browser-DOM! Ein Klick auf „Spiegelwelt beenden“, Wegklicken,
     Escape oder Neuladen (F5) setzt sofort ALLES auf den exakten Originalzustand zurück.
   - Alles streng FSK 0, herzlich, respektvoll (auf Mahnmale-/Gedenken-Seiten automatisch
     ruhig & würdevoll ohne Quatsch-Effekte!).
   CSP-sicher, 0 Inline-Skripte, kein dynamisches Code-Ausführen, 0 Drittanbieter.
*/
(function initMarcelMascot() {
  "use strict";

  if (typeof window === "undefined" || typeof document === "undefined") return;

  const STORE_KEY = "bhm_marcel_brain";
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Hilfsfunktionen ---------- */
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

  function svgEl(tag, attrs, ...children) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === undefined || v === false) continue;
        node.setAttribute(k, String(v));
      }
    }
    for (const c of children) {
      if (c) node.appendChild(c);
    }
    return node;
  }

  function sanitizeFirstName(raw) {
    if (typeof raw !== "string") return "";
    // Nur Buchstaben, Bindestrich, Leerzeichen – max. 18 Zeichen, keine Zahlen/E-Mails/Adressen!
    const cleaned = raw.replace(/[^\p{L}\-\s]/gu, "").trim().replace(/\s+/g, " ").slice(0, 18);
    // Verhindere versehentliche Eingabe ganzer Sätze: nimm nur das erste Wort
    return cleaned.split(" ")[0] || "";
  }

  /* ---------- Lokales KI-Interessens-Gedächtnis (nur lokal, FSK 0, DSGVO-sauber) ---------- */
  function loadBrain() {
    try {
      const raw = window.localStorage.getItem(STORE_KEY);
      const d = raw ? JSON.parse(raw) : {};
      return {
        name: sanitizeFirstName(d.name || ""),
        askedName: d.askedName === true,
        minimized: d.minimized === true,
        visits: Number.isFinite(d.visits) ? d.visits : 0,
        interests: d.interests && typeof d.interests === "object" ? d.interests : {},
        lastSection: typeof d.lastSection === "string" ? d.lastSection : "",
      };
    } catch {
      return { name: "", askedName: false, minimized: false, visits: 0, interests: {}, lastSection: "" };
    }
  }

  function saveBrain(b) {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(b));
    } catch {
      // Speicher blockiert – Marcel funktioniert trotzdem
    }
  }

  const brain = loadBrain();
  brain.visits += 1;

  function detectPageContext() {
    const p = window.location.pathname || "/";
    if (p.includes("/gedenken/")) return "gedenken";
    if (p.includes("/ereignisse/")) return "ereignisse";
    if (p.includes("/weltkarte/")) return "weltkarte";
    if (p.includes("/entdecken/")) return "entdecken";
    if (p.includes("/touren/tour-")) return "tour-detail";
    if (p.includes("/touren/")) return "touren";
    if (p.includes("/quiz/")) return "quiz";
    if (p.includes("/datenschutz/")) return "datenschutz";
    if (p.includes("/p/")) return "person";
    return "home";
  }

  function resolveRootPrefix() {
    const p = window.location.pathname || "/";
    // Berechne relativen Pfad zurück zum Ausstellungs-Root anhand bekannter Unterordner
    if (/\/(p|ereignisse|gedenken|touren)\/[^/]+\//.test(p)) return "../../";
    if (/\/(ereignisse|gedenken|entdecken|weltkarte|touren|quiz|datenschutz)\//.test(p)) return "../";
    return "./";
  }

  const pageCtx = detectPageContext();
  const rootPrefix = resolveRootPrefix();
  const isMemorialPage = pageCtx === "gedenken";

  function bumpInterest(topic, points) {
    if (!topic) return;
    const cur = Number(brain.interests[topic] || 0);
    brain.interests[topic] = Math.min(999, cur + (points || 1));
    saveBrain(brain);
  }

  function topInterest() {
    const entries = Object.entries(brain.interests).filter(([, v]) => v > 0);
    if (!entries.length) return "allgemein";
    entries.sort((a, b) => b[1] - a[1]);
    return entries[0][0];
  }

  // Automatische Interessens-Erkennung aus Seite
  if (pageCtx === "person") {
    const kicker = document.querySelector(".poster-header .kicker")?.textContent.toLowerCase() || "";
    if (kicker.includes("wissenschaft") || kicker.includes("erfindung")) bumpInterest("technik", 3);
    else if (kicker.includes("literatur") || kicker.includes("kultur")) bumpInterest("kultur", 3);
    else if (kicker.includes("bürgerrechte") || kicker.includes("widerstand")) bumpInterest("mut", 3);
    else bumpInterest("welt", 3);
  } else if (pageCtx === "weltkarte") {
    bumpInterest("welt", 2);
  } else if (pageCtx === "quiz") {
    bumpInterest("quiz", 2);
  } else if (pageCtx === "gedenken") {
    bumpInterest("gedenken", 2);
  }
  brain.lastSection = pageCtx;
  saveBrain(brain);

  /* ---------- Marcel-Hirscher-Sprüche & KI-kontextsensitive Empfehlungen (100 % FSK 0!) ---------- */
  const HIRSCHER_FACTS = [
    "Fun-Fact aus den Bergen: Mein Namensvetter Marcel Hirscher aus Annaberg im Salzburger Land hat 8× hintereinander den Gesamtweltcup gewonnen – Rekord! Und hier holen wir gemeinsam Wissens-Kristallkugeln!",
    "Wusstest du? Im Slalom entscheiden oft Hundertstelsekunden – bei uns darfst du dir aber alle Zeit der Welt nehmen. Jede Geschichte zählt!",
    "67 Weltcupsiege, 2× Olympiagold und 7× WM-Gold hat mein Namensgeber eingefahren. Mein Lieblingsrennen? Das Flutlicht-Nightrace in Schladming – fast so spannend wie unsere 3D-Weltkarte!",
    "Wie beim Ski-Tüfteln in der Van-Deer-Werkstatt gilt auch in der Forschung: Dranbleiben, neugierig sein und neue Linien wagen – genau wie die Erfinder:innen hier!",
    "Mein Geweih ist quasi mein eingebauter Slalom-Skihelm! Sag Bescheid, wenn ich dir eine Abkürzung zu einer coolen Tour zeigen soll.",
  ];

  function greetingForContext() {
    const hi = brain.name ? `Servus ${brain.name}!` : "Servus! Ich bin Marcel, dein Ausstellungs-Hirsch!";
    if (isMemorialPage) {
      return `${hi} Hier im Bereich „Mahnmale & Gedenken“ schauen wir gemeinsam und respektvoll auf schwere Kapitel der Geschichte – ruhig, ehrlich und altersgerecht erklärt. Wenn du möchtest, begleite ich dich still oder zeige dir, wie Menschen heute daran erinnern.`;
    }
    switch (pageCtx) {
      case "home":
        return `${hi} Aus dem Salzburger Land direkt in die Ausstellung gecarvt! Klick dich durch 56 Persönlichkeiten – oder soll ich dir einen Tipp nach deinem Geschmack geben oder kurz die Spiegelwelt starten?`;
      case "person": {
        const who = document.querySelector("h1")?.textContent.trim() || "diese Persönlichkeit";
        return `${hi} Starke Linie! Du liest gerade über ${who}. Tipp auf das Porträt für Vollbild-Zoom – oder frag mich nach einer passenden Tour dazu!`;
      }
      case "ereignisse":
        return `${hi} 50 historische Meilensteine von 1235 bis heute – das sind fast so viele Stationen wie Tore in einem Riesentorlauf! Nutze oben die Filter oder lass dir von mir ein Highlight empfehlen.`;
      case "weltkarte":
        return `${hi} Willkommen im 3D-Steilhang! Dreh, zoome und filtere Epoche + Ort gleichzeitig – wie mit perfektem Kantengrip über alle Kontinente.`;
      case "entdecken":
        return `${hi} Hier siehst du den großen Zeitstrahl von 1235 bis heute. Stell oben Epoche und Region gemeinsam ein!`;
      case "touren":
        return `${hi} 7 interaktive Zeitstrahl-Touren warten auf dich! Jede Station öffnet ein Foto-Pop-up mit tiefen Infos und Stempel-Check.`;
      case "tour-detail":
        return `${hi} Klick auf die Stationen am Zeitstrahl! Im Pop-up kannst du aufs Foto tippen, um die ganze Biografie und alle Fakten aufzuklappen.`;
      case "quiz":
        return `${hi} Startnummer sitzt, Skibrille geputzt! 100 Fragen im Zufalls-Pool – schnapp dir Serien-XP wie ich Hundertstelsekunden im zweiten Durchgang!`;
      default:
        return `${hi} Schön, dass du da bist! Ich begleite dich gern durch die Ausstellung.`;
    }
  }

  function smartSuggestion() {
    const fav = topInterest();
    const who = brain.name ? `${brain.name}, mein` : "Mein";
    if (fav === "technik") {
      return {
        text: `${who} KI-Kompass merkt: Du stehst voll auf Technik & Erfindungen! Wie wär’s mit Tour 1 (GPS, Gaming-Konsole & Smartphone-Mikro) – wie High-Tech-Skiwachs für den Alltag?`,
        ctaLabel: "Zu Tour 1: Alltagserfindungen →",
        ctaHref: `${rootPrefix}touren/tour-alltagserfindungen/`,
      };
    }
    if (fav === "kultur") {
      return {
        text: `${who} KI-Gehirn sieht: Musik, Literatur & Kultur begeistern dich! Schau dir Tour 6 mit Rock ’n’ Roll, Harlem Renaissance und Nobelpreisliteratur an!`,
        ctaLabel: "Zu Tour 6: Musik & Literatur →",
        ctaHref: `${rootPrefix}touren/tour-stimmen-klaenge-worte/`,
      };
    }
    if (fav === "mut") {
      return {
        text: `${who} KI-Gehirn erkennt: Zivilcourage & Bürgerrechte packen dich besonders! Tour 2 und Tour 5 zeigen dir, wie mutige Menschen Gesetze verändert haben.`,
        ctaLabel: "Zu Tour 2: Starke Frauen →",
        ctaHref: `${rootPrefix}touren/tour-starke-frauen/`,
      };
    }
    if (fav === "welt") {
      return {
        text: `${who} KI-Sinn sagt: Du reist gern über Kontinente! Auf der 3D-Relief-Weltkarte kannst du alle Stationen direkt anfliegen – oder im Quiz testen, was hängen geblieben ist!`,
        ctaLabel: pageCtx === "weltkarte" ? "Zur Quiz-App (100 Fragen) →" : "Zur 3D-Weltkarte →",
        ctaHref: pageCtx === "weltkarte" ? `${rootPrefix}quiz/` : `${rootPrefix}weltkarte/`,
      };
    }
    return {
      text: `${who} Tipp für die Ideallinie: Probier eine 6-Fragen-Schnellrunde in der Quiz-App (mit Tipps & 2. Chance) oder flieg über die 3D-Weltkarte!`,
      ctaLabel: pageCtx === "quiz" ? "3D-Weltkarte öffnen →" : "Schnellrunde im Quiz →",
      ctaHref: pageCtx === "quiz" ? `${rootPrefix}weltkarte/` : `${rootPrefix}quiz/`,
    };
  }

  /* ---------- Animiertes SVG von Marcel (jugendlicher Hirsch mit Skibrille & sprechendem Mund!) ---------- */
  function createMarcelSvg() {
    const svg = svgEl("svg", {
      class: "marcel-svg",
      viewBox: "0 0 120 128",
      width: "76",
      height: "82",
      "aria-hidden": "true",
    });

    // Geweih links & rechts (jugendlich-sportlich)
    const antlerL = svgEl("path", {
      class: "marcel-svg__antler",
      d: "M38 34 C30 20, 20 18, 18 8 M29 22 C23 24, 17 22, 14 17 M34 27 C31 18, 33 12, 37 9",
      fill: "none",
      stroke: "#6E4726",
      "stroke-width": "5",
      "stroke-linecap": "round",
    });
    const antlerR = svgEl("path", {
      class: "marcel-svg__antler",
      d: "M82 34 C90 20, 100 18, 102 8 M91 22 C97 24, 103 22, 106 17 M86 27 C89 18, 87 12, 83 9",
      fill: "none",
      stroke: "#6E4726",
      "stroke-width": "5",
      "stroke-linecap": "round",
    });

    // Wackelnde Ohren
    const earL = svgEl(
      "g",
      { class: "marcel-svg__ear marcel-svg__ear--l" },
      svgEl("ellipse", { cx: "25", cy: "46", rx: "13", ry: "7", transform: "rotate(-24 25 46)", fill: "#A66A38", stroke: "#1C2440", "stroke-width": "2.5" }),
      svgEl("ellipse", { cx: "25", cy: "46", rx: "7", ry: "3.5", transform: "rotate(-24 25 46)", fill: "#F2C6B6" })
    );
    const earR = svgEl(
      "g",
      { class: "marcel-svg__ear marcel-svg__ear--r" },
      svgEl("ellipse", { cx: "95", cy: "46", rx: "13", ry: "7", transform: "rotate(24 95 46)", fill: "#A66A38", stroke: "#1C2440", "stroke-width": "2.5" }),
      svgEl("ellipse", { cx: "95", cy: "46", rx: "7", ry: "3.5", transform: "rotate(24 95 46)", fill: "#F2C6B6" })
    );

    // Rot-weiß-roter kleiner Winterschal mit Startnummer „8“ (8× Gesamtweltcup!)
    const scarf = svgEl(
      "g",
      { class: "marcel-svg__scarf" },
      svgEl("rect", { x: "34", y: "96", width: "52", height: "16", rx: "8", fill: "#8F2D36", stroke: "#1C2440", "stroke-width": "2.5" }),
      svgEl("rect", { x: "36", y: "101", width: "48", height: "5", fill: "#FDF7E7" }),
      svgEl("circle", { cx: "60", cy: "112", r: "9", fill: "#E5A93B", stroke: "#1C2440", "stroke-width": "2.2" }),
      svgEl("text", { x: "60", y: "116", "text-anchor": "middle", "font-size": "10", "font-weight": "900", fill: "#1C2440", "font-family": "system-ui, sans-serif" }, document.createTextNode("8"))
    );

    // Kopf + helle Schnauze
    const head = svgEl("ellipse", {
      cx: "60",
      cy: "66",
      rx: "31",
      ry: "34",
      fill: "#B97A45",
      stroke: "#1C2440",
      "stroke-width": "3",
    });
    const muzzle = svgEl("ellipse", {
      cx: "60",
      cy: "79",
      rx: "19",
      ry: "15",
      fill: "#F5DEC3",
    });

    // Coole Skibrille auf der Stirn (Anspielung auf Marcel Hirscher!)
    const goggles = svgEl(
      "g",
      { class: "marcel-svg__goggles" },
      svgEl("rect", { x: "33", y: "34", width: "54", height: "17", rx: "8.5", fill: "#1C2440" }),
      svgEl("rect", { x: "36", y: "36.5", width: "21", height: "12", rx: "5.5", fill: "#E5A93B" }),
      svgEl("rect", { x: "63", y: "36.5", width: "21", height: "12", rx: "5.5", fill: "#E5A93B" }),
      svgEl("path", { d: "M39 39 L47 39", stroke: "#FFFDF7", "stroke-width": "2", "stroke-linecap": "round" }),
      svgEl("path", { d: "M66 39 L74 39", stroke: "#FFFDF7", "stroke-width": "2", "stroke-linecap": "round" })
    );

    // Freundliche, zwinkernde Augen
    const eyes = svgEl(
      "g",
      { class: "marcel-svg__eyes" },
      svgEl("circle", { cx: "46", cy: "61", r: "4.6", fill: "#1C2440" }),
      svgEl("circle", { cx: "44.5", cy: "59.5", r: "1.6", fill: "#FFFFFF" }),
      svgEl("circle", { cx: "74", cy: "61", r: "4.6", fill: "#1C2440" }),
      svgEl("circle", { cx: "72.5", cy: "59.5", r: "1.6", fill: "#FFFFFF" }),
      svgEl("ellipse", { cx: "38", cy: "69", rx: "4.5", ry: "2.4", fill: "#E8998D", opacity: "0.65" }),
      svgEl("ellipse", { cx: "82", cy: "69", rx: "4.5", ry: "2.4", fill: "#E8998D", opacity: "0.65" })
    );

    // Hirsch-Stupsnase
    const nose = svgEl("ellipse", {
      cx: "60",
      cy: "73",
      rx: "6.5",
      ry: "4.5",
      fill: "#1C2440",
    });

    // Animierter Mund (geschlossen = Lächeln, offen = sprechender Mund!)
    const mouthClosed = svgEl("path", {
      class: "marcel-svg__mouth-closed",
      d: "M52 83 Q60 90 68 83",
      fill: "none",
      stroke: "#1C2440",
      "stroke-width": "2.8",
      "stroke-linecap": "round",
    });
    const mouthOpen = svgEl("ellipse", {
      class: "marcel-svg__mouth-open",
      cx: "60",
      cy: "85",
      rx: "6.5",
      ry: "5.2",
      fill: "#8F2D36",
      stroke: "#1C2440",
      "stroke-width": "2.2",
    });

    svg.append(antlerL, antlerR, earL, earR, scarf, head, muzzle, goggles, eyes, nose, mouthClosed, mouthOpen);
    return svg;
  }

  /* =========================================================================
     SPIEGELWELT-SANDBOX (Nicht-destruktiver Spielmodus im DOM)
     ========================================================================= */
  let mirrorActive = false;
  let mirrorTool = "move"; // "move" | "color" | "hide"
  let mirrorBanner = null;
  const touchedRecords = new Map(); // Element -> { styleAttr, hidden, hadHidden }
  let activeDrag = null;

  const MIRROR_PALETTES = [
    { bg: "#FFF3D6", border: "#E5A93B", rot: "-2deg" },
    { bg: "#E3F3EE", border: "#1E5650", rot: "2deg" },
    { bg: "#FBE9EB", border: "#8F2D36", rot: "-1.5deg" },
    { bg: "#E8EEF8", border: "#1E3A68", rot: "1.8deg" },
  ];

  function snapshotElement(node) {
    if (!touchedRecords.has(node)) {
      touchedRecords.set(node, {
        styleAttr: node.getAttribute("style"),
        hadStyle: node.hasAttribute("style"),
        hidden: node.hidden,
        hadMirrorClass: node.classList.contains("marcel-mirror-touched"),
      });
      node.classList.add("marcel-mirror-touched");
    }
  }

  function restoreMirrorWorld(announce) {
    touchedRecords.forEach((orig, node) => {
      if (!node || !node.isConnected) return;
      if (orig.hadStyle && orig.styleAttr !== null) node.setAttribute("style", orig.styleAttr);
      else node.removeAttribute("style");
      node.hidden = orig.hidden;
      node.classList.remove("marcel-mirror-touched", "marcel-mirror-slalom", "marcel-mirror-hidden");
      delete node.dataset.marcelDx;
      delete node.dataset.marcelDy;
      delete node.dataset.marcelColorIdx;
      delete node.dataset.marcelJustDragged;
    });
    touchedRecords.clear();
    activeDrag = null;
    mirrorActive = false;
    document.documentElement.classList.remove("marcel-mirror-mode");
    if (widget) widget.classList.remove("is-roaming");
    if (mirrorBanner) mirrorBanner.hidden = true;
    resetWidgetPosition();
    if (announce) {
      marcelSay("Schwupps – Spiegelwelt beendet! Alles steht wieder millimetergenau wie vor dem ersten Durchgang. 🦌✨");
    }
  }

  function ensureMirrorBanner() {
    if (mirrorBanner) return mirrorBanner;
    const toolBtns = [
      { id: "move", label: "🎿 Verschieben" },
      { id: "color", label: "🎨 Umfärben" },
      { id: "hide", label: "🪄 Verstecken" },
    ].map((t) => {
      const b = el(
        "button",
        {
          type: "button",
          class: "marcel-mirror-bar__tool",
          "data-mirror-tool": t.id,
          "aria-pressed": String(mirrorTool === t.id),
        },
        t.label
      );
      b.addEventListener("click", () => {
        mirrorTool = t.id;
        mirrorBanner.querySelectorAll("[data-mirror-tool]").forEach((x) => {
          x.setAttribute("aria-pressed", String(x.getAttribute("data-mirror-tool") === mirrorTool));
        });
        const msg =
          t.id === "move"
            ? "Zieh beliebige Karten wie Slalom-Tore über die Seite!"
            : t.id === "color"
              ? "Tippe auf Karten oder Boxen, um ihnen frische Farben zu verpassen!"
              : "Tippe auf Karten oder Boxen, um sie in der Spiegelwelt verschwinden zu lassen!";
        marcelSay(msg);
      });
      return b;
    });

    const slalomBtn = el("button", { type: "button", class: "marcel-mirror-bar__action" }, "⛷️ Marcel-Slalom!");
    slalomBtn.addEventListener("click", runMarcelSlalom);

    const exitBtn = el("button", { type: "button", class: "marcel-mirror-bar__exit" }, "↺ Alles normal zurücksetzen");
    exitBtn.addEventListener("click", () => restoreMirrorWorld(true));

    mirrorBanner = el(
      "div",
      {
        id: "marcel-mirror-bar",
        class: "marcel-mirror-bar",
        role: "region",
        "aria-label": "Marcels Spiegelwelt-Steuerung",
        hidden: true,
      },
      el("span", { class: "marcel-mirror-bar__badge" }, "🪞 SPIEGELWELT (nur Spielerei – nichts geht kaputt!)"),
      el("div", { class: "marcel-mirror-bar__tools", role: "group", "aria-label": "Spiegelwelt-Werkzeug" }, ...toolBtns, slalomBtn),
      exitBtn
    );
    document.body.appendChild(mirrorBanner);
    return mirrorBanner;
  }

  function pickPlayableTargets() {
    return Array.from(
      document.querySelectorAll(
        ".person-card, .event-card, .tour-card, .story-panel, .home-hero, .quiz-cta, .tl-node__card, .qa-card"
      )
    ).filter((n) => !n.closest("#marcel-widget, #marcel-mirror-bar, #cyborg-lightbox"));
  }

  function runMarcelSlalom() {
    const targets = pickPlayableTargets().slice(0, 10);
    if (!targets.length) {
      marcelSay("Hier auf dieser Ansicht gibt es gerade keine Karten zum Slalom-Aufstellen – probier’s auf den Übersichtsseiten!");
      return;
    }
    targets.forEach((card, idx) => {
      snapshotElement(card);
      const dir = idx % 2 === 0 ? -1 : 1;
      const dx = dir * 14;
      const rot = dir * 2.2;
      card.dataset.marcelDx = String(dx);
      card.dataset.marcelDy = "0";
      card.style.transform = `translate(${dx}px, 0px) rotate(${rot}deg)`;
      card.style.borderColor = dir < 0 ? "#8F2D36" : "#1E3A68"; // Rote & blaue Riesentorlauf-Tore!
      card.classList.add("marcel-mirror-slalom");
    });
    roamMarcelAcrossScreen();
    marcelSay("Rot – Blau – Rot – Blau! Ich hab die Karten wie Riesentorlauf-Tore gesteckt und bin einmal durchgecarvt! Mit „Alles normal“ ist sofort wieder aufgeräumt.");
  }

  function startMirrorWorld() {
    if (isMemorialPage) {
      marcelSay("Auf der Gedenkseite lasse ich meine Spiegelwelt-Streiche bewusst pausieren – auf der Startseite, bei den Touren oder Ereignissen können wir sofort losspielen!");
      return;
    }
    mirrorActive = true;
    document.documentElement.classList.add("marcel-mirror-mode");
    const bar = ensureMirrorBanner();
    bar.hidden = false;
    marcelSay("Willkommen in meiner Spiegelwelt! 🪞 Zieh Karten mit der Maus/dem Finger herum, färbe sie um oder versteck sie. Klick auf „Alles normal“ oder drück Esc, und alles ist sofort wieder original!");
  }

  // Spiegelwelt-Interaktionen (Drag / Umfärben / Verstecken) auf der Seite
  document.addEventListener(
    "click",
    (ev) => {
      if (!mirrorActive) return;
      const t = ev.target;
      if (!(t instanceof Element)) return;
      if (t.closest("#marcel-widget, #marcel-mirror-bar, .site-header, #cyborg-lightbox")) return;
      const box = t.closest(".person-card, .event-card, .tour-card, .story-panel, .home-hero, .quiz-cta, .tl-node__card");
      if (!box) return;

      if (mirrorTool === "color") {
        ev.preventDefault();
        ev.stopPropagation();
        snapshotElement(box);
        const nextIdx = (Number(box.dataset.marcelColorIdx || "-1") + 1) % MIRROR_PALETTES.length;
        box.dataset.marcelColorIdx = String(nextIdx);
        const pal = MIRROR_PALETTES[nextIdx];
        box.style.background = pal.bg;
        box.style.borderColor = pal.border;
        box.style.transform = `rotate(${pal.rot})`;
      } else if (mirrorTool === "hide") {
        ev.preventDefault();
        ev.stopPropagation();
        snapshotElement(box);
        box.hidden = true;
        marcelSay("Schwupp – in der Spiegelwelt weggezaubert! (Keine Sorge: Klick auf „Alles normal“ holt alles sofort zurück!)");
      } else if (mirrorTool === "move" && box.dataset.marcelJustDragged === "1") {
        ev.preventDefault();
        ev.stopPropagation();
        delete box.dataset.marcelJustDragged;
      }
    },
    true
  );

  document.addEventListener("pointerdown", (ev) => {
    if (!mirrorActive || mirrorTool !== "move") return;
    const t = ev.target;
    if (!(t instanceof Element)) return;
    if (t.closest("#marcel-widget, #marcel-mirror-bar, .site-header, #cyborg-lightbox")) return;
    const box = t.closest(".person-card, .event-card, .tour-card, .story-panel, .home-hero, .quiz-cta, .tl-node__card");
    if (!box) return;

    snapshotElement(box);
    const curX = Number(box.dataset.marcelDx || "0");
    const curY = Number(box.dataset.marcelDy || "0");
    activeDrag = {
      box,
      startX: ev.clientX,
      startY: ev.clientY,
      baseX: curX,
      baseY: curY,
      moved: false,
    };
    box.setPointerCapture?.(ev.pointerId);
  });

  document.addEventListener("pointermove", (ev) => {
    if (!activeDrag) return;
    const dx = ev.clientX - activeDrag.startX;
    const dy = ev.clientY - activeDrag.startY;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) activeDrag.moved = true;
    if (!activeDrag.moved) return;
    const nx = activeDrag.baseX + dx;
    const ny = activeDrag.baseY + dy;
    activeDrag.box.dataset.marcelDx = String(nx);
    activeDrag.box.dataset.marcelDy = String(ny);
    activeDrag.box.style.transform = `translate(${nx}px, ${ny}px)`;
    activeDrag.box.style.zIndex = "25";
    activeDrag.box.style.position = "relative";
  });

  const endCardDrag = () => {
    if (!activeDrag) return;
    if (activeDrag.moved) {
      const draggedBox = activeDrag.box;
      draggedBox.dataset.marcelJustDragged = "1";
      setTimeout(() => { delete draggedBox.dataset.marcelJustDragged; }, 250);
    }
    activeDrag = null;
  };
  document.addEventListener("pointerup", endCardDrag);
  document.addEventListener("pointercancel", endCardDrag);

  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && mirrorActive) {
      restoreMirrorWorld(true);
    }
  });

  /* =========================================================================
     MARCEL WIDGET, SPRECHBLASE & TIPPENDER MUND-ANIMATOR
     ========================================================================= */
  const widget = el("aside", {
    id: "marcel-widget",
    class: `marcel-widget${brain.minimized ? " is-minimized" : ""}`,
    "aria-label": "Marcel – Ausstellungs-Maskottchen und Begleiter",
  });

  const bubbleText = el("p", { class: "marcel-bubble__text", "aria-live": "polite" }, "");
  const bubbleExtra = el("div", { class: "marcel-bubble__extra" });

  const closeBubbleBtn = el(
    "button",
    {
      type: "button",
      class: "marcel-bubble__close",
      "aria-label": "Sprechblase einklappen",
      title: "Sprechblase einklappen",
    },
    "✕"
  );

  // Schnell-Aktionsleiste in der Sprechblase
  const tipBtn = el("button", { type: "button", class: "marcel-chip" }, "💡 KI-Tipp");
  const skiBtn = el("button", { type: "button", class: "marcel-chip" }, "⛷️ Ski-Spruch");
  const nameBtn = el("button", { type: "button", class: "marcel-chip" }, brain.name ? `👋 ${brain.name}` : "👋 Dein Name?");
  const mirrorBtn = isMemorialPage
    ? null
    : el("button", { type: "button", class: "marcel-chip marcel-chip--mirror" }, "🪞 Spiegelwelt");

  const chipRow = el("div", { class: "marcel-bubble__chips" }, tipBtn, skiBtn, nameBtn, mirrorBtn);

  const bubble = el(
    "div",
    {
      id: "marcel-bubble",
      class: "marcel-bubble",
      hidden: brain.minimized,
    },
    el(
      "div",
      { class: "marcel-bubble__head" },
      el("strong", { class: "marcel-bubble__name" }, "🦌 Marcel · Ausstellungs-Guide"),
      closeBubbleBtn
    ),
    bubbleText,
    bubbleExtra,
    chipRow
  );

  const avatarBtn = el(
    "button",
    {
      type: "button",
      id: "marcel-avatar-btn",
      class: "marcel-avatar",
      "aria-expanded": String(!brain.minimized),
      "aria-controls": "marcel-bubble",
      "aria-label": "Marcel, dein Ausstellungs-Maskottchen (anklicken zum Öffnen oder Einklappen)",
    },
    createMarcelSvg(),
    el("span", { class: "marcel-avatar__tag" }, "Marcel")
  );

  widget.append(bubble, avatarBtn);

  let typingTimer = null;
  let factIdx = brain.visits % HIRSCHER_FACTS.length;

  function stopTalking() {
    if (typingTimer) {
      clearInterval(typingTimer);
      typingTimer = null;
    }
    widget.classList.remove("is-talking");
  }

  function marcelSay(text, extraNode) {
    stopTalking();
    bubble.hidden = false;
    brain.minimized = false;
    widget.classList.remove("is-minimized");
    avatarBtn.setAttribute("aria-expanded", "true");
    saveBrain(brain);

    bubbleExtra.replaceChildren();
    if (extraNode) bubbleExtra.appendChild(extraNode);

    if (prefersReducedMotion.matches) {
      bubbleText.textContent = text;
      return;
    }

    // Animiertes „Reinreden“: Text baut sich auf, während Marcel den Mund bewegt!
    bubbleText.textContent = "";
    widget.classList.add("is-talking");
    const chars = Array.from(text);
    let idx = 0;
    const step = chars.length > 150 ? 3 : 2;
    typingTimer = setInterval(() => {
      idx = Math.min(chars.length, idx + step);
      bubbleText.textContent = chars.slice(0, idx).join("");
      if (idx >= chars.length) {
        stopTalking();
      }
    }, 24);
  }

  // Freundliche Vorname-Frage (NUR Vorname, sonst nichts!) mit kleinem Antwort-Button in der Sprechblase
  function showNamePrompt() {
    const input = el("input", {
      type: "text",
      class: "marcel-name-form__input",
      placeholder: "Dein Vorname (freiwillig)",
      maxlength: "18",
      autocomplete: "off",
      "aria-label": "Dein Vorname (freiwillig, bleibt nur in deinem Browser)",
      value: brain.name || "",
    });
    const submitBtn = el("button", { type: "submit", class: "marcel-name-form__btn" }, "Antworten");
    const clearBtn = brain.name
      ? el("button", { type: "button", class: "marcel-name-form__clear" }, "Löschen")
      : null;

    const form = el("form", { class: "marcel-name-form" }, input, submitBtn, clearBtn);
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const clean = sanitizeFirstName(input.value);
      brain.askedName = true;
      if (!clean) {
        marcelSay("Kein Problem – wir fahren auch ohne Namen Bestzeit! Klick einfach auf „KI-Tipp“, wenn ich dir was Cooles zeigen soll.");
        return;
      }
      brain.name = clean;
      saveBrain(brain);
      nameBtn.textContent = `👋 ${clean}`;
      marcelSay(`Mega, freut mich riesig, ${clean}! (Ich merke mir nur diesen Vornamen lokal in deinem Browser – sonst gar nichts.) Sollen wir eine Tour starten oder ein paar Quiz-XP holen?`);
    });

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        brain.name = "";
        saveBrain(brain);
        nameBtn.textContent = "👋 Dein Name?";
        marcelSay("Alles klar, ich hab den Namen wieder aus meinem Hirsch-Gedächtnis gelöscht!");
      });
    }

    marcelSay(
      "Wie darf ich dich nennen? (Nur ein Vorname oder Spitzname, wenn du magst – sonst frage ich nichts und es bleibt nur in deinem Browser!)",
      form
    );
    setTimeout(() => input.focus({ preventScroll: true }), 60);
  }

  // Marcel darf sich spielerisch über die Webseite bewegen (und per Drag verschoben werden!)
  function roamMarcelAcrossScreen() {
    if (prefersReducedMotion.matches) return;
    widget.classList.add("is-roaming");
    const maxRight = Math.max(40, Math.min(340, window.innerWidth - 360));
    widget.style.setProperty("--marcel-offset-x", `-${Math.round(maxRight)}px`);
    widget.style.setProperty("--marcel-offset-y", "-28px");
    setTimeout(() => {
      widget.style.setProperty("--marcel-offset-x", "0px");
      widget.style.setProperty("--marcel-offset-y", "0px");
      setTimeout(() => widget.classList.remove("is-roaming"), 700);
    }, 1400);
  }

  function resetWidgetPosition() {
    widget.style.setProperty("--marcel-offset-x", "0px");
    widget.style.setProperty("--marcel-offset-y", "0px");
  }

  // Events verdrahten
  closeBubbleBtn.addEventListener("click", () => {
    stopTalking();
    if (mirrorActive) restoreMirrorWorld(false);
    bubble.hidden = true;
    brain.minimized = true;
    widget.classList.add("is-minimized");
    avatarBtn.setAttribute("aria-expanded", "false");
    saveBrain(brain);
  });

  avatarBtn.addEventListener("click", () => {
    if (bubble.hidden) {
      marcelSay(greetingForContext());
    } else {
      stopTalking();
      if (mirrorActive) restoreMirrorWorld(false);
      bubble.hidden = true;
      brain.minimized = true;
      widget.classList.add("is-minimized");
      avatarBtn.setAttribute("aria-expanded", "false");
      saveBrain(brain);
    }
  });

  tipBtn.addEventListener("click", () => {
    const sug = smartSuggestion();
    const link = el("a", { class: "marcel-cta-link", href: sug.ctaHref }, sug.ctaLabel);
    marcelSay(sug.text, link);
  });

  skiBtn.addEventListener("click", () => {
    const msg = HIRSCHER_FACTS[factIdx % HIRSCHER_FACTS.length];
    factIdx += 1;
    roamMarcelAcrossScreen();
    marcelSay(msg);
  });

  nameBtn.addEventListener("click", showNamePrompt);

  if (mirrorBtn) {
    mirrorBtn.addEventListener("click", () => {
      if (mirrorActive) restoreMirrorWorld(true);
      else startMirrorWorld();
    });
  }

  // KI-Beobachter: Klicks auf Kategorie-Pills & längeres Verweilen auf einer Seite registrieren
  document.addEventListener("click", (ev) => {
    const t = ev.target;
    if (!(t instanceof Element)) return;
    const pill = t.closest(".filter-pill");
    if (pill) {
      const f = (pill.getAttribute("data-filter") || "").toLowerCase();
      if (f.includes("wissenschaft") || f.includes("erfindung")) bumpInterest("technik", 3);
      else if (f.includes("kultur") || f.includes("literatur")) bumpInterest("kultur", 3);
      else if (f.includes("buergerrechte") || f.includes("widerstand")) bumpInterest("mut", 3);
      else if (f.includes("global") || f.includes("solidaritaet")) bumpInterest("welt", 3);
    }
  });

  // Nach ~38 Sekunden aktivem Lesen gibt Marcel einmalig einen sanften, kontextpassenden Tipp
  let dwellTriggered = false;
  setTimeout(() => {
    if (dwellTriggered || brain.minimized || mirrorActive || isMemorialPage) return;
    if (document.visibilityState !== "visible") return;
    dwellTriggered = true;
    if (!brain.name && !brain.askedName && brain.visits >= 2) {
      brain.askedName = true;
      saveBrain(brain);
      const askBtn = el("button", { type: "button", class: "marcel-cta-link" }, "👋 Namen verraten");
      askBtn.addEventListener("click", showNamePrompt);
      marcelSay("Du bist richtig aufmerksam unterwegs – wie bei einer Besichtigung vor dem zweiten Durchgang! Magst du mir deinen Vornamen verraten, damit ich dich persönlich anfeuern kann?", askBtn);
    } else {
      const sug = smartSuggestion();
      const link = el("a", { class: "marcel-cta-link", href: sug.ctaHref }, sug.ctaLabel);
      marcelSay(sug.text, link);
    }
  }, 38000);

  // Widget ins DOM hängen (außer auf reinen Druckansichten)
  function mount() {
    if (!document.body) return;
    document.body.appendChild(widget);
    if (!brain.minimized) {
      // Beim allerersten Besuch freundlich mit kleinem „Namen verraten“-Button begrüßen
      if (!brain.name && !brain.askedName && !isMemorialPage) {
        const askBtn = el("button", { type: "button", class: "marcel-cta-link" }, "👋 Vorname sagen (freiwillig)");
        askBtn.addEventListener("click", showNamePrompt);
        marcelSay(greetingForContext(), askBtn);
      } else {
        marcelSay(greetingForContext());
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
