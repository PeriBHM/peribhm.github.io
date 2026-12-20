import fs from "node:fs";
import path from "node:path";

const REPO = "C:\\Users\\tobia\\.gemini\\antigravity\\scratch\\peribhm.github.io";
const VTT_DIR = "C:\\Users\\tobia\\.gemini\\antigravity\\scratch\\BHM_Marcel_Touren_Videos\\vtt";
const AUDIO_MANIFEST = JSON.parse(
  fs.readFileSync("C:\\Users\\tobia\\.gemini\\antigravity\\scratch\\BHM_Marcel_Touren_Videos\\audio_manifest.json", "utf8")
);

function parseVttTime(ts) {
  const parts = ts.trim().split(":");
  if (parts.length === 3) {
    return parseFloat(parts[0]) * 3600 + parseFloat(parts[1]) * 60 + parseFloat(parts[2]);
  }
  return parseFloat(parts[0]) * 60 + parseFloat(parts[1]);
}

function parseVttFile(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  const lines = raw.split(/\r?\n/);
  const cues = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes("-->")) {
      const [s, e] = lines[i].split("-->");
      const textLines = [];
      let j = i + 1;
      while (j < lines.length && lines[j].trim() !== "") {
        textLines.push(lines[j].trim());
        j++;
      }
      const clean = textLines
        .join(" ")
        .replace(/\[short pause\]/gi, "")
        .replace(/\s+/g, " ")
        .trim();
      if (clean) {
        cues.push([
          Math.round(parseVttTime(s) * 100) / 100,
          Math.round(parseVttTime(e) * 100) / 100,
          clean,
        ]);
      }
      i = j;
    }
  }
  return cues;
}

