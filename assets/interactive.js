/* Interaktive Museums-Erlebnismodule (Progressive Enhancement, 100 % lokal & CYBORG-CSP-sicher):
   - Feature A: Interaktive SVG-Weltkarte & kombinierter Gesamt-Zeitstrahl (76 Stationen)
   - Feature B: Interaktives Ausstellungs-Quiz (12 faktengeprüfte Fragen, 0 Cookies, 0 Tracking)
*/

(function initBhmInteractive() {
  "use strict";

  const QUIZ_QUESTIONS = [
    {
      category: "Erfindungen im Alltag",
      question: "Welche Mathematikerin berechnete bei der US-Marine präzise Modelle der Erdform (Geoid) und schuf damit eine wesentliche Grundlage für GPS?",
      options: [
        "Dr. Gladys West",
        "Dr. Marian Croak",
        "Dr. Patricia Bath",
        "Mary Beatrice Davidson Kenner",
      ],
      correctIndex: 0,
      explanation:
        "Dr. Gladys West wertete ab den 1960er-Jahren Satellitendaten aus und berücksichtigte Schwerkraft, Gezeiten und die unregelmäßige Erdform. Jede moderne Navigations-App baut auf diesen mathematischen Modellen auf.",
      linkLabel: "Mehr erfahren: Dr. Gladys West",
      linkHref: "../p/15-gladys-west/",
    },
    {
      category: "Wien & DACH",
      question: "Welcher US-amerikanische Chemiker promovierte 1931 an der Universität Wien, nachdem ihm in Harvard aus rassistischen Gründen eine Promotionsstelle verwehrt worden war?",
      options: [
        "Dr. Charles R. Drew",
        "Dr. Percy Lavon Julian",
        "George Washington Carver",
        "Lewis Latimer",
      ],
      correctIndex: 1,
      explanation:
        "Dr. Percy Lavon Julian schloss sein Doktorat in organischer Chemie 1931 bei Ernst Späth an der Universität Wien ab. Später entwickelte er bahnbrechende Verfahren zur Synthese von Physostigmin, Cortison und anderen lebenswichtigen Medikamenten.",
      linkLabel: "Mehr erfahren: Dr. Percy Lavon Julian",
      linkHref: "../p/percy-lavon-julian/",
    },
    {
      category: "Erfindungen & Gaming",
      question: "Was revolutionierte Jerry Lawson 1976 mit dem Team der Heimkonsole „Fairchild Channel F“?",
      options: [
        "Die erste optische Computermaus",
        "Das erste Farb-Monitor-System für Großrechner",
        "Austauschbare Videospiel-Steckmodule (Cartridges)",
        "Digitale Sprachübertragung über das Internet (VoIP)",
      ],
      correctIndex: 2,
      explanation:
        "Vor 1976 waren Videospiele meist fest in den Konsolen verlötet. Jerry Lawsons Cartridge-Prinzip machte es erstmals möglich, Spiele einfach zu wechseln – ein Grundprinzip für Atari, Nintendo, Game Boy und moderne Konsolen.",
      linkLabel: "Mehr erfahren: Jerry Lawson",
      linkHref: "../p/12-jerry-lawson/",
    },
    {
      category: "Wien & Geschichte",
      question: "Wessen Tochter Josefine setzte sich nach 1796 mutig mit Bittgesuchen gegen die unwürdige Zurschaustellung ihres Vaters im Wiener Naturalienkabinett ein?",
      options: [
        "Die Tochter von Anton Wilhelm Amo",
        "Die Tochter von Toussaint Louverture",
        "Die Tochter von W. E. B. Du Bois",
        "Die Tochter von Angelo Soliman",
      ],
      correctIndex: 3,
      explanation:
        "Angelo Soliman war im 18. Jahrhundert ein hochgebildetes Mitglied der Wiener Freimaurerloge „Zur wahren Eintracht“. Nach seinem Tod 1796 wurde er gegen den Willen seiner Familie präpariert und ausgestellt – Josefines Proteste gelten als frühe Stimmen Schwarzen Widerstands in Wien.",
      linkLabel: "Mehr erfahren: Angelo Soliman",
      linkHref: "../p/10-angelo-soliman/",
    },
    {
      category: "Afrika & Wissen",
      question: "Welche westafrikanische Stadt entwickelte sich ab dem 13./14. Jahrhundert im Mali-Reich zu einem weltberühmten Zentrum für Handel, Astronomie, Recht und Manuskripte?",
      options: [
        "Timbuktu",
        "Soweto",
        "Nairobi",
        "Luanda",
      ],
      correctIndex: 0,
      explanation:
        "Unter Herrschern wie Mansa Musa blühte Timbuktu als Handels- und Gelehrtenmetropole mit Universitäten, Bibliotheken und zehntausenden erhaltenen Handschriften. Die Stadt widerlegt koloniale Mythen einer angeblich geschichtslosen Vergangenheit Afrikas.",
      linkLabel: "Mehr erfahren: Mali-Reich & Timbuktu",
      linkHref: "../ereignisse/mali-reich-und-timbuktu/",
    },
    {
      category: "Karibik & Freiheit",
      question: "Welches Land ging 1804 aus dem einzigen dauerhaft erfolgreichen Aufstand versklavter Menschen der modernen Weltgeschichte als erste unabhängige Schwarze Republik hervor?",
      options: [
        "Jamaika",
        "Haiti",
        "Trinidad",
        "Barbados",
      ],
      correctIndex: 1,
      explanation:
        "Während der Haitianischen Revolution (1791–1804) besiegten vormals Versklavte – darunter Toussaint Louverture – das französische Kolonialsystem. Am 1. Jänner 1804 wurde die Republik Haiti als Symbol globaler Freiheit ausgerufen.",
      linkLabel: "Mehr erfahren: Haitianische Revolution",
      linkHref: "../ereignisse/haitianische-revolution/",
    },
    {
      category: "Bürgerrechte",
      question: "Welche Journalistin weigerte sich bereits 1884 – 71 Jahre vor Rosa Parks –, ihren bezahlten Erste-Klasse-Sitzplatz im Zug zu räumen, und verklagte später erfolgreich die Bahngesellschaft?",
      options: [
        "Fannie Lou Hamer",
        "Shirley Chisholm",
        "Ida B. Wells-Barnett",
        "Sojourner Truth",
      ],
      correctIndex: 2,
      explanation:
        "Die damals 21-jährige Ida B. Wells-Barnett klagte in erster Instanz erfolgreich gegen die Eisenbahngesellschaft in Tennessee. Mit datengestützten Recherchen wie „Southern Horrors“ begründete sie zudem den modernen investigativen Journalismus gegen Lynchmorde.",
      linkLabel: "Mehr erfahren: Ida B. Wells-Barnett",
      linkHref: "../p/ida-b-wells/",
    },
    {
      category: "Wissenschaft & Raumfahrt",
      question: "Vor welchem historischen Meilenstein 1962 verlangte Astronaut John Glenn ausdrücklich, dass Katherine Johnson die Computerberechnungen der Flugbahn von Hand nachrechnete?",
      options: [
        "Vor der Apollo-11-Mondlandung",
        "Vor dem Start des Space Shuttles Endeavour",
        "Vor der Inbetriebnahme der ISS",
        "Vor dem ersten bemannten US-Orbitalflug",
      ],
      correctIndex: 3,
      explanation:
        "John Glenn misstraute den damals noch neuen elektronischen IBM-Großrechnern und vertraute Katherine Johnsons Präzision. Ihre Handrechnungen sicherten den erfolgreichen Orbitalflug – und später auch die Bahnen von Apollo 11.",
      linkLabel: "Mehr erfahren: Katherine Johnson",
      linkHref: "../p/katherine-johnson/",
    },
    {
      category: "DACH & Bewegung",
      question: "Welches bahnbrechende Buch aus dem Jahr 1986 – mit herausgegeben von May Ayim – gilt als Gründungsdokument der modernen afrodeutschen Bewegung?",
      options: [
        "Farbe bekennen",
        "The Souls of Black Folk",
        "Sister Outsider",
        "Die Verdammten dieser Erde",
      ],
      correctIndex: 0,
      explanation:
        "In „Farbe bekennen“ schrieben afrodeutsche Frauen erstmals ihre eigenen Geschichten, Analysen und Lebensrealitäten in Deutschland auf. Gemeinsam mit der Gründung der Initiative Schwarze Deutsche (ISD, 1985/1986) prägte das Werk die Selbstbezeichnung „afrodeutsch“.",
      linkLabel: "Mehr erfahren: ISD & „Farbe bekennen“",
      linkHref: "../ereignisse/afrodeutsche-bewegung-isd-farbe-bekennen/",
    },
    {
      category: "Afrika & Klimaschutz",
      question: "Wofür erhielt die kenianische Biologin und Umweltaktivistin Wangari Maathai 2004 als erste afrikanische Frau den Friedensnobelpreis?",
      options: [
        "Für die Entwicklung eines Impfstoffs gegen Malaria",
        "Für das Green Belt Movement, Demokratie- & Umweltschutz",
        "Für die Ausarbeitung der kenianischen Verfassung 1963",
        "Für die Gründung der Panafrikanischen Bibliothek",
      ],
      correctIndex: 1,
      explanation:
        "Wangari Maathai gründete 1977 in Kenia das Green Belt Movement, das überwiegend von Frauen getragen über 50 Millionen Bäume pflanzte. Die Bewegung verband ökologische Wiederaufforstung untrennbar mit Frauenrechten und Basisdemokratie.",
      linkLabel: "Mehr erfahren: Wangari Maathai",
      linkHref: "../p/09-wangari-maathai/",
    },
    {
      category: "Karibik & Großbritannien",
      question: "Welches berühmte Londoner Kulturereignis geht auf den ersten „Caribbean Carnival“ zurück, den Claudia Jones 1959 als Zeichen gegen rassistische Gewalt organisierte?",
      options: [
        "Das Edinburgh Fringe Festival",
        "Das Glastonbury Festival",
        "Der Notting Hill Carnival",
        "Das Brighton Pride Festival",
      ],
      correctIndex: 2,
      explanation:
        "Die aus Trinidad stammende Journalistin und Aktivistin Claudia Jones wurde 1955 nach Großbritannien deportiert und gründete 1958 in London die „West Indian Gazette“. Ihr Hallen-Karneval 1959 stärkte die karibische Gemeinschaft und legte den Grundstein für den Notting Hill Carnival.",
      linkLabel: "Mehr erfahren: Claudia Jones",
      linkHref: "../p/07-claudia-jones/",
    },
    {
      category: "Südafrika & Widerstand",
      question: "Was löste am 16. Juni 1976 den massenhaften Protest von 10.000 bis 20.000 Schwarzen Schülerinnen und Schülern im südafrikanischen Soweto aus?",
      options: [
        "Die Schließung aller Bibliotheken in Johannesburg",
        "Die Einführung von Schulgebühren an Universitäten",
        "Ein landesweites Verbot von Sportvereinen",
        "Die Zwangsverordnung, Unterricht auf Afrikaans abzuhalten",
      ],
      correctIndex: 3,
      explanation:
        "Die Apartheid-Regierung wollte Schülerinnen und Schüler im minderwertigen Bantu-Bildungssystem zwingen, wichtige Fächer auf Afrikaans – der Sprache des Unterdrückungsregimes – zu lernen. Der Soweto-Aufstand wurde trotz brutaler Gewalt zu einem internationalen Wendepunkt gegen die Apartheid.",
      linkLabel: "Mehr erfahren: Der Soweto-Aufstand",
      linkHref: "../ereignisse/soweto-aufstand/",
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
    const statusEl = document.getElementById("explore-status");
    const mapStatusEl = document.getElementById("map-region-status");
    const emptyEl = document.getElementById("explore-empty");
    const resetBtn = document.getElementById("reset-explore-btn");
    const resetRegionBtn = document.getElementById("reset-region-btn");

    const mapHotspots = Array.from(document.querySelectorAll("[data-region-select]"));
    const regionButtons = Array.from(document.querySelectorAll(".region-pill[data-region]"));
    const typeButtons = Array.from(document.querySelectorAll(".type-pill[data-type]"));
    const epochButtons = Array.from(document.querySelectorAll(".epoch-pill[data-epoch]"));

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

    function syncButtons() {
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
      if (resetRegionBtn) {
        resetRegionBtn.hidden = activeRegion === "alle";
      }
    }

    function applyFilters() {
      const tokens = (searchInput?.value || "")
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean);

      let visibleTotal = 0;
      let visiblePeople = 0;
      let visibleEvents = 0;

      for (const item of stations) {
        const regions = (item.dataset.regions || "").split(",").filter(Boolean);
        const type = item.dataset.type || "";
        const epoch = item.dataset.epoch || "";
        const hay = (item.dataset.search || "").toLowerCase();

        const matchRegion = activeRegion === "alle" || regions.includes(activeRegion);
        const matchType = activeType === "alle" || type === activeType;
        const matchEpoch = activeEpoch === "alle" || epoch === activeEpoch;
        const matchQuery = tokens.length === 0 || tokens.every((tok) => hay.includes(tok));

        const show = matchRegion && matchType && matchEpoch && matchQuery;
        item.hidden = !show;
        if (show) {
          visibleTotal++;
          if (type === "person") visiblePeople++;
          else if (type === "event") visibleEvents++;
        }
      }

      const personWord = visiblePeople === 1 ? "Persönlichkeit" : "Persönlichkeiten";
      const eventWord = visibleEvents === 1 ? "Moment" : "Momente";
      const regionInfo = REGION_META[activeRegion] || REGION_META.alle;

      if (statusEl) {
        if (visibleTotal === stations.length) {
          statusEl.textContent = `Alle ${stations.length} Stationen (${visiblePeople} ${personWord} & ${visibleEvents} ${eventWord}) im Überblick`;
        } else {
          const regionSuffix = activeRegion === "alle" ? "" : ` in ${regionInfo.label}`;
          statusEl.textContent = `${visibleTotal} von ${stations.length} Stationen${regionSuffix} angezeigt (${visiblePeople} ${personWord} & ${visibleEvents} ${eventWord})`;
        }
      }

      if (mapStatusEl) {
        if (activeRegion === "alle") {
          mapStatusEl.textContent = `Alle Regionen aktiv · Klicke auf eine Region auf der Karte oder einen Button, um den Zeitstrahl zu filtern.`;
        } else {
          mapStatusEl.textContent = `Aktive Region: ${regionInfo.label} – ${regionInfo.desc}`;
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
      syncButtons();
      applyFilters();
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
        syncButtons();
        applyFilters();
      });
    });

    epochButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeEpoch = btn.dataset.epoch || "alle";
        syncButtons();
        applyFilters();
      });
    });

    if (searchInput) {
      let debounceTimer = null;
      searchInput.addEventListener("input", () => {
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(applyFilters, 80);
      });
    }

    if (resetRegionBtn) {
      resetRegionBtn.addEventListener("click", () => {
        activeRegion = "alle";
        syncButtons();
        applyFilters();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        activeRegion = "alle";
        activeType = "alle";
        activeEpoch = "alle";
        if (searchInput) searchInput.value = "";
        syncButtons();
        applyFilters();
        searchInput?.focus();
      });
    }

    syncButtons();
    applyFilters();
  }

  function initExhibitionQuiz() {
    const root = document.getElementById("quiz-app");
    if (!root) return;

    const total = QUIZ_QUESTIONS.length;
    let currentIndex = 0;
    let score = 0;
    let answered = false;
    const answers = [];

    const OPTION_LETTERS = ["A", "B", "C", "D"];

    function clearRoot() {
      while (root.firstChild) root.removeChild(root.firstChild);
    }

    function renderQuestion(focusHeading) {
      clearRoot();
      answered = false;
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
          if (answered) return;
          answered = true;
          const isCorrect = idx === q.correctIndex;
          if (isCorrect) score++;

          answers.push({
            question: q.question,
            chosenText: optText,
            correctText: q.options[q.correctIndex],
            isCorrect,
            linkLabel: q.linkLabel,
            linkHref: q.linkHref,
          });

          const allOpts = Array.from(optionsGrid.querySelectorAll(".quiz-option"));
          allOpts.forEach((optBtn, oIdx) => {
            optBtn.setAttribute("aria-disabled", "true");
            optBtn.disabled = true;
            const iconSpan = optBtn.querySelector(".quiz-option__state");
            if (oIdx === q.correctIndex) {
              optBtn.classList.add("is-correct");
              if (iconSpan) iconSpan.textContent = "✓";
            } else if (oIdx === idx && !isCorrect) {
              optBtn.classList.add("is-wrong");
              if (iconSpan) iconSpan.textContent = "✕";
            }
          });

          scoreBadge.textContent = `Punkte: ${score}/${currentIndex + 1}`;

          while (feedbackBox.firstChild) feedbackBox.removeChild(feedbackBox.firstChild);
          feedbackBox.className = isCorrect
            ? "quiz-feedback quiz-feedback--correct"
            : "quiz-feedback quiz-feedback--wrong";

          const verdict = el(
            "p",
            { class: "quiz-feedback__title" },
            isCorrect
              ? `✓ Richtig! ${q.options[q.correctIndex]}`
              : `✕ Nicht ganz richtig. Richtige Antwort: ${q.options[q.correctIndex]}`
          );
          const expl = el("p", { class: "quiz-feedback__text" }, q.explanation);
          const learnLink = el(
            "a",
            { class: "quiz-feedback__link", href: q.linkHref },
            `${q.linkLabel} →`
          );

          feedbackBox.append(verdict, expl, learnLink);
          feedbackBox.hidden = false;
          nextBtn.hidden = false;
        });

        optionsGrid.appendChild(btn);
      });

      nextBtn.addEventListener("click", () => {
        if (currentIndex + 1 < total) {
          currentIndex++;
          renderQuestion(true);
        } else {
          renderResults();
        }
      });

      root.append(header, progressWrap, heading, optionsGrid, feedbackBox, actionsRow);
      if (focusHeading) {
        heading.focus();
      }
    }

    function renderResults() {
      clearRoot();
      const pct = Math.round((score / total) * 100);

      let tierTitle = "";
      let tierMessage = "";
      if (score >= 10) {
        tierTitle = "Hervorragend – echtes Ausstellungswissen!";
        tierMessage =
          "Du kennst zentrale Persönlichkeiten, Erfindungen und Wendepunkte von Timbuktu über Wien bis zur Bürgerrechtsbewegung beeindruckend genau. Schau dir gerne auch noch die weniger bekannten Stationen auf der Weltkarte an.";
      } else if (score >= 7) {
        tierTitle = "Sehr stark – viel gewusst und Neues entdeckt!";
        tierMessage =
          "Du hast ein sehr gutes Fundament quer durch Wissenschaft, Widerstand, Afrika, Karibik und den deutschsprachigen Raum. Über die Links unten kannst du jede Frage noch einmal in Ruhe vertiefen.";
      } else {
        tierTitle = "Schöner Einstieg – Geschichte lebt vom Entdecken!";
        tierMessage =
          "Viele dieser Geschichten werden im Schulunterricht bis heute kaum erzählt – genau dafür gibt es diese Ausstellung. Klicke dich durch die kuratierten Touren oder die Weltkarte und probiere das Quiz danach gerne erneut.";
      }

      const summary = el("div", { class: "quiz-summary" });
      const medallion = el("div", { class: "quiz-score-medallion", "aria-label": `${score} von ${total} richtig` });
      medallion.append(el("strong", null, `${score}/${total}`), el("span", null, `${pct} % richtig`));

      const summaryText = el("div", { class: "quiz-summary__body" });
      const title = el("h3", { id: "quiz-results-heading", class: "quiz-results-title", tabindex: "-1" }, tierTitle);
      const msg = el("p", null, tierMessage);
      const restartBtn = el("button", { type: "button", class: "btn btn--primary" }, "Quiz neu starten");
      restartBtn.addEventListener("click", () => {
        currentIndex = 0;
        score = 0;
        answers.length = 0;
        renderQuestion(true);
      });
      summaryText.append(title, msg, restartBtn);
      summary.append(medallion, summaryText);

      const reviewHeading = el("h4", { class: "quiz-review-heading" }, "Alle 12 Fragen im Rückblick");
      const reviewList = el("ol", { class: "quiz-review-list", role: "list" });

      answers.forEach((ans, idx) => {
        const li = el("li", {
          class: ans.isCorrect
            ? "quiz-review-item quiz-review-item--correct"
            : "quiz-review-item quiz-review-item--wrong",
        });
        const badge = el(
          "span",
          { class: "quiz-review-item__badge" },
          ans.isCorrect ? `✓ Frage ${idx + 1}: Richtig` : `✕ Frage ${idx + 1}: Falsch`
        );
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
