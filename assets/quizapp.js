/* BHM-Quiz-App (/quiz/) – eigenständige App-Umgebung im Plakat-Design.
   Progressive Enhancement & CSP-sicher: 0 Inline-Skripte, 0 externe Dienste.
   Start-Screen mit Spielmodi · Antwortkacheln · Tipp, 2. Chance & 50:50-Joker ·
   Feedback-Sheet mit Porträt · XP & Serien · Ergebnis-Ring, Abzeichen & Rückblick. */

(function initBhmQuizApp() {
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

  const screen = document.getElementById("qa-screen");
  if (!screen) return;

  const shell = document.getElementById("qa-shell");
  const soundBtn = document.getElementById("qa-sound");
  const STORE_KEY = "bhm_quiz_app";
  const MAX_JOKERS = 3;
  const QUICK_COUNT = 6;
  const OPTION_KEYS = ["A", "B", "C", "D"];
  const PRAISE = ["Volltreffer!", "Stark gewusst!", "Mega – genau richtig!", "Perfekt kombiniert!", "Richtig stark!"];

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Lokaler Speicher (nur Rekord & Ton-Einstellung, bleibt im Browser) ---------- */
  function loadStore() {
    try {
      const raw = window.localStorage.getItem(STORE_KEY);
      const data = raw ? JSON.parse(raw) : {};
      return {
        bestXp: Number.isFinite(data.bestXp) ? data.bestXp : 0,
        bestScore: typeof data.bestScore === "string" ? data.bestScore.slice(0, 12) : "",
        quickXp: Number.isFinite(data.quickXp) ? data.quickXp : 0,
        quickScore: typeof data.quickScore === "string" ? data.quickScore.slice(0, 12) : "",
        sound: data.sound === true,
      };
    } catch {
      return { bestXp: 0, bestScore: "", quickXp: 0, quickScore: "", sound: false };
    }
  }

  function saveStore() {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(store));
    } catch {
      // Speicher blockiert – Quiz funktioniert trotzdem
    }
  }

  const store = loadStore();

  /* ---------- Kleine Helfer ---------- */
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

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function formatXp(n) {
    return n.toLocaleString("de-AT");
  }

  function personFromQuestion(q) {
    const m = /\/p\/([a-z0-9-]+)\/?$/.exec(q.linkHref || "");
    const name = (q.linkLabel || "").split(":").slice(1).join(":").trim();
    return { slug: m ? m[1] : "", name };
  }

  // Richtungs-Übergänge zwischen Screens (View Transitions mit Fallback)
  function navigate(update, direction) {
    if (!document.startViewTransition || prefersReducedMotion.matches) {
      update();
      return;
    }
    try {
      document.startViewTransition({ update, types: [direction || "forward"] });
    } catch {
      update();
    }
  }

  /* ---------- Soundeffekte (Web Audio, standardmäßig aus) ---------- */
  let audioCtx = null;
  function playTones(notes) {
    if (!store.sound) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      audioCtx = audioCtx || new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      let t = audioCtx.currentTime + 0.01;
      for (const [freq, dur] of notes) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + dur + 0.02);
        t += dur * 0.85;
      }
    } catch {
      // Audio nicht verfügbar
    }
  }
  const SFX = {
    correct: () => playTones([[523, 0.12], [659, 0.12], [784, 0.2]]),
    retry: () => playTones([[440, 0.12], [392, 0.16]]),
    wrong: () => playTones([[392, 0.14], [330, 0.22]]),
    finish: () => playTones([[523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.32]]),
  };

  function buzz(pattern) {
    if (navigator.vibrate && !prefersReducedMotion.matches) {
      try { navigator.vibrate(pattern); } catch { /* ignorieren */ }
    }
  }

  function syncSoundBtn() {
    if (!soundBtn) return;
    soundBtn.setAttribute("aria-pressed", String(store.sound));
    const icon = soundBtn.querySelector(".qa-appbar__sound-icon");
    if (icon) icon.textContent = store.sound ? "🔊" : "🔇";
  }
  if (soundBtn) {
    syncSoundBtn();
    soundBtn.addEventListener("click", () => {
      store.sound = !store.sound;
      saveStore();
      syncSoundBtn();
      if (store.sound) SFX.correct();
    });
  }

  /* ---------- Spielzustand ---------- */
  const state = {
    mode: "full",
    order: [],
    pos: 0,
    xp: 0,
    correct: 0,
    firstTry: 0,
    streak: 0,
    bestStreak: 0,
    jokers: MAX_JOKERS,
    jokersUsed: 0,
    hintsUsed: 0,
    answers: [],
  };

  let keyHandler = null;

  let sheetObserver = null;

  function setScreen(node, focusTarget) {
    if (sheetObserver) { sheetObserver.disconnect(); sheetObserver = null; }
    screen.replaceChildren(node);
    shell?.classList.remove("has-sheet");
    try {
      window.scrollTo({ top: 0, behavior: "instant" });
    } catch {
      window.scrollTo(0, 0);
    }
    if (focusTarget) focusTarget.focus({ preventScroll: true });
  }

  /* ======================= 1. START-SCREEN ======================= */
  function renderStart(moveFocus = false) {
    keyHandler = null;
    const total = QUIZ_QUESTIONS.length;

    const modeFull = el("label", { class: "qa-mode" },
      el("input", { type: "radio", name: "qa-mode", value: "full", checked: state.mode === "full" }),
      el("span", { class: "qa-mode__body" },
        el("span", { class: "qa-mode__icon", "aria-hidden": "true" }, "🏆"),
        el("span", { class: "qa-mode__text" },
          el("strong", null, "Ganze Runde"),
          el("span", null, `${total} Fragen · ca. 5 Minuten`))));
    const modeQuick = el("label", { class: "qa-mode" },
      el("input", { type: "radio", name: "qa-mode", value: "quick", checked: state.mode === "quick" }),
      el("span", { class: "qa-mode__body" },
        el("span", { class: "qa-mode__icon", "aria-hidden": "true" }, "⚡"),
        el("span", { class: "qa-mode__text" },
          el("strong", null, "Schnellrunde"),
          el("span", null, `${QUICK_COUNT} zufällige Fragen · ca. 2 Minuten`))));

    const title = el("h2", { class: "qa-start__title", tabindex: "-1" }, "Wie gut kennst du Schwarze Geschichte?");
    const startBtn = el("button", { type: "button", class: "qa-btn qa-btn--go" }, "Los geht’s!");

    const node = el("section", { class: "qa-card qa-start", "aria-labelledby": "qa-start-title" },
      el("div", { class: "qa-start__logo", "aria-hidden": "true" },
        el("span", { class: "qa-start__logo-top" }, "BHM"),
        el("span", { class: "qa-start__logo-bottom" }, "Quiz")),
      el("p", { class: "qa-kicker" }, "Black History Month · Ausstellungs-Quiz"),
      title,
      el("p", { class: "qa-start__lead" },
        "Gaming, Musik, Weltraum, Mut und Wien: Teste dein Wissen und sammle XP. Keine Angst vor Fehlern – du hast Tipps, eine 2. Chance und Joker."),
      el("fieldset", { class: "qa-modes" },
        el("legend", { class: "qa-modes__legend" }, "Spielmodus wählen"),
        modeFull, modeQuick),
      el("ul", { class: "qa-perks", role: "list" },
        el("li", null, "💡 Tipp bei jeder Frage"),
        el("li", null, "↺ 2. Chance"),
        el("li", null, `🎯 ${MAX_JOKERS}× 50:50-Joker`)),
      startBtn,
      store.bestXp > 0 || store.quickXp > 0
        ? el("p", { class: "qa-start__best" }, `🏆 Deine Rekorde: ${[
            store.bestXp > 0 ? `Ganze Runde ${formatXp(store.bestXp)} XP${store.bestScore ? ` (${store.bestScore})` : ""}` : "",
            store.quickXp > 0 ? `Schnellrunde ${formatXp(store.quickXp)} XP${store.quickScore ? ` (${store.quickScore})` : ""}` : "",
          ].filter(Boolean).join(" · ")}`)
        : null);
    title.id = "qa-start-title";

    node.querySelectorAll('input[name="qa-mode"]').forEach((input) => {
      input.addEventListener("change", () => { state.mode = input.value; });
    });
    startBtn.addEventListener("click", () => navigate(startGame, "forward"));

    setScreen(node, moveFocus ? title : null);
  }

  function startGame() {
    const all = QUIZ_QUESTIONS.map((_, i) => i);
    state.order = state.mode === "quick" ? shuffle(all).slice(0, QUICK_COUNT) : all;
    state.pos = 0;
    state.xp = 0;
    state.correct = 0;
    state.firstTry = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.jokers = MAX_JOKERS;
    state.jokersUsed = 0;
    state.hintsUsed = 0;
    state.answers = [];
    renderQuestion();
  }

  /* ======================= 2. FRAGE-SCREEN ======================= */
  function renderQuestion() {
    const total = state.order.length;
    const q = QUIZ_QUESTIONS[state.order[state.pos]];
    let attempts = 0;
    let answered = false;
    let usedJoker = false;
    let hintShown = false;

    // Segment-Fortschritt (visuell) + native <progress> (Screenreader)
    const segments = el("ol", { class: "qa-segments", "aria-hidden": "true", role: "list" });
    for (let i = 0; i < total; i++) {
      let cls = "qa-seg";
      if (i < state.answers.length) cls += state.answers[i].isCorrect ? " is-correct" : " is-missed";
      else if (i === state.pos) cls += " is-current";
      segments.append(el("li", { class: cls }));
    }
    const progress = el("progress", {
      class: "visually-hidden",
      max: total,
      value: state.pos + 1,
      "aria-label": "Fortschritt",
      "aria-valuetext": `Frage ${state.pos + 1} von ${total}`,
    });

    const xpChip = el("span", { class: "qa-chip qa-chip--xp" }, `⭐ ${formatXp(state.xp)} XP`);
    const stats = el("div", { class: "qa-stats" },
      el("span", { class: "qa-chip qa-chip--step" }, `Frage ${state.pos + 1}/${total}`),
      el("span", { class: "qa-chip qa-chip--cat" }, q.category),
      state.streak >= 2 ? el("span", { class: "qa-chip qa-chip--streak" }, `🔥 ${state.streak} in Folge`) : null,
      xpChip);

    const heading = el("h2", { id: "qa-question", class: "qa-question", tabindex: "-1" }, q.question);

    const hintBox = el("p", { id: "qa-hint-box", class: "qa-hint", hidden: true }, el("strong", null, "💡 Tipp: "), q.hint || "");
    const retryNote = el("p", { class: "qa-retry", role: "status", "aria-live": "polite" });

    const hintBtn = el("button", { type: "button", class: "qa-helper", "aria-expanded": "false", "aria-controls": "qa-hint-box" }, "💡 Tipp");
    const jokerBtn = el("button", { type: "button", class: "qa-helper", disabled: state.jokers <= 0 },
      `🎯 50:50 · ${state.jokers}×`);
    const helpers = el("div", { class: "qa-helpers" }, hintBtn, jokerBtn);

    const optionsGrid = el("div", { class: "qa-options", role: "group", "aria-labelledby": "qa-question" });
    const optionBtns = q.options.map((text, idx) => {
      const btn = el("button", { type: "button", class: `qa-opt qa-opt--${idx}`, "data-index": idx },
        el("span", { class: "qa-opt__key", "aria-hidden": "true" }, OPTION_KEYS[idx]),
        el("span", { class: "qa-opt__text" }, text),
        el("span", { class: "qa-opt__state", "aria-hidden": "true" }));
      btn.addEventListener("click", () => choose(idx));
      optionsGrid.append(btn);
      return btn;
    });

    function showHint() {
      if (hintShown || !q.hint) return;
      hintShown = true;
      state.hintsUsed++;
      hintBox.hidden = false;
      hintBtn.disabled = true;
      hintBtn.setAttribute("aria-expanded", "true");
    }
    hintBtn.addEventListener("click", showHint);

    jokerBtn.addEventListener("click", () => {
      if (answered || usedJoker || state.jokers <= 0) return;
      const wrong = shuffle(optionBtns.filter((b, i) => i !== q.correctIndex && !b.disabled));
      // Immer mindestens eine falsche Option übrig lassen (echtes 50:50, nie 100:0 nach 2. Chance)
      const toRemove = Math.min(2, wrong.length - 1);
      if (toRemove < 1) return;
      usedJoker = true;
      state.jokers--;
      state.jokersUsed++;
      jokerBtn.disabled = true;
      jokerBtn.textContent = `🎯 50:50 aktiv · ${state.jokers}×`;
      wrong.slice(0, toRemove).forEach((b) => {
        b.disabled = true;
        b.classList.add("is-eliminated");
        b.querySelector(".qa-opt__state").textContent = "—";
      });
      retryNote.textContent = toRemove === 2
        ? "50:50-Joker aktiv – zwei falsche Antworten wurden gestrichen."
        : "50:50-Joker aktiv – eine weitere falsche Antwort wurde gestrichen.";
    });

    function choose(idx) {
      const btn = optionBtns[idx];
      if (answered || !btn || btn.disabled) return;
      attempts++;
      if (idx === q.correctIndex) {
        finish(idx, true);
        return;
      }
      const stillActive = optionBtns.filter((b) => !b.disabled).length;
      if (attempts === 1 && stillActive > 2) {
        btn.disabled = true;
        btn.classList.add("is-retry");
        btn.querySelector(".qa-opt__state").textContent = "↺";
        showHint();
        retryNote.textContent = "Fast! Du hast noch eine 2. Chance – der Tipp hilft dir.";
        SFX.retry();
        buzz(40);
        return;
      }
      finish(idx, false);
    }

    function finish(chosenIdx, isCorrect) {
      answered = true;
      const secondTry = attempts > 1;
      let gained;
      if (isCorrect && !secondTry) {
        state.streak++;
        state.firstTry++;
        gained = 100 + Math.min(100, (state.streak - 1) * 20);
      } else if (isCorrect) {
        state.streak = Math.max(1, state.streak);
        gained = 50;
      } else {
        state.streak = 0;
        gained = 10;
      }
      if (isCorrect) state.correct++;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      state.xp += gained;

      state.answers.push({
        q,
        chosenText: q.options[chosenIdx],
        isCorrect,
        secondTry,
        gained,
      });

      hintBtn.disabled = true;
      jokerBtn.disabled = true;
      retryNote.textContent = "";
      optionBtns.forEach((b, i) => {
        b.disabled = true;
        if (i === q.correctIndex) {
          b.classList.add("is-correct");
          b.querySelector(".qa-opt__state").textContent = "✓";
        } else if (i === chosenIdx && !isCorrect) {
          b.classList.add("is-wrong");
          b.querySelector(".qa-opt__state").textContent = "✕";
        }
      });
      xpChip.textContent = `⭐ ${formatXp(state.xp)} XP`;
      xpChip.classList.add("is-bumped");

      if (isCorrect) { SFX.correct(); buzz(30); } else { SFX.wrong(); buzz([30, 60, 30]); }
      showSheet(isCorrect, secondTry, gained);
    }

    function showSheet(isCorrect, secondTry, gained) {
      const person = personFromQuestion(q);
      let verdict;
      if (isCorrect && !secondTry) verdict = PRAISE[state.pos % PRAISE.length];
      else if (isCorrect) verdict = "Stark beim 2. Versuch!";
      else verdict = "Knapp daneben – jetzt weißt du’s!";

      const isLast = state.pos + 1 >= total;
      const nextBtn = el("button", { type: "button", class: "qa-btn qa-btn--next" }, isLast ? "Ergebnis ansehen →" : "Weiter →");
      const sheetTitle = el("p", { id: "qa-sheet-title", class: "qa-sheet__title" },
        el("span", { class: "qa-sheet__icon", "aria-hidden": "true" }, isCorrect ? "✓" : "★"),
        el("span", { class: "qa-sheet__verdict" }, verdict),
        el("span", { class: "qa-sheet__xp" }, `+${gained} XP`));

      const portrait = person.slug
        ? el("img", {
            class: "qa-sheet__portrait",
            src: `../assets/portraits/${person.slug}.jpg`,
            alt: `Porträt von ${person.name}`,
            width: "60",
            height: "80",
            decoding: "async",
          })
        : null;

      const sheet = el("div", {
          class: `qa-sheet ${isCorrect ? "qa-sheet--correct" : "qa-sheet--learn"}`,
          role: "region",
          "aria-labelledby": "qa-sheet-title",
        },
        el("div", { class: "qa-sheet__inner" },
          el("div", { class: "qa-sheet__live", role: "alert", "aria-live": "assertive" }, sheetTitle,
            isCorrect ? null : el("p", { class: "qa-sheet__answer" }, `Richtig ist: ${q.options[q.correctIndex]}`)),
          el("div", { class: "qa-sheet__body" },
            portrait,
            el("div", { class: "qa-sheet__text" },
              person.name ? el("p", { class: "qa-sheet__who" }, `Lerne kennen: ${person.name}`) : null,
              el("p", { class: "qa-sheet__expl" }, q.explanation),
              el("a", { class: "qa-sheet__link", href: q.linkHref }, `${q.linkLabel} →`))),
          nextBtn));

      nextBtn.addEventListener("click", () => {
        if (isLast) {
          navigate(renderResults, "forward");
        } else {
          state.pos++;
          navigate(renderQuestion, "forward");
        }
      });

      screen.append(sheet);
      shell?.classList.add("has-sheet");
      // Platz unter der Karte reservieren, damit das Sheet nichts verdeckt
      const syncSheetHeight = () => {
        if (sheet.isConnected) shell?.style.setProperty("--qa-sheet-h", `${Math.ceil(sheet.getBoundingClientRect().height)}px`);
      };
      syncSheetHeight();
      if ("ResizeObserver" in window) {
        sheetObserver = new ResizeObserver(syncSheetHeight);
        sheetObserver.observe(sheet);
      }
      nextBtn.focus({ preventScroll: true });
    }

    keyHandler = (ev) => {
      if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
      if (answered) return;
      const key = ev.key.toUpperCase();
      let idx = OPTION_KEYS.indexOf(key);
      if (idx < 0 && /^[1-4]$/.test(ev.key)) idx = Number(ev.key) - 1;
      if (idx >= 0 && idx < optionBtns.length) {
        const tag = (document.activeElement?.tagName || "").toLowerCase();
        if (tag === "input" || tag === "textarea") return;
        ev.preventDefault();
        choose(idx);
      }
    };

    const node = el("section", { class: "qa-card qa-q", "aria-labelledby": "qa-question" },
      el("div", { class: "qa-top" }, segments, progress),
      stats,
      heading,
      optionsGrid,
      retryNote,
      helpers,
      hintBox,
      el("p", { class: "qa-keys-hint", "aria-hidden": "true" }, "Tastatur: 1–4 oder A–D"));

    setScreen(node, heading);
  }

  /* ======================= 3. ERGEBNIS-SCREEN ======================= */
  function renderResults() {
    keyHandler = null;
    const total = state.order.length;
    const pct = Math.round((state.correct / total) * 100);

    let tierTitle;
    let tierMsg;
    if (state.correct === total) {
      tierTitle = "Absolute Legende! 🏆";
      tierMsg = "Alles richtig – du hast jede einzelne Frage geknackt! Fordere jetzt deine Freund:innen heraus!";
    } else if (pct >= 90) {
      tierTitle = "Absolute Legende! 🏆";
      tierMsg = "Du hast fast alles gewusst – richtig stark! Fordere jetzt deine Freund:innen heraus!";
    } else if (pct >= 65) {
      tierTitle = "Mega stark – echtes BHM-Profiwissen! 🌟";
      tierMsg = "Du hast richtig viel drauf. Klick dich in die Geschichten, die dich am meisten überrascht haben.";
    } else if (pct >= 40) {
      tierTitle = "Stark gemacht – Geschichts-Spürnase! 🔎";
      tierMsg = "Viele dieser Fakten lernt man in der Schule kaum – und du hast schon einige geknackt. Mit den Touren entdeckst du noch mehr.";
    } else {
      tierTitle = "Guter Start – du weißt jetzt mehr als vorher! 🚀";
      tierMsg = "Genau zum Entdecken ist die Ausstellung da. Schau dir die Touren an und hol dir beim nächsten Versuch mehr XP.";
    }

    // Getrennte Rekorde je Modus (Ganze Runde / Schnellrunde)
    const isQuick = state.mode === "quick";
    const isNewBest = state.xp > (isQuick ? store.quickXp : store.bestXp);
    if (isNewBest) {
      if (isQuick) {
        store.quickXp = state.xp;
        store.quickScore = `${state.correct}/${total}`;
      } else {
        store.bestXp = state.xp;
        store.bestScore = `${state.correct}/${total}`;
      }
      saveStore();
    }

    // Abzeichen (alle erreichbar, stärken Erfolgserlebnisse)
    const badges = [];
    badges.push(["🎓", "Neugier-Abzeichen", "Quiz bis zum Ende gespielt"]);
    if (state.bestStreak >= 3) badges.push(["🔥", "Serien-Held:in", `${state.bestStreak} Treffer in Folge`]);
    if (state.firstTry >= Math.ceil(total / 2)) badges.push(["⚡", "Blitzmerker:in", `${state.firstTry} Volltreffer beim 1. Versuch`]);
    if (state.jokersUsed === 0) badges.push(["🎯", "Ohne Joker", "Kein 50:50 gebraucht"]);
    if (state.correct === total) badges.push(["👑", "Perfekte Runde", "Alle Fragen richtig"]);

    const ring = el("progress", {
      class: "qa-ring",
      max: "100",
      value: String(pct),
      "aria-label": "Ergebnis",
      "aria-valuetext": `${state.correct} von ${total} richtig`,
    });
    ring.style.setProperty("--value", "0");

    const title = el("h2", { class: "qa-result__title", tabindex: "-1" }, tierTitle);

    const confetti = el("div", { class: "qa-confetti", "aria-hidden": "true" });
    for (let i = 0; i < 28; i++) {
      const piece = el("span");
      piece.style.setProperty("--x", `${Math.round(Math.random() * 100)}%`);
      piece.style.setProperty("--d", `${(Math.random() * 0.6).toFixed(2)}s`);
      piece.style.setProperty("--r", `${Math.round(Math.random() * 540 - 270)}deg`);
      piece.style.setProperty("--c", ["#E5A93B", "#8F2D36", "#1E5650", "#E9A7B5", "#A9CB80"][i % 5]);
      confetti.append(piece);
    }

    const reviewList = el("ol", { class: "qa-review", role: "list" });
    state.answers.forEach((a, i) => {
      reviewList.append(el("li", { class: `qa-review__item ${a.isCorrect ? "is-correct" : "is-missed"}` },
        el("span", { class: "qa-review__badge" },
          a.isCorrect ? (a.secondTry ? `✓ Frage ${i + 1} · 2. Versuch` : `⚡ Frage ${i + 1} · Volltreffer`) : `★ Frage ${i + 1} · Dazugelernt`),
        el("p", { class: "qa-review__q" }, a.q.question),
        el("p", { class: "qa-review__a" },
          a.isCorrect ? `Antwort: ${a.q.options[a.q.correctIndex]}` : `Deine Wahl: ${a.chosenText} · Richtig: ${a.q.options[a.q.correctIndex]}`),
        el("a", { class: "qa-review__link", href: a.q.linkHref }, `${a.q.linkLabel} →`)));
    });

    const againBtn = el("button", { type: "button", class: "qa-btn qa-btn--go" }, "Noch einmal spielen");
    againBtn.addEventListener("click", () => navigate(() => renderStart(true), "backward"));

    const node = el("section", { class: "qa-card qa-result", "aria-labelledby": "qa-result-title" },
      confetti,
      el("div", { class: "qa-ring-wrap" },
        ring,
        el("div", { class: "qa-ring__content", "aria-hidden": "true" },
          el("strong", null, `${state.correct}/${total}`),
          el("span", null, "richtig"))),
      title,
      el("p", { class: "qa-result__msg" }, tierMsg),
      el("ul", { class: "qa-result__stats", role: "list" },
        el("li", null, `⭐ ${formatXp(state.xp)} XP`),
        el("li", null, `⚡ ${state.firstTry} Volltreffer`),
        el("li", null, `🔥 Beste Serie: ${state.bestStreak}`)),
      isNewBest ? el("p", { class: "qa-result__record" }, "🏆 Neuer persönlicher Rekord!") : null,
      el("h3", { class: "qa-result__sub" }, "Deine Abzeichen"),
      el("ul", { class: "qa-badges", role: "list" },
        ...badges.map(([icon, name, desc]) => el("li", { class: "qa-badge" },
          el("span", { class: "qa-badge__icon", "aria-hidden": "true" }, icon),
          el("span", { class: "qa-badge__text" }, el("strong", null, name), el("span", null, desc))))),
      el("div", { class: "qa-result__actions" },
        againBtn,
        el("a", { class: "qa-btn qa-btn--ghost", href: "../touren/" }, "Themen-Touren entdecken"),
        el("a", { class: "qa-btn qa-btn--ghost", href: "../weltkarte/" }, "3D-Weltkarte")),
      el("details", { class: "qa-review-wrap" },
        el("summary", null, "Rückblick: alle Fragen & Aha-Fakten"),
        reviewList));
    title.id = "qa-result-title";

    setScreen(node, title);
    SFX.finish();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => ring.style.setProperty("--value", String(pct)));
    });
  }

  document.addEventListener("keydown", (ev) => {
    if (keyHandler) keyHandler(ev);
  });

  renderStart();
})();