const TOURS = {
  "tour-alltagserfindungen": {
    slug: "tour1_alltagserfindungen",
    segments: {
      de: [
        { start: 0.0, end: 7.12, stationSlug: null, year: "Heute", label: "Tour 1 · Alltagserfindungen", marcel: "skifahren" },
        { start: 7.12, end: 20.92, stationSlug: "15-gladys-west", year: "1956–80er", label: "Dr. Gladys West · GPS", marcel: "sitzen" },
        { start: 20.92, end: 34.96, stationSlug: "14-james-e-west", year: "1962", label: "James E. West · Mikrofon-Folie", marcel: "haengen" },
        { start: 34.96, end: 44.13, stationSlug: "12-jerry-lawson", year: "1976", label: "Jerry Lawson · Gaming-Module", marcel: "essen" },
        { start: 44.13, end: 50.16, stationSlug: "18-garrett-morgan", year: "1923", label: "Garrett Morgan · Gelbe Ampel", marcel: "schlafen" },
        { start: 50.16, end: 56.24, stationSlug: null, year: "Heute", label: "Alle 8 Stationen am Zeitstrahl", marcel: "skifahren" },
      ],
      en: [
        { start: 0.0, end: 7.04, stationSlug: null, year: "Today", label: "Tour 1 · Everyday Inventions", marcel: "skifahren" },
        { start: 7.04, end: 19.84, stationSlug: "15-gladys-west", year: "1956–80s", label: "Dr. Gladys West · GPS", marcel: "sitzen" },
        { start: 19.84, end: 31.52, stationSlug: "14-james-e-west", year: "1962", label: "James E. West · Mic Foil", marcel: "haengen" },
        { start: 31.52, end: 39.04, stationSlug: "12-jerry-lawson", year: "1976", label: "Jerry Lawson · Game Cartridges", marcel: "essen" },
        { start: 39.04, end: 45.2, stationSlug: "18-garrett-morgan", year: "1923", label: "Garrett Morgan · Yellow Traffic Light", marcel: "schlafen" },
        { start: 45.2, end: 49.92, stationSlug: null, year: "Today", label: "All 8 Timeline Stations", marcel: "skifahren" },
      ],
    },
  },
  "tour-starke-frauen": {
    slug: "tour2_starke_frauen",
    segments: {
      de: [
        { start: 0.0, end: 7.04, stationSlug: null, year: "Heute", label: "Tour 2 · Starke Frauen", marcel: "skifahren" },
        { start: 7.04, end: 22.8, stationSlug: "katherine-johnson", year: "1962–1969", label: "Katherine Johnson · NASA", marcel: "sitzen" },
        { start: 22.8, end: 32.4, stationSlug: "09-wangari-maathai", year: "1977", label: "Wangari Maathai · Kenia", marcel: "haengen" },
        { start: 32.4, end: 41.84, stationSlug: "09-wangari-maathai", year: "2004", label: "Wangari Maathai · 51 Mio. Bäume", marcel: "essen" },
        { start: 41.84, end: 54.08, stationSlug: "07-claudia-jones", year: "1959", label: "Claudia Jones · Notting Hill", marcel: "sitzen" },
        { start: 54.08, end: 61.68, stationSlug: null, year: "Heute", label: "Alle 10 Stationen am Zeitstrahl", marcel: "skifahren" },
      ],
      en: [
        { start: 0.0, end: 6.0, stationSlug: null, year: "Today", label: "Tour 2 · Trailblazing Women", marcel: "skifahren" },
        { start: 6.0, end: 19.97, stationSlug: "katherine-johnson", year: "1962–1969", label: "Katherine Johnson · NASA", marcel: "sitzen" },
        { start: 19.97, end: 28.6, stationSlug: "09-wangari-maathai", year: "1977", label: "Wangari Maathai · Kenya", marcel: "haengen" },
        { start: 28.6, end: 37.68, stationSlug: "09-wangari-maathai", year: "2004", label: "Wangari Maathai · 51M Trees", marcel: "essen" },
        { start: 37.68, end: 46.8, stationSlug: "07-claudia-jones", year: "1959", label: "Claudia Jones · Notting Hill", marcel: "sitzen" },
        { start: 46.8, end: 53.6, stationSlug: null, year: "Today", label: "All 10 Timeline Stations", marcel: "skifahren" },
      ],
    },
  },
  "tour-dach-geschichte": {
    slug: "tour3_dach_wien",
    segments: {
      de: [
        { start: 0.0, end: 8.48, stationSlug: null, year: "1734–Heute", label: "Tour 3 · Wien, Österreich & DACH", marcel: "skifahren" },
        { start: 8.48, end: 20.38, stationSlug: "anton-wilhelm-amo", year: "1734", label: "Anton Wilhelm Amo · Halle/Jena", marcel: "sitzen" },
        { start: 20.38, end: 32.22, stationSlug: "10-angelo-soliman", year: "1750er", label: "Angelo Soliman · Wien", marcel: "essen" },
        { start: 32.22, end: 45.44, stationSlug: "percy-lavon-julian", year: "1931", label: "Dr. Percy Lavon Julian · Uni Wien", marcel: "haengen" },
        { start: 45.44, end: 55.84, stationSlug: "afrodeutsche-bewegung-isd-farbe-bekennen", year: "1985–Heute", label: "ISD & Afrodeutsche Bewegung", marcel: "schlafen" },
        { start: 55.84, end: 60.4, stationSlug: null, year: "Heute", label: "Alle 7 Stationen am Zeitstrahl", marcel: "skifahren" },
      ],
      en: [
        { start: 0.0, end: 9.28, stationSlug: null, year: "1734–Today", label: "Tour 3 · Vienna, Austria & DACH", marcel: "skifahren" },
        { start: 9.28, end: 18.66, stationSlug: "anton-wilhelm-amo", year: "1734", label: "Anton Wilhelm Amo", marcel: "sitzen" },
        { start: 18.66, end: 28.84, stationSlug: "10-angelo-soliman", year: "1750s", label: "Angelo Soliman · Vienna", marcel: "essen" },
        { start: 28.84, end: 40.28, stationSlug: "percy-lavon-julian", year: "1931", label: "Dr. Percy Lavon Julian · Vienna", marcel: "haengen" },
        { start: 40.28, end: 49.04, stationSlug: "afrodeutsche-bewegung-isd-farbe-bekennen", year: "1985–Today", label: "ISD & Afro-German Movement", marcel: "schlafen" },
        { start: 49.04, end: 53.36, stationSlug: null, year: "Today", label: "All 7 Timeline Stations", marcel: "skifahren" },
      ],
    },
  },
  "tour-globale-freiheit": {
    slug: "tour4_globale_freiheit",
    segments: {
      de: [
        { start: 0.0, end: 7.04, stationSlug: null, year: "1324–Heute", label: "Tour 4 · Globale Freiheit", marcel: "skifahren" },
        { start: 7.04, end: 19.33, stationSlug: "mali-reich-und-timbuktu", year: "1324", label: "Mali-Reich & Timbuktu", marcel: "sitzen" },
        { start: 19.33, end: 26.24, stationSlug: "01-mansa-musa", year: "1375", label: "Mansa Musa · Weltkarte", marcel: "sitzen" },
        { start: 26.24, end: 36.34, stationSlug: "haitianische-revolution", year: "1804", label: "Haiti · Erste freie Republik", marcel: "haengen" },
        { start: 36.34, end: 39.08, stationSlug: "02-toussaint-louverture", year: "1804", label: "Toussaint Louverture", marcel: "sitzen" },
        { start: 39.08, end: 46.24, stationSlug: "ende-der-apartheid-suedafrika", year: "1994", label: "Südafrika wählt frei", marcel: "essen" },
        { start: 46.24, end: 50.8, stationSlug: "05-nelson-mandela", year: "1994", label: "Nelson Mandela", marcel: "schlafen" },
        { start: 50.8, end: 57.92, stationSlug: null, year: "Heute", label: "Alle 11 Stationen am Zeitstrahl", marcel: "skifahren" },
      ],
      en: [
        { start: 0.0, end: 7.2, stationSlug: null, year: "1324–Today", label: "Tour 4 · Global Freedom", marcel: "skifahren" },
        { start: 7.2, end: 19.58, stationSlug: "mali-reich-und-timbuktu", year: "1324", label: "Mali Empire & Timbuktu", marcel: "sitzen" },
        { start: 19.58, end: 25.68, stationSlug: "01-mansa-musa", year: "1375", label: "Mansa Musa · 1375 World Map", marcel: "sitzen" },
        { start: 25.68, end: 33.94, stationSlug: "haitianische-revolution", year: "1804", label: "Haiti · Freedom", marcel: "haengen" },
        { start: 33.94, end: 36.48, stationSlug: "02-toussaint-louverture", year: "1804", label: "Toussaint Louverture", marcel: "sitzen" },
        { start: 36.48, end: 43.6, stationSlug: "ende-der-apartheid-suedafrika", year: "1994", label: "South Africa Votes Freely", marcel: "essen" },
        { start: 43.6, end: 47.04, stationSlug: "05-nelson-mandela", year: "1994", label: "Nelson Mandela", marcel: "schlafen" },
        { start: 47.04, end: 53.6, stationSlug: null, year: "Today", label: "All 11 Timeline Stations", marcel: "skifahren" },
      ],
    },
  },
  "tour-weg-zur-gleichberechtigung": {
    slug: "tour5_gleichberechtigung_usa",
    segments: {
      de: [
        { start: 0.0, end: 7.88, stationSlug: null, year: "1955–1968", label: "Tour 5 · Gleichberechtigung USA", marcel: "skifahren" },
        { start: 7.88, end: 18.72, stationSlug: "montgomery-bus-boycott", year: "1955", label: "Rosa Parks · Bus-Boykott", marcel: "sitzen" },
        { start: 18.72, end: 30.08, stationSlug: "montgomery-bus-boycott", year: "1955–1956", label: "381 Tage Bus-Boykott", marcel: "skifahren" },
        { start: 30.08, end: 37.92, stationSlug: "21-bayard-rustin", year: "1963", label: "Bayard Rustin · Organisation", marcel: "haengen" },
        { start: 37.92, end: 42.62, stationSlug: "march-on-washington", year: "1963", label: "Marsch auf Washington (250k)", marcel: "sitzen" },
        { start: 42.62, end: 50.92, stationSlug: "civil-rights-und-voting-rights-act", year: "1964–1965", label: "Civil & Voting Rights Act", marcel: "essen" },
        { start: 50.92, end: 61.44, stationSlug: "shirley-chisholm", year: "1968", label: "Shirley Chisholm · Klappstuhl", marcel: "schlafen" },
        { start: 61.44, end: 66.4, stationSlug: null, year: "Heute", label: "Alle 13 Stationen am Zeitstrahl", marcel: "skifahren" },
      ],
      en: [
        { start: 0.0, end: 8.17, stationSlug: null, year: "1955–1968", label: "Tour 5 · Equal Rights USA", marcel: "skifahren" },
        { start: 8.17, end: 17.16, stationSlug: "montgomery-bus-boycott", year: "1955", label: "Rosa Parks · Bus Boycott", marcel: "sitzen" },
        { start: 17.16, end: 26.8, stationSlug: "montgomery-bus-boycott", year: "1955–1956", label: "381-Day Bus Boycott", marcel: "skifahren" },
        { start: 26.8, end: 32.4, stationSlug: "21-bayard-rustin", year: "1963", label: "Bayard Rustin · Organizer", marcel: "haengen" },
        { start: 32.4, end: 38.24, stationSlug: "march-on-washington", year: "1963", label: "March on Washington (250k)", marcel: "sitzen" },
        { start: 38.24, end: 44.53, stationSlug: "civil-rights-und-voting-rights-act", year: "1964–1965", label: "Civil & Voting Rights Act", marcel: "essen" },
        { start: 44.53, end: 52.64, stationSlug: "shirley-chisholm", year: "1968", label: "Shirley Chisholm · Folding Chair", marcel: "schlafen" },
        { start: 52.64, end: 57.52, stationSlug: null, year: "Today", label: "All 13 Timeline Stations", marcel: "skifahren" },
      ],
    },
  },
  "tour-stimmen-klaenge-worte": {
    slug: "tour6_musik_und_literatur",
    segments: {
      de: [
        { start: 0.0, end: 6.69, stationSlug: null, year: "1920er–1993", label: "Tour 6 · Musik & Literatur", marcel: "skifahren" },
        { start: 6.69, end: 18.32, stationSlug: "20-sister-rosetta-tharpe", year: "1930er–40er", label: "Sister Rosetta Tharpe · E-Gitarre", marcel: "haengen" },
        { start: 18.32, end: 29.87, stationSlug: "harlem-renaissance", year: "1920er", label: "Die Harlem Renaissance", marcel: "essen" },
        { start: 29.87, end: 41.84, stationSlug: "miriam-makeba", year: "1966", label: "Miriam Makeba · Grammy & UN", marcel: "sitzen" },
        { start: 41.84, end: 50.8, stationSlug: "toni-morrison", year: "1993", label: "Toni Morrison · Nobelpreis", marcel: "schlafen" },
        { start: 50.8, end: 55.36, stationSlug: null, year: "Heute", label: "Alle 7 Stationen am Zeitstrahl", marcel: "skifahren" },
      ],
      en: [
        { start: 0.0, end: 6.48, stationSlug: null, year: "1920s–1993", label: "Tour 6 · Music & Literature", marcel: "skifahren" },
        { start: 6.48, end: 17.84, stationSlug: "20-sister-rosetta-tharpe", year: "1930s–40s", label: "Sister Rosetta Tharpe · Rock", marcel: "haengen" },
        { start: 17.84, end: 27.44, stationSlug: "harlem-renaissance", year: "1920s", label: "Harlem Renaissance", marcel: "essen" },
        { start: 27.44, end: 37.36, stationSlug: "miriam-makeba", year: "1966", label: "Miriam Makeba · Grammy & UN", marcel: "sitzen" },
        { start: 37.36, end: 45.6, stationSlug: "toni-morrison", year: "1993", label: "Toni Morrison · Nobel Prize", marcel: "schlafen" },
        { start: 45.6, end: 49.84, stationSlug: null, year: "Today", label: "All 7 Timeline Stations", marcel: "skifahren" },
      ],
    },
  },
  "tour-forschen-heilen-erfinden": {
    slug: "tour7_forschen_heilen_all",
    segments: {
      de: [
        { start: 0.0, end: 7.92, stationSlug: null, year: "1915–1992", label: "Tour 7 · Forschen, heilen, All", marcel: "skifahren" },
        { start: 7.92, end: 18.96, stationSlug: "08-alice-ball", year: "1915", label: "Alice Ball · Lepra-Medizin", marcel: "sitzen" },
        { start: 18.96, end: 30.88, stationSlug: "charles-r-drew", year: "1940", label: "Dr. Charles R. Drew · Blutplasma", marcel: "sitzen" },
        { start: 30.88, end: 38.0, stationSlug: "13-marie-und-albert-brown", year: "1969", label: "Marie & Albert Brown · Video-Türklingel", marcel: "haengen" },
        { start: 38.0, end: 41.68, stationSlug: "19-patricia-bath", year: "1981", label: "Dr. Patricia Bath · Augen-Laser", marcel: "schlafen" },
        { start: 41.68, end: 55.18, stationSlug: "11-lonnie-johnson", year: "1989", label: "Lonnie Johnson · Super Soaker", marcel: "essen" },
        { start: 55.18, end: 60.12, stationSlug: "mae-jemison", year: "1992", label: "Dr. Mae Jemison · Ins All", marcel: "skifahren" },
        { start: 60.12, end: 64.24, stationSlug: null, year: "Heute", label: "Alle 9 Stationen am Zeitstrahl", marcel: "skifahren" },
      ],
      en: [
        { start: 0.0, end: 8.88, stationSlug: null, year: "1915–1992", label: "Tour 7 · Research, Healing & Space", marcel: "skifahren" },
        { start: 8.88, end: 17.28, stationSlug: "08-alice-ball", year: "1915", label: "Alice Ball · Medicine", marcel: "sitzen" },
        { start: 17.28, end: 26.48, stationSlug: "charles-r-drew", year: "1940", label: "Dr. Charles R. Drew · Blood Plasma", marcel: "sitzen" },
        { start: 26.48, end: 32.56, stationSlug: "13-marie-und-albert-brown", year: "1969", label: "Marie & Albert Brown · Video Doorbell", marcel: "haengen" },
        { start: 32.56, end: 35.49, stationSlug: "19-patricia-bath", year: "1981", label: "Dr. Patricia Bath · Eye Laser", marcel: "schlafen" },
        { start: 35.49, end: 46.48, stationSlug: "11-lonnie-johnson", year: "1989", label: "Lonnie Johnson · Super Soaker", marcel: "essen" },
        { start: 46.48, end: 51.28, stationSlug: "mae-jemison", year: "1992", label: "Dr. Mae Jemison · Into Space", marcel: "skifahren" },
        { start: 51.28, end: 55.44, stationSlug: null, year: "Today", label: "All 9 Timeline Stations", marcel: "skifahren" },
      ],
    },
  },
};

