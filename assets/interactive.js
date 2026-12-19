/* Interaktive Museums-Erlebnismodule (Progressive Enhancement, 100 % lokal & CYBORG-CSP-sicher):
   - Feature A: Interaktive SVG-Weltkarte & kombinierter Gesamt-Zeitstrahl (76 Stationen)
   - Feature B: Interaktives Ausstellungs-Quiz (12 faktengeprüfte Fragen, 0 Cookies, 0 Tracking)
*/

(function initBhmInteractive() {
  "use strict";

  const QUIZ_QUESTIONS = [
    {
      category: "Zivilcourage",
      question: "1955 blieb Rosa Parks im Bus einfach sitzen, statt ihren Platz wegen ihrer Hautfarbe zu räumen. Was löste ihr Mut direkt aus?",
      hint: "In der Stadt Montgomery ließen Zehntausende Schwarze Menschen über ein Jahr lang ein bestimmtes Verkehrsmittel stehen.",
      options: [
        "Den 381-tägigen Bus-Boykott von Montgomery gegen Rassentrennung",
        "Die Erfindung des ersten Elektrobusses",
        "Die Gründung einer eigenen Fluglinie",
        "Ein neues Tempolimit auf US-Autobahnen",
      ],
      correctIndex: 0,
      explanation:
        "Rosa Parks war eine erfahrene Aktivistin der Bürgerrechtsorganisation NAACP. Der 381-tägige Bus-Boykott führte dazu, dass der Oberste US-Gerichtshof die Rassentrennung in Bussen für verfassungswidrig erklärte.",
      linkLabel: "Mehr erfahren: Rosa Parks",
      linkHref: "../p/rosa-parks/",
    },
    {
      category: "Gaming & Alltag",
      question: "Ohne die Erfindung von Ingenieur Jerry Lawson (1976) wäre Gaming heute kaum vorstellbar. Was hat sein Team revolutioniert?",
      hint: "Denk an Konsolen wie Game Boy, Nintendo oder PlayStation: Früher war ein Spiel fest eingebaut – was konnte man ab 1976 plötzlich wechseln?",
      options: [
        "Die erste VR-Brille für Handys",
        "Austauschbare Videospiel-Steckmodule (Cartridges)",
        "Gaming-Stühle mit LED-Beleuchtung",
        "Kabellose Bluetooth-Kopfhörer",
      ],
      correctIndex: 1,
      explanation:
        "Vor 1976 waren Videospiele meist fest in den Konsolen verlötet. Jerry Lawsons Cartridge-Prinzip machte Spiele erstmals austauschbar – die Grundlage für die gesamte moderne Gaming-Welt.",
      linkLabel: "Mehr erfahren: Jerry Lawson",
      linkHref: "../p/12-jerry-lawson/",
    },
    {
      category: "Sommer & Technik",
      question: "NASA-Ingenieur Lonnie Johnson forschte an Raumschiff-Antrieben und Batterien – und erfand nebenbei ein legendäres Sommer-Spielzeug. Welches?",
      hint: "Er experimentierte im Badezimmer mit Wasserdruck und einem starken Strahl – im Sommer kennt es fast jede:r!",
      options: [
        "Das erste elektrische Skateboard",
        "Das aufblasbare Stand-Up-Paddle",
        "Die Super-Soaker-Wasserpistole",
        "Den solarbetriebenen Bluetooth-Lautsprecher",
      ],
      correctIndex: 2,
      explanation:
        "Bei Experimenten mit einer Wärmepumpe entdeckte Lonnie Johnson das Druckluft-Wasserprinzip der Super Soaker. Mit dem Erfolg finanzierte er seine eigene Forschung an sauberer Batterietechnologie.",
      linkLabel: "Mehr erfahren: Lonnie Johnson",
      linkHref: "../p/11-lonnie-johnson/",
    },
    {
      category: "Handy & Navigation",
      question: "Wenn dich dein Handy-Navi heute metergenau ans Ziel führt, steckt dahinter die Mathematik von Dr. Gladys West. Welche Technik hat sie mit möglich gemacht?",
      hint: "Es geht um Satelliten im All, die deine Position auf der Erde berechnen – drei bekannte Buchstaben!",
      options: [
        "WLAN-Router für Zuhause",
        "Touchscreen-Displays",
        "Handy-Kameras mit Nachtmodus",
        "GPS-Satellitennavigation",
      ],
      correctIndex: 3,
      explanation:
        "Dr. Gladys West berechnete ab den 1960er-Jahren extrem genaue mathematische Modelle der Erdform (Geoid). Jede moderne Navigations-App nutzt heute diese Grundlagen.",
      linkLabel: "Mehr erfahren: Dr. Gladys West",
      linkHref: "../p/15-gladys-west/",
    },
    {
      category: "Alltag & Sicherheit",
      question: "Erfinder Garrett Morgan machte 1923 den Straßenverkehr für Millionen Menschen sicherer. Welche Erfindung kennen wir von fast jeder Kreuzung?",
      hint: "Früher gab es oft nur ‚Stopp‘ und ‚Fahren‘ – Garrett Morgan fügte eine wichtige Warnphase dazwischen ein!",
      options: [
        "Die dreiphasige Verkehrsampel mit Warnphase (Gelb)",
        "Den Fahrradhelm mit Blinklicht",
        "Die automatische Waschanlage",
        "Den Tempomat für Rennautos",
      ],
      correctIndex: 0,
      explanation:
        "Nach einem schweren Unfall an einer Kreuzung entwickelte Garrett Morgan eine verbesserte Ampel mit Warnphase, damit alle rechtzeitig anhalten können. Außerdem erfand er eine lebensrettende Rauchschutzhaube für die Feuerwehr.",
      linkLabel: "Mehr erfahren: Garrett Morgan",
      linkHref: "../p/18-garrett-morgan/",
    },
    {
      category: "Musik & Popkultur",
      question: "Schon in den 1940er-Jahren rockte sie mit verzerrter E-Gitarre die Bühnen und inspirierte Stars wie Chuck Berry und Elvis. Wer gilt als ‚Godmother of Rock ’n’ Roll‘?",
      hint: "Ihr Name beginnt mit ‚Sister‘ – sie verband mitreißenden Gospel mit lauter E-Gitarre!",
      options: [
        "Audre Lorde",
        "Sister Rosetta Tharpe",
        "Alice Ball",
        "Mary Seacole",
      ],
      correctIndex: 1,
      explanation:
        "Sister Rosetta Tharpe verband Gospel-Gesang mit elektrischer Gitarren-Power lange bevor der Begriff ‚Rock ’n’ Roll‘ berühmt wurde. 2018 wurde sie in die Rock & Roll Hall of Fame aufgenommen.",
      linkLabel: "Mehr erfahren: Sister Rosetta Tharpe",
      linkHref: "../p/20-sister-rosetta-tharpe/",
    },
    {
      category: "Weltraum & NASA",
      question: "1992 schrieb Ärztin und Ingenieurin Dr. Mae Jemison an Bord der Raumfähre ‚Endeavour‘ Geschichte. Was schaffte sie als erste Schwarze Frau?",
      hint: "Die Raumfähre ‚Endeavour‘ war ein Space Shuttle der NASA – es ging hoch hinaus über die Erde!",
      options: [
        "Sie baute das größte Teleskop in Europa",
        "Sie durchquerte die Antarktis zu Fuß",
        "Sie flog in den Weltraum",
        "Sie gewann die Formel-1-Weltmeisterschaft",
      ],
      correctIndex: 2,
      explanation:
        "Dr. Mae Jemison verbrachte fast acht Tage im All und führte medizinische und physikalische Experimente in der Schwerelosigkeit durch. Sie war übrigens auch ein großer Star-Trek-Fan und hatte später sogar einen Gastauftritt!",
      linkLabel: "Mehr erfahren: Dr. Mae Jemison",
      linkHref: "../p/mae-jemison/",
    },
    {
      category: "Klima & Zukunft",
      question: "Friedensnobelpreisträgerin Wangari Maathai startete in Kenia das ‚Green Belt Movement‘. Womit kämpfte ihre Bewegung gegen Klimakrise und Armut?",
      hint: "‚Green Belt‘ heißt wörtlich ‚Grüner Gürtel‘ – es geht um etwas, das Schatten spendet, Boden schützt und CO₂ bindet.",
      options: [
        "Mit dem Bau von U-Bahn-Tunneln",
        "Mit dem Bau von Windparks auf dem Meer",
        "Mit Rechenzentren unter der Erde",
        "Mit dem Pflanzen von über 50 Millionen Bäumen",
      ],
      correctIndex: 3,
      explanation:
        "Das vor allem von Frauen getragene Green Belt Movement pflanzte zig Millionen Bäume gegen Abholzung und Erosion – und verband Umweltschutz untrennbar mit Demokratie und Frauenrechten.",
      linkLabel: "Mehr erfahren: Wangari Maathai",
      linkHref: "../p/09-wangari-maathai/",
    },
    {
      category: "Smartphone & Sound",
      question: "Ob Sprachnachricht, Podcast oder Videocall: Über 90 % aller modernen Mikrofone in Handys und Headsets nutzen eine Erfindung von James E. West. Worum geht es?",
      hint: "Du sprichst hinein, wenn du eine Sprachnachricht aufnimmst – es ist winzig, leicht und steckt in fast jedem Smartphone.",
      options: [
        "Das kompakte Elektret-Mikrofon",
        "Die 5G-Mobilfunkantenne",
        "Den Lithium-Ionen-Akku",
        "Den Fingerabdruck-Sensor",
      ],
      correctIndex: 0,
      explanation:
        "Gemeinsam mit Gerhard Sessler entwickelte James E. West 1962 das Elektret-Folienmikrofon. Es brauchte kaum Strom, war winzig klein und machte moderne Smartphones, Hörgeräte und Headsets erst möglich.",
      linkLabel: "Mehr erfahren: James E. West",
      linkHref: "../p/14-james-e-west/",
    },
    {
      category: "Freiheit & Weltgeschichte",
      question: "Nach 27 Jahren politischer Haft half Nelson Mandela, das rassistische Apartheid-System zu beenden, und wurde 1994 der erste demokratisch gewählte Schwarze Präsident welches Landes?",
      hint: "Das Land liegt ganz im Süden des afrikanischen Kontinents – dort fanden 1994 erstmals freie Wahlen für alle statt.",
      options: [
        "Kenia",
        "Südafrika",
        "Ägypten",
        "Marokko",
      ],
      correctIndex: 1,
      explanation:
        "Nelson Mandela verbrachte den Großteil seiner 27 Haftjahre auf Robben Island. 1993 erhielt er den Friedensnobelpreis und führte Südafrika 1994 in die ersten freien, allgemeinen Wahlen.",
      linkLabel: "Mehr erfahren: Nelson Mandela",
      linkHref: "../p/05-nelson-mandela/",
    },
    {
      category: "Wien & Österreich",
      question: "In welcher Stadt lebte im 18. Jahrhundert der berühmte mehrsprachige Gelehrte Angelo Soliman, dessen Tochter Josefine später mutig für die Würde ihres Vaters kämpfte?",
      hint: "Es ist die Hauptstadt von Österreich – dort war Angelo Soliman Mitglied einer bekannten Freimaurerloge!",
      options: [
        "Rom",
        "Paris",
        "Wien",
        "London",
      ],
      correctIndex: 2,
      explanation:
        "Angelo Soliman wirkte im 18. Jahrhundert als gebildeter Erzieher und Freimaurer in Wien. Die mutigen Bittgesuche seiner Tochter Josefine nach 1796 gelten heute als frühe dokumentierte Stimmen Schwarzen Widerstands in Österreich.",
      linkLabel: "Mehr erfahren: Angelo Soliman",
      linkHref: "../p/10-angelo-soliman/",
    },
    {
      category: "Black History Month",
      question: "Warum rief der Historiker Carter G. Woodson 1926 den Vorläufer des Black History Month ins Leben?",
      hint: "In vielen Schulbüchern fehlten damals fast alle Beiträge Schwarzer Menschen – genau das wollte er ändern!",
      options: [
        "Als jährliches Musik-Festival für Jazz-Bands",
        "Als internationaler Sportwettbewerb im Februar",
        "Als neues Schulfach für Fremdsprachen",
        "Damit die oft verschwiegene Geschichte Schwarzer Menschen sichtbar wird",
      ],
      correctIndex: 3,
      explanation:
        "Carter G. Woodson gründete 1926 die ‚Negro History Week‘, aus der später der Black History Month entstand. 2026/27 wird dieses 100-jährige Jubiläum – und 30 Jahre BHM in Österreich – gefeiert!",
      linkLabel: "Mehr erfahren: Carter G. Woodson",
      linkHref: "../p/carter-g-woodson/",
    },
  ];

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

  function el(tag, attrs, text) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.entries(attrs).forEach(([k, v]) => {
        if (v !== null && v !== undefined) {
          node.setAttribute(k, String(v));
        }
      });
    }
    if (text !== undefined) {
      node.textContent = text;
    }
    return node;
  }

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
      if (qType && ["alle", "person", "event"].includes(qType)) activeType = qType;
      if (qEpoch && ["alle", "13-18", "19", "1900-1969", "ab-1970"].includes(qEpoch)) {
        activeEpoch = qEpoch;
      }
    } catch {
      // URLSearchParams nicht verfügbar – Standardwerte bleiben aktiv
    }

    function syncControls() {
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
        const qs = q.toString();
        launch3dBtn.setAttribute("href", qs ? `../weltkarte/?${qs}` : "../weltkarte/");
      }
    }

    function applyFilters() {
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
      const liveRegionCounts = {};
      Object.keys(REGION_META).forEach((rid) => {
        if (rid !== "alle") liveRegionCounts[rid] = 0;
      });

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
        item.hidden = !show;
        if (show) {
          visibleTotal++;
          if (type === "person") visiblePeople++;
          else if (type === "event") visibleEvents++;
        }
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
      const regionInfo = REGION_META[activeRegion] || REGION_META.alle;
      const epochLabel = EPOCH_LABELS[activeEpoch] || activeEpoch;

      if (statusEl) {
        if (visibleTotal === stations.length) {
          statusEl.textContent = `Alle ${stations.length} Stationen (${visiblePeople} ${personWord} & ${visibleEvents} ${eventWord}) im Überblick`;
        } else {
          const combo = [];
          if (activeRegion !== "alle") combo.push(regionInfo.label);
          if (activeEpoch !== "alle") combo.push(epochLabel);
          const suffix = combo.length ? ` · ${combo.join(" × ")}` : "";
          statusEl.textContent = `${visibleTotal} von ${stations.length} Stationen${suffix} (${visiblePeople} ${personWord} & ${visibleEvents} ${eventWord})`;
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
      syncControls();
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
        syncControls();
        applyFilters();
      });
    }

    if (typeSelect) {
      typeSelect.addEventListener("change", () => {
        activeType = typeSelect.value || "alle";
        syncControls();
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
        syncControls();
        applyFilters();
      });
    });

    epochButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeEpoch = btn.dataset.epoch || "alle";
        syncControls();
        applyFilters();
      });
    });

    if (searchInput) {
      let debounceTimer = null;
      searchInput.addEventListener("input", () => {
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          syncControls();
          applyFilters();
        }, 80);
      });
    }

    function resetAllExploreFilters() {
      activeRegion = "alle";
      activeType = "alle";
      activeEpoch = "alle";
      if (searchInput) searchInput.value = "";
      syncControls();
      applyFilters();
    }

    if (resetRegionBtn) {
      resetRegionBtn.addEventListener("click", resetAllExploreFilters);
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", resetAllExploreFilters);
    }

    syncControls();
    applyFilters();
  }

  function initExhibitionQuiz() {
    const root = document.getElementById("quiz-app");
    if (!root) return;

    const total = QUIZ_QUESTIONS.length;
    const MAX_JOKERS = 3;
    let currentIndex = 0;
    let score = 0;
    let firstTryHits = 0;
    let streak = 0;
    let bestStreak = 0;
    let jokersLeft = MAX_JOKERS;
    let answered = false;
    const answers = [];

    const OPTION_LETTERS = ["A", "B", "C", "D"];
    const PRAISE_FIRST_TRY = [
      "Volltreffer!",
      "Stark gewusst!",
      "Mega – genau richtig!",
      "Richtig stark kombiniert!",
      "Perfekt getroffen!",
    ];

    function clearRoot() {
      while (root.firstChild) root.removeChild(root.firstChild);
    }

    function renderQuestion(focusHeading) {
      clearRoot();
      answered = false;
      let attempts = 0;
      let usedJokerThisQ = false;
      const q = QUIZ_QUESTIONS[currentIndex];

      const header = el("div", { class: "quiz-meta" });
      const stepLabel = el(
        "span",
        { class: "quiz-step" },
        `Frage ${currentIndex + 1} von ${total}`
      );
      const catBadge = el("span", { class: "quiz-category-badge" }, q.category);
      const scoreBadge = el(
        "span",
        { class: "quiz-score-pill" },
        `Punkte: ${score}/${currentIndex}`
      );
      header.append(stepLabel, catBadge, scoreBadge);

      if (streak >= 2) {
        const streakBadge = el(
          "span",
          { class: "quiz-streak-pill", "aria-label": `${streak} richtige Antworten in Folge` },
          `🔥 ${streak} in Folge!`
        );
        header.append(streakBadge);
      }

      const progressWrap = el("div", { class: "quiz-progress-wrap" });
      const progress = el("progress", {
        class: "quiz-progress",
        max: total,
        value: currentIndex + 1,
        "aria-label": `Fortschritt: Frage ${currentIndex + 1} von ${total}`,
      });
      progressWrap.appendChild(progress);

      const heading = el(
        "h3",
        { id: "quiz-question-heading", class: "quiz-question", tabindex: "-1" },
        q.question
      );

      // Teen-Hilfen: Tipp & 50:50-Joker für häufige Aha- & Erfolgserlebnisse
      const helpersRow = el("div", { class: "quiz-helpers" });
      const hintBtn = el(
        "button",
        { type: "button", class: "btn quiz-helper-btn" },
        "💡 Kleiner Tipp"
      );
      const jokerBtn = el(
        "button",
        {
          type: "button",
          class: "btn quiz-helper-btn",
          ...(jokersLeft <= 0 ? { disabled: "" } : {}),
        },
        `🎯 50:50-Joker (${jokersLeft}× frei)`
      );
      helpersRow.append(hintBtn, jokerBtn);

      const hintBox = el("div", {
        class: "quiz-hint-box",
        "aria-live": "polite",
        hidden: "",
      });
      hintBox.append(
        el("strong", null, "💡 Tipp: "),
        document.createTextNode(q.hint || "")
      );

      function showHint() {
        if (!q.hint) return;
        hintBox.hidden = false;
        hintBtn.disabled = true;
        hintBtn.setAttribute("aria-expanded", "true");
      }

      hintBtn.addEventListener("click", showHint);

      const optionsGrid = el("div", {
        class: "quiz-options",
        role: "group",
        "aria-labelledby": "quiz-question-heading",
      });

      const feedbackBox = el("div", {
        id: "quiz-feedback",
        class: "quiz-feedback",
        "aria-live": "polite",
        hidden: "",
      });

      const actionsRow = el("div", { class: "quiz-actions" });
      const nextBtn = el(
        "button",
        { type: "button", class: "btn btn--primary quiz-next-btn", hidden: "" },
        currentIndex + 1 < total ? "Nächste Frage →" : "Auswertung anzeigen →"
      );
      actionsRow.appendChild(nextBtn);

      const optionButtons = [];

      function finishQuestion(chosenIdx, optText, isCorrect, wasSecondTry) {
        answered = true;
        hintBtn.disabled = true;
        jokerBtn.disabled = true;

        if (isCorrect) {
          score++;
          if (!wasSecondTry) {
            firstTryHits++;
            streak++;
            if (streak > bestStreak) bestStreak = streak;
          } else {
            streak = Math.max(1, streak);
            if (streak > bestStreak) bestStreak = streak;
          }
        } else {
          streak = 0;
        }

        answers.push({
          question: q.question,
          chosenText: optText,
          correctText: q.options[q.correctIndex],
          isCorrect,
          wasSecondTry,
          linkLabel: q.linkLabel,
          linkHref: q.linkHref,
        });

        optionButtons.forEach((optBtn, oIdx) => {
          optBtn.setAttribute("aria-disabled", "true");
          optBtn.disabled = true;
          const iconSpan = optBtn.querySelector(".quiz-option__state");
          if (oIdx === q.correctIndex) {
            optBtn.classList.add("is-correct");
            if (iconSpan) iconSpan.textContent = "✓";
          } else if (oIdx === chosenIdx && !isCorrect) {
            optBtn.classList.add("is-wrong");
            if (iconSpan) iconSpan.textContent = "✕";
          }
        });

        scoreBadge.textContent = `Punkte: ${score}/${currentIndex + 1}`;

        while (feedbackBox.firstChild) feedbackBox.removeChild(feedbackBox.firstChild);
        feedbackBox.className = isCorrect
          ? "quiz-feedback quiz-feedback--correct"
          : "quiz-feedback quiz-feedback--wrong";

        let verdictText = "";
        if (isCorrect && !wasSecondTry) {
          const praise = PRAISE_FIRST_TRY[currentIndex % PRAISE_FIRST_TRY.length];
          verdictText = `✓ ${praise} ${q.options[q.correctIndex]}`;
        } else if (isCorrect && wasSecondTry) {
          verdictText = `✓ Stark beim 2. Versuch gelöst! ${q.options[q.correctIndex]}`;
        } else {
          verdictText = `✕ Knapp daneben – richtig ist: ${q.options[q.correctIndex]}`;
        }

        const verdict = el("p", { class: "quiz-feedback__title" }, verdictText);
        const expl = el("p", { class: "quiz-feedback__text" }, q.explanation);
        const learnLink = el(
          "a",
          { class: "quiz-feedback__link", href: q.linkHref },
          `${q.linkLabel} →`
        );

        feedbackBox.append(verdict, expl, learnLink);
        feedbackBox.hidden = false;
        nextBtn.hidden = false;
      }

      q.options.forEach((optText, idx) => {
        const btn = el("button", {
          type: "button",
          class: "quiz-option",
          "data-option-index": idx,
        });
        const letter = el("span", { class: "quiz-option__letter", "aria-hidden": "true" }, OPTION_LETTERS[idx]);
        const label = el("span", { class: "quiz-option__text" }, optText);
        const stateIcon = el("span", { class: "quiz-option__state", "aria-hidden": "true" }, "");
        btn.append(letter, label, stateIcon);

        btn.addEventListener("click", () => {
          if (answered || btn.disabled) return;
          attempts++;
          const isCorrect = idx === q.correctIndex;

          if (isCorrect) {
            finishQuestion(idx, optText, true, attempts > 1);
            return;
          }

          // 2. Chance beim ersten Danebentippen (sofern noch mindestens 2 aktive Optionen da sind)
          const remainingActive = optionButtons.filter((b) => !b.disabled).length;
          if (attempts === 1 && remainingActive > 2) {
            btn.disabled = true;
            btn.setAttribute("aria-disabled", "true");
            btn.classList.add("is-wrong-retry");
            stateIcon.textContent = "↺";
            showHint();

            while (feedbackBox.firstChild) feedbackBox.removeChild(feedbackBox.firstChild);
            feedbackBox.className = "quiz-feedback quiz-feedback--retry";
            feedbackBox.append(
              el(
                "p",
                { class: "quiz-feedback__title" },
                "↺ Fast! Du hast noch eine 2. Chance – der Tipp oben hilft dir weiter!"
              )
            );
            feedbackBox.hidden = false;
            return;
          }

          finishQuestion(idx, optText, false, attempts > 1);
        });

        optionButtons.push(btn);
        optionsGrid.appendChild(btn);
      });

      jokerBtn.addEventListener("click", () => {
        if (answered || usedJokerThisQ || jokersLeft <= 0) return;
        const wrongActive = optionButtons
          .map((btn, i) => ({ btn, i }))
          .filter((item) => item.i !== q.correctIndex && !item.btn.disabled);
        if (wrongActive.length < 2) return;

        usedJokerThisQ = true;
        jokersLeft--;
        jokerBtn.disabled = true;
        jokerBtn.textContent = `🎯 50:50 aktiv (${jokersLeft}× frei)`;

        // Entferne deterministisch 2 falsche Optionen
        const toEliminate = wrongActive.slice(0, 2);
        toEliminate.forEach(({ btn }) => {
          btn.disabled = true;
          btn.setAttribute("aria-disabled", "true");
          btn.classList.add("is-eliminated");
          const ic = btn.querySelector(".quiz-option__state");
          if (ic) ic.textContent = "—";
        });
      });

      nextBtn.addEventListener("click", () => {
        if (currentIndex + 1 < total) {
          currentIndex++;
          renderQuestion(true);
        } else {
          renderResults();
        }
      });

      root.append(header, progressWrap, heading, helpersRow, hintBox, optionsGrid, feedbackBox, actionsRow);
      if (focusHeading) {
        heading.focus();
      }
    }

    function renderResults() {
      clearRoot();
      const pct = Math.round((score / total) * 100);

      let tierTitle = "";
      let tierMessage = "";
      if (score >= 11) {
        tierTitle = "Absolute Legende – Ausstellungs-Champion! 🏆";
        tierMessage =
          "Richtig stark! Du hast fast alles gewusst und kombiniert – von Gaming-Modulen und GPS bis Rosa Parks, Nelson Mandela und Wien. Teil dein Wissen gerne mit Freund:innen!";
      } else if (score >= 8) {
        tierTitle = "Mega stark – echter BHM-Profi! 🌟";
        tierMessage =
          "Du hast richtig viel drauf quer durch Alltagserfindungen, Musik, Weltraum und Geschichte. Klick dich unten gerne noch in die Themen rein, die dich besonders überrascht haben.";
      } else if (score >= 5) {
        tierTitle = "Stark gemacht – Geschichts-Spürnase! 🔎";
        tierMessage =
          "Viele dieser coolen Fakten lernt man in der Schule kaum – und du hast schon richtig viele geknackt! Mit den Touren und der Weltkarte entdeckst du noch mehr spannende Geschichten.";
      } else {
        tierTitle = "Guter Start – du bist jetzt schlauer als vorher! 🚀";
        tierMessage =
          "Kein Stress – genau zum Entdecken ist diese Ausstellung da! Schau dir kurz die Themen-Touren an und hol dir beim zweiten Durchlauf den Highscore.";
      }

      const summary = el("div", { class: "quiz-summary" });
      const medallion = el("div", { class: "quiz-score-medallion", "aria-label": `${score} von ${total} richtig` });
      medallion.append(el("strong", null, `${score}/${total}`), el("span", null, `${pct} % richtig`));

      const summaryText = el("div", { class: "quiz-summary__body" });
      const title = el("h3", { id: "quiz-results-heading", class: "quiz-results-title", tabindex: "-1" }, tierTitle);
      const statsLine = el(
        "p",
        { class: "quiz-results-stats" },
        `⚡ ${firstTryHits} Volltreffer beim 1. Versuch · 🔥 Beste Serie: ${bestStreak} in Folge`
      );
      const msg = el("p", null, tierMessage);
      const restartBtn = el("button", { type: "button", class: "btn btn--primary" }, "Nochmal spielen & Highscore knacken");
      restartBtn.addEventListener("click", () => {
        currentIndex = 0;
        score = 0;
        firstTryHits = 0;
        streak = 0;
        bestStreak = 0;
        jokersLeft = MAX_JOKERS;
        answers.length = 0;
        renderQuestion(true);
      });
      summaryText.append(title, statsLine, msg, restartBtn);
      summary.append(medallion, summaryText);

      const reviewHeading = el("h4", { class: "quiz-review-heading" }, "Alle 12 Fragen & Aha-Fakten im Rückblick");
      const reviewList = el("ol", { class: "quiz-review-list", role: "list" });

      answers.forEach((ans, idx) => {
        const li = el("li", {
          class: ans.isCorrect
            ? "quiz-review-item quiz-review-item--correct"
            : "quiz-review-item quiz-review-item--wrong",
        });
        const badgeLabel = ans.isCorrect
          ? ans.wasSecondTry
            ? `✓ Frage ${idx + 1}: Beim 2. Versuch gelöst!`
            : `⚡ Frage ${idx + 1}: Volltreffer!`
          : `✕ Frage ${idx + 1}: Aufgelöst`;
        const badge = el("span", { class: "quiz-review-item__badge" }, badgeLabel);
        const qText = el("p", { class: "quiz-review-item__q" }, ans.question);
        const aText = el(
          "p",
          { class: "quiz-review-item__a" },
          ans.isCorrect
            ? `Antwort: ${ans.correctText}`
            : `Deine Wahl: ${ans.chosenText} · Richtig: ${ans.correctText}`
        );
        const link = el("a", { class: "quiz-review-item__link", href: ans.linkHref }, `${ans.linkLabel} →`);
        li.append(badge, qText, aText, link);
        reviewList.appendChild(li);
      });

      root.append(summary, reviewHeading, reviewList);
      title.focus();
    }

    renderQuestion(false);
  }

  document.addEventListener("DOMContentLoaded", () => {
    initExploreWorldMapAndTimeline();
    initExhibitionQuiz();
  });
})();
