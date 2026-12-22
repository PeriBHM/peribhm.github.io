import fs from "node:fs";
import path from "node:path";

const REPO = path.resolve(import.meta.dirname, "..");
const EXPORT_DIR = process.argv[2] || process.env.BHM_FLOW_EXPORT_DIR || "";
if (!EXPORT_DIR) {
  console.error("Usage: node scripts/build_tour_audio_data.mjs <FLOW_EXPORT_DIR> (or set BHM_FLOW_EXPORT_DIR)");
  process.exit(1);
}
const VTT_DIR = path.join(EXPORT_DIR, "vtt");
const AUDIO_META_PATH = path.join(EXPORT_DIR, "audio", "audio_meta_14.json");
if (!fs.existsSync(VTT_DIR) || !fs.existsSync(AUDIO_META_PATH)) {
  console.error(`Missing required export files in: ${EXPORT_DIR} (expected vtt/ and audio/audio_meta_14.json)`);
  process.exit(1);
}
const AUDIO_META = JSON.parse(fs.readFileSync(AUDIO_META_PATH, "utf8"));

function parseVttTime(ts) {
  const parts = ts.trim().split(":");
  if (parts.length === 3) {
    return parseFloat(parts[0]) * 3600 + parseFloat(parts[1]) * 60 + parseFloat(parts[2]);
  }
  return parseFloat(parts[0]) * 60 + parseFloat(parts[1]);
}