const result = {};
for (const [tourId, cfg] of Object.entries(TOURS)) {
  result[tourId] = {
    de: {
      voice: "Helmut (DE)",
      src: `../../assets/audio/tours/${cfg.slug}_de.mp3`,
      duration: AUDIO_MANIFEST[`${cfg.slug}_de`].duration_secs,
      segments: cfg.segments.de,
      cues: parseVttFile(path.join(VTT_DIR, `${cfg.slug}_de.vtt`)),
    },
    en: {
      voice: "Alex (EN)",
      src: `../../assets/audio/tours/${cfg.slug}_en.mp3`,
      duration: AUDIO_MANIFEST[`${cfg.slug}_en`].duration_secs,
      segments: cfg.segments.en,
      cues: parseVttFile(path.join(VTT_DIR, `${cfg.slug}_en.vtt`)),
    },
  };
}

const tourDataPath = path.join(REPO, "assets", "tour-data.js");
let tourData = fs.readFileSync(tourDataPath, "utf8");
const marker = "\n/* === BHM_TOUR_AUDIO_DATA (Marcel + Audio Zeitstrahl) === */\n";
const idx = tourData.indexOf(marker);
if (idx !== -1) {
  tourData = tourData.slice(0, idx);
}
const payload = `${marker}window.BHM_TOUR_AUDIO_DATA = ${JSON.stringify(result)};\n`;
fs.writeFileSync(tourDataPath, tourData.trimEnd() + payload, "utf8");
console.log("Updated tour-data.js with BHM_TOUR_AUDIO_DATA:", Object.keys(result).length, "tours,", Buffer.byteLength(payload, "utf8"), "bytes added.");
