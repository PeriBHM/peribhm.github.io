/* BHM-Quiz-App (/quiz/) – eigenständige App-Umgebung im Plakat-Design.
   Progressive Enhancement & CSP-sicher: 0 Inline-Skripte, 0 externe Dienste.
   Start-Screen mit Spielmodi · Antwortkacheln · Tipp, 2. Chance & 50:50-Joker ·
   Feedback-Sheet mit Porträt · XP & Serien · Ergebnis-Ring, Abzeichen & Rückblick. */

(function initBhmQuizApp() {
  "use strict";

  const QUIZ_QUESTIONS = [
    {
      "id": "q001",
      "slug": "rosa-parks",
      "category": "Zivilcourage",
      "difficulty": "leicht",
      "question": "1955 blieb Rosa Parks im Bus einfach sitzen, statt ihren Platz wegen ihrer Hautfarbe zu räumen. Was löste ihr Mut direkt aus?",
      "hint": "In der Stadt Montgomery ließen Zehntausende Schwarze Menschen über ein Jahr lang ein bestimmtes Verkehrsmittel stehen.",
      "options": [
        "Den 381-tägigen Bus-Boykott von Montgomery gegen Rassentrennung",
        "Die Erfindung des ersten Elektrobusses",
        "Die Gründung einer eigenen Fluglinie",
        "Ein neues Tempolimit auf US-Autobahnen"
      ],
      "correctIndex": 0,
      "explanation": "Rosa Parks war eine erfahrene Aktivistin der Bürgerrechtsorganisation NAACP. Der 381-tägige Bus-Boykott führte dazu, dass der Oberste US-Gerichtshof die Rassentrennung in Bussen für verfassungswidrig erklärte.",
      "linkLabel": "Mehr erfahren: Rosa Parks",
      "linkHref": "../p/rosa-parks/"
    },
    {
      "id": "q002",
      "slug": "12-jerry-lawson",
      "category": "Gaming & Alltag",
      "difficulty": "leicht",
      "question": "Ohne die Erfindung von Ingenieur Jerry Lawson (1976) wäre Gaming heute kaum vorstellbar. Was hat sein Team revolutioniert?",
      "hint": "Denk an Konsolen wie Game Boy, Nintendo oder PlayStation: Früher war ein Spiel fest eingebaut – was konnte man ab 1976 plötzlich wechseln?",
      "options": [
        "Die erste VR-Brille für Handys",
        "Austauschbare Videospiel-Steckmodule (Cartridges)",
        "Gaming-Stühle mit LED-Beleuchtung",
        "Kabellose Bluetooth-Kopfhörer"
      ],
      "correctIndex": 1,
      "explanation": "Vor 1976 waren Videospiele meist fest in den Konsolen verlötet. Jerry Lawsons Cartridge-Prinzip machte Spiele erstmals austauschbar – die Grundlage für die gesamte moderne Gaming-Welt.",
      "linkLabel": "Mehr erfahren: Jerry Lawson",
      "linkHref": "../p/12-jerry-lawson/"
    },
    {
      "id": "q003",
      "slug": "11-lonnie-johnson",
      "category": "Sommer & Technik",
      "difficulty": "leicht",
      "question": "NASA-Ingenieur Lonnie Johnson forschte an Raumschiff-Antrieben und Batterien – und erfand nebenbei ein legendäres Sommer-Spielzeug. Welches?",
      "hint": "Er experimentierte im Badezimmer mit Wasserdruck und einem starken Strahl – im Sommer kennt es fast jede:r!",
      "options": [
        "Das erste elektrische Skateboard",
        "Das aufblasbare Stand-Up-Paddle",
        "Die Super-Soaker-Wasserpistole",
        "Den solarbetriebenen Bluetooth-Lautsprecher"
      ],
      "correctIndex": 2,
      "explanation": "Bei Experimenten mit einer Wärmepumpe entdeckte Lonnie Johnson das Druckluft-Wasserprinzip der Super Soaker. Mit dem Erfolg finanzierte er seine eigene Forschung an sauberer Batterietechnologie.",
      "linkLabel": "Mehr erfahren: Lonnie Johnson",
      "linkHref": "../p/11-lonnie-johnson/"
    },
    {
      "id": "q004",
      "slug": "15-gladys-west",
      "category": "Handy & Navigation",
      "difficulty": "leicht",
      "question": "Wenn dich dein Handy-Navi heute metergenau ans Ziel führt, steckt dahinter die Mathematik von Dr. Gladys West. Welche Technik hat sie mit möglich gemacht?",
      "hint": "Es geht um Satelliten im All, die deine Position auf der Erde berechnen – drei bekannte Buchstaben!",
      "options": [
        "WLAN-Router für Zuhause",
        "Touchscreen-Displays",
        "Handy-Kameras mit Nachtmodus",
        "GPS-Satellitennavigation"
      ],
      "correctIndex": 3,
      "explanation": "Dr. Gladys West berechnete ab den 1960er-Jahren extrem genaue mathematische Modelle der Erdform (Geoid). Jede moderne Navigations-App nutzt heute diese Grundlagen.",
      "linkLabel": "Mehr erfahren: Dr. Gladys West",
      "linkHref": "../p/15-gladys-west/"
    },
    {
      "id": "q005",
      "slug": "18-garrett-morgan",
      "category": "Alltag & Sicherheit",
      "difficulty": "leicht",
      "question": "Erfinder Garrett Morgan machte 1923 den Straßenverkehr für Millionen Menschen sicherer. Welche Erfindung kennen wir von fast jeder Kreuzung?",
      "hint": "Früher gab es oft nur „Stopp“ und „Fahren“ – Garrett Morgan fügte eine wichtige Warnphase dazwischen ein!",
      "options": [
        "Die dreiphasige Verkehrsampel mit Warnphase (Gelb)",
        "Den Fahrradhelm mit Blinklicht",
        "Die automatische Waschanlage",
        "Den Tempomat für Rennautos"
      ],
      "correctIndex": 0,
      "explanation": "Nach einem schweren Unfall an einer Kreuzung entwickelte Garrett Morgan eine verbesserte Ampel mit Warnphase, damit alle rechtzeitig anhalten können. Außerdem erfand er eine lebensrettende Rauchschutzhaube für die Feuerwehr.",
      "linkLabel": "Mehr erfahren: Garrett Morgan",
      "linkHref": "../p/18-garrett-morgan/"
    },
    {
      "id": "q006",
      "slug": "20-sister-rosetta-tharpe",
      "category": "Musik & Popkultur",
      "difficulty": "leicht",
      "question": "Schon in den 1940er-Jahren rockte sie mit verzerrter E-Gitarre die Bühnen und inspirierte Stars wie Chuck Berry und Elvis. Wer gilt als „Godmother of Rock ’n’ Roll“?",
      "hint": "Ihr Name beginnt mit „Sister“ – sie verband mitreißenden Gospel mit lauter E-Gitarre!",
      "options": [
        "Audre Lorde",
        "Sister Rosetta Tharpe",
        "Alice Ball",
        "Mary Seacole"
      ],
      "correctIndex": 1,
      "explanation": "Sister Rosetta Tharpe verband Gospel-Gesang mit elektrischer Gitarren-Power lange bevor der Begriff „Rock ’n’ Roll“ berühmt wurde. 2018 wurde sie in die Rock & Roll Hall of Fame aufgenommen.",
      "linkLabel": "Mehr erfahren: Sister Rosetta Tharpe",
      "linkHref": "../p/20-sister-rosetta-tharpe/"
    },
    {
      "id": "q007",
      "slug": "mae-jemison",
      "category": "Weltraum & NASA",
      "difficulty": "leicht",
      "question": "1992 schrieb Ärztin und Ingenieurin Dr. Mae Jemison an Bord der Raumfähre „Endeavour“ Geschichte. Was schaffte sie als erste Schwarze Frau?",
      "hint": "Die Raumfähre „Endeavour“ war ein Space Shuttle der NASA – es ging hoch hinaus über die Erde!",
      "options": [
        "Sie baute das größte Teleskop in Europa",
        "Sie durchquerte die Antarktis zu Fuß",
        "Sie flog in den Weltraum",
        "Sie gewann die Formel-1-Weltmeisterschaft"
      ],
      "correctIndex": 2,
      "explanation": "Dr. Mae Jemison verbrachte fast acht Tage im All und führte medizinische und physikalische Experimente in der Schwerelosigkeit durch. Sie war übrigens auch ein großer Star-Trek-Fan und hatte später sogar einen Gastauftritt!",
      "linkLabel": "Mehr erfahren: Dr. Mae Jemison",
      "linkHref": "../p/mae-jemison/"
    },
    {
      "id": "q008",
      "slug": "09-wangari-maathai",
      "category": "Klima & Zukunft",
      "difficulty": "leicht",
      "question": "Friedensnobelpreisträgerin Wangari Maathai startete in Kenia das „Green Belt Movement“. Womit kämpfte ihre Bewegung gegen Klimakrise und Armut?",
      "hint": "„Green Belt“ heißt wörtlich „Grüner Gürtel“ – es geht um etwas, das Schatten spendet, Boden schützt und CO₂ bindet.",
      "options": [
        "Mit dem Bau von U-Bahn-Tunneln",
        "Mit dem Bau von Windparks auf dem Meer",
        "Mit Rechenzentren unter der Erde",
        "Mit dem Pflanzen von über 50 Millionen Bäumen"
      ],
      "correctIndex": 3,
      "explanation": "Das vor allem von Frauen getragene Green Belt Movement pflanzte zig Millionen Bäume gegen Abholzung und Erosion – und verband Umweltschutz untrennbar mit Demokratie und Frauenrechten.",
      "linkLabel": "Mehr erfahren: Wangari Maathai",
      "linkHref": "../p/09-wangari-maathai/"
    },
    {
      "id": "q009",
      "slug": "14-james-e-west",
      "category": "Smartphone & Sound",
      "difficulty": "leicht",
      "question": "Ob Sprachnachricht, Podcast oder Videocall: Über 90 % aller modernen Mikrofone in Handys und Headsets nutzen eine Erfindung von James E. West. Worum geht es?",
      "hint": "Du sprichst hinein, wenn du eine Sprachnachricht aufnimmst – es ist winzig, leicht und steckt in fast jedem Smartphone.",
      "options": [
        "Das kompakte Elektret-Mikrofon",
        "Die 5G-Mobilfunkantenne",
        "Den Lithium-Ionen-Akku",
        "Den Fingerabdruck-Sensor"
      ],
      "correctIndex": 0,
      "explanation": "Gemeinsam mit Gerhard Sessler entwickelte James E. West 1962 das Elektret-Folienmikrofon. Es brauchte kaum Strom, war winzig klein und machte moderne Smartphones, Hörgeräte und Headsets erst möglich.",
      "linkLabel": "Mehr erfahren: James E. West",
      "linkHref": "../p/14-james-e-west/"
    },
    {
      "id": "q010",
      "slug": "05-nelson-mandela",
      "category": "Freiheit & Weltgeschichte",
      "difficulty": "leicht",
      "question": "Nach 27 Jahren politischer Haft half Nelson Mandela, das rassistische Apartheid-System zu beenden, und wurde 1994 der erste demokratisch gewählte Schwarze Präsident welches Landes?",
      "hint": "Das Land liegt ganz im Süden des afrikanischen Kontinents – dort fanden 1994 erstmals freie Wahlen für alle statt.",
      "options": [
        "Kenia",
        "Südafrika",
        "Ägypten",
        "Marokko"
      ],
      "correctIndex": 1,
      "explanation": "Nelson Mandela verbrachte den Großteil seiner 27 Haftjahre auf Robben Island. 1993 erhielt er den Friedensnobelpreis und führte Südafrika 1994 in die ersten freien, allgemeinen Wahlen.",
      "linkLabel": "Mehr erfahren: Nelson Mandela",
      "linkHref": "../p/05-nelson-mandela/"
    },
    {
      "id": "q011",
      "slug": "10-angelo-soliman",
      "category": "Wien & Österreich",
      "difficulty": "leicht",
      "question": "In welcher Stadt lebte im 18. Jahrhundert der berühmte mehrsprachige Gelehrte Angelo Soliman, dessen Tochter Josefine später mutig für die Würde ihres Vaters kämpfte?",
      "hint": "Es ist die Hauptstadt von Österreich – dort war Angelo Soliman Mitglied einer bekannten Freimaurerloge!",
      "options": [
        "Rom",
        "Paris",
        "Wien",
        "London"
      ],
      "correctIndex": 2,
      "explanation": "Angelo Soliman wirkte im 18. Jahrhundert als gebildeter Erzieher und Freimaurer in Wien. Die mutigen Bittgesuche seiner Tochter Josefine nach 1796 gelten heute als frühe dokumentierte Stimmen Schwarzen Widerstands in Österreich.",
      "linkLabel": "Mehr erfahren: Angelo Soliman",
      "linkHref": "../p/10-angelo-soliman/"
    },
    {
      "id": "q012",
      "slug": "carter-g-woodson",
      "category": "Black History Month",
      "difficulty": "leicht",
      "question": "Warum rief der Historiker Carter G. Woodson 1926 den Vorläufer des Black History Month ins Leben?",
      "hint": "In vielen Schulbüchern fehlten damals fast alle Beiträge Schwarzer Menschen – genau das wollte er ändern!",
      "options": [
        "Als jährliches Musik-Festival für Jazz-Bands",
        "Als internationaler Sportwettbewerb im Februar",
        "Als neues Schulfach für Fremdsprachen",
        "Damit die oft verschwiegene Geschichte Schwarzer Menschen sichtbar wird"
      ],
      "correctIndex": 3,
      "explanation": "Carter G. Woodson gründete 1926 die „Negro History Week“, aus der später der Black History Month entstand. 2026/27 wird dieses 100-jährige Jubiläum – und 30 Jahre BHM in Österreich – gefeiert!",
      "linkLabel": "Mehr erfahren: Carter G. Woodson",
      "linkHref": "../p/carter-g-woodson/"
    },
    {
      "id": "q013",
      "slug": "04-web-du-bois",
      "category": "Wissenschaft",
      "difficulty": "leicht",
      "question": "W. E. B. Du Bois stellte im Jahr 1900 auf der Pariser Weltausstellung über 60 handgezeichnete Werke vor. Was zeigten diese frühen Infografiken?",
      "hint": "Statt Vorurteilen setzte der Soziologe auf echte Zahlen und bunte Diagramme über das Leben in den USA.",
      "options": [
        "Soziale Fortschritte Schwarzer Menschen nach dem Ende der Sklaverei",
        "Die Baupläne für die ersten großen Wolkenkratzer in New York",
        "Neue Reiserouten für Dampfschiffe zwischen Europa und Nordamerika",
        "Wetterkarten und Temperaturmessungen aus dem gesamten 19. Jahrhundert"
      ],
      "correctIndex": 0,
      "explanation": "Die handkolorierten „Data Portraits“ von Du Bois und seinem Team gelten heute als Meilensteine moderner Informationsgrafik. Mit echten Daten widerlegte er rassistische Mythen.",
      "linkLabel": "Mehr erfahren: W. E. B. Du Bois",
      "linkHref": "../p/04-web-du-bois/"
    },
    {
      "id": "q014",
      "slug": "08-alice-ball",
      "category": "Medizin",
      "difficulty": "leicht",
      "question": "Mit gerade einmal 23 Jahren gelang der Chemikerin Alice Ball 1915 ein weltweiter Durchbruch in der Medizin. Gegen welche Krankheit half ihre „Ball-Methode“?",
      "hint": "Die Krankheit wird auch Hansen-Krankheit genannt – Betroffene wurden damals oft auf isolierte Inseln verbannt.",
      "options": [
        "Gegen schwere Pollenallergien im Frühjahr",
        "Gegen die Infektionskrankheit Lepra",
        "Gegen Sportverletzungen an den Knien",
        "Gegen Seekrankheit auf langen Schiffsreisen"
      ],
      "correctIndex": 1,
      "explanation": "Alice Ball machte das zähflüssige Chaulmoograöl wasserlöslich und sicher injizierbar. Ihre Therapie blieb rund drei Jahrzehnte lang die wirksamste Lepra-Behandlung weltweit.",
      "linkLabel": "Mehr erfahren: Alice Ball",
      "linkHref": "../p/08-alice-ball/"
    },
    {
      "id": "q015",
      "slug": "16-marian-croak",
      "category": "Handy & Internet",
      "difficulty": "leicht",
      "question": "Wenn du heute über WhatsApp, Zoom oder Teams telefonierst, steckt dahinter Forschung von Dr. Marian Croak. Welche Technik trieb sie ab den 1990ern voran?",
      "hint": "Deine Stimme wird dabei in winzige digitale Datenpakete zerlegt und über das Internet verschickt.",
      "options": [
        "Kabellose Ladestationen für moderne Smartphones",
        "Automatische Untertitel für Kinofilme und Serien",
        "Sprachanrufe über das Internet (Voice over IP)",
        "Kompakte 3D-Drucker für den Einsatz in Schulen"
      ],
      "correctIndex": 2,
      "explanation": "Dr. Marian Croak hält über 200 Patente – mehr als die Hälfte davon im Bereich VoIP. Ihre Arbeit machte weltweite Sprach- und Videoanrufe übers Internet erst zuverlässig möglich.",
      "linkLabel": "Mehr erfahren: Dr. Marian Croak",
      "linkHref": "../p/16-marian-croak/"
    },
    {
      "id": "q016",
      "slug": "16-marian-croak",
      "category": "Erfindungen",
      "difficulty": "mittel",
      "question": "TV-Zuschauer:innen stimmten per SMS für Shows ab – das brachte Dr. Marian Croak 2005 auf eine geniale Idee. Wofür nutzte ihre Erfindung „Text-to-Donate“ SMS?",
      "hint": "Nach dem Erdbeben in Haiti 2010 kamen so über 43 Millionen US-Dollar für Menschen in Not zusammen.",
      "options": [
        "Für den Kauf von Konzerttickets ohne Kreditkarte",
        "Für das Vorbestellen von Schulbüchern per Handy",
        "Für die digitale Stimmabgabe bei Parlamentswahlen",
        "Für schnelle Geldspenden in der Katastrophenhilfe"
      ],
      "correctIndex": 3,
      "explanation": "Mit „Text-to-Donate“ konnte man per kurzer Textnachricht sofort helfen. Nach Hurrikan Katrina (2005) und dem Erdbeben in Haiti (2010) revolutionierte das System die weltweite Soforthilfe.",
      "linkLabel": "Mehr erfahren: Dr. Marian Croak",
      "linkHref": "../p/16-marian-croak/"
    },
    {
      "id": "q017",
      "slug": "24-mary-beatrice-davidson-kenner",
      "category": "Erfindungen",
      "difficulty": "leicht",
      "question": "Mary Beatrice Davidson Kenner hielt fünf US-Patente für clevere Alltagslösungen. Wofür entwickelte sie in den 1950ern einen verstellbaren Gürtel mit Auslaufschutz-Tasche?",
      "hint": "Damals hatten Binden noch keine Klebestreifen – ihre Idee gab Millionen Frauen deutlich mehr Bewegungsfreiheit.",
      "options": [
        "Als praktischen Vorläufer moderner Periodenprodukte",
        "Als wasserdichte Schutzhülle für frühe Fotokameras",
        "Als sichere Werkzeughalterung für Elektriker:innen",
        "Als stabile Erste-Hilfe-Tasche für Bergsteiger:innen"
      ],
      "correctIndex": 0,
      "explanation": "Obwohl eine Firma ihr Patent 1957 aus Rassismus ablehnte, ließ sich Kenner nicht entmutigen. Später patentierte sie auch eine Rollator-Ablage für ihre an Multipler Sklerose erkrankte Schwester.",
      "linkLabel": "Mehr erfahren: Mary Beatrice Davidson Kenner",
      "linkHref": "../p/24-mary-beatrice-davidson-kenner/"
    },
    {
      "id": "q018",
      "slug": "malcolm-x",
      "category": "Bürgerrechte",
      "difficulty": "leicht",
      "question": "Warum ersetzte der Menschenrechtsaktivist Malcolm Little 1952 seinen Nachnamen durch ein einfaches „X“?",
      "hint": "In der Mathematik steht „X“ für eine Unbekannte – hier ging es um etwas, das seiner Familie geraubt wurde.",
      "options": [
        "Weil er als geheimer Journalist ganz anonym bleiben wollte",
        "Für die durch Versklavung verlorenen Familiennamen",
        "Weil er damit seine Lieblingsband aus Harlem grüßen wollte",
        "Als kurzes Zeichen für seinen Beruf als Mathematiklehrer"
      ],
      "correctIndex": 1,
      "explanation": "Nachnamen wie „Little“ stammten oft von früheren Sklavenhaltern. Mit dem „X“ machte Malcolm X sichtbar, dass versklavten Menschen ihre afrikanischen Familiennamen genommen wurden.",
      "linkLabel": "Mehr erfahren: Malcolm X",
      "linkHref": "../p/malcolm-x/"
    },
    {
      "id": "q019",
      "slug": "toni-morrison",
      "category": "Literatur",
      "difficulty": "leicht",
      "question": "Mit weltberühmten Romanen wie „Beloved“ schrieb Toni Morrison Geschichte. Welche Auszeichnung erhielt sie 1993 als erste Schwarze Frau überhaupt?",
      "hint": "Es ist der berühmteste internationale Preis für Schriftsteller:innen – vergeben von der Schwedischen Akademie.",
      "options": [
        "Den Oscar für das beste Filmdrehbuch",
        "Den Grammy für das beste Hörbuch",
        "Den Nobelpreis für Literatur",
        "Den Pritzker-Preis für Architektur"
      ],
      "correctIndex": 2,
      "explanation": "Toni Morrison rückte Schwarze Lebenswelten kompromisslos ins Zentrum der Weltliteratur. Bevor sie selbst weltberühmt wurde, förderte sie fast 20 Jahre lang als Lektorin andere Schwarze Autor:innen.",
      "linkLabel": "Mehr erfahren: Toni Morrison",
      "linkHref": "../p/toni-morrison/"
    },
    {
      "id": "q020",
      "slug": "ida-b-wells",
      "category": "Journalismus",
      "difficulty": "mittel",
      "question": "Schon 71 Jahre vor Rosa Parks weigerte sich die 21-jährige Ida B. Wells 1884, ihren bezahlten Erste-Klasse-Sitzplatz zu räumen. Wo passierte dieser Protest?",
      "hint": "Es ging um ein Verkehrsmittel auf Schienen – danach zog sie sogar vor Gericht und gewann in erster Instanz.",
      "options": [
        "In einem Überlandbus Richtung Chicago",
        "Auf einem großen Dampfschiff am Mississippi",
        "In einem bekannten Opernhaus in New York",
        "In einem Zug einer Eisenbahngesellschaft"
      ],
      "correctIndex": 3,
      "explanation": "Ida B. Wells wehrte sich mutig gegen den Schaffner und verklagte die Eisenbahngesellschaft. Später wurde sie mit ihren datenbasierten Recherchen gegen Lynchmorde zur Pionierin des Datenjournalismus.",
      "linkLabel": "Mehr erfahren: Ida B. Wells-Barnett",
      "linkHref": "../p/ida-b-wells/"
    },
    {
      "id": "q021",
      "slug": "marsha-p-johnson",
      "category": "Bürgerrechte",
      "difficulty": "leicht",
      "question": "Nach dem Stonewall-Aufstand 1969 gründete die Schwarze trans Aktivistin Marsha P. Johnson 1970 mit Sylvia Rivera das „STAR House“ in New York. Wen schützte es?",
      "hint": "Beide organisierten selbstverwaltet Schlafplätze, Essen und Schutz vor Polizeigewalt für junge Menschen ohne Zuhause.",
      "options": [
        "Obdachlose queere und trans Jugendliche",
        "Arbeitslose Hafenarbeiter aus Brooklyn",
        "Verletzte Feuerwehrleute aus Manhattan",
        "Internationale Gaststudent:innen aus Europa"
      ],
      "correctIndex": 0,
      "explanation": "Das STAR House war eine der weltweit ersten Schutzunterkünfte für obdachlose queere und trans Jugendliche. Das „P“ in Marshas Namen stand übrigens für ihr Motto „Pay It No Mind“.",
      "linkLabel": "Mehr erfahren: Marsha P. Johnson",
      "linkHref": "../p/marsha-p-johnson/"
    },
    {
      "id": "q022",
      "slug": "charles-r-drew",
      "category": "Medizin",
      "difficulty": "leicht",
      "question": "Der Chirurg Dr. Charles R. Drew rettete mit seiner Forschung Millionen Menschenleben. Welches medizinische System half er ab 1940 maßgeblich aufzubauen?",
      "hint": "Er erforschte, wie man Blutplasma sicher konserviert und lagert – sogar mobile Spende-Fahrzeuge führte er ein.",
      "options": [
        "Die ersten Röntgengeräte für Zahnarztpraxen",
        "Moderne Blutbanken und mobile Blutspendedienste",
        "Elektronische Schrittmacher für Herz-OPs",
        "Künstliche Gelenke für verletzte Sportler:innen"
      ],
      "correctIndex": 1,
      "explanation": "Dr. Charles R. Drew leitete 1941 das erste nationale Blutbankprogramm des US-Roten Kreuzes. Als Blutspenden nach Hautfarbe getrennt werden sollten, protestierte er gegen diesen Unsinn und trat zurück.",
      "linkLabel": "Mehr erfahren: Dr. Charles R. Drew",
      "linkHref": "../p/charles-r-drew/"
    },
    {
      "id": "q023",
      "slug": "patrice-lumumba",
      "category": "Afrika",
      "difficulty": "mittel",
      "question": "Am 30. Juni 1960 hielt Patrice Lumumba vor dem belgischen König eine weltberühmte, ungeplante Rede zur Unabhängigkeit des Kongo. Was sprach er offen an?",
      "hint": "Während der König die Kolonialzeit lobte, erinnerte der erste gewählte Premierminister an die brutale Realität der letzten 80 Jahre.",
      "options": [
        "Den Bau einer neuen Eisenbahnlinie Richtung Südafrika",
        "Ein gemeinsames Sportturnier mit europäischen Ländern",
        "80 Jahre koloniale Zwangsarbeit, Folter und Ausbeutung",
        "Die Einführung einer neuen Währung für ganz Zentralafrika"
      ],
      "correctIndex": 2,
      "explanation": "Lumumba setzte sich für einen geeinten, souveränen Kongo und die Kontrolle über dessen Bodenschätze ein. Sein Abschiedsbrief „Africa will write its own history“ inspiriert Menschen bis heute.",
      "linkLabel": "Mehr erfahren: Patrice Lumumba",
      "linkHref": "../p/patrice-lumumba/"
    },
    {
      "id": "q024",
      "slug": "nina-simone",
      "category": "Musik",
      "difficulty": "leicht",
      "question": "Schon als elf- oder zwölfjähriges Mädchen weigerte sich die spätere Musik-Ikone Nina Simone, ihr erstes Klavierkonzert zu starten. Was war ihr Grund?",
      "hint": "Es ging um die Sitzplätze ihrer eigenen Familie im Publikum – sie setzte sich mutig durch!",
      "options": [
        "Das Klavier auf der Bühne war ihr deutlich zu verstimmt",
        "Sie hatte ihre handgeschriebenen Klaviernoten vergessen",
        "Der Konzertsaal war ihr für das Stück viel zu dunkel",
        "Ihre Eltern sollten vorne für weiße Gäste weichen"
      ],
      "correctIndex": 3,
      "explanation": "Erst als ihre Eltern wieder in der ersten Reihe sitzen durften, begann sie zu spielen. Später wurde Nina Simone mit Songs wie „To Be Young, Gifted and Black“ zur musikalischen Stimme der Bürgerrechte.",
      "linkLabel": "Mehr erfahren: Nina Simone",
      "linkHref": "../p/nina-simone/"
    },
    {
      "id": "q025",
      "slug": "mali-reich-und-timbuktu",
      "category": "Afrika",
      "difficulty": "leicht",
      "question": "Im 15. und 16. Jahrhundert galt die westafrikanische Stadt Timbuktu als berühmtes Wissenschaftszentrum. Wofür war sie besonders bekannt?",
      "hint": "Dort gab es rund 25.000 Studierende und riesige Sammlungen handgeschriebener Texte über Astronomie, Medizin und Recht.",
      "options": [
        "Für Hunderttausende Manuskripte und ihre Hochschulen",
        "Für die größte Schiffswerft an der westlichen Küste",
        "Für den Bau riesiger Glaspyramiden mitten in der Wüste",
        "Für den weltweit ersten Buchdruck mit Dampfkraft"
      ],
      "correctIndex": 0,
      "explanation": "An der Sankoré-Medrese und anderen Lehrstätten forschten tausende Gelehrte. Die erhaltenen Handschriften Timbuktus widerlegen den kolonialen Mythos eines angeblich „geschichtslosen“ Afrikas.",
      "linkLabel": "Mehr erfahren: Mali-Reich & Wissenszentrum Timbuktu",
      "linkHref": "../ereignisse/mali-reich-und-timbuktu/"
    },
    {
      "id": "q026",
      "slug": "mali-reich-und-timbuktu",
      "category": "Afrika",
      "difficulty": "leicht",
      "question": "Um 1235 gründete Sundiata Keïta das westafrikanische Mali-Reich. Wie wurde seine Geschichte im berühmten Sundiata-Epos über Jahrhunderte weitergegeben?",
      "hint": "In Westafrika gibt es traditionelle Erzähler:innen und Musiker:innen, die Geschichte im Gedächtnis bewahren.",
      "options": [
        "Mündlich überliefert durch Griots (Jeliw)",
        "Eingemeißelt in große Marmortafeln in Rom",
        "Gedruckt auf frühen europäischen Zeitungsseiten",
        "Versteckt in geheimen Schiffsbüchern aus Venedig"
      ],
      "correctIndex": 0,
      "explanation": "Griots (Jeliw) bewahrten das Sundiata-Epos über Jahrhunderte als lebendige mündliche Geschichtsschreibung – verbunden mit der Kouroukan-Fouga-Charta.",
      "linkLabel": "Mehr erfahren: Mali-Reich & Wissenszentrum Timbuktu",
      "linkHref": "../ereignisse/mali-reich-und-timbuktu/"
    },
    {
      "id": "q027",
      "slug": "juneteenth-und-abschaffung-sklaverei",
      "category": "Freiheitskampf",
      "difficulty": "leicht",
      "question": "Am 19. Juni wird in den USA der Bundesfeiertag „Juneteenth“ gefeiert. An welches historische Ereignis vom 19. Juni 1865 in Texas erinnert dieser Tag?",
      "hint": "Der Name setzt sich aus „June“ und „nineteenth“ zusammen – rund 250.000 Menschen erfuhren an diesem Tag endlich von ihrer Freiheit.",
      "options": [
        "An die Eröffnung der ersten Universität in Texas",
        "An den Start der ersten transkontinentalen Eisenbahnlinie",
        "An die Verkündung des Endes der Sklaverei in Galveston",
        "An die Einführung des allgemeinen Frauenwahlrechts"
      ],
      "correctIndex": 2,
      "explanation": "Obwohl die Emanzipationsproklamation schon 1863 erlassen wurde, hielten Sklavenhalter in Texas die Nachricht zurück. Erst am 19. Juni 1865 setzten Unionstruppen dort die Befreiung durch.",
      "linkLabel": "Mehr erfahren: Emanzipation & Juneteenth",
      "linkHref": "../ereignisse/juneteenth-und-abschaffung-sklaverei/"
    },
    {
      "id": "q028",
      "slug": "entstehung-black-history-month",
      "category": "Black History Month",
      "difficulty": "leicht",
      "question": "Ursprünglich dauerte die „Negro History Week“ 1926 nur eine Woche. Wer weitete sie ab Februar 1970 erstmals auf einen ganzen Black History Month aus?",
      "hint": "Es war keine Anordnung von oben, sondern eine Initiative junger Menschen an einer US-Universität.",
      "options": [
        "Eine Gruppe großer Filmstudios in Hollywood",
        "Die Bürgermeister:innen mehrerer US-Ostküstenstädte",
        "Ein internationales Sportkomitee in Westeuropa",
        "Schwarze Studierende an der Kent State University"
      ],
      "correctIndex": 3,
      "explanation": "Der Black History Month wurde von unten erkämpft: 1970 feierten Studierende erstmals einen ganzen Monat, 1976 folgte die offizielle US-Anerkennung – und 2027 feiert Österreich 30 Jahre BHM.",
      "linkLabel": "Mehr erfahren: Von der Negro History Week zum Black History Month",
      "linkHref": "../ereignisse/entstehung-black-history-month/"
    },
    {
      "id": "q029",
      "slug": "sit-ins-und-freedom-rides",
      "category": "Bürgerrechte",
      "difficulty": "leicht",
      "question": "Am 1. Februar 1960 setzten sich vier Schwarze Studenten in Greensboro an eine „Whites-Only“-Imbisstheke und bestellten Kaffee. Was taten sie, als sie nicht bedient wurden?",
      "hint": "Der Name dieser gewaltfreien Protestform – „Sit-In“ – verrät schon, was sie bis Ladenschluss machten.",
      "options": [
        "Sie blieben schweigend bis Ladenschluss sitzen",
        "Sie schrieben eine Petition an den Bürgermeister",
        "Sie verließen sofort protestierend das Geschäft",
        "Sie eröffneten nebenan einen eigenen Kaffeestand"
      ],
      "correctIndex": 0,
      "explanation": "Die Aktion der „Greensboro Four“ löste eine landesweite Sit-In-Welle mit rund 70.000 vorwiegend jungen Menschen aus. Nach sechs Monaten hob Woolworth in Greensboro die Rassentrennung an der Theke auf.",
      "linkLabel": "Mehr erfahren: Greensboro Sit-Ins & Freedom Rides",
      "linkHref": "../ereignisse/sit-ins-und-freedom-rides/"
    },
    {
      "id": "q030",
      "slug": "sit-ins-und-freedom-rides",
      "category": "Freiheitskampf",
      "difficulty": "mittel",
      "question": "1961 fuhren über 400 Schwarze und weiße Aktivist:innen – die „Freedom Riders“ – mit Überlandbussen in die US-Südstaaten. Was wollten sie damit praktisch durchsetzen?",
      "hint": "Ein Urteil des Obersten Gerichtshofs existierte schon, wurde aber im Süden ignoriert – es ging um Reisen über Bundesstaatsgrenzen.",
      "options": [
        "Kostenlose Überland-Busfahrkarten für Studierende im Land",
        "Das Ende der Rassentrennung in Bussen und Terminals",
        "Den Bau neuer Autobahnen zwischen Washington und Texas",
        "Eine Geschwindigkeitsbegrenzung für den Linienverkehr"
      ],
      "correctIndex": 1,
      "explanation": "Trotz schwerer Gewalt setzten Studierende unter Diane Nash die Fahrten fort. Mit Erfolg: Am 1. November 1961 untersagte die Bundesbehörde ICC die Rassentrennung im zwischenstaatlichen Busverkehr.",
      "linkLabel": "Mehr erfahren: Greensboro Sit-Ins & Freedom Rides",
      "linkHref": "../ereignisse/sit-ins-und-freedom-rides/"
    },
    {
      "id": "q031",
      "slug": "soweto-aufstand",
      "category": "Schule & Jugend",
      "difficulty": "leicht",
      "question": "Am 16. Juni 1976 gingen in Soweto (Südafrika) 10.000 bis 20.000 Schwarze Schüler:innen friedlich auf die Straße. Wogegen protestierten die Jugendlichen?",
      "hint": "Die Apartheid-Regierung wollte ihnen im ungerechten Schulsystem eine bestimmte Unterrichtssprache aufzwingen.",
      "options": [
        "Gegen die Streichung von Sport- und Musikunterricht",
        "Gegen längere Schultage während der Sommerferien",
        "Gegen Zwangs-Unterricht auf Afrikaans im Bantu-Schulsystem",
        "Gegen die Einführung teurer Schuluniformen in Johannesburg"
      ],
      "correctIndex": 2,
      "explanation": "Afrikaans galt der Mehrheit als „Sprache der Unterdrücker“. Obwohl die Polizei brutal auf die Kinder schoss, wurde der Mut der Jugendlichen zum unumkehrbaren Wendepunkt gegen die Apartheid.",
      "linkLabel": "Mehr erfahren: Der Soweto-Aufstand & Anti-Apartheid-Widerstand",
      "linkHref": "../ereignisse/soweto-aufstand/"
    },
    {
      "id": "q032",
      "slug": "soweto-aufstand",
      "category": "Schule & Jugend",
      "difficulty": "mittel",
      "question": "In Südafrika ist der 16. Juni seit dem Ende der Apartheid 1994 ein offizieller Nationalfeiertag zum Gedenken an die Schüler:innen von Soweto. Wie heißt dieser Tag?",
      "hint": "Der Name würdigt genau die Altersgruppe, die 1976 mutig auf die Straße ging.",
      "options": [
        "Books Day (Tag der Bücher)",
        "Teachers Day (Tag der Lehre)",
        "Music Day (Tag der Musik)",
        "Youth Day (Tag der Jugend)"
      ],
      "correctIndex": 3,
      "explanation": "Der „Youth Day“ erinnert bis heute an den Mut junger Menschen im Kampf gegen Unrecht. 2002 wurde in Soweto zudem das Hector-Pieterson-Museum eröffnet.",
      "linkLabel": "Mehr erfahren: Der Soweto-Aufstand & Anti-Apartheid-Widerstand",
      "linkHref": "../ereignisse/soweto-aufstand/"
    },
    {
      "id": "q033",
      "slug": "rosa-parks",
      "category": "Bürgerrechte",
      "difficulty": "leicht",
      "question": "Rosa Parks war 1955 nicht die Erste, die im Bussystem von Montgomery sitzen blieb. Wer zeigte neun Monate vor ihr denselben Mut?",
      "hint": "Sie war damals erst 15 Jahre alt und ging noch zur Schule – später wurde sie sogar eine der Klägerinnen vor Gericht.",
      "options": [
        "Die 15-jährige Schülerin Claudette Colvin",
        "Die Busfahrerin der Linie nach Detroit",
        "Die Bürgermeisterin von Montgomery",
        "Eine bekannte Jazz-Pianistin aus dem Süden"
      ],
      "correctIndex": 0,
      "explanation": "Am 2. März 1955 verweigerte die 15-jährige Claudette Colvin ihren Sitzplatz und wurde später eine der vier Klägerinnen im Verfahren Browder v. Gayle, das die Bus-Rassentrennung beendete.",
      "linkLabel": "Mehr erfahren: Rosa Parks",
      "linkHref": "../p/rosa-parks/"
    },
    {
      "id": "q034",
      "slug": "12-jerry-lawson",
      "category": "Gaming & Alltag",
      "difficulty": "leicht",
      "question": "Wenn dich beim Zocken jemand ruft, drückst du einfach auf Pause. Welche Spielkonsole unter der Leitung von Jerry Lawson führte 1976 diese Pause-Funktion erstmals ein?",
      "hint": "Das Gerät hieß nach seiner Firma Fairchild – die Abkürzung „F“ im Namen steht genau dafür!",
      "options": [
        "Die erste Sony PlayStation",
        "Die Fairchild Channel F",
        "Der Nintendo Game Boy",
        "Die Microsoft Xbox 360"
      ],
      "correctIndex": 1,
      "explanation": "Die Fairchild Channel F revolutionierte 1976 das Gaming gleich doppelt: mit austauschbaren Steckmodulen und einer Pause-Taste im laufenden Spiel. 1980 gründete Lawson zudem das Studio „Video Soft“.",
      "linkLabel": "Mehr erfahren: Jerry Lawson",
      "linkHref": "../p/12-jerry-lawson/"
    },
    {
      "id": "q035",
      "slug": "01-mansa-musa",
      "category": "Afrika",
      "difficulty": "leicht",
      "question": "Herrscher Mansa Musa machte das westafrikanische Malireich weltberühmt – nicht nur durch Gold. Welche Stadt baute er zu einem bedeutenden Wissenszentrum aus?",
      "hint": "In dieser berühmten Stadt in Westafrika entstanden große Lehrzentren und Bibliotheken mit Hunderttausenden Manuskripten.",
      "options": [
        "Timbuktu mit seinen Lehrzentren und Bibliotheken",
        "Alexandria mit seinem berühmten Leuchtturm",
        "Athen mit seinen antiken Theatern und Tempeln",
        "Venedig mit seinen Kanälen und Handelshäfen"
      ],
      "correctIndex": 0,
      "explanation": "Mansa Musa holte Gelehrte und Architekt:innen nach Timbuktu und ließ dort die Djinguereber-Moschee bauen. Die Stadt wurde zu einem Zentrum für Astronomie, Medizin, Recht und Manuskriptkultur.",
      "linkLabel": "Mehr erfahren: Mansa Musa",
      "linkHref": "../p/01-mansa-musa/"
    },
    {
      "id": "q036",
      "slug": "01-mansa-musa",
      "category": "Afrika",
      "difficulty": "mittel",
      "question": "Auf seiner Pilgerreise nach Mekka (1324–1325) machte Mansa Musa in Kairo Halt. Welche krasse wirtschaftliche Folge hatte sein Besuch laut historischen Chronisten?",
      "hint": "Seine Karawane führte gewaltige Mengen eines kostbaren Edelmetalls mit, das er großzügig verteilte und investierte.",
      "options": [
        "Der Salzpreis in ganz Europa verdoppelte sich sofort",
        "Der Goldpreis in Ägypten fiel über Jahre spürbar",
        "Die Seidenstraße nach Asien wurde komplett gesperrt",
        "In Kairo wurden erstmals Papierbanknoten eingeführt"
      ],
      "correctIndex": 1,
      "explanation": "Mansa Musa verteilte und investierte in Kairo so viel Gold, dass der Goldkurs in Ägypten laut Chronisten jahrelang fiel. Im Katalanischen Weltatlas (1375) wurde er mit Krone und Goldklumpen dargestellt.",
      "linkLabel": "Mehr erfahren: Mansa Musa",
      "linkHref": "../p/01-mansa-musa/"
    },
    {
      "id": "q037",
      "slug": "13-marie-und-albert-brown",
      "category": "Erfindungen",
      "difficulty": "leicht",
      "question": "Wenn du heute am Bildschirm siehst, wer vor der Haustür klingelt, geht diese Idee auf Marie Van Brittan Brown und Albert Brown (1969) zurück. Was erfanden sie?",
      "hint": "Ihr System kombinierte vier Türspione, eine motorisierte Kamera, einen Monitor und eine Zwei-Wege-Gegensprechanlage.",
      "options": [
        "Das erste tragbare Funkgerät für Bergrettungen",
        "Die erste automatische Schiebetür für Geschäfte",
        "Das erste Video-Heimsicherheitssystem für Zuhause",
        "Den ersten Rauchmelder mit direktem Handy-Alarm"
      ],
      "correctIndex": 2,
      "explanation": "Weil Notrufe in ihrem Viertel in Queens oft zu spät beantwortet wurden, entwickelten die Krankenschwester und der Elektroniker ein Heim-Videosystem mit Fernentriegelung und Alarmknopf.",
      "linkLabel": "Mehr erfahren: Marie Van Brittan Brown & Albert Brown",
      "linkHref": "../p/13-marie-und-albert-brown/"
    },
    {
      "id": "q038",
      "slug": "17-frederick-mckinley-jones",
      "category": "Erfindungen",
      "difficulty": "leicht",
      "question": "Dass frisches Obst, Milch oder Eis im Supermarkt ankommen, ohne zu verderben, verdanken wir auch Ingenieur Frederick McKinley Jones. Was entwickelte er?",
      "hint": "Vor seiner Erfindung (Patent 1940) schmolzen auf langen Lkw-Fahrten einfach mitgeführte Eisblöcke.",
      "options": [
        "Den ersten elektrischen Hochgeschwindigkeitszug",
        "Die erste luftdichte Konservendose aus Aluminium",
        "Den ersten vollautomatischen Tiefkühl-Supermarkt",
        "Eine automatische, stoßfeste Lkw-Kühlanlage"
      ],
      "correctIndex": 3,
      "explanation": "Jones brachte sich sein Ingenieurwissen selbst bei und erfand die mobile Lkw-Kühlung (Thermo King). Im Zweiten Weltkrieg rettete sie auch durch gekühlten Transport von Blutplasma und Medikamenten Leben.",
      "linkLabel": "Mehr erfahren: Frederick McKinley Jones",
      "linkHref": "../p/17-frederick-mckinley-jones/"
    },
    {
      "id": "q039",
      "slug": "21-bayard-rustin",
      "category": "Bürgerrechte",
      "difficulty": "leicht",
      "question": "In nur acht Wochen organisierte Bürgerrechtsstratege Bayard Rustin 1963 Busse, Züge, Ordner:innen und Ablauf für rund 250.000 Menschen. Welches Großereignis plante er?",
      "hint": "Bei dieser historischen Kundgebung in der US-Hauptstadt hielt Martin Luther King Jr. seine berühmte „I Have a Dream“-Rede.",
      "options": [
        "Den „March on Washington for Jobs and Freedom“",
        "Die ersten Olympischen Spiele in Washington",
        "Das große Musikfestival von Woodstock im Jahr 1969",
        "Die Gründung der Vereinten Nationen in New York"
      ],
      "correctIndex": 0,
      "explanation": "Bayard Rustin beriet Martin Luther King Jr. in Gewaltfreiheit und stemmte die Logistik des Marsches von 1963. Weil er offen schwul lebte, wurde er oft in die zweite Reihe gedrängt – 2013 wurde er postum geehrt.",
      "linkLabel": "Mehr erfahren: Bayard Rustin",
      "linkHref": "../p/21-bayard-rustin/"
    },
    {
      "id": "q040",
      "slug": "25-mark-dean",
      "category": "Erfindungen",
      "difficulty": "leicht",
      "question": "Ob Drucker, Monitor oder Erweiterungskarte am PC – Elektroingenieur Dr. Mark Dean prägte unsere Computerwelt enorm. Woran war er bei IBM maßgeblich beteiligt?",
      "hint": "Ohne seinen ISA-Systembus könnten Computer kaum flexibel mit Geräten wie Druckern oder Bildschirmen kommunizieren.",
      "options": [
        "An der Erfindung des ersten mobilen WLAN-Routers",
        "Am ersten IBM-PC, dem ISA-Bus und Farb-PC-Monitor",
        "An der Entwicklung der ersten Social-Media-App",
        "Am Bau des ersten digitalen Musik-Streamingdienstes"
      ],
      "correctIndex": 1,
      "explanation": "Mark Dean hält drei der neun Originalpatente des ersten IBM-PCs (1981) und wurde 1995 erster Schwarzer „IBM Fellow“. Später leitete sein Team sogar den Bau des weltweit ersten 1-Gigahertz-Prozessors!",
      "linkLabel": "Mehr erfahren: Mark Dean",
      "linkHref": "../p/25-mark-dean/"
    },
    {
      "id": "q041",
      "slug": "angela-davis",
      "category": "Bürgerrechte",
      "difficulty": "mittel",
      "question": "Philosophin und Aktivistin Angela Davis hat eine besondere Verbindung zum deutschsprachigen Raum. Was tat sie von 1965 bis 1967 in Frankfurt am Main?",
      "hint": "Sie lernte dort bei berühmten Denkern wie Theodor W. Adorno und Max Horkheimer – und spricht deshalb fließend Deutsch!",
      "options": [
        "Sie spielte als Gastmusikerin in einem Jazz-Orchester",
        "Sie trainierte dort für die Leichtathletik-WM",
        "Sie studierte Philosophie und Kritische Theorie",
        "Sie leitete ein deutsches Forschungsinstitut für Chemie"
      ],
      "correctIndex": 2,
      "explanation": "Angela Davis studierte in Frankfurt Kritische Theorie und spricht fließend Deutsch. Als sie 1970–1972 in den USA politisch verfolgt und inhaftiert wurde, erreichte die Solidaritätsbewegung auch Europa.",
      "linkLabel": "Mehr erfahren: Angela Davis",
      "linkHref": "../p/angela-davis/"
    },
    {
      "id": "q042",
      "slug": "maya-angelou",
      "category": "Literatur",
      "difficulty": "leicht",
      "question": "Als Kind verstummte Maya Angelou fast fünf Jahre lang – später veränderte ihre Stimme die Welt. Mit welchem Buch schaffte sie 1969 den literarischen Durchbruch?",
      "hint": "Im englischen Titel dieser weltberühmten Autobiografie geht es um einen Vogel im Käfig, der trotzdem singt.",
      "options": [
        "„The Black Panther Handbook“ (1969)",
        "„Notes from a Journey to Mars“ (1969)",
        "„Songs of the Great Nile River“ (1969)",
        "„I Know Why the Caged Bird Sings“ (1969)"
      ],
      "correctIndex": 3,
      "explanation": "„I Know Why the Caged Bird Sings“ war das erste von sieben autobiografischen Büchern Maya Angelous. 1993 trug sie bei Bill Clintons Amtseinführung ein Gedicht vor, und 2022 erschien sie als erste Schwarze Frau auf einer US-Vierteldollarmünze.",
      "linkLabel": "Mehr erfahren: Maya Angelou",
      "linkHref": "../p/maya-angelou/"
    },
    {
      "id": "q043",
      "slug": "fannie-lou-hamer",
      "category": "Bürgerrechte",
      "difficulty": "mittel",
      "question": "Obwohl sie 1962 wegen ihres Wahlrechts-Engagements Job und Wohnung verlor, ließ sich Fannie Lou Hamer nicht einschüchtern. Was erreichte ihre mutige TV-Rede 1964?",
      "hint": "Sie stellte beim Demokratischen Parteitag live die Frage „Is this America?“ – ein Millionenpublikum hörte in den Abendnachrichten zu.",
      "options": [
        "Sie brachte das Thema Wahlrecht vor ein Millionenpublikum",
        "Sie wurde sofort zur Bürgermeisterin von New York gewählt",
        "Sie eröffnete damit einen neuen landesweiten TV-Sender",
        "Sie beendete noch am selben Abend den Zweiten Weltkrieg"
      ],
      "correctIndex": 0,
      "explanation": "Präsident Johnson versuchte ihre Live-Aussage durch eine spontane Pressekonferenz zu unterbrechen – doch die Sender zeigten Hamers Rede abends erst recht. Sie wurde ein entscheidender Anstoß für den Voting Rights Act (1965).",
      "linkLabel": "Mehr erfahren: Fannie Lou Hamer",
      "linkHref": "../p/fannie-lou-hamer/"
    },
    {
      "id": "q044",
      "slug": "katherine-johnson",
      "category": "Wissenschaft",
      "difficulty": "leicht",
      "question": "Vor seinem ersten Raumflug um die Erde (1962) misstraute Astronaut John Glenn den neuen IBM-Computern. Wen ließ er deshalb alle Flugbahn-Zahlen von Hand prüfen?",
      "hint": "Die geniale NASA-Mathematikerin arbeitete als „menschlicher Computer“ und wurde später durch den Film „Hidden Figures“ weltbekannt.",
      "options": [
        "Die Wissenschaftlerin Wangari Maathai",
        "Die Mathematikerin Katherine Johnson",
        "Die Sängerin und Aktivistin Miriam Makeba",
        "Die Dichterin und Autorin Maya Angelou"
      ],
      "correctIndex": 1,
      "explanation": "John Glenn sagte: „Wenn sie sagt, sie sind gut, dann bin ich startbereit.“ Katherine Johnsons präzise Berechnungen waren entscheidend für Project Mercury, die Apollo-11-Mondlandung und Notfallkarten für Apollo 13.",
      "linkLabel": "Mehr erfahren: Katherine Johnson",
      "linkHref": "../p/katherine-johnson/"
    },
    {
      "id": "q045",
      "slug": "katherine-johnson",
      "category": "Wissenschaft",
      "difficulty": "mittel",
      "question": "Bei der berühmten NASA-Mission Apollo 13 brauchte die Besatzung dringend Hilfe auf dem Weg zurück. Womit unterstützte Mathematikerin Katherine Johnson die Crew?",
      "hint": "Wenn Technik im All ausfällt, braucht die Besatzung verlässliche Daten, um den richtigen Kurs zurück nach Hause zu finden.",
      "options": [
        "Mit neuen Raumanzügen für den Außeneinsatz im All",
        "Mit einem stärkeren Raketentreibstoff aus Sojaöl",
        "Mit Notfall-Navigationskarten für die Rückkehr",
        "Mit einem neuen Funkgerät für die Mondstation"
      ],
      "correctIndex": 2,
      "explanation": "Katherine Johnson arbeitete 33 Jahre bei der NASA, berechnete auch Manöver für die Apollo-11-Mondlandung und half mit Notfall-Navigationskarten für Apollo 13. 2017 benannte die NASA ein Forschungsgebäude nach ihr.",
      "linkLabel": "Mehr erfahren: Katherine Johnson",
      "linkHref": "../p/katherine-johnson/"
    },
    {
      "id": "q046",
      "slug": "percy-lavon-julian",
      "category": "Wien & Österreich",
      "difficulty": "leicht",
      "question": "Als die US-Eliteuni Harvard dem genialen Chemiker Percy Lavon Julian aus Rassismus die Doktorstelle verwehrte, ging er 1929 nach Österreich. Wo machte er 1931 seinen Doktor?",
      "hint": "Die Universität liegt in der österreichischen Hauptstadt – dort forschte er bei Prof. Ernst Späth und lernte seinen späteren Forschungspartner Josef Pikl kennen.",
      "options": [
        "An der Universität Innsbruck",
        "An der Universität Salzburg",
        "An der Universität Klagenfurt",
        "An der Universität Wien"
      ],
      "correctIndex": 3,
      "explanation": "Percy Lavon Julian promovierte 1931 an der Universität Wien – als erst dritter Afroamerikaner weltweit mit einem Doktortitel in Chemie. Mit seinem Wiener Kollegen Josef Pikl gelang ihm 1935 die erste Synthese von Physostigmin.",
      "linkLabel": "Mehr erfahren: Dr. Percy Lavon Julian",
      "linkHref": "../p/percy-lavon-julian/"
    },
    {
      "id": "q047",
      "slug": "percy-lavon-julian",
      "category": "Wissenschaft",
      "difficulty": "mittel",
      "question": "Dr. Percy Lavon Julian hielt über 130 Patente und machte teure Rheuma- und Hormon-Medikamente wie Cortison bezahlbar. Aus welcher Pflanze gewann er dafür die Grundstoffe?",
      "hint": "Aus dieser Hülsenfrucht stellte er im Zweiten Weltkrieg sogar den Feuerlöschschaum „Aero-Foam“ her – heute kennt man sie auch aus Tofu oder Drinks.",
      "options": [
        "Aus Sojabohnen",
        "Aus Kakaobohnen",
        "Aus Olivenblättern",
        "Aus Sonnenblumenkernen"
      ],
      "correctIndex": 0,
      "explanation": "Julian nutzte pflanzliche Sterole aus Sojabohnen (und später Yamswurzeln), um Progesteron, Testosteron und Cortison-Vorstufen herzustellen. Dadurch wurden wichtige Medikamente für Millionen Patient:innen leistbar.",
      "linkLabel": "Mehr erfahren: Dr. Percy Lavon Julian",
      "linkHref": "../p/percy-lavon-julian/"
    },
    {
      "id": "q048",
      "slug": "queen-nzinga",
      "category": "Afrika",
      "difficulty": "leicht",
      "question": "Bei Verhandlungen 1622 in Luanda stellte der portugiesische Gouverneur Königin Nzinga provokant nur eine Bodenmatte hin, während er auf einem Sessel saß. Was tat sie?",
      "hint": "Sie weigerte sich, unter dem Gouverneur zu sitzen, und fand eine legendäre Lösung, um ihm genau auf Augenhöhe zu begegnen.",
      "options": [
        "Sie verließ sofort den Raum und sagte das Treffen ab",
        "Sie setzte sich auf den Rücken einer Person ihres Gefolges",
        "Sie ließ den Sessel des Gouverneurs aus dem Saal tragen",
        "Sie führte das Gespräch stehend von einem Balkon aus"
      ],
      "correctIndex": 1,
      "explanation": "Königin Nzinga von Ndongo und Matamba bestand auf politischer Gleichrangigkeit. Über 30 Jahre lang leistete sie Portugal militärisch und diplomatisch Widerstand und erzwang 1656 einen Friedensvertrag ohne Tribute.",
      "linkLabel": "Mehr erfahren: Königin Nzinga von Ndongo und Matamba",
      "linkHref": "../p/queen-nzinga/"
    },
    {
      "id": "q049",
      "slug": "miriam-makeba",
      "category": "Musik",
      "difficulty": "leicht",
      "question": "Die südafrikanische Sängerin Miriam Makeba („Mama Africa“) nutzte ihre Musik als Waffe gegen die Apartheid. Welcher Song machte sie 1967 weltweit in den Charts berühmt?",
      "hint": "Der Titel besteht aus zwei kurzen, gleichen Wörtern auf Xhosa – ein fröhlicher Tanz-Hit, den man sofort mitsummen kann!",
      "options": [
        "„Vuka Vuka“",
        "„Simba Simba“",
        "„Pata Pata“",
        "„Jambo Jambo“"
      ],
      "correctIndex": 2,
      "explanation": "Miriam Makeba gewann 1966 als erste afrikanische Musikerin einen Grammy und sprach vor der UNO gegen die Apartheid. Weil ihr Südafrika 1960 den Pass entzog, lebte sie 31 Jahre im Exil, bevor sie 1990 heimkehrte.",
      "linkLabel": "Mehr erfahren: Miriam Makeba",
      "linkHref": "../p/miriam-makeba/"
    },
    {
      "id": "q050",
      "slug": "05-nelson-mandela",
      "category": "Bürgerrechte",
      "difficulty": "mittel",
      "question": "Lange bevor Nelson Mandela Präsident wurde, kämpfte er schon als Jurist gegen die Apartheid. Was gründete er 1952 gemeinsam mit Oliver Tambo in Johannesburg?",
      "hint": "Viele Schwarze Menschen wurden damals wegen rassistischer Passgesetze angeklagt und brauchten dringend Verteidigung vor Gericht.",
      "options": [
        "Die erste staatliche Universität für Medizin",
        "Die erste internationale Nachrichtenagentur",
        "Die erste unabhängige Gewerkschaftsbank",
        "Die erste Schwarze Anwaltskanzlei Südafrikas"
      ],
      "correctIndex": 3,
      "explanation": "In ihrer Kanzlei Mandela & Tambo verteidigten die beiden unzählige Opfer der Apartheid-Passgesetze. Schon im selben Jahr organisierte Mandela zudem die gewaltfreie „Defiance Campaign“.",
      "linkLabel": "Mehr erfahren: Nelson Mandela",
      "linkHref": "../p/05-nelson-mandela/"
    },
    {
      "id": "q051",
      "slug": "widerstand-der-maroons",
      "category": "Freiheitskampf",
      "difficulty": "leicht",
      "question": "Wer waren die „Maroons“ auf Jamaika, die im 17. und 18. Jahrhundert sogar das mächtige Britische Empire zu Friedens- und Landverträgen zwangen?",
      "hint": "Sie flohen vor der Plantagen-Sklaverei in schwer zugängliche Berge wie die Blue Mountains und bauten dort freie Siedlungen auf.",
      "options": [
        "Geflohene Versklavte in freien Berg-Gemeinschaften",
        "Spanische Seefahrer auf der Suche nach Gewürzen",
        "Britische Plantagenbesitzer im Westen Jamaikas",
        "Europäische Kaufleute an der Küste der Karibik"
      ],
      "correctIndex": 0,
      "explanation": "Unter Führungspersönlichkeiten wie Queen Nanny und Cudjoe wehrten sich die Maroons erfolgreich mit Guerillataktiken. Die Verträge von 1739/1740 sicherten ihnen Landrechte – über 90 Jahre vor dem britischen Ende der Sklaverei.",
      "linkLabel": "Mehr erfahren: Widerstand der Maroons in Jamaika & der Karibik",
      "linkHref": "../ereignisse/widerstand-der-maroons/"
    },
    {
      "id": "q052",
      "slug": "reconstruction-und-schwarze-demokratie",
      "category": "Bürgerrechte",
      "difficulty": "mittel",
      "question": "In der US-Reconstruction (1865–1877) wurden rund 2.000 Schwarze Amtsträger gewählt. Welche wichtige Neuerung für Kinder und Jugendliche führten sie im US-Süden erstmals ein?",
      "hint": "Denk an deinen eigenen Alltag unter der Woche: Vor der Reconstruction gab es das im Süden kaum kostenlos für alle.",
      "options": [
        "Kostenlose Schulbusse in allen US-Bundesstaaten",
        "Steuerfinanzierte öffentliche Schulen für alle Kinder",
        "Einheitliche Schuluniformen nach britischem Vorbild",
        "Staatliche Sommerferienlager in den Nationalparks"
      ],
      "correctIndex": 1,
      "explanation": "Während der Reconstruction entstanden öffentliche Schulsysteme und Historisch Schwarze Hochschulen (HBCUs). Erst weißer Terror und der Abzug der Bundestruppen 1877 zerschlugen diese multirassische Demokratie gewaltsam.",
      "linkLabel": "Mehr erfahren: Reconstruction & Schwarze Demokratie in den USA",
      "linkHref": "../ereignisse/reconstruction-und-schwarze-demokratie/"
    },
    {
      "id": "q053",
      "slug": "windrush-generation",
      "category": "Europa & Migration",
      "difficulty": "leicht",
      "question": "Am 22. Juni 1948 legte das Schiff „HMT Empire Windrush“ nahe London an und gab einer ganzen Generation ihren Namen. Woher kamen die meisten der über 1.000 Passagier:innen?",
      "hint": "Viele von ihnen – vor allem aus Jamaika – halfen nach dem Zweiten Weltkrieg beim Aufbau des britischen Gesundheitsdienstes NHS und von London Transport.",
      "options": [
        "Aus Kanada und den nördlichen USA",
        "Aus Australien und Neuseeland",
        "Aus der britischen Karibik",
        "Aus Skandinavien und Island"
      ],
      "correctIndex": 2,
      "explanation": "Die Windrush-Generation prägte Sprache, Musik (Ska, Reggae, Grime) und den Aufbau des NHS. Trauriges Kapitel: Ab 2018 zeigte der Windrush-Skandal, dass viele rechtmäßige Bürger:innen dennoch schikaniert oder abgeschoben wurden.",
      "linkLabel": "Mehr erfahren: Die Windrush-Generation & Schwarzes Großbritannien",
      "linkHref": "../ereignisse/windrush-generation/"
    },
    {
      "id": "q054",
      "slug": "windrush-generation",
      "category": "Freiheitskampf",
      "difficulty": "leicht",
      "question": "Am 22. Juni 1948 brachte das Schiff HMT Empire Windrush über 800 karibische Passagier:innen nach Großbritannien. Was wird dort seit 2018 jedes Jahr am 22. Juni begangen?",
      "hint": "Der Gedenktag trägt den Namen des berühmten Schiffes und würdigt den Aufbau von NHS, Bahn und Post.",
      "options": [
        "Der britische Tag der Seefahrt",
        "Der Londoner Hafen-Feiertag",
        "Der Commonwealth-Musiktag",
        "Der jährliche „Windrush Day“"
      ],
      "correctIndex": 3,
      "explanation": "Nach dem Windrush-Skandal entschuldigte sich die britische Regierung 2018 offiziell und führte den jährlichen Windrush Day (22. Juni) ein; 2022 folgte das Denkmal an der Waterloo Station.",
      "linkLabel": "Mehr erfahren: Die Windrush-Generation & Schwarzes Großbritannien",
      "linkHref": "../ereignisse/windrush-generation/"
    },
    {
      "id": "q055",
      "slug": "march-on-washington",
      "category": "Bürgerrechte",
      "difficulty": "mittel",
      "question": "Der Marsch von 1963 hieß vollständig „March on Washington for Jobs and Freedom“. Was forderte die Bewegung neben gleichen Bürgerrechten ausdrücklich mit?",
      "hint": "Schau auf das englische Wort „Jobs“ im Titel: Es ging nicht nur um Gesetze, sondern auch um faire Arbeit und Bezahlung.",
      "options": [
        "Vollbeschäftigung und einen nationalen Mindestlohn",
        "Kostenlose Flugtickets für alle US-Studierenden",
        "Die Einführung des Euro als neue US-Währung",
        "Die Abschaffung aller Gewerkschaften in den USA"
      ],
      "correctIndex": 0,
      "explanation": "Der Marsch verband Antirassismus eng mit sozialer Gerechtigkeit und forderte u. a. einen Mindestlohn von 2,00 US-Dollar. Der gesellschaftliche Druck beschleunigte den Civil Rights Act (1964) und den Voting Rights Act (1965).",
      "linkLabel": "Mehr erfahren: March on Washington for Jobs and Freedom",
      "linkHref": "../ereignisse/march-on-washington/"
    },
    {
      "id": "q056",
      "slug": "afrodeutsche-bewegung-isd-farbe-bekennen",
      "category": "Wien & DACH",
      "difficulty": "leicht",
      "question": "Die afrodeutsche Bewegung setzte auch im Berliner Stadtbild ein sichtbares Zeichen: 2009 wurde das frühere koloniale Gröbenufer in Berlin-Kreuzberg umbenannt. Wie heißt es heute?",
      "hint": "Das Ufer trägt den Namen der Dichterin und Mitherausgeberin von „Farbe bekennen“.",
      "options": [
        "May-Ayim-Ufer",
        "Rosa-Parks-Ufer",
        "Audre-Lorde-Ufer",
        "Angelo-Soliman-Ufer"
      ],
      "correctIndex": 0,
      "explanation": "2009 wurde das nach einem Kolonialoffizier benannte Gröbenufer in Berlin-Kreuzberg in May-Ayim-Ufer umbenannt – zu Ehren der afrodeutschen Dichterin und Aktivistin.",
      "linkLabel": "Mehr erfahren: Gründung der ISD & „Farbe bekennen“: Afrodeutsche Bewegung",
      "linkHref": "../ereignisse/afrodeutsche-bewegung-isd-farbe-bekennen/"
    },
    {
      "id": "q057",
      "slug": "02-toussaint-louverture",
      "category": "Freiheitskampf",
      "difficulty": "leicht",
      "question": "Toussaint Louverture führte in Saint-Domingue den großen Befreiungskampf gegen die Sklaverei an. Wofür bekam er seinen Beinamen „Louverture“ („die Öffnung“)?",
      "hint": "Denk an eine Sport- oder Spieltaktik: Wie kommt ein Team durch eine scheinbar dichte Abwehrreihe des Gegners?",
      "options": [
        "Für seine Taktik, gegnerische Linien gezielt aufzubrechen",
        "Für die Eröffnung der ersten Universität in der Karibik",
        "Für den Bau großer Handelshäfen an der Nordküste Haitis",
        "Für das Übersetzen europäischer Gesetze in neue Sprachen"
      ],
      "correctIndex": 0,
      "explanation": "Toussaint Louverture formte aus aufständischen Arbeiter:innen eine hoch disziplinierte Armee. Seine Verfassung von 1801 schaffte die Sklaverei dauerhaft ab und bereitete Haitis Unabhängigkeit vor.",
      "linkLabel": "Mehr erfahren: Toussaint Louverture",
      "linkHref": "../p/02-toussaint-louverture/"
    },
    {
      "id": "q058",
      "slug": "06-nanny-of-the-maroons",
      "category": "Freiheitskampf",
      "difficulty": "leicht",
      "question": "Lange vor Handys und Funkgeräten nutzten Nanny of the Maroons und ihre Gemeinschaft in den Bergen Jamaikas das „Abeng“. Wozu diente dieses Kuhhorn?",
      "hint": "In steilen, dicht bewaldeten Bergen sieht man gegnerische Truppen oft erst spät – Schall trägt dagegen über weite Täler.",
      "options": [
        "Als Musikinstrument bei feierlichen Krönungen in London",
        "Als verschlüsseltes Nachrichtensystem über weite Täler",
        "Als einfaches Werkzeug zum Bewässern der Bergfelder",
        "Als Erkennungszeichen für britische Handelsschiffe"
      ],
      "correctIndex": 1,
      "explanation": "Mit dem seitlich angeblasenen Kuhhorn Abeng meldeten die Windward Maroons britische Truppenbewegungen über Kilometer hinweg. So verteidigten sie ihre freien Siedlungen in den Blue Mountains.",
      "linkLabel": "Mehr erfahren: Nanny of the Maroons",
      "linkHref": "../p/06-nanny-of-the-maroons/"
    },
    {
      "id": "q059",
      "slug": "06-nanny-of-the-maroons",
      "category": "Erinnerungskultur",
      "difficulty": "leicht",
      "question": "Wie wird Freiheitskämpferin Nanny of the Maroons bis heute im Alltag auf Jamaika besonders geehrt?",
      "hint": "Man hält ihr Porträt dort fast täglich in der Hand, zum Beispiel beim Bezahlen im Geschäft.",
      "options": [
        "Nach ihr wurde der höchste Vulkan der Karibik benannt",
        "Ihr Name steht auf allen Schiffspässen des Landes",
        "Ihr Porträt ziert die jamaikanische 500-Dollar-Banknote",
        "Sie entwarf das heute noch gültige Wappen Jamaikas"
      ],
      "correctIndex": 2,
      "explanation": "1975 ernannte Jamaika Nanny zur Nationalheldin – sie ist bis heute die einzige Frau unter den sieben Nationalheld:innen des Landes. Ihr Porträt auf der 500-Dollar-Banknote hält ihr Erbe lebendig.",
      "linkLabel": "Mehr erfahren: Nanny of the Maroons",
      "linkHref": "../p/06-nanny-of-the-maroons/"
    },
    {
      "id": "q060",
      "slug": "10-angelo-soliman",
      "category": "Wien & Österreich",
      "difficulty": "mittel",
      "question": "Nach Angelo Solimans Tod 1796 wurde sein Körper in Wien gegen den Willen der Familie ausgestellt. Warum gelten die Briefe seiner Tochter Josefine Soliman als historischer Meilenstein?",
      "hint": "Sie wandte sich direkt an den Kaiser und den Wiener Erzbischof – und forderte etwas Grundlegendes für ihren Vater ein.",
      "options": [
        "Sie gründete damit das erste Naturkundemuseum in Wien",
        "Sie beschrieb darin neue Routen für den Seehandel",
        "Sie übersetzte darin Operntexte von Wolfgang Amadeus Mozart",
        "Sie sind frühe Zeugnisse Schwarzen Widerstands in Österreich"
      ],
      "correctIndex": 3,
      "explanation": "Josefine Soliman kämpfte von 1797 bis 1801 mit mutigen Bittgesuchen an Kaiser Franz II. für ein würdiges Begräbnis ihres Vaters. Heute gelten ihre Briefe als früheste schriftliche Stimmen gegen Rassismus in Österreich.",
      "linkLabel": "Mehr erfahren: Angelo Soliman",
      "linkHref": "../p/10-angelo-soliman/"
    },
    {
      "id": "q061",
      "slug": "14-james-e-west",
      "category": "Wissenschaft",
      "difficulty": "mittel",
      "question": "Neben dem Elektret-Mikrofon für Handys forschte James E. West an der Johns Hopkins University in der Medizintechnik. Welches Gerät entwickelte er für Kinder in ressourcenarmen Regionen?",
      "hint": "Es nutzt Akustik, um im Körper wichtige Geräusche abzuhören – Ärzt:innen tragen das klassische Vorbild oft um den Hals.",
      "options": [
        "Ein kostengünstiges digitales Stethoskop gegen Pneumonie",
        "Ein tragbares Röntgengerät für Zahnarztpraxen",
        "Eine automatische Brille zur Messung von Kurzsichtigkeit",
        "Einen winzigen Herzschrittmacher mit Solarbetrieb"
      ],
      "correctIndex": 0,
      "explanation": "Mit seiner Akustik-Expertise half James E. West, ein digitales Stethoskop zur Früherkennung von Lungenentzündungen bei Kindern zu entwickeln. Außerdem meldete er über 250 Patente an und förderte junge Forschende.",
      "linkLabel": "Mehr erfahren: James E. West",
      "linkHref": "../p/14-james-e-west/"
    },
    {
      "id": "q062",
      "slug": "18-garrett-morgan",
      "category": "Erfindungen",
      "difficulty": "leicht",
      "question": "Schon vor seiner berühmten Ampel erfand Garrett Morgan 1914 eine Rauch- und Atemschutzhaube. Wie bewies er 1916 in Cleveland ihren Wert?",
      "hint": "Nach einer Gasexplosion waren Arbeiter tief unter dem Lake Erie eingeschlossen – zwei frühere Rettungstrupps waren bereits gescheitert.",
      "options": [
        "Er testete sie bei einem Tauchgang im Pazifischen Ozean",
        "Er rettete damit persönlich Arbeiter aus einem Gastunnel",
        "Er stellte sie bei den Olympischen Spielen als Sportmaske vor",
        "Er nutzte sie beim Bau der ersten U-Bahn in New York"
      ],
      "correctIndex": 1,
      "explanation": "Am 25. Juli 1916 stieg Garrett Morgan mit seinem Bruder Frank und seiner Schutzhaube in den gasgefüllten Lake-Erie-Tunnel hinab und rettete acht Überlebende. Seine Haube gilt als Vorläufer moderner Feuerwehr-Atemschutzgeräte.",
      "linkLabel": "Mehr erfahren: Garrett Morgan",
      "linkHref": "../p/18-garrett-morgan/"
    },
    {
      "id": "q063",
      "slug": "22-may-ayim",
      "category": "Literatur",
      "difficulty": "leicht",
      "question": "Die Dichterin und Pädagogin May Ayim prägte ab den 1980er-Jahren die Schwarze Bewegung im deutschsprachigen Raum. Welches bahnbrechende Buch gab sie 1986 mit heraus?",
      "hint": "Der Titel ist eine bekannte deutsche Redewendung – er bedeutet, offen Haltung zu zeigen und sichtbar zu werden.",
      "options": [
        "„Neue Wege gehen“",
        "„Worte im Wandel“",
        "„Farbe bekennen“",
        "„Brücken der Zeit“"
      ],
      "correctIndex": 2,
      "explanation": "„Farbe bekennen“ (1986) war das erste Standardwerk zur Geschichte und Gegenwart Schwarzer Frauen in Deutschland. Heute erinnert in Berlin-Kreuzberg das May-Ayim-Ufer an die Dichterin und Aktivistin.",
      "linkLabel": "Mehr erfahren: May Ayim",
      "linkHref": "../p/22-may-ayim/"
    },
    {
      "id": "q064",
      "slug": "carter-g-woodson",
      "category": "Black History Month",
      "difficulty": "leicht",
      "question": "Warum findet der Black History Month eigentlich im Februar statt? Historiker Carter G. Woodson wählte 1926 bewusst die zweite Februarwoche – aus welchem Grund?",
      "hint": "In dieser Woche wurden in Schwarzen Gemeinden der USA schon seit Jahrzehnten zwei berühmte Geburtstage gefeiert.",
      "options": [
        "Weil im Februar in den USA die Sommerferien endeten",
        "Weil sein eigener Geburtstag genau am 14. Februar lag",
        "Weil der US-Kongress nur im Februar Sitzungen abhielt",
        "Wegen der Geburtstage von Lincoln und Frederick Douglass"
      ],
      "correctIndex": 3,
      "explanation": "Abraham Lincoln (12. Februar) und der Abolitionist Frederick Douglass (gefeiert am 14. Februar) waren für Schwarze Gemeinden in den USA schon lange wichtige Gedenktage. Daraus entstand später der ganze Black History Month.",
      "linkLabel": "Mehr erfahren: Carter G. Woodson",
      "linkHref": "../p/carter-g-woodson/"
    },
    {
      "id": "q065",
      "slug": "audre-lorde",
      "category": "Literatur",
      "difficulty": "leicht",
      "question": "Die US-amerikanische Dichterin Audre Lorde lehrte ab 1984 als Gastprofessorin in Berlin. Welchen wichtigen Impuls gab sie dort gemeinsam mit Schwarzen deutschen Frauen?",
      "hint": "Es ging um ein neues, selbstbewusstes Wort für die eigene Identität – statt rassistischer Fremdbezeichnungen.",
      "options": [
        "Die politische Selbstbezeichnung „Afrodeutsch“ entstand",
        "Sie gründete die erste englischsprachige Musikschule",
        "Sie schrieb die offizielle Hymne der Stadt West-Berlin",
        "Sie eröffnete ein Kino nur für historische Stummfilme"
      ],
      "correctIndex": 0,
      "explanation": "Während Audre Lordes Gastsemester an der Freien Universität Berlin entstand 1984 im Austausch mit Aktivistinnen wie May Ayim die Selbstbezeichnung „Afrodeutsch“. Ihre Impulse führten auch zur Gründung von ISD und ADEFRA.",
      "linkLabel": "Mehr erfahren: Audre Lorde",
      "linkHref": "../p/audre-lorde/"
    },
    {
      "id": "q066",
      "slug": "frederick-douglass",
      "category": "Bürgerrechte",
      "difficulty": "leicht",
      "question": "Als Kind in der Sklaverei wurde Frederick Douglass verboten, lesen zu lernen. Wie schaffte er es in Baltimore trotzdem, sich heimlich das Lesen beizubringen?",
      "hint": "Er nutzte etwas aus dem Alltag, das arme Straßenkinder gut gebrauchen konnten, und machte daraus einen fairen Tausch.",
      "options": [
        "Er bezahlte Privatlehrer mit Goldmünzen aus Europa",
        "Er tauschte Brot mit Straßenkindern gegen Leseunterricht",
        "Er hörte nachts heimlich über ein Radio Sprachkurse mit",
        "Er besuchte heimlich eine staatliche Abendschule"
      ],
      "correctIndex": 1,
      "explanation": "Frederick Douglass erkannte früh, dass Bildung der Weg in die Freiheit war. Später wurde er zum bedeutendsten Redner gegen die Sklaverei, gründete die Zeitung „The North Star“ und kämpfte auch für das Frauenwahlrecht.",
      "linkLabel": "Mehr erfahren: Frederick Douglass",
      "linkHref": "../p/frederick-douglass/"
    },
    {
      "id": "q067",
      "slug": "frederick-douglass",
      "category": "Medien & Gesellschaft",
      "difficulty": "leicht",
      "question": "Heute machen wir täglich Selfies mit dem Handy – im 19. Jahrhundert war Frederick Douglass der meistfotografierte Mensch der USA. Warum ließ er über 160 Porträts anfertigen?",
      "hint": "In Zeitungen gab es damals viele abwertende Zerrbilder Schwarzer Menschen – Douglass wollte dem etwas Starkes entgegensetzen.",
      "options": [
        "Weil er als Erster eine eigene Digitalkamera verkaufte",
        "Weil er alle Porträts für seinen Reisepass benötigte",
        "Gegen rassistische Karikaturen mit würdevollen Bildern",
        "Um als Werbegesicht für eine Eisenbahnfirma zu arbeiten"
      ],
      "correctIndex": 2,
      "explanation": "Frederick Douglass nutzte die damals neue Fotografie ganz bewusst als politische Waffe. Seine ernsten, selbstbestimmten Porträts zeigten ihn als Schwarzen Intellektuellen auf Augenhöhe.",
      "linkLabel": "Mehr erfahren: Frederick Douglass",
      "linkHref": "../p/frederick-douglass/"
    },
    {
      "id": "q068",
      "slug": "shirley-chisholm",
      "category": "Politik",
      "difficulty": "leicht",
      "question": "Unter dem Motto „Unbought and Unbossed“ schrieb Politikerin Shirley Chisholm 1972 US-Geschichte. Was wagte sie als erste Schwarze Person und erste Frau einer großen Partei?",
      "hint": "Vier Jahre nach ihrer Wahl in den US-Kongress bewarb sie sich um die Nominierung für das höchste politische Amt der USA.",
      "options": [
        "Sie gründete eine eigene tägliche Nachrichtensendung",
        "Sie übernahm den Vorsitz des Obersten Gerichtshofs",
        "Sie leitete die erste Delegation bei den Vereinten Nationen",
        "Sie kandidierte für die US-Präsidentschaftsnominierung"
      ],
      "correctIndex": 3,
      "explanation": "Trotz fehlender Finanzierung und Morddrohungen gewann Shirley Chisholm 1972 auf dem demokratischen Parteitag 152 Delegiertenstimmen. Bereits 1968 war sie als erste Schwarze Frau in das US-Repräsentantenhaus gewählt worden.",
      "linkLabel": "Mehr erfahren: Shirley Chisholm",
      "linkHref": "../p/shirley-chisholm/"
    },
    {
      "id": "q069",
      "slug": "mae-jemison",
      "category": "Wissenschaft",
      "difficulty": "leicht",
      "question": "Nach ihrem Raumflug verließ Astronautin Dr. Mae Jemison die NASA, um Wissenschaft und Bildung weltweit zu verbinden. Was rief sie 1994 speziell für Jugendliche ins Leben?",
      "hint": "Der Name „The Earth We Share“ verrät es schon: Junge Menschen aus verschiedenen Ländern tüfteln dort gemeinsam an Lösungen.",
      "options": [
        "Das internationale Jugend-Wissenschaftscamp „The Earth We Share“",
        "Ein weltweites E-Sport-Turnier für Weltraum-Simulationen",
        "Eine Musikakademie für klassische Orchester in Chicago",
        "Ein Austauschprogramm für junge Pilot:innen bei der Formel 1"
      ],
      "correctIndex": 0,
      "explanation": "Dr. Mae Jemison verbindet Raumfahrt konsequent mit Bildung und Umweltschutz. Neben dem Science-Camp „The Earth We Share“ leitet sie seit 2012 die Initiative „100 Year Starship“ für nachhaltige Zukunftstechnik.",
      "linkLabel": "Mehr erfahren: Dr. Mae Jemison",
      "linkHref": "../p/mae-jemison/"
    },
    {
      "id": "q070",
      "slug": "frantz-fanon",
      "category": "Wissenschaft",
      "difficulty": "mittel",
      "question": "Frantz Fanon prägte mit „Schwarze Haut, weiße Masken“ die weltweite Rassismusforschung. In welchem Beruf erkannte er in Algerien, wie stark koloniale Gewalt die Psyche verletzt?",
      "hint": "Er leitete ab 1953 eine Klinikabteilung nahe Algier und behandelte dort seelische Traumata.",
      "options": [
        "Als Architekt beim Bau neuer Hafenanlagen",
        "Als Psychiater und Chefarzt einer Klinik",
        "Als Musiklehrer an einer staatlichen Schule",
        "Als Richter an einem Handelsgericht in Lyon"
      ],
      "correctIndex": 1,
      "explanation": "In der psychiatrischen Klinik von Blida-Joinville erkannte Frantz Fanon, dass viele seelische Leiden direkte Folgen kolonialer Gewalt waren. Aus Protest trat er 1956 zurück und schloss sich der algerischen Befreiungsfront FLN an.",
      "linkLabel": "Mehr erfahren: Frantz Fanon",
      "linkHref": "../p/frantz-fanon/"
    },
    {
      "id": "q071",
      "slug": "yaa-asantewaa",
      "category": "Afrika",
      "difficulty": "leicht",
      "question": "Als ein britischer Gouverneur 1900 im Aschanti-Reich den heiligen Goldenen Stuhl forderte, übernahm die rund 60-jährige Königinmutter Yaa Asantewaa die Führung. Was gelang ihr?",
      "hint": "Auch wenn die Briten später militärisch siegten, erreichte sie ihr wichtigstes symbolisches Ziel für die Aschanti-Nation.",
      "options": [
        "Sie ließ den Stuhl nach London ins Museum bringen",
        "Sie schloss ein Militärbündnis mit dem Russischen Reich",
        "Der Goldene Stuhl blieb sicher vor britischem Zugriff",
        "Sie verlegte die Hauptstadt Kumasi an die Mittelmeerküste"
      ],
      "correctIndex": 2,
      "explanation": "Der Goldene Stuhl (Sika Dwa Kofi) gilt als Sitz der Seele und Einheit der Aschanti-Nation. Durch den monatelangen Widerstand unter Yaa Asantewaas Führung blieb er versteckt und unversehrt.",
      "linkLabel": "Mehr erfahren: Yaa Asantewaa",
      "linkHref": "../p/yaa-asantewaa/"
    },
    {
      "id": "q072",
      "slug": "anton-wilhelm-amo",
      "category": "Wissenschaft",
      "difficulty": "mittel",
      "question": "Anton Wilhelm Amo lehrte schon im 18. Jahrhundert als Philosoph an deutschen Universitäten. Wofür argumentierte er bereits 1729 in seiner juristischen Schrift in Halle?",
      "hint": "Er berief sich auf das römische Recht, um ein grundlegendes Menschenrecht für Afrikaner:innen in Europa zu verteidigen.",
      "options": [
        "Für die Einführung eines einheitlichen Schulgelds",
        "Für den Bau neuer Sternwarten in ganz Sachsen",
        "Für strengere Handelszölle auf Kaffee und Zucker",
        "Gegen die Versklavung Schwarzer Menschen in Europa"
      ],
      "correctIndex": 3,
      "explanation": "In „De iure Maurorum in Europa“ (1729) verteidigte Anton Wilhelm Amo die Freiheit von Afrikaner:innen in Europa. Nach langem Engagement Schwarzer Initiativen trägt heute in Berlin-Mitte eine Straße seinen Namen.",
      "linkLabel": "Mehr erfahren: Anton Wilhelm Amo",
      "linkHref": "../p/anton-wilhelm-amo/"
    },
    {
      "id": "q073",
      "slug": "haitianische-revolution",
      "category": "Freiheitskampf",
      "difficulty": "leicht",
      "question": "Am 1. Jänner 1804 wurde nach einem 13-jährigen Befreiungskampf die Republik Haiti ausgerufen. Was macht die Haitianische Revolution in der Weltgeschichte einzigartig?",
      "hint": "Versklavte Menschen erhoben sich gegen das brutalste Plantagensystem ihrer Zeit – und gründeten einen eigenen freien Staat.",
      "options": [
        "Einziger dauerhaft erfolgreicher Aufstand Versklavter",
        "Kürzester friedlicher Machtwechsel der Karibik",
        "Gründung einer neuen Kolonie unter Napoleon Bonaparte",
        "Erste Verfassung mit einem Königshaus in Europa"
      ],
      "correctIndex": 0,
      "explanation": "Haiti – benannt nach dem indigenen Taíno-Namen Ayiti – wurde 1804 die erste unabhängige Schwarze Republik weltweit. Frankreich erpresste ab 1825 allerdings eine enorme „Unabhängigkeitsschuld“, die Haiti über ein Jahrhundert belastete.",
      "linkLabel": "Mehr erfahren: Haitianische Revolution & erste unabhängige Schwarze Republik",
      "linkHref": "../ereignisse/haitianische-revolution/"
    },
    {
      "id": "q074",
      "slug": "gruendung-der-naacp",
      "category": "Bürgerrechte",
      "difficulty": "mittel",
      "question": "Am 12. Februar 1909 wurde in New York die Bürgerrechtsorganisation NAACP gegründet. Welchen historischen Erfolg erzielte ihr juristischer Arm 1954 vor dem US-Supreme Court?",
      "hint": "Im Urteil „Brown v. Board of Education“ ging es um einen Ort, den Jugendliche fast jeden Tag besuchen.",
      "options": [
        "Die Einführung kostenloser Schulbusse in New York",
        "Das Ende der Rassentrennung an öffentlichen Schulen",
        "Die Abschaffung aller Noten an US-Highschools",
        "Die Verkürzung der Schulpflicht auf sechs Jahre"
      ],
      "correctIndex": 1,
      "explanation": "Durch strategische Musterprozesse unter Thurgood Marshall zerschlug der NAACP Legal Defense Fund 1954 die „Separate but equal“-Doktrin. Bis heute zählt die NAACP über zwei Millionen Unterstützer:innen.",
      "linkLabel": "Mehr erfahren: Gründung der NAACP",
      "linkHref": "../ereignisse/gruendung-der-naacp/"
    },
    {
      "id": "q075",
      "slug": "montgomery-bus-boycott",
      "category": "Bürgerrechte",
      "difficulty": "mittel",
      "question": "Der 381-tägige Busboykott von Montgomery (1955–1956) traf das städtische Busunternehmen hart. Wie viel Prozent seiner gesamten Fahrgäste verlor es dadurch?",
      "hint": "Mehr als die Hälfte aller Busfahrgäste in Montgomery waren Schwarze Bewohner:innen.",
      "options": [
        "Etwa 10 bis 15 Prozent",
        "Knapp 25 bis 30 Prozent",
        "Rund 65 bis 75 Prozent",
        "Fast genau 40 Prozent"
      ],
      "correctIndex": 2,
      "explanation": "Über 90 % der Schwarzen Fahrgäste boykottierten die Busse – dadurch verlor das Unternehmen 65–75 % aller Kund:innen und der Oberste Gerichtshof kippte 1956 die Rassentrennung.",
      "linkLabel": "Mehr erfahren: Der Montgomery Bus Boycott",
      "linkHref": "../ereignisse/montgomery-bus-boycott/"
    },
    {
      "id": "q076",
      "slug": "montgomery-bus-boycott",
      "category": "Zivilcourage",
      "difficulty": "leicht",
      "question": "381 Tage lang ließen rund 40.000 Schwarze Menschen in Montgomery die städtischen Busse stehen. Wie kamen sie trotzdem täglich zur Arbeit und in die Schule?",
      "hint": "Die Gemeinschaft organisierte sich selbst – mit privaten Fahrzeugen, festen Abholpunkten und Spenden.",
      "options": [
        "Die Stadt baute über Nacht eine neue U-Bahn-Linie",
        "Sie fuhren täglich mit Sonderzügen der Bundesregierung",
        "Alle Schulen und Betriebe blieben ein Jahr lang zu",
        "Über ein selbstorganisiertes Fahrgemeinschaftssystem"
      ],
      "correctIndex": 3,
      "explanation": "Die Bewohner:innen bauten ein ausgeklügeltes Netzwerk mit über 300 Autos und festen Abholpunkten auf. Dieser gewaltfreie Zusammenhalt zwang den US-Supreme Court 1956, Rassentrennung in Bussen für verfassungswidrig zu erklären.",
      "linkLabel": "Mehr erfahren: Der Montgomery Bus Boycott",
      "linkHref": "../ereignisse/montgomery-bus-boycott/"
    },
    {
      "id": "q077",
      "slug": "civil-rights-und-voting-rights-act",
      "category": "Bürgerrechte",
      "difficulty": "mittel",
      "question": "Nach den mutigen Märschen von Selma nach Montgomery trat 1965 der Voting Rights Act in Kraft. Welche Wirkung hatte das Gesetz auf die Wahlregistrierung Schwarzer Erwachsener in Mississippi?",
      "hint": "Rassistische Wahlhürden wie schikanöse „Lesetests“ wurden verboten – innerhalb weniger Jahre änderte sich die Zahl drastisch.",
      "options": [
        "Sie stieg bis 1969 von unter 7 % auf rund 60 %",
        "Sie blieb bis in die 1990er-Jahre unter 10 %",
        "Sie galt nur in den großen Städten im Norden",
        "Sie senkte das Wahlalter in den USA auf 14 Jahre"
      ],
      "correctIndex": 0,
      "explanation": "Der Voting Rights Act verbot rassistische Wahlhürden und schickte Bundesbeobachter in den Süden. Erst 2013 schwächte der US-Supreme Court zentrale Prüfregeln – deshalb bleibt der Kampf um fairen Wahlzugang aktuell.",
      "linkLabel": "Mehr erfahren: Civil Rights Act (1964) & Voting Rights Act (1965)",
      "linkHref": "../ereignisse/civil-rights-und-voting-rights-act/"
    },
    {
      "id": "q078",
      "slug": "ende-der-apartheid-suedafrika",
      "category": "Afrika",
      "difficulty": "mittel",
      "question": "Vom 27. bis 29. April 1994 standen fast 20 Millionen Menschen in Südafrika in Schlangen, um erstmals frei zu wählen. Wie wird der 27. April dort seither jedes Jahr gefeiert?",
      "hint": "Der englische Name des Feiertags erinnert direkt an das Ende der jahrzehntelangen Apartheid und an das neue Wahlrecht für alle.",
      "options": [
        "Als „Rainbow Day“",
        "Als „Freedom Day“",
        "Als „Victory Day“",
        "Als „Justice Day“"
      ],
      "correctIndex": 1,
      "explanation": "Bei den ersten freien Wahlen 1994 erreichte der ANC 62,65 % der Stimmen, und die gesetzliche Rassentrennung endete. Der jährliche „Freedom Day“ erinnert an diesen Triumph – und an den weiterlaufenden Kampf für soziale Gerechtigkeit.",
      "linkLabel": "Mehr erfahren: Ende der Apartheid & erste freie Wahlen in Südafrika",
      "linkHref": "../ereignisse/ende-der-apartheid-suedafrika/"
    },
    {
      "id": "q079",
      "slug": "03-harriet-tubman",
      "category": "Freiheitskampf",
      "difficulty": "leicht",
      "question": "Harriet Tubman floh 1849 aus der Sklaverei – und kehrte danach rund 13-mal unter Lebensgefahr in den US-Süden zurück. Warum?",
      "hint": "Sie nannte sich selbst eine „Schaffnerin“ – und ihr geheimer „Zug“ brachte Menschen an einen sicheren Ort.",
      "options": [
        "Um rund 70 Menschen direkt in die Freiheit zu führen",
        "Um für eine Zeitung im Norden über Plantagen zu berichten",
        "Um Land für eine neue Eisenbahnstrecke auszumessen",
        "Um Briefe der US-Regierung an Gouverneure zu liefern"
      ],
      "correctIndex": 0,
      "explanation": "Als berühmteste „Schaffnerin“ der Underground Railroad befreite sie direkt etwa 70 Menschen – darunter ihre eigenen Eltern und Geschwister – und verlor dabei keinen einzigen „Passagier“.",
      "linkLabel": "Mehr erfahren: Harriet Tubman",
      "linkHref": "../p/03-harriet-tubman/"
    },
    {
      "id": "q080",
      "slug": "03-harriet-tubman",
      "category": "Freiheitskampf",
      "difficulty": "mittel",
      "question": "Im US-Bürgerkrieg schrieb Harriet Tubman 1863 beim „Combahee River Raid“ erneut Geschichte. Was gelang ihr dort als erster Frau in den USA?",
      "hint": "Diesmal half sie nicht allein bei Nacht, sondern arbeitete mit Kanonenbooten der Unionsarmee zusammen.",
      "options": [
        "Sie unterschrieb den Friedensvertrag in Washington",
        "Sie baute das erste Lazarettschiff der US-Marine",
        "Sie leitete einen bewaffneten Militäreinsatz",
        "Sie wurde zur ersten Generalin der US-Armee ernannt"
      ],
      "correctIndex": 2,
      "explanation": "Am 2. Juni 1863 führte sie den Combahee River Raid in South Carolina an – Kanonenboote der Union befreiten dabei über 700 versklavte Menschen von Plantagen.",
      "linkLabel": "Mehr erfahren: Harriet Tubman",
      "linkHref": "../p/03-harriet-tubman/"
    },
    {
      "id": "q081",
      "slug": "07-claudia-jones",
      "category": "Kultur & Protest",
      "difficulty": "leicht",
      "question": "Nach rassistischen Ausschreitungen in London organisierte Aktivistin Claudia Jones 1959 ein großes Kulturfest. Welches weltberühmte Event entstand daraus?",
      "hint": "Es findet heute jährlich im Westen Londons statt und zieht über eine Million Menschen mit Musik und Karibik-Kultur an.",
      "options": [
        "Das Glastonbury-Musikfestival in Südengland",
        "Der Londoner Notting Hill Carnival",
        "Der historische Karneval von Venedig",
        "Das Edinburgh Fringe Theaterfestival"
      ],
      "correctIndex": 1,
      "explanation": "Unter dem Motto „Die Kunst eines Volkes ist der Ursprung seiner Freiheit“ schuf Claudia Jones den ersten Londoner Caribbean Carnival – die politische und kulturelle Keimzelle des Notting Hill Carnival.",
      "linkLabel": "Mehr erfahren: Claudia Jones",
      "linkHref": "../p/07-claudia-jones/"
    },
    {
      "id": "q082",
      "slug": "11-lonnie-johnson",
      "category": "Erfindungen",
      "difficulty": "leicht",
      "question": "Lange vor dem „Super Soaker“ gewann der 18-jährige Schüler Lonnie Johnson 1968 eine Wissenschaftsmesse in Alabama. Was hatte er aus Schrottteilen gebaut?",
      "hint": "Es war keine Wasserpistole, sondern eine Maschine, die man aus der Ferne steuern konnte – heute total beliebt in MINT-Wettbewerben!",
      "options": [
        "Ein solarbetriebenes Skateboard",
        "Eine digitale Spielekonsole",
        "Ein kleines Flugzeug mit Propeller",
        "Einen ferngesteuerten Roboter"
      ],
      "correctIndex": 3,
      "explanation": "Sein ferngesteuerter Roboter hieß „Linex“ – Lonnie Johnson holte damit als einziger Schwarzer Teilnehmer den ersten Platz. Später entwickelte er sogar Technik für die NASA-Raumsonde Galileo!",
      "linkLabel": "Mehr erfahren: Lonnie Johnson",
      "linkHref": "../p/11-lonnie-johnson/"
    },
    {
      "id": "q083",
      "slug": "19-patricia-bath",
      "category": "Medizin",
      "difficulty": "leicht",
      "question": "Augenärztin Dr. Patricia Bath erhielt 1988 als erste Schwarze Ärztin in den USA ein medizinisches Patent. Wobei half ihre „Laserphaco-Sonde“ Millionen Menschen?",
      "hint": "Das Wort „Phaco“ steckt in einem Augen-Eingriff: Es geht um eine eingetrübte Augenlinse, die Menschen langsam blind macht.",
      "options": [
        "Bei der Laser-Operation gegen den Grauen Star",
        "Bei der Korrektur von Rot-Grün-Sehschwäche",
        "Bei der Herstellung weicher Kontaktlinsen",
        "Bei der Behandlung von Kurzsichtigkeit mit Tropfen"
      ],
      "correctIndex": 0,
      "explanation": "Ihre hauchdünne Sonde löst die getrübte Linse per Laser sanft auf, sodass eine klare Kunstlinse eingesetzt werden kann – manche Patient:innen konnten so nach bis zu 30 Jahren Blindheit wieder sehen.",
      "linkLabel": "Mehr erfahren: Dr. Patricia Bath",
      "linkHref": "../p/19-patricia-bath/"
    },
    {
      "id": "q084",
      "slug": "23-lewis-latimer",
      "category": "Erfindungen",
      "difficulty": "leicht",
      "question": "Frühe Glühbirnen brannten oft schon nach wenigen Tagen durch. Welche Erfindung von Lewis Latimer machte elektrisches Licht 1881/1882 endlich alltagstauglich?",
      "hint": "Es geht um das feine, leuchtende Teil im Inneren einer klassischen Glühbirne, das damals viel zu schnell brach.",
      "options": [
        "Der erste Lichtschalter mit Dimmer",
        "Das erste Stromkabel aus Kupfer",
        "Ein robuster, langlebiger Kohlefaden",
        "Die erste batteriebetriebene Taschenlampe"
      ],
      "correctIndex": 2,
      "explanation": "Latimers Verfahren machte Glühbirnen haltbar und bezahlbar – er leitete danach sogar den Ausbau der elektrischen Straßenbeleuchtung in Städten wie New York und London.",
      "linkLabel": "Mehr erfahren: Lewis Latimer",
      "linkHref": "../p/23-lewis-latimer/"
    },
    {
      "id": "q085",
      "slug": "martin-luther-king-jr",
      "category": "Bürgerrechte",
      "difficulty": "leicht",
      "question": "1964 erhielt Dr. Martin Luther King Jr. mit nur 35 Jahren den Friedensnobelpreis. Was tat er mit dem gesamten Preisgeld?",
      "hint": "Für King stand der gemeinsame Kampf gegen Rassismus und Ungerechtigkeit immer über privatem Reichtum.",
      "options": [
        "Er kaufte davon ein großes Haus in Washington",
        "Er spendete es ganz der Bürgerrechtsbewegung",
        "Er gründete damit eine private Universität",
        "Er finanzierte damit den Bau einer neuen Kirche"
      ],
      "correctIndex": 1,
      "explanation": "King nutzte seinen weltweiten Ruhm konsequent für die Bewegung: Neben Bürgerrechten kämpfte er später auch gegen Armut, Krieg und für faire Löhne von Arbeiter:innen.",
      "linkLabel": "Mehr erfahren: Dr. Martin Luther King Jr.",
      "linkHref": "../p/martin-luther-king-jr/"
    },
    {
      "id": "q086",
      "slug": "james-baldwin",
      "category": "Literatur",
      "difficulty": "mittel",
      "question": "Mit 24 Jahren zog der US-Schriftsteller James Baldwin 1948 nach Paris. Warum verließ er damals seine Heimat?",
      "hint": "In den USA der 1940er-Jahre erlebte er doppelte Ausgrenzung – in Europa suchte er Luft zum Atmen und Schreiben.",
      "options": [
        "Um als Schauspieler in französischen Filmen zu drehen",
        "Um an der Sorbonne ein Medizinstudium zu beginnen",
        "Weil er in Paris ein eigenes Verlagshaus geerbt hatte",
        "Um Rassismus und Homofeindlichkeit zu entfliehen"
      ],
      "correctIndex": 3,
      "explanation": "Baldwin brauchte den Abstand zu den USA, um über sein Land schreiben und überleben zu können. Mit Büchern wie „Giovanni’s Room“ und „The Fire Next Time“ wurde er eine weltberühmte Stimme gegen Rassismus.",
      "linkLabel": "Mehr erfahren: James Baldwin",
      "linkHref": "../p/james-baldwin/"
    },
    {
      "id": "q087",
      "slug": "sojourner-truth",
      "category": "Bürgerrechte",
      "difficulty": "mittel",
      "question": "Schon 1828 gelang Sojourner Truth ein historischer Erfolg vor einem US-Gericht – als einer der ersten Schwarzen Frauen überhaupt. Worum ging es in dem Prozess?",
      "hint": "Ihr fünfjähriger Sohn Peter war illegal in einen anderen Bundesstaat verschleppt worden – sie kämpfte als Mutter für ihn.",
      "options": [
        "Um die Freilassung ihres verkauften Sohnes",
        "Um das Wahlrecht für Frauen im Staat New York",
        "Um das Urheberrecht an ihrer berühmten Rede",
        "Um den Bau einer Schule für freie Kinder"
      ],
      "correctIndex": 0,
      "explanation": "Sojourner Truth klagte mit Unterstützung von Quäker:innen gegen einen weißen Sklavenhalter – und gewann das Sorgerecht für ihren Sohn Peter. Später wurde sie eine der berühmtesten Rednerinnen gegen Sklaverei und für Frauenrechte.",
      "linkLabel": "Mehr erfahren: Sojourner Truth",
      "linkHref": "../p/sojourner-truth/"
    },
    {
      "id": "q088",
      "slug": "john-lewis",
      "category": "Bürgerrechte",
      "difficulty": "leicht",
      "question": "Bürgerrechtler und US-Kongressabgeordneter John Lewis rief junge Menschen immer wieder zu „Good Trouble“ auf. Was meinte er damit?",
      "hint": "Lewis wurde über 45-mal festgenommen – aber er setzte sein ganzes Leben lang strikt auf Gewaltfreiheit.",
      "options": [
        "Regeln im Sport bewusst zu brechen, um zu gewinnen",
        "Sich komplett aus der Politik herauszuhalten",
        "Friedlich gegen ungerechte Zustände aufzustehen",
        "Nur über soziale Medien Kritik zu posten"
      ],
      "correctIndex": 2,
      "explanation": "Mit „Good Trouble, necessary trouble“ meinte John Lewis mutigen, gewaltfreien Widerspruch gegen Ungerechtigkeit. Seine Graphic-Novel-Trilogie „March“ erzählt diese Geschichte extra für junge Leser:innen.",
      "linkLabel": "Mehr erfahren: John Lewis",
      "linkHref": "../p/john-lewis/"
    },
    {
      "id": "q089",
      "slug": "george-washington-carver",
      "category": "Wissenschaft",
      "difficulty": "leicht",
      "question": "Viele glauben, Agrarwissenschaftler George Washington Carver habe die Erdnussbutter erfunden – doch das ist ein Mythos! Wofür war seine Arbeit mit Erdnüssen wirklich bahnbrechend?",
      "hint": "Jahrzehntelanger Baumwollanbau hatte die Böden ausgelaugt – Erdnüsse gaben der Erde etwas Wichtiges zurück.",
      "options": [
        "Er züchtete die erste schalenlose Erdnuss im Labor",
        "Er rettete ausgelaugte Böden durch Fruchtwechsel",
        "Er baute die größte Süßwarenfabrik der Südstaaten",
        "Er erfand luftdichte Metalldosen für Snacks"
      ],
      "correctIndex": 1,
      "explanation": "Carver nutzte Erdnüsse, Süßkartoffeln und Sojabohnen für nachhaltigen Fruchtwechsel, der den Böden Stickstoff zurückgab – und entwickelte über 300 Erdnuss-Produkte, fast alle bewusst ohne Patent.",
      "linkLabel": "Mehr erfahren: George Washington Carver",
      "linkHref": "../p/george-washington-carver/"
    },
    {
      "id": "q090",
      "slug": "thomas-sankara",
      "category": "Afrika",
      "difficulty": "leicht",
      "question": "1984 benannte Präsident Thomas Sankara die frühere französische Kolonie Obervolta um – in „Burkina Faso“. Was bedeutet dieser neue Name?",
      "hint": "Der Name stammt aus den Landessprachen Mooré und Dioula und war ein stolzes Zeichen gegen koloniale Fremdbestimmung.",
      "options": [
        "Land der tausend Flüsse",
        "Heimat der roten Erde",
        "Königreich der aufgehenden Sonne",
        "Land der aufrechten Menschen"
      ],
      "correctIndex": 3,
      "explanation": "Die Umbenennung war ein bewusstes Zeichen kultureller Dekolonisierung. In nur vier Jahren ließ Sankara zudem über zehn Millionen Bäume pflanzen und rund 2,5 Millionen Kinder impfen.",
      "linkLabel": "Mehr erfahren: Thomas Sankara",
      "linkHref": "../p/thomas-sankara/"
    },
    {
      "id": "q091",
      "slug": "mary-seacole",
      "category": "Medizin",
      "difficulty": "mittel",
      "question": "1854 wollte die jamaikanische Heilkundige Mary Seacole im Krimkrieg helfen, wurde aber in London mehrfach abgelehnt. Wie reagierte sie darauf?",
      "hint": "Sie ließ sich von den Absagen nicht aufhalten und organisierte ihre Hilfe einfach komplett auf eigene Faust.",
      "options": [
        "Sie finanzierte ihre Reise selbst und half an der Front",
        "Sie kehrte nach Jamaika zurück und eröffnete eine Schule",
        "Sie klagte vor Gericht auf eine Stelle im Ministerium",
        "Sie sammelte in London Spenden, blieb aber in England"
      ],
      "correctIndex": 0,
      "explanation": "Mary Seacole segelte 1855 auf eigene Kosten auf die Krim, errichtete nahe Balaklawa das „British Hotel“ und versorgte verwundete Soldaten direkt unter Beschuss auf dem Schlachtfeld.",
      "linkLabel": "Mehr erfahren: Mary Seacole",
      "linkHref": "../p/mary-seacole/"
    },
    {
      "id": "q092",
      "slug": "fasia-jansen",
      "category": "Musik",
      "difficulty": "leicht",
      "question": "Die afrodeutsche Künstlerin Fasia Jansen überlebte die NS-Zeit und prägte nach 1945 über Jahrzehnte die Friedens- und Arbeiter:innenbewegung. Womit erreichte sie die Menschen?",
      "hint": "Sie lernte Gitarre und Akkordeon und stand damit auf Ostermärschen und bei großen Streiks auf der Bühne.",
      "options": [
        "Mit politischen Dokumentarfilmen fürs Fernsehen",
        "Mit eigenen politischen Liedern als Sängerin",
        "Mit wöchentlichen Karikaturen in Tageszeitungen",
        "Mit großen Wandbildern an Fabrikhallen"
      ],
      "correctIndex": 1,
      "explanation": "Mit ihrer tiefen Stimme begleitete Fasia Jansen Ostermärsche, Arbeitskämpfe im Ruhrgebiet und internationale Frauenfriedensinitiativen. 1991 erhielt sie für ihr Lebenswerk das Bundesverdienstkreuz.",
      "linkLabel": "Mehr erfahren: Fasia Jansen",
      "linkHref": "../p/fasia-jansen/"
    },
    {
      "id": "q093",
      "slug": "underground-railroad",
      "category": "Freiheitskampf",
      "difficulty": "leicht",
      "question": "Der Name „Underground Railroad“ klingt wie eine U-Bahn im 19. Jahrhundert. Was war die Underground Railroad in den USA aber tatsächlich?",
      "hint": "Begriffe wie „Conductors“ (Schaffner:innen) und „Stations“ waren Geheimcodes – es fuhren dort gar keine Züge!",
      "options": [
        "Die erste unterirdische Dampflok-Strecke in New York",
        "Ein geheimes Tunnelsystem unter dem Mississippi",
        "Ein geheimes Netzwerk aus Routen und Verstecken",
        "Eine politische Partei gegen den Bau von Eisenbahnen"
      ],
      "correctIndex": 2,
      "explanation": "Über dieses Solidaritätsnetzwerk gelangten zwischen 1810 und 1865 schätzungsweise 30.000 bis 100.000 versklavte Menschen in die Freiheit – getragen vor allem von freien und ehemals versklavten Schwarzen Menschen.",
      "linkLabel": "Mehr erfahren: Die Underground Railroad",
      "linkHref": "../ereignisse/underground-railroad/"
    },
    {
      "id": "q094",
      "slug": "harlem-renaissance",
      "category": "Kultur & Kunst",
      "difficulty": "leicht",
      "question": "In den 1920er- und 1930er-Jahren erlebte ein New Yorker Stadtteil eine riesige Blütezeit Schwarzer Musik, Literatur und Kunst. Wie heißt diese Bewegung?",
      "hint": "Der Name verbindet den berühmten New Yorker Stadtteil mit dem Wort für „Wiedergeburt“ aus der Kunstgeschichte.",
      "options": [
        "Die Brooklyn-Revolution",
        "Die Manhattan-Moderne",
        "Die Bronx-Avantgarde",
        "Die Harlem Renaissance"
      ],
      "correctIndex": 3,
      "explanation": "Im Zuge der Great Migration und karibischer Zuwanderung schufen Größen wie Langston Hughes, Zora Neale Hurston, Duke Ellington und Louis Armstrong in Harlem eine selbstbewusste Kunst jenseits weißer Stereotype.",
      "linkLabel": "Mehr erfahren: Die Harlem Renaissance",
      "linkHref": "../ereignisse/harlem-renaissance/"
    },
    {
      "id": "q095",
      "slug": "little-rock-nine",
      "category": "Schule & Mut",
      "difficulty": "leicht",
      "question": "Im September 1957 wollten neun Schwarze Jugendliche eine zuvor rein weiße High School in Little Rock besuchen. Wer musste sie schließlich gegen wütende Mobs zur Schule begleiten?",
      "hint": "Weil der Gouverneur die Nationalgarde gegen die Jugendlichen einsetzte, griff der US-Präsident direkt ein.",
      "options": [
        "Fallschirmjäger der US-Armee auf Befehl Eisenhowers",
        "Eine private Sicherheitsfirma der Elternvertretung",
        "Internationale Beobachter:innen der Vereinten Nationen",
        "Spezialeinheiten der örtlichen Feuerwehr von Arkansas"
      ],
      "correctIndex": 0,
      "explanation": "Präsident Dwight D. Eisenhower entsandte 1.200 Fallschirmjäger der 101. Luftlandedivision, um das Recht der Little Rock Nine auf gemeinsamen Unterricht durchzusetzen – das erste bundesstaatliche Eingreifen für Bürgerrechte seit der Reconstruction.",
      "linkLabel": "Mehr erfahren: Die Little Rock Nine & Schul-Desegregation",
      "linkHref": "../ereignisse/little-rock-nine/"
    },
    {
      "id": "q096",
      "slug": "little-rock-nine",
      "category": "Schule & Mut",
      "difficulty": "mittel",
      "question": "Im Mai 1958 schaffte Ernest Green als erster Schwarzer Schüler den Abschluss an der Central High School in Little Rock. Wie reagierte der rassistische Gouverneur im nächsten Schuljahr?",
      "hint": "Das Schuljahr 1958/59 ging in Little Rock als das „Lost Year“ (verlorenes Jahr) in die Geschichte ein.",
      "options": [
        "Er verkürzte die tägliche Unterrichtszeit auf die Hälfte",
        "Er schloss alle öffentlichen High Schools der Stadt",
        "Er schaffte alle Abschlussprüfungen in Arkansas ab",
        "Er ließ die Central High School komplett abreißen"
      ],
      "correctIndex": 1,
      "explanation": "Aus Protest gegen die Gleichberechtigung schloss Gouverneur Faubus im Schuljahr 1958/59 alle öffentlichen High Schools in Little Rock, bis Bundesgerichte ihre Wiedereröffnung erzwangen.",
      "linkLabel": "Mehr erfahren: Die Little Rock Nine & Schul-Desegregation",
      "linkHref": "../ereignisse/little-rock-nine/"
    },
    {
      "id": "q097",
      "slug": "stonewall-und-schwarze-queer-befreiung",
      "category": "Queer-Geschichte",
      "difficulty": "leicht",
      "question": "Jeden Juni finden weltweit Pride-Paraden und in Wien die Regenbogenparade statt. Welches historische Ereignis von 1969 in New York war ihr Auslöser?",
      "hint": "Es begann in einer Bar in der Christopher Street, als sich queere Gäste gegen eine Polizeirazzia wehrten.",
      "options": [
        "Ein großes Open-Air-Konzert im Central Park",
        "Die Eröffnung des ersten Queer-Museums in Harlem",
        "Der Stonewall-Aufstand gegen Polizeigewalt",
        "Ein Streik an der New Yorker Universität"
      ],
      "correctIndex": 2,
      "explanation": "In der Nacht zum 28. Juni 1969 wehrten sich queere Gäste im Stonewall Inn gegen eine Polizeirazzia – maßgeblich geprägt von Schwarzen und Latinx trans Personen und Dragqueens wie Marsha P. Johnson und Sylvia Rivera.",
      "linkLabel": "Mehr erfahren: Stonewall-Aufstand & Schwarze Queer-Befreiung",
      "linkHref": "../ereignisse/stonewall-und-schwarze-queer-befreiung/"
    },
    {
      "id": "q098",
      "slug": "stonewall-und-schwarze-queer-befreiung",
      "category": "Queer-Geschichte",
      "difficulty": "leicht",
      "question": "Ein Jahr nach dem Stonewall-Aufstand fand am 28. Juni 1970 der erste „Christopher Street Liberation Day“ in New York statt. Wofür wurde dieser Tag zur Geburtsstunde?",
      "hint": "Auch in Wien gibt es seit 1996 jedes Jahr im Juni eine große bunte Parade, die darauf zurückgeht.",
      "options": [
        "Für die Gründung der Vereinten Nationen",
        "Für die weltweite Pride- und CSD-Bewegung",
        "Für das erste Musikfestival im Central Park",
        "Für die Einführung der US-Bürgerrechtsgesetze"
      ],
      "correctIndex": 1,
      "explanation": "Der Christopher Street Liberation Day begründete die weltweite Pride- und CSD-Bewegung – 1979 folgten erste CSDs in Deutschland und 1996 die erste Regenbogenparade in Wien.",
      "linkLabel": "Mehr erfahren: Stonewall-Aufstand & Schwarze Queer-Befreiung",
      "linkHref": "../ereignisse/stonewall-und-schwarze-queer-befreiung/"
    },
    {
      "id": "q099",
      "slug": "black-lives-matter-und-schwarze-geschichte-dach",
      "category": "Wien & Österreich",
      "difficulty": "leicht",
      "question": "Im Sommer 2020 gingen nach dem Mord an George Floyd weltweit Millionen gegen Rassismus auf die Straße. Wie viele Menschen demonstrierten am 4. Juni 2020 allein in Wien?",
      "hint": "Es war eine der größten Demos in Österreich – so viele Menschen wie in ein volles großes Fußballstadion passen!",
      "options": [
        "Rund 50.000 Menschen",
        "Rund 2.500 Menschen",
        "Rund 500 Menschen",
        "Rund 500.000 Menschen"
      ],
      "correctIndex": 0,
      "explanation": "Die rund 50.000 Demonstrierenden in Wien machten klar, dass Rassismus kein reines US-Problem ist, sondern auch in Österreich Realität – und erinnerten etwa an Marcus Omofuma und Cheibani Wague.",
      "linkLabel": "Mehr erfahren: Black Lives Matter & Schwarze Selbstorganisation im deutschsprachigen Raum",
      "linkHref": "../ereignisse/black-lives-matter-und-schwarze-geschichte-dach/"
    },
    {
      "id": "q100",
      "slug": "black-lives-matter-und-schwarze-geschichte-dach",
      "category": "Bürgerrechte",
      "difficulty": "mittel",
      "question": "2021 veröffentlichte die Organisation EOTO den ersten „Afrozensus“ mit knapp 6.000 Befragten. Was belegte diese große Studie für Deutschland?",
      "hint": "Die Umfrage fragte Schwarze Menschen in Deutschland nach ihren eigenen Erfahrungen in den letzten zwei Jahren.",
      "options": [
        "Dass Rassismus fast nur in großen Städten vorkommt",
        "Dass über 90 % zuletzt Rassismus erlebt hatten",
        "Dass Diskriminierung im Job nicht mehr existiert",
        "Dass die Mehrheit keine Probleme mit Behörden hat"
      ],
      "correctIndex": 1,
      "explanation": "Über 90 % der befragten Schwarzen Menschen berichteten von Rassismuserfahrungen in den vorangegangenen zwei Jahren. Der Afrozensus lieferte erstmals breite empirische Daten zu Diskriminierung und Empowerment.",
      "linkLabel": "Mehr erfahren: Black Lives Matter & Schwarze Selbstorganisation im deutschsprachigen Raum",
      "linkHref": "../ereignisse/black-lives-matter-und-schwarze-geschichte-dach/"
    }
  ];

  const screen = document.getElementById("qa-screen");
  if (!screen) return;

  const shell = document.getElementById("qa-shell");
  const soundBtn = document.getElementById("qa-sound");
  const STORE_KEY = "bhm_quiz_app";
  const MAX_JOKERS = 3;
  const MODES = {
    full: { count: 12, label: "Klassik-Runde", short: "Klassik", time: "ca. 5 Minuten", icon: "trophy" },
    quick: { count: 6, label: "Schnellrunde", short: "Schnellrunde", time: "ca. 2 Minuten", icon: "bolt" },
    marathon: { count: 20, label: "Marathon", short: "Marathon", time: "ca. 8 Minuten", icon: "rocket" },
  };
  const TOPIC_FILTERS = [
    { id: "alle", label: "Alle 100 (Zufall)", cats: null, slugs: null },
    {
      id: "dach",
      label: "Wien & DACH",
      cats: new Set(["Wien & Österreich", "Wien & DACH", "Europa & Migration"]),
      slugs: new Set(["10-angelo-soliman", "22-may-ayim", "fasia-jansen", "anton-wilhelm-amo", "percy-lavon-julian", "afrodeutsche-bewegung-isd-farbe-bekennen", "black-lives-matter-und-schwarze-geschichte-dach"]),
    },
    {
      id: "tech",
      label: "Alltag & Technik",
      cats: new Set(["Erfindungen", "Gaming & Alltag", "Sommer & Technik", "Handy & Navigation", "Alltag & Sicherheit", "Handy & Internet", "Smartphone & Sound"]),
      slugs: null,
    },
    {
      id: "kultur",
      label: "Musik & Kultur",
      cats: new Set(["Musik", "Musik & Popkultur", "Literatur", "Kultur & Protest", "Kultur & Kunst", "Medien & Gesellschaft", "Journalismus", "Black History Month", "Erinnerungskultur"]),
      slugs: null,
    },
    {
      id: "rechte",
      label: "Bürgerrechte",
      cats: new Set(["Bürgerrechte", "Freiheitskampf", "Zivilcourage", "Schule & Jugend", "Schule & Mut", "Queer-Geschichte", "Politik", "Freiheit & Weltgeschichte"]),
      slugs: null,
    },
    {
      id: "wissen",
      label: "Wissenschaft & Afrika",
      cats: new Set(["Wissenschaft", "Medizin", "Weltraum & NASA", "Klima & Zukunft", "Afrika"]),
      slugs: null,
    },
  ];
  const VALID_IDS = new Set(QUIZ_QUESTIONS.map((q) => q.id));
  const OPTION_KEYS = ["A", "B", "C", "D"];
  const PRAISE = ["Volltreffer!", "Stark gewusst!", "Mega – genau richtig!", "Perfekt kombiniert!", "Richtig stark!"];

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Poster-SVG-Helfer (ausschließlich createElementNS, 0 HTML-Strings) ---------- */
  const SVG_NS = "http://www.w3.org/2000/svg";

  function svgEl(tag, attrs, ...children) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === undefined || v === false) continue;
        node.setAttribute(k, String(v));
      }
    }
    for (const child of children) {
      if (child) node.appendChild(child);
    }
    return node;
  }

  const ICON_SPECS = {
    trophy: () => [
      svgEl("path", { d: "M7 4h10v5a5 5 0 0 1-10 0V4Z" }),
      svgEl("path", { d: "M7 6H4.5a2 2 0 0 0 0 4H7M17 6h2.5a2 2 0 0 1 0 4H17M12 14v4M8.5 20h7" }),
    ],
    bolt: () => [
      svgEl("polygon", { points: "13 2.5 4.5 13.5 11.5 13.5 10.5 21.5 19.5 10.5 12.5 10.5 13 2.5", fill: "currentColor" }),
    ],
    rocket: () => [
      svgEl("path", { d: "M12 3c3.5 2.5 5 6.5 5 11l-2.5 2.5h-5L7 14c0-4.5 1.5-8.5 5-11Z" }),
      svgEl("circle", { cx: 12, cy: 10.5, r: 1.7, fill: "currentColor", stroke: "none" }),
      svgEl("path", { d: "M7 13l-3 3h3M17 13l3 3h-3M10 19.5l2 2 2-2" }),
    ],
    dice: () => [
      svgEl("rect", { x: 4, y: 4, width: 16, height: 16, rx: 3.5 }),
      svgEl("circle", { cx: 8.5, cy: 8.5, r: 1.1, fill: "currentColor", stroke: "none" }),
      svgEl("circle", { cx: 15.5, cy: 15.5, r: 1.1, fill: "currentColor", stroke: "none" }),
      svgEl("circle", { cx: 12, cy: 12, r: 1.1, fill: "currentColor", stroke: "none" }),
    ],
    bulb: () => [
      svgEl("path", { d: "M9 18h6M10 21h4" }),
      svgEl("path", { d: "M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.2 2.2h4.8c.1-.8.5-1.6 1.2-2.2A6 6 0 0 0 12 3Z" }),
    ],
    target: () => [
      svgEl("circle", { cx: 12, cy: 12, r: 8.5 }),
      svgEl("circle", { cx: 12, cy: 12, r: 4.5 }),
      svgEl("circle", { cx: 12, cy: 12, r: 1.4, fill: "currentColor", stroke: "none" }),
    ],
    star: () => [
      svgEl("path", { d: "M12 3l2.7 5.8 6.3.7-4.7 4.4 1.3 6.2L12 17l-5.6 3.1 1.3-6.2L3 9.5l6.3-.7L12 3Z", fill: "currentColor" }),
    ],
    flame: () => [
      svgEl("path", { d: "M12.2 3c.5 3 4.8 5.2 4.8 10a5 5 0 0 1-10 0c0-2.6 1.4-4.7 2.8-6.3.1 1.5.9 2.4 1.6 2.8-.2-2.2-.1-4.3.8-6.5Z", fill: "currentColor" }),
    ],
    soundOn: () => [
      svgEl("polygon", { points: "4 9.5 8.5 9.5 13 5.5 13 18.5 8.5 14.5 4 14.5 4 9.5", fill: "currentColor" }),
      svgEl("path", { d: "M16.2 9.2a4 4 0 0 1 0 5.6" }),
      svgEl("path", { d: "M18.8 6.8a7.4 7.4 0 0 1 0 10.4" }),
    ],
    soundOff: () => [
      svgEl("polygon", { points: "4 9.5 8.5 9.5 13 5.5 13 18.5 8.5 14.5 4 14.5 4 9.5", fill: "currentColor" }),
      svgEl("path", { d: "M16.5 9.5l4.5 5M21 9.5l-4.5 5" }),
    ],
    search: () => [
      svgEl("circle", { cx: 11, cy: 11, r: 6.5 }),
      svgEl("path", { d: "M16 16l4.5 4.5" }),
    ],
    cap: () => [
      svgEl("polygon", { points: "12 4 21 9 12 14 3 9 12 4" }),
      svgEl("path", { d: "M6 10.8V16c0 1.4 2.7 2.8 6 2.8s6-1.4 6-2.8v-5.2" }),
    ],
    crown: () => [
      svgEl("path", { d: "M4 18L3 7l5 4 4-6 4 6 5-4-1 11H4Z", fill: "currentColor" }),
    ],
    share: () => [
      svgEl("circle", { cx: 18, cy: 5.5, r: 2.5, fill: "currentColor" }),
      svgEl("circle", { cx: 6, cy: 12, r: 2.5, fill: "currentColor" }),
      svgEl("circle", { cx: 18, cy: 18.5, r: 2.5, fill: "currentColor" }),
      svgEl("path", { d: "M8.3 10.8l7.4-4.1M8.3 13.2l7.4 4.1" }),
    ],
    retry: () => [
      svgEl("path", { d: "M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9" }),
      svgEl("path", { d: "M4.5 4.5V9H9" }),
    ],
  };

  function posterIcon(name, extraClass) {
    const build = ICON_SPECS[name] || ICON_SPECS.star;
    const cls = extraClass ? `qa-icon ${extraClass}` : "qa-icon";
    return svgEl(
      "svg",
      {
        class: cls,
        viewBox: "0 0 24 24",
        width: "16",
        height: "16",
        fill: "none",
        stroke: "currentColor",
        "stroke-width": "2.1",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "aria-hidden": "true",
        focusable: "false",
      },
      ...build()
    );
  }

  function getTopicPool(topicId) {
    const topic = TOPIC_FILTERS.find((t) => t.id === topicId) || TOPIC_FILTERS[0];
    if (!topic.cats && !topic.slugs) return QUIZ_QUESTIONS;
    return QUIZ_QUESTIONS.filter(
      (q) => (topic.cats && topic.cats.has(q.category)) || (topic.slugs && topic.slugs.has(q.slug))
    );
  }

  /* ---------- Lokaler Speicher (Rekorde, Ton & gesehene Fragen für den Zufallsgenerator) ---------- */
  function loadStore() {
    try {
      const raw = window.localStorage.getItem(STORE_KEY);
      const data = raw ? JSON.parse(raw) : {};
      const seenIds = Array.isArray(data.seenIds)
        ? Array.from(new Set(data.seenIds.filter((id) => typeof id === "string" && VALID_IDS.has(id))))
        : [];
      return {
        bestXp: Number.isFinite(data.bestXp) ? data.bestXp : 0,
        bestScore: typeof data.bestScore === "string" ? data.bestScore.slice(0, 12) : "",
        quickXp: Number.isFinite(data.quickXp) ? data.quickXp : 0,
        quickScore: typeof data.quickScore === "string" ? data.quickScore.slice(0, 12) : "",
        marathonXp: Number.isFinite(data.marathonXp) ? data.marathonXp : 0,
        marathonScore: typeof data.marathonScore === "string" ? data.marathonScore.slice(0, 12) : "",
        seenIds,
        sound: data.sound === true,
      };
    } catch {
      return { bestXp: 0, bestScore: "", quickXp: 0, quickScore: "", marathonXp: 0, marathonScore: "", seenIds: [], sound: false };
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

  function subjectFromQuestion(q) {
    const mp = /\/p\/([a-z0-9-]+)\/?$/.exec(q.linkHref || "");
    const me = /\/ereignisse\/([a-z0-9-]+)\/?$/.exec(q.linkHref || "");
    const name = (q.linkLabel || "").split(":").slice(1).join(":").trim();
    if (mp) return { kind: "person", slug: mp[1], name };
    if (me) return { kind: "event", slug: me[1], name };
    return { kind: "other", slug: "", name };
  }

  /* ---------- Intelligenter Zufallsgenerator (100-Fragen-Katalog + Themenfilter) ---------- */
  function shuffleOptions(q) {
    const tagged = q.options.map((text, idx) => ({ text, ok: idx === q.correctIndex }));
    const mixed = shuffle(tagged);
    return {
      ...q,
      options: mixed.map((o) => o.text),
      correctIndex: mixed.findIndex((o) => o.ok),
    };
  }

  function buildRandomRound(requestedCount, topicId) {
    const basePool = getTopicPool(topicId);
    const isFiltered = topicId && topicId !== "alle";
    const count = Math.max(1, Math.min(requestedCount, basePool.length));
    const seenSet = new Set(store.seenIds);
    const unseen = basePool.filter((q) => !seenSet.has(q.id));
    const seen = basePool.filter((q) => seenSet.has(q.id));
    const targetEasy = Math.round(count * 0.68);
    const picked = [];
    const usedSlugs = new Set();
    const usedIds = new Set();

    function drawFrom(pool, wantedDiff, limit) {
      const slugFreq = new Map();
      for (const q of pool) {
        if (!usedIds.has(q.id)) slugFreq.set(q.slug, (slugFreq.get(q.slug) || 0) + 1);
      }
      const eligible = pool.filter((q) => !usedIds.has(q.id) && (!wantedDiff || q.difficulty === wantedDiff));
      const multi = shuffle(eligible.filter((q) => (slugFreq.get(q.slug) || 0) > 1));
      const single = shuffle(eligible.filter((q) => (slugFreq.get(q.slug) || 0) <= 1));
      const candidates = [...multi, ...single];
      for (const q of candidates) {
        if (picked.length >= count || limit <= 0) break;
        if (usedSlugs.has(q.slug)) continue;
        picked.push(q);
        usedSlugs.add(q.slug);
        usedIds.add(q.id);
        limit--;
      }
      return limit;
    }

    // 1. Zuerst aus noch nicht gespielten Fragen (ca. 2/3 leicht, 1/3 mittel, jede Station max. 1x)
    let remEasy = drawFrom(unseen, "leicht", targetEasy);
    let remMid = drawFrom(unseen, "mittel", count - targetEasy);
    if (picked.length < count) drawFrom(unseen, null, count - picked.length);

    // 2. Falls Zyklus fast durch ist, Rest aus bereits gespielten Fragen ergänzen
    let cycled = false;
    if (picked.length < count) {
      cycled = true;
      remEasy = drawFrom(seen, "leicht", Math.max(remEasy, 0));
      remMid = drawFrom(seen, "mittel", Math.max(remMid, 0));
      if (picked.length < count) drawFrom(seen, null, count - picked.length);
    }

    // 3. Fallback falls Slug-Limit zu eng war
    if (picked.length < count) {
      for (const q of shuffle(basePool)) {
        if (picked.length >= count) break;
        if (!usedIds.has(q.id)) {
          picked.push(q);
          usedIds.add(q.id);
        }
      }
    }

    // Gesehene Fragen im Browser merken (bei aktivem Themenfilter nicht den Gesamtzyklus löschen!)
    const drawnIds = picked.map((q) => q.id);
    if (!isFiltered && (cycled || seenSet.size + drawnIds.length >= QUIZ_QUESTIONS.length)) {
      store.seenIds = drawnIds;
    } else {
      store.seenIds = Array.from(new Set([...store.seenIds, ...drawnIds]));
    }
    saveStore();

    return shuffle(picked).map(shuffleOptions);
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

  window.addEventListener("pagehide", () => {
    if (audioCtx) {
      audioCtx.close().catch(() => {});
      audioCtx = null;
    }
  });

  function buzz(pattern) {
    if (navigator.vibrate && !prefersReducedMotion.matches) {
      try { navigator.vibrate(pattern); } catch { /* ignorieren */ }
    }
  }

  function syncSoundBtn() {
    if (!soundBtn) return;
    soundBtn.setAttribute("aria-pressed", String(store.sound));
    const icon = soundBtn.querySelector(".qa-appbar__sound-icon");
    if (icon) {
      icon.replaceChildren(posterIcon(store.sound ? "soundOn" : "soundOff", "qa-icon--md"));
    }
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
    topic: "alle",
    round: [],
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
    const catalogSize = QUIZ_QUESTIONS.length;
    const seenCount = store.seenIds.length;

    const modeCountEls = {};
    const modeCards = ["quick", "full", "marathon"].map((key) => {
      const m = MODES[key];
      const subSpan = el("span", null, `${m.count} zufällige Fragen · ${m.time}`);
      modeCountEls[key] = subSpan;
      return el("label", { class: "qa-mode" },
        el("input", { type: "radio", name: "qa-mode", value: key, checked: state.mode === key }),
        el("span", { class: "qa-mode__body" },
          el("span", { class: "qa-mode__icon", "aria-hidden": "true" }, posterIcon(m.icon, "qa-icon--lg")),
          el("span", { class: "qa-mode__text" },
            el("strong", null, m.label),
            subSpan)));
    });

    // Themen-Filter-Chips über die bestehenden 100 Fragen
    const topicNote = el("p", { class: "qa-topic-note", role: "status", "aria-live": "polite", hidden: true });
    const topicPillsWrap = el("div", { class: "qa-topic-pills", role: "group", "aria-label": "Themenbereich wählen" });
    const topicBtns = [];

    function syncTopicHint() {
      const activeTopic = TOPIC_FILTERS.find((t) => t.id === state.topic) || TOPIC_FILTERS[0];
      const poolLen = getTopicPool(state.topic).length;
      const cfg = MODES[state.mode] || MODES.full;
      Object.entries(modeCountEls).forEach(([key, spanEl]) => {
        const m = MODES[key];
        const actual = Math.min(m.count, poolLen);
        spanEl.textContent = `${actual} zufällige Fragen · ${m.time}`;
      });
      if (state.topic !== "alle" && poolLen < cfg.count) {
        topicNote.textContent = `Hinweis: In „${activeTopic.label}“ gibt es ${poolLen} Fragen – deine Runde wird automatisch auf ${poolLen} Fragen angepasst.`;
        topicNote.hidden = false;
      } else {
        topicNote.hidden = true;
      }
    }

    TOPIC_FILTERS.forEach((topic) => {
      const count = getTopicPool(topic.id).length;
      const labelText = topic.id === "alle" ? topic.label : `${topic.label} (${count})`;
      const btn = el("button", {
        type: "button",
        class: "qa-topic-pill",
        "data-topic": topic.id,
        "aria-pressed": String(state.topic === topic.id),
      }, labelText);
      btn.addEventListener("click", () => {
        state.topic = topic.id;
        topicBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        syncTopicHint();
      });
      topicBtns.push(btn);
      topicPillsWrap.append(btn);
    });

    const records = [
      store.quickXp > 0 ? `Schnellrunde ${formatXp(store.quickXp)} XP${store.quickScore ? ` (${store.quickScore})` : ""}` : "",
      store.bestXp > 0 ? `Klassik ${formatXp(store.bestXp)} XP${store.bestScore ? ` (${store.bestScore})` : ""}` : "",
      store.marathonXp > 0 ? `Marathon ${formatXp(store.marathonXp)} XP${store.marathonScore ? ` (${store.marathonScore})` : ""}` : "",
    ].filter(Boolean);

    const title = el("h2", { class: "qa-start__title", tabindex: "-1" }, "Wie gut kennst du Schwarze Geschichte?");
    const startBtn = el("button", { type: "button", class: "qa-btn qa-btn--go" }, "Zufallsrunde starten!");

    const node = el("section", { class: "qa-card qa-start", "aria-labelledby": "qa-start-title" },
      el("div", { class: "qa-start__logo", "aria-hidden": "true" },
        el("span", { class: "qa-start__logo-top" }, "BHM"),
        el("span", { class: "qa-start__logo-bottom" }, "Quiz")),
      title,
      el("p", { class: "qa-start__lead" },
        `Jede Runde wird frisch aus ${catalogSize} Fragen zu allen Persönlichkeiten, historischen Momenten und Gedenk-Kapiteln gewürfelt – mit Tipps, 2. Chance und Jokern.`),
      el("fieldset", { class: "qa-modes" },
        el("legend", { class: "qa-modes__legend" }, "Spielmodus wählen"),
        ...modeCards),
      el("div", { class: "qa-topics" },
        el("p", { class: "qa-modes__legend" }, "Themenfokus (optional)"),
        topicPillsWrap,
        topicNote),
      el("ul", { class: "qa-perks", role: "list" },
        el("li", null, posterIcon("dice", "qa-icon--sm"), ` ${catalogSize} Fragen im Pool${seenCount > 0 ? ` (${seenCount} entdeckt)` : ""}`),
        el("li", null, posterIcon("bulb", "qa-icon--sm"), " Tipp bei jeder Frage"),
        el("li", null, posterIcon("retry", "qa-icon--sm"), " 2. Chance"),
        el("li", null, posterIcon("target", "qa-icon--sm"), ` ${MAX_JOKERS}× 50:50-Joker`)),
      startBtn,
      records.length > 0
        ? el("p", { class: "qa-start__best" }, posterIcon("trophy", "qa-icon--sm"), ` Deine Rekorde: ${records.join(" · ")}`)
        : null);
    title.id = "qa-start-title";

    node.querySelectorAll('input[name="qa-mode"]').forEach((input) => {
      input.addEventListener("change", () => {
        state.mode = input.value;
        syncTopicHint();
      });
    });
    startBtn.addEventListener("click", () => navigate(startGame, "forward"));

    syncTopicHint();
    setScreen(node, moveFocus ? title : null);
  }

  function startGame() {
    const cfg = MODES[state.mode] || MODES.full;
    state.round = buildRandomRound(cfg.count, state.topic);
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
    const total = state.round.length;
    const q = state.round[state.pos];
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

    const xpChip = el("span", { class: "qa-chip qa-chip--xp" }, posterIcon("star", "qa-icon--xs"), ` ${formatXp(state.xp)} XP`);
    const stats = el("div", { class: "qa-stats" },
      el("span", { class: "qa-chip qa-chip--step" }, `Frage ${state.pos + 1}/${total}`),
      el("span", { class: "qa-chip qa-chip--cat" }, q.category),
      state.streak >= 2
        ? el("span", { class: "qa-chip qa-chip--streak" }, posterIcon("flame", "qa-icon--xs"), ` ${state.streak} in Folge`)
        : null,
      xpChip);

    const heading = el("h2", { id: "qa-question", class: "qa-question", tabindex: "-1" }, q.question);

    const hintBox = el("p", { id: "qa-hint-box", class: "qa-hint", hidden: true },
      el("strong", null, posterIcon("bulb", "qa-icon--xs"), " Tipp: "),
      q.hint || "");
    const retryNote = el("p", { class: "qa-retry", role: "status", "aria-live": "polite" });

    const hintBtn = el("button", { type: "button", class: "qa-helper", "aria-expanded": "false", "aria-controls": "qa-hint-box" },
      posterIcon("bulb", "qa-icon--sm"),
      " Tipp");
    const jokerBtn = el("button", { type: "button", class: "qa-helper", disabled: state.jokers <= 0 },
      posterIcon("target", "qa-icon--sm"),
      ` 50:50 · ${state.jokers}×`);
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
      jokerBtn.replaceChildren(posterIcon("target", "qa-icon--sm"), document.createTextNode(` 50:50 aktiv · ${state.jokers}×`));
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

      // Aktuelles Fortschritts-Segment bereits während offenem Feedback-Sheet einfärben
      const curSeg = segments.children[state.pos];
      if (curSeg) {
        curSeg.classList.remove("is-current");
        curSeg.classList.add(isCorrect ? "is-correct" : "is-missed");
      }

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
      xpChip.replaceChildren(posterIcon("star", "qa-icon--xs"), document.createTextNode(` ${formatXp(state.xp)} XP`));
      xpChip.classList.add("is-bumped");

      if (isCorrect) { SFX.correct(); buzz(30); } else { SFX.wrong(); buzz([30, 60, 30]); }
      showSheet(isCorrect, secondTry, gained);
    }

    function showSheet(isCorrect, secondTry, gained) {
      const subject = subjectFromQuestion(q);
      let verdict;
      if (isCorrect && !secondTry) verdict = PRAISE[state.pos % PRAISE.length];
      else if (isCorrect) verdict = "Stark beim 2. Versuch!";
      else verdict = "Knapp daneben – jetzt weißt du’s!";

      const isLast = state.pos + 1 >= total;
      const nextBtn = el("button", { type: "button", class: "qa-btn qa-btn--next" }, isLast ? "Ergebnis ansehen →" : "Weiter →");
      const sheetTitle = el("p", { id: "qa-sheet-title", class: "qa-sheet__title" },
        el("span", { class: "qa-sheet__icon", "aria-hidden": "true" }, isCorrect ? "✓" : posterIcon("star", "qa-icon--xs")),
        el("span", { class: "qa-sheet__verdict" }, verdict),
        el("span", { class: "qa-sheet__xp" }, `+${gained} XP`));

      const media = subject.kind === "person"
        ? el("img", {
            class: "qa-sheet__portrait",
            src: `../assets/portraits/${subject.slug}.jpg`,
            alt: `Porträt von ${subject.name}`,
            width: "60",
            height: "80",
            decoding: "async",
          })
        : subject.kind === "event"
          ? el("span", { class: "qa-sheet__emblem", "aria-hidden": "true" }, posterIcon("star", "qa-icon--md"))
          : null;
      const whoText = subject.name
        ? (subject.kind === "event" ? `Historischer Moment: ${subject.name}` : `Lerne kennen: ${subject.name}`)
        : "";
      const shortLinkLabel = subject.kind === "event" ? "Moment öffnen →" : "Story nachlesen →";

      const sheet = el("div", {
          class: `qa-sheet ${isCorrect ? "qa-sheet--correct" : "qa-sheet--learn"}`,
          role: "region",
          "aria-labelledby": "qa-sheet-title",
        },
        el("div", { class: "qa-sheet__inner" },
          el("div", { class: "qa-sheet__live", role: "alert", "aria-live": "assertive" }, sheetTitle,
            isCorrect ? null : el("p", { class: "qa-sheet__answer" }, `Richtig ist: ${q.options[q.correctIndex]}`)),
          el("div", { class: "qa-sheet__body" },
            media,
            el("div", { class: "qa-sheet__text" },
              whoText ? el("p", { class: "qa-sheet__who" }, whoText) : null,
              el("p", { class: "qa-sheet__expl" }, q.explanation),
              el("a", { class: "qa-sheet__link", href: q.linkHref }, shortLinkLabel))),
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
      if (document.querySelector("dialog[open]")) return;
      const key = ev.key.toUpperCase();
      let idx = OPTION_KEYS.indexOf(key);
      if (idx < 0 && /^[1-4]$/.test(ev.key)) idx = Number(ev.key) - 1;
      if (idx >= 0 && idx < optionBtns.length) {
        const ae = document.activeElement;
        const tag = (ae?.tagName || "").toLowerCase();
        if (tag === "input" || tag === "textarea" || tag === "select" || ae?.isContentEditable) return;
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
    const total = state.round.length;
    const pct = Math.round((state.correct / total) * 100);

    let tierIcon;
    let tierText;
    let tierMsg;
    if (state.correct === total) {
      tierIcon = "trophy";
      tierText = "Absolute Legende!";
      tierMsg = "Alles richtig – du hast jede einzelne Frage geknackt! Fordere jetzt deine Freund:innen heraus!";
    } else if (pct >= 90) {
      tierIcon = "trophy";
      tierText = "Absolute Legende!";
      tierMsg = "Du hast fast alles gewusst – richtig stark! Fordere jetzt deine Freund:innen heraus!";
    } else if (pct >= 65) {
      tierIcon = "star";
      tierText = "Mega stark – echtes BHM-Profiwissen!";
      tierMsg = "Du hast richtig viel drauf. Klick dich in die Geschichten, die dich am meisten überrascht haben.";
    } else if (pct >= 40) {
      tierIcon = "search";
      tierText = "Stark gemacht – Geschichts-Spürnase!";
      tierMsg = "Viele dieser Fakten lernt man in der Schule kaum – und du hast schon einige geknackt. Mit den Touren entdeckst du noch mehr.";
    } else {
      tierIcon = "rocket";
      tierText = "Guter Start – du weißt jetzt mehr als vorher!";
      tierMsg = "Genau zum Entdecken ist die Ausstellung da. Schau dir die Touren an und hol dir beim nächsten Versuch mehr XP.";
    }

    // Getrennte Rekorde je Modus (Schnellrunde / Klassik / Marathon)
    const recMap = {
      quick: ["quickXp", "quickScore"],
      full: ["bestXp", "bestScore"],
      marathon: ["marathonXp", "marathonScore"],
    };
    const [xpKey, scoreKey] = recMap[state.mode] || recMap.full;
    const isNewBest = state.topic === "alle" && state.xp > store[xpKey];
    if (isNewBest) {
      store[xpKey] = state.xp;
      store[scoreKey] = `${state.correct}/${total}`;
      saveStore();
    }

    // Abzeichen (alle erreichbar, stärken Erfolgserlebnisse)
    const badges = [];
    badges.push(["cap", "Neugier-Abzeichen", "Quiz bis zum Ende gespielt"]);
    if (state.bestStreak >= 3) badges.push(["flame", "Serien-Held:in", `${state.bestStreak} Treffer in Folge`]);
    if (state.firstTry >= Math.ceil(total / 2)) badges.push(["bolt", "Blitzmerker:in", `${state.firstTry} Volltreffer beim 1. Versuch`]);
    if (state.jokersUsed === 0) badges.push(["target", "Ohne Joker", "Kein 50:50 gebraucht"]);
    if (state.correct === total) badges.push(["crown", "Perfekte Runde", "Alle Fragen richtig"]);

    const ring = el("progress", {
      class: "qa-ring",
      max: "100",
      value: String(pct),
      "aria-label": "Ergebnis",
      "aria-valuetext": `${state.correct} von ${total} richtig`,
    });
    ring.style.setProperty("--value", "0");

    const title = el("h2", { class: "qa-result__title", tabindex: "-1" },
      tierText,
      " ",
      posterIcon(tierIcon, "qa-icon--lg"));

    const confetti = prefersReducedMotion.matches ? null : el("div", { class: "qa-confetti", "aria-hidden": "true" });
    if (confetti) {
      for (let i = 0; i < 28; i++) {
        const piece = el("span");
        piece.style.setProperty("--x", `${Math.round(Math.random() * 100)}%`);
        piece.style.setProperty("--d", `${(Math.random() * 0.6).toFixed(2)}s`);
        piece.style.setProperty("--r", `${Math.round(Math.random() * 540 - 270)}deg`);
        piece.style.setProperty("--c", ["#E5A93B", "#8F2D36", "#1E5650", "#E9A7B5", "#A9CB80"][i % 5]);
        confetti.append(piece);
      }
    }

    const reviewList = el("ol", { class: "qa-review", role: "list" });
    state.answers.forEach((a, i) => {
      const badgeEl = el("span", { class: "qa-review__badge" });
      if (a.isCorrect && !a.secondTry) {
        badgeEl.append(posterIcon("bolt", "qa-icon--xs"), ` Frage ${i + 1} · Volltreffer`);
      } else if (a.isCorrect) {
        badgeEl.textContent = `✓ Frage ${i + 1} · 2. Versuch`;
      } else {
        badgeEl.append(posterIcon("star", "qa-icon--xs"), ` Frage ${i + 1} · Dazugelernt`);
      }
      reviewList.append(el("li", { class: `qa-review__item ${a.isCorrect ? "is-correct" : "is-missed"}` },
        badgeEl,
        el("p", { class: "qa-review__q" }, a.q.question),
        el("p", { class: "qa-review__a" },
          a.isCorrect ? `Antwort: ${a.q.options[a.q.correctIndex]}` : `Deine Wahl: ${a.chosenText} · Richtig: ${a.q.options[a.q.correctIndex]}`),
        el("a", { class: "qa-review__link", href: a.q.linkHref }, `${a.q.linkLabel} →`)));
    });

    // 0-Tracking Ergebnis-Teilen / Kopieren-Button (SVG bleibt bei Textwechsel 100 % erhalten!)
    const shareLabel = el("span", { class: "qa-share-btn__label" }, "Ergebnis teilen");
    const shareStatus = el("p", { class: "qa-share-status visually-hidden", role: "status", "aria-live": "polite" });
    const shareBtn = el("button", { type: "button", class: "qa-btn qa-btn--ghost qa-share-btn" },
      posterIcon("share", "qa-icon--sm"),
      shareLabel);
    let shareResetTimer = null;
    shareBtn.addEventListener("click", async () => {
      const shareText = `Ich habe ${state.correct}/${total} im BHM-Quiz geschafft – knackst du meinen Rekord? ${window.location.href}`;
      if (navigator.share) {
        try {
          await navigator.share({ title: document.title, text: shareText, url: window.location.href });
          return;
        } catch (err) {
          if (err && err.name === "AbortError") return;
        }
      }
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        try {
          await navigator.clipboard.writeText(shareText);
          shareLabel.textContent = "Ergebnis kopiert!";
          shareStatus.textContent = "Ergebnis in die Zwischenablage kopiert.";
          shareBtn.classList.add("is-copied");
          if (shareResetTimer) clearTimeout(shareResetTimer);
          shareResetTimer = setTimeout(() => {
            shareLabel.textContent = "Ergebnis teilen";
            shareBtn.classList.remove("is-copied");
            shareResetTimer = null;
          }, 2200);
          return;
        } catch {
          // Zwischenablage blockiert
        }
      }
      shareStatus.classList.remove("visually-hidden");
      shareStatus.textContent = shareText;
    });

    const againBtn = el("button", { type: "button", class: "qa-btn qa-btn--go" }, "Neue Zufallsrunde spielen");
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
        el("li", null, posterIcon("star", "qa-icon--xs"), ` ${formatXp(state.xp)} XP`),
        el("li", null, posterIcon("bolt", "qa-icon--xs"), ` ${state.firstTry} Volltreffer`),
        el("li", null, posterIcon("flame", "qa-icon--xs"), ` Beste Serie: ${state.bestStreak}`)),
      isNewBest
        ? el("p", { class: "qa-result__record" }, posterIcon("trophy", "qa-icon--sm"), " Neuer persönlicher Rekord!")
        : null,
      el("h3", { class: "qa-result__sub" }, "Deine Abzeichen"),
      el("ul", { class: "qa-badges", role: "list" },
        ...badges.map(([iconName, name, desc]) => el("li", { class: "qa-badge" },
          el("span", { class: "qa-badge__icon", "aria-hidden": "true" }, posterIcon(iconName, "qa-icon--md")),
          el("span", { class: "qa-badge__text" }, el("strong", null, name), el("span", null, desc))))),
      el("div", { class: "qa-result__actions" },
        againBtn,
        shareBtn,
        el("a", { class: "qa-btn qa-btn--ghost", href: "../touren/" }, "Themen-Touren entdecken"),
        el("a", { class: "qa-btn qa-btn--ghost", href: "../weltkarte/" }, "3D-Weltkarte")),
      shareStatus,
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