function parseVttFile(filePath, tempo) {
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
          Math.round(parseVttTime(s) * tempo * 100) / 100,
          Math.round(parseVttTime(e) * tempo * 100) / 100,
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
    mp3Slug: "tour1_alltagserfindungen",
    vttSlug: "tour1_alltagserfindungen",
    segments: {
      de: [
        { start: 0.0, end: 10.15, stationSlug: "15-gladys-west", year: "1956–80er", label: "Dr. Gladys West · GPS" },
        { start: 10.15, end: 16.3, stationSlug: "15-gladys-west", year: "1956–80er", label: "Dr. Gladys West · Erdmodell" },
        { start: 16.3, end: 33.81, stationSlug: "14-james-e-west", year: "1962", label: "James E. West · Mikrofon-Folie" },
        { start: 33.81, end: 42.84, stationSlug: "12-jerry-lawson", year: "1976", label: "Jerry Lawson · Gaming-Module" },
        { start: 42.84, end: 50.51, stationSlug: "18-garrett-morgan", year: "1923", label: "Garrett Morgan · Gelbe Ampel" },
        { start: 50.51, end: 57.23, stationSlug: null, year: "Heute", label: "Alle 8 Stationen am Zeitstrahl" },
      ],
      en: [
        { start: 0.0, end: 14.15, stationSlug: "15-gladys-west", year: "1956–80s", label: "Dr. Gladys West · GPS" },
        { start: 14.15, end: 29.83, stationSlug: "14-james-e-west", year: "1962", label: "James E. West · Mic Foil" },
        { start: 29.83, end: 37.03, stationSlug: "12-jerry-lawson", year: "1976", label: "Jerry Lawson · Game Cartridges" },
        { start: 37.03, end: 45.19, stationSlug: "18-garrett-morgan", year: "1923", label: "Garrett Morgan · Yellow Traffic Light" },
        { start: 45.19, end: 51.68, stationSlug: null, year: "Today", label: "All 8 Timeline Stations" },
      ],
    },
  },
  "tour-starke-frauen": {
    mp3Slug: "tour2_starke_frauen",
    vttSlug: "tour2_starke_frauen",
    segments: {
      de: [
        { start: 0.0, end: 17.52, stationSlug: "katherine-johnson", year: "1962–1969", label: "Katherine Johnson · NASA" },
        { start: 17.52, end: 44.21, stationSlug: "09-wangari-maathai", year: "1977–2004", label: "Wangari Maathai · 51 Mio. Bäume" },
        { start: 44.21, end: 55.17, stationSlug: "07-claudia-jones", year: "1959", label: "Claudia Jones · Notting Hill" },
        { start: 55.17, end: 61.93, stationSlug: null, year: "Heute", label: "Alle 10 Stationen am Zeitstrahl" },
      ],
      en: [
        { start: 0.0, end: 16.14, stationSlug: "katherine-johnson", year: "1962–1969", label: "Katherine Johnson · NASA" },
        { start: 16.14, end: 39.86, stationSlug: "09-wangari-maathai", year: "1977–2004", label: "Wangari Maathai · 51M Trees" },
        { start: 39.86, end: 50.02, stationSlug: "07-claudia-jones", year: "1959", label: "Claudia Jones · Notting Hill" },
        { start: 50.02, end: 56.48, stationSlug: null, year: "Today", label: "All 10 Timeline Stations" },
      ],
    },
  },
  "tour-dach-geschichte": {
    mp3Slug: "tour3_dach_wien",
    vttSlug: "tour3_dach_wien",
    segments: {
      de: [
        { start: 0.0, end: 8.07, stationSlug: null, year: "1734–Heute", label: "Tour 3 · Wien, Österreich & DACH" },
        { start: 8.07, end: 17.73, stationSlug: "anton-wilhelm-amo", year: "1734", label: "Anton Wilhelm Amo · Halle/Jena" },
        { start: 17.73, end: 24.18, stationSlug: "10-angelo-soliman", year: "1750er", label: "Angelo Soliman · Wien" },
        { start: 24.18, end: 42.53, stationSlug: "percy-lavon-julian", year: "1931", label: "Dr. Percy Lavon Julian · Uni Wien" },
        { start: 42.53, end: 50.58, stationSlug: "afrodeutsche-bewegung-isd-farbe-bekennen", year: "1985–Heute", label: "ISD & Afrodeutsche Bewegung" },
        { start: 50.58, end: 57.49, stationSlug: null, year: "Heute", label: "Alle 7 Stationen am Zeitstrahl" },
      ],
      en: [
        { start: 0.0, end: 7.79, stationSlug: null, year: "1734–Today", label: "Tour 3 · Vienna, Austria & DACH" },
        { start: 7.79, end: 15.83, stationSlug: "anton-wilhelm-amo", year: "1734", label: "Anton Wilhelm Amo" },
        { start: 15.83, end: 24.46, stationSlug: "10-angelo-soliman", year: "1750s", label: "Angelo Soliman · Vienna" },
        { start: 24.46, end: 42.47, stationSlug: "percy-lavon-julian", year: "1931", label: "Dr. Percy Lavon Julian · Vienna" },
        { start: 42.47, end: 50.39, stationSlug: "afrodeutsche-bewegung-isd-farbe-bekennen", year: "1985–Today", label: "ISD & Afro-German Movement" },
        { start: 50.39, end: 56.15, stationSlug: null, year: "Today", label: "All 7 Timeline Stations" },
      ],
    },
  },
  "tour-globale-freiheit": {
    mp3Slug: "tour4_globale_freiheit",
    vttSlug: "tour4_globale_freiheit",
    segments: {
      de: [
        { start: 0.0, end: 8.18, stationSlug: null, year: "1324–Heute", label: "Tour 4 · Globale Freiheit" },
        { start: 8.18, end: 17.89, stationSlug: "mali-reich-und-timbuktu", year: "1324", label: "Mali-Reich & Timbuktu" },
        { start: 17.89, end: 23.79, stationSlug: "01-mansa-musa", year: "1375", label: "Mansa Musa · Weltkarte" },
        { start: 23.79, end: 31.36, stationSlug: "haitianische-revolution", year: "1804", label: "Haiti · Erste freie Republik" },
        { start: 31.36, end: 33.86, stationSlug: "02-toussaint-louverture", year: "1804", label: "Toussaint Louverture" },
        { start: 33.86, end: 43.39, stationSlug: "ende-der-apartheid-suedafrika", year: "1994", label: "Südafrika wählt frei" },
        { start: 43.39, end: 51.14, stationSlug: "05-nelson-mandela", year: "1994", label: "Nelson Mandela" },
        { start: 51.14, end: 58.07, stationSlug: null, year: "Heute", label: "Alle 11 Stationen am Zeitstrahl" },
      ],
      en: [
        { start: 0.0, end: 7.67, stationSlug: null, year: "1324–Today", label: "Tour 4 · Global Freedom" },
        { start: 7.67, end: 17.83, stationSlug: "mali-reich-und-timbuktu", year: "1324", label: "Mali Empire & Timbuktu" },
        { start: 17.83, end: 25.11, stationSlug: "01-mansa-musa", year: "1375", label: "Mansa Musa · 1375 World Map" },
        { start: 25.11, end: 30.65, stationSlug: "haitianische-revolution", year: "1804", label: "Haiti · Freedom" },
        { start: 30.65, end: 33.11, stationSlug: "02-toussaint-louverture", year: "1804", label: "Toussaint Louverture" },
        { start: 33.11, end: 42.15, stationSlug: "ende-der-apartheid-suedafrika", year: "1994", label: "South Africa Votes Freely" },
        { start: 42.15, end: 47.51, stationSlug: "05-nelson-mandela", year: "1994", label: "Nelson Mandela" },
        { start: 47.51, end: 55.36, stationSlug: null, year: "Today", label: "All 11 Timeline Stations" },
      ],
    },
  },
  "tour-weg-zur-gleichberechtigung": {
    mp3Slug: "tour5_gleichberechtigung_usa",
    vttSlug: "tour5_gleichberechtigung_usa",
    segments: {
      de: [
        { start: 0.0, end: 6.09, stationSlug: null, year: "1955–1968", label: "Tour 5 · Gleichberechtigung USA" },
        { start: 6.09, end: 24.74, stationSlug: "montgomery-bus-boycott", year: "1955–1956", label: "Rosa Parks · 381 Tage Boykott" },
        { start: 24.74, end: 34.54, stationSlug: "21-bayard-rustin", year: "1963", label: "Bayard Rustin · Organisation" },
        { start: 34.54, end: 40.79, stationSlug: "march-on-washington", year: "1963", label: "Marsch auf Washington (250k)" },
        { start: 40.79, end: 45.25, stationSlug: "civil-rights-und-voting-rights-act", year: "1964–1965", label: "Civil & Voting Rights Act" },
        { start: 45.25, end: 54.21, stationSlug: "shirley-chisholm", year: "1968", label: "Shirley Chisholm · Klappstuhl" },
        { start: 54.21, end: 61.45, stationSlug: null, year: "Heute", label: "Alle 13 Stationen am Zeitstrahl" },
      ],
      en: [
        { start: 0.0, end: 5.2, stationSlug: null, year: "1955–1968", label: "Tour 5 · Equal Rights USA" },
        { start: 5.2, end: 22.3, stationSlug: "montgomery-bus-boycott", year: "1955–1956", label: "Rosa Parks · 381-Day Boycott" },
        { start: 22.3, end: 32.72, stationSlug: "21-bayard-rustin", year: "1963", label: "Bayard Rustin · Organizer" },
        { start: 32.72, end: 38.86, stationSlug: "march-on-washington", year: "1963", label: "March on Washington (250k)" },
        { start: 38.86, end: 41.8, stationSlug: "civil-rights-und-voting-rights-act", year: "1964–1965", label: "Civil & Voting Rights Act" },
        { start: 41.8, end: 50.68, stationSlug: "shirley-chisholm", year: "1968", label: "Shirley Chisholm · Folding Chair" },
        { start: 50.68, end: 57.0, stationSlug: null, year: "Today", label: "All 13 Timeline Stations" },
      ],
    },
  },
  "tour-stimmen-klaenge-worte": {
    mp3Slug: "tour6_musik_und_literatur",
    vttSlug: "tour6_musik_und_literatur",
    segments: {
      de: [
        { start: 0.0, end: 24.64, stationSlug: "20-sister-rosetta-tharpe", year: "1930er–40er", label: "Sister Rosetta Tharpe · E-Gitarre" },
        { start: 24.64, end: 32.82, stationSlug: "harlem-renaissance", year: "1920er", label: "Die Harlem Renaissance" },
        { start: 32.82, end: 42.14, stationSlug: "miriam-makeba", year: "1966", label: "Miriam Makeba · Grammy & UN" },
        { start: 42.14, end: 49.8, stationSlug: "toni-morrison", year: "1993", label: "Toni Morrison · Nobelpreis" },
        { start: 49.8, end: 57.49, stationSlug: null, year: "Heute", label: "Alle 7 Stationen am Zeitstrahl" },
      ],
      en: [
        { start: 0.0, end: 22.54, stationSlug: "20-sister-rosetta-tharpe", year: "1930s–40s", label: "Sister Rosetta Tharpe · Rock" },
        { start: 22.54, end: 30.8, stationSlug: "harlem-renaissance", year: "1920s", label: "Harlem Renaissance" },
        { start: 30.8, end: 39.88, stationSlug: "miriam-makeba", year: "1966", label: "Miriam Makeba · Grammy & UN" },
        { start: 39.88, end: 48.13, stationSlug: "toni-morrison", year: "1993", label: "Toni Morrison · Nobel Prize" },
        { start: 48.13, end: 54.32, stationSlug: null, year: "Today", label: "All 7 Timeline Stations" },
      ],
    },
  },
  "tour-forschen-heilen-erfinden": {
    mp3Slug: "tour7_forschen_heilen_all",
    vttSlug: "tour7_forschen_bis_ins_all",
    segments: {
      de: [
        { start: 0.0, end: 6.32, stationSlug: null, year: "1915–1992", label: "Tour 7 · Forschen, heilen, All" },
        { start: 6.32, end: 16.31, stationSlug: "08-alice-ball", year: "1915", label: "Alice Ball · Lepra-Medizin" },
        { start: 16.31, end: 23.93, stationSlug: "charles-r-drew", year: "1940", label: "Dr. Charles R. Drew · Blutplasma" },
        { start: 23.93, end: 27.83, stationSlug: "13-marie-und-albert-brown", year: "1969", label: "Marie & Albert Brown · Video-Türklingel" },
        { start: 27.83, end: 39.58, stationSlug: "19-patricia-bath", year: "1981", label: "Dr. Patricia Bath · Augen-Laser" },
        { start: 39.58, end: 49.4, stationSlug: "11-lonnie-johnson", year: "1989", label: "Lonnie Johnson · Super Soaker" },
        { start: 49.4, end: 53.53, stationSlug: "mae-jemison", year: "1992", label: "Dr. Mae Jemison · Ins All" },
        { start: 53.53, end: 57.5, stationSlug: null, year: "Heute", label: "Alle 9 Stationen am Zeitstrahl" },
      ],
      en: [
        { start: 0.0, end: 6.22, stationSlug: null, year: "1915–1992", label: "Tour 7 · Research, Healing & Space" },
        { start: 6.22, end: 14.51, stationSlug: "08-alice-ball", year: "1915", label: "Alice Ball · Medicine" },
        { start: 14.51, end: 23.52, stationSlug: "charles-r-drew", year: "1940", label: "Dr. Charles R. Drew · Blood Plasma" },
        { start: 23.52, end: 27.36, stationSlug: "13-marie-und-albert-brown", year: "1969", label: "Marie & Albert Brown · Video Doorbell" },
        { start: 27.36, end: 39.42, stationSlug: "19-patricia-bath", year: "1981", label: "Dr. Patricia Bath · Eye Laser" },
        { start: 39.42, end: 48.83, stationSlug: "11-lonnie-johnson", year: "1989", label: "Lonnie Johnson · Super Soaker" },
        { start: 48.83, end: 52.07, stationSlug: "mae-jemison", year: "1992", label: "Dr. Mae Jemison · Into Space" },
        { start: 52.07, end: 56.88, stationSlug: null, year: "Today", label: "All 9 Timeline Stations" },
      ],
    },
  },
};

const result = {};
for (const [tourId, cfg] of Object.entries(TOURS)) {
  result[tourId] = {};
  for (const lang of ["de", "en"]) {
    const metaKey = `${cfg.vttSlug}_${lang}`;
    const meta = AUDIO_META[metaKey];
    const tempo = Number(meta?.tempo || 1);
    const dur = Number(meta?.rawDur || 56);
    const scaledSegments = cfg.segments[lang].map((seg) => ({
      ...seg,
      start: Math.round(seg.start * tempo * 100) / 100,
      end: Math.round(seg.end * tempo * 100) / 100,
    }));
    scaledSegments[scaledSegments.length - 1].end = dur;
    result[tourId][lang] = {
      voice: lang === "de" ? "Helmut (DE)" : "Alex (EN)",
      src: `../../assets/audio/tours/${cfg.mp3Slug}_${lang}.mp3`,
      duration: dur,
      segments: scaledSegments,
      cues: parseVttFile(path.join(VTT_DIR, `${metaKey}.vtt`), tempo),
    };
  }
}

const tourDataPath = path.join(REPO, "assets", "tour-data.js");
let tourData = fs.readFileSync(tourDataPath, "utf8");
const marker = "\n/* === BHM_TOUR_AUDIO_DATA (Audio Zeitstrahl) === */\n";
const idx = tourData.indexOf(marker);
if (idx !== -1) {
  tourData = tourData.slice(0, idx);
}
const payload = `${marker}window.BHM_TOUR_AUDIO_DATA = ${JSON.stringify(result)};\n`;
fs.writeFileSync(tourDataPath, tourData.trimEnd() + payload, "utf8");
console.log("Updated tour-data.js with 14 audio tracks:", Object.keys(result).length, "tours,", Buffer.byteLength(payload, "utf8"), "bytes.");
