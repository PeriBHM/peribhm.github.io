import fs from "node:fs";
import path from "node:path";

const REPO = path.resolve(import.meta.dirname, "..");
const DB_PATH = path.join(REPO, "data", "jetztzeit_v2.json");
const PHOTO_DIR = path.join(REPO, "assets", "jetztzeit");

const db = JSON.parse(fs.readFileSync(DB_PATH, "utf8"));

// Remove any non-image files accidentally extracted into assets/jetztzeit
for (const f of fs.readdirSync(PHOTO_DIR)) {
  if (!/\.(jpg|jpeg|png|webp)$/i.test(f)) {
    fs.unlinkSync(path.join(PHOTO_DIR, f));
  }
}

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function initials(name) {
  const clean = String(name || "")
    .replace(/\b(Dr\.|Prof\.|Mag\.|MMag\.)\s*/gi, "")
    .trim();
  const parts = clean.split(/[\s-]+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return clean.slice(0, 2).toUpperCase() || "JZ";
}

function countryCat(item, isInt) {
  if (isInt) return "international";
  const c = (item.country || "").toUpperCase();
  if (c === "AT") return "at";
  if (c === "DE") return "de";
  if (c === "CH") return "ch";
  return "international";
}

function paletteForCat(cat) {
  switch (cat) {
    case "at": return { primary: "#8F2D36", accent: "#E5A93B" };
    case "de": return { primary: "#1E3A68", accent: "#E5A93B" };
    case "ch": return { primary: "#1E5650", accent: "#E5B543" };
    default: return { primary: "#4E2F63", accent: "#E9A7B5" };
  }
}

const allProfiles = [
  ...db.dach_raum.map((p) => ({ ...p, _cat: countryCat(p, false) })),
  ...db.international.map((p) => ({ ...p, _cat: "international" })),
];

const photoCount = allProfiles.filter((p) => {
  const fn = p.photo?.status === "VERIFIED_WIKIMEDIA_DOWNLOADED" && p.photo?.local_file
    ? path.basename(p.photo.local_file)
    : `${p.slug}.jpg`;
  return p.photo?.status === "VERIFIED_WIKIMEDIA_DOWNLOADED" && fs.existsSync(path.join(PHOTO_DIR, fn));
}).length;

const counts = {
  all: allProfiles.length,
  at: allProfiles.filter((p) => p._cat === "at").length,
  de: allProfiles.filter((p) => p._cat === "de").length,
  ch: allProfiles.filter((p) => p._cat === "ch").length,
  international: allProfiles.filter((p) => p._cat === "international").length,
  photos: photoCount,
};

function renderProfileCard(p) {
  const pal = paletteForCat(p._cat);
  const photoFile = p.photo?.status === "VERIFIED_WIKIMEDIA_DOWNLOADED" && p.photo?.local_file
    ? path.basename(p.photo.local_file)
    : null;
  const hasLocalPhoto = photoFile && fs.existsSync(path.join(PHOTO_DIR, photoFile));

  let mediaHtml = "";
  if (hasLocalPhoto) {
    const srcUrl = p.photo.description_url || "";
    const credit = p.photo.credit || "Wikimedia Commons";
    const lic = p.photo.license || "CC";
    const label = `Wikimedia Commons · ${credit} · ${lic}`;
    mediaHtml = `
        <figure class="jz-card__media">
          <img class="jz-card__photo" src="../assets/jetztzeit/${esc(photoFile)}" alt="Porträt von ${esc(p.name)}" data-source-url="${esc(srcUrl)}" data-source-label="${esc(label)}" width="360" height="240" loading="lazy" decoding="async">
          <figcaption class="photo-credit photo-credit--card">Quelle: <a href="${esc(srcUrl)}" target="_blank" rel="noopener noreferrer">${esc(lic)} ↗</a></figcaption>
        </figure>`;
  } else {
    mediaHtml = `
        <div class="jz-card__monogram" aria-hidden="true">
          <span>${esc(initials(p.name))}</span>
          <small>${esc(p.country || "INT")}</small>
        </div>`;
  }

  const searchBlob = [
    p.name, p.region, p.country, p.role, p.summary,
    ...(p.categories || []), ...(p.platforms || []), ...(p.key_works || [])
  ].join(" ");

  const catsHtml = (p.categories || []).slice(0, 3)
    .map((c) => `<span class="jz-tag">${esc(c)}</span>`).join("");

  const platformsHtml = (p.platforms || []).slice(0, 3)
    .map((pl) => `<span class="jz-plat">${esc(pl)}</span>`).join("");

  const worksHtml = (p.key_works || [])
    .map((w) => `<li>${esc(w)}</li>`).join("");

  const sourcesHtml = (p.sources || [])
    .map((u) => {
      let host = u;
      try { host = new URL(u).hostname.replace(/^www\./, ""); } catch {}
      return `<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(host)} ↗</a></li>`;
    }).join("");

  return `      <article class="jz-card" data-filter-item data-category="${esc(p._cat)}" data-search="${esc(searchBlob)}" style="--card-primary: ${pal.primary}; --card-accent: ${pal.accent};">
${mediaHtml}
        <div class="jz-card__body">
          <div class="jz-card__top">
            <span class="jz-card__region">${esc(p.region)}</span>
            ${p.born ? `<span class="jz-card__born">${esc(p.born)}</span>` : ""}
          </div>
          <h3 class="jz-card__title">${esc(p.name)}</h3>
          <p class="jz-card__role">${esc(p.role)}</p>
          <p class="jz-card__summary">${esc(p.summary)}</p>
          <div class="jz-tags">${catsHtml}</div>
          <details class="jz-details">
            <summary class="jz-details__sum">＋ Werke, Plattformen &amp; Quellen</summary>
            <div class="jz-details__body">
              ${platformsHtml ? `<p class="jz-details__label">Plattformen:</p><div class="jz-plats">${platformsHtml}</div>` : ""}
              ${worksHtml ? `<p class="jz-details__label">Wichtige Werke &amp; Meilensteine:</p><ul class="jz-list">${worksHtml}</ul>` : ""}
              ${sourcesHtml ? `<p class="jz-details__label">Geprüfte Quellen:</p><ul class="jz-sources">${sourcesHtml}</ul>` : ""}
            </div>
          </details>
        </div>
      </article>`;
}

const podcastsHtml = (db.podcasts_und_formate || []).map((pod) => `      <article class="jz-mini-card">
        <div class="jz-mini-card__top">
          <span class="jz-card__region">${esc(pod.region)}</span>
          <span class="jz-tag">🎧 Podcast / Format</span>
        </div>
        <h3 class="jz-mini-card__title">${esc(pod.title)}</h3>
        ${pod.hosts ? `<p class="jz-mini-card__hosts"><strong>Hosts:</strong> ${esc(pod.hosts)}</p>` : ""}
        <p class="jz-mini-card__focus">${esc(pod.focus)}</p>
        ${pod.url ? `<a class="jz-mini-card__link" href="${esc(pod.url)}" target="_blank" rel="noopener noreferrer">Zum Format / Infos ↗</a>` : ""}
      </article>`).join("\n");

const collectivesHtml = (db.kollektive_und_netzwerke_dach || []).map((col) => `      <article class="jz-mini-card jz-mini-card--col">
        <div class="jz-mini-card__top">
          <span class="jz-card__region">${esc(col.region)}</span>
          <span class="jz-tag">🤝 Kollektiv</span>
        </div>
        <h3 class="jz-mini-card__title">${esc(col.name)}</h3>
        <p class="jz-mini-card__focus">${esc(col.focus)}</p>
        ${col.url ? `<a class="jz-mini-card__link" href="${esc(col.url)}" target="_blank" rel="noopener noreferrer">Zur Initiative ↗</a>` : ""}
      </article>`).join("\n");

const jetztzeitHtml = `<!DOCTYPE html>
<html lang="de-AT">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://get.geojs.io https://ipwho.is https://ipapi.co; object-src 'none'; base-uri 'none'; form-action 'none'; upgrade-insecure-requests">
  <meta name="referrer" content="no-referrer">
  <title>Jetztzeit: 44 Stimmen, 17 Podcasts &amp; 7 Kollektive – Black History Month</title>
  <meta name="description" content="Black History Month in der Jetztzeit: 44 zeitgenössische Schwarze Persönlichkeiten, Aktivist:innen &amp; Creator aus Österreich, Deutschland, der Schweiz und weltweit, plus 17 Podcasts und 7 DACH-Kollektive (FSK 0).">
  <meta name="theme-color" content="#FAF7F0">
  <link rel="icon" type="image/svg+xml" href="../assets/favicon.svg">
  <link rel="canonical" href="https://peribhm.github.io/jetztzeit/">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="de_AT">
  <meta property="og:site_name" content="Black History Month – Digitale Ausstellung">
  <meta property="og:title" content="Jetztzeit: 44 Stimmen, 17 Podcasts &amp; 7 Kollektive – Black History Month">
  <meta property="og:description" content="44 zeitgenössische Schwarze Stimmen aus dem DACH-Raum &amp; weltweit, 17 kuratierte Podcasts und 7 DACH-Kollektive (FSK 0).">
  <meta property="og:url" content="https://peribhm.github.io/jetztzeit/">
  <link rel="stylesheet" href="../assets/style.css" integrity="sha384-PLACEHOLDER" crossorigin="anonymous">
  <script src="../assets/cyborg-guard.js" integrity="sha384-PLACEHOLDER" crossorigin="anonymous" data-privacy-href="../datenschutz/"></script>
  <script defer src="../assets/app.js" integrity="sha384-PLACEHOLDER" crossorigin="anonymous"></script>
  <script defer src="../assets/cyborg-media.js" integrity="sha384-PLACEHOLDER" crossorigin="anonymous"></script>
</head>
<body>
  <a href="#main-content" class="skip-link">Zum Hauptinhalt springen</a>

  <header class="site-header">
    <div class="site-header__inner">
      <a href="../" class="brand-link">
        <span class="brand-mark" aria-hidden="true"></span>
        <span>BLACK HISTORY MONTH</span>
      </a>
      <nav class="site-nav" aria-label="Hauptnavigation">
        <a href="../" class="site-nav__link">Persönlichkeiten <span class="site-nav__count">56</span></a>
        <a href="../ereignisse/" class="site-nav__link">Momente <span class="site-nav__count">50</span></a>
        <a href="../gedenken/" class="site-nav__link site-nav__link--memorial">Gedenken <span class="site-nav__count">30</span></a>
        <a href="../jetztzeit/" class="site-nav__link site-nav__link--now" aria-current="page">Jetztzeit <span class="site-nav__count">${counts.all}</span></a>
        <a href="../entdecken/" class="site-nav__link">Zeitreise</a>
        <a href="../weltkarte/" class="site-nav__link site-nav__link--3d">3D-Weltkarte</a>
        <a href="../touren/" class="site-nav__link">Touren</a>
        <a href="../quiz/" class="site-nav__link site-nav__link--quiz">Quiz</a>
      </nav>
    </div>
  </header>

  <main class="main--wide">
    <section class="home-hero">
      <div class="home-hero__main">
        <h1 id="main-content" tabindex="-1">Jetztzeit: Schwarze Stimmen, Podcasts &amp; Aktivismus heute</h1>
        <p class="home-hero__lead">
          Schwarze Geschichte findet nicht nur in der Vergangenheit statt – sie wird jeden Tag neu geschrieben.
          Hier entdeckst du <strong>${counts.all} zeitgenössische Stimmen</strong> aus Österreich (${counts.at}), Deutschland (${counts.de}), der Schweiz (${counts.ch}) und weltweit (${counts.international}) sowie
          <strong>${db.podcasts_und_formate.length} kuratierte Podcasts &amp; Formate</strong> und <strong>${db.kollektive_und_netzwerke_dach.length} DACH-Kollektive</strong> – vollständig FSK 0 mit geprüften Quellen und ${counts.photos} verifizierten Wikimedia-Porträts.
        </p>
      </div>
      <div class="dates-medallion dates-medallion--now" aria-label="${counts.all} Stimmen der Jetztzeit">
        <strong>${counts.all}</strong>
        <span>Stimmen<br>heute</span>
      </div>
      <div class="hero-callout">
        <p class="hero-callout__text">
          <strong>Direkt springen:</strong> Filter die ${counts.all} Profile nach Region oder springe direkt zu den Podcasts und Kollektiven im deutschsprachigen Raum.
        </p>
        <div class="hero-callout__actions">
          <a href="#jz-podcasts" class="btn btn--primary">🎧 Podcasts &amp; Formate (${db.podcasts_und_formate.length}) ↓</a>
          <a href="#jz-kollektive" class="btn btn--ghost">🤝 DACH-Kollektive (${db.kollektive_und_netzwerke_dach.length}) ↓</a>
          <a href="../touren/" class="btn btn--ghost">Audio-Touren (7) →</a>
        </div>
      </div>
    </section>

    <section class="filter-toolbar" aria-label="Profile der Jetztzeit durchsuchen und filtern">
      <search>
        <label for="search-input" class="visually-hidden">Name, Region, Plattform, Thema oder Podcast suchen</label>
        <div class="search-box">
          <span aria-hidden="true">⌕</span>
          <input type="search" id="search-input" placeholder="Nach Name, Stadt, Thema oder Plattform suchen (z. B. Wien, Podcast, Instagram, Buch, Politik) …">
        </div>
      </search>
      <div class="filter-pills" role="group" aria-label="Nach Region filtern">
        <button type="button" class="filter-pill" data-filter="alle" aria-pressed="true">Alle (${counts.all})</button>
        <button type="button" class="filter-pill" data-filter="at" aria-pressed="false">Österreich (${counts.at})</button>
        <button type="button" class="filter-pill" data-filter="de" aria-pressed="false">Deutschland (${counts.de})</button>
        <button type="button" class="filter-pill" data-filter="ch" aria-pressed="false">Schweiz (${counts.ch})</button>
        <button type="button" class="filter-pill" data-filter="international" aria-pressed="false">International (${counts.international})</button>
      </div>
    </section>

    <p id="results-status" class="results-status" aria-live="polite">Alle ${counts.all} Stimmen der Jetztzeit im Überblick</p>

    <div id="empty-state" class="empty-state" hidden>
      <p>Kein Profil passt zur aktuellen Suche oder Filterauswahl.</p>
      <button type="button" id="reset-filters-btn" class="btn">Filter zurücksetzen</button>
    </div>

    <section aria-labelledby="jz-profiles-heading">
      <h2 id="jz-profiles-heading" class="visually-hidden">Alle ${counts.all} Profile der Jetztzeit</h2>
      <div class="jz-grid" data-filter-grid data-item-plural="Stimmen der Jetztzeit" data-item-of="Stimmen der Jetztzeit">
${allProfiles.map(renderProfileCard).join("\n")}
      </div>
    </section>

    <section id="jz-podcasts" class="jz-section" aria-labelledby="jz-podcasts-heading">
      <div class="jz-section__head">
        <h2 id="jz-podcasts-heading">🎧 Kuratierte Podcasts &amp; Formate (${db.podcasts_und_formate.length})</h2>
        <p>Unabhängige Audio-Räume, Radio-Sendungen und Video-Formate aus Österreich, Deutschland, der Schweiz und international.</p>
      </div>
      <div class="jz-mini-grid">
${podcastsHtml}
      </div>
    </section>

    <section id="jz-kollektive" class="jz-section" aria-labelledby="jz-kollektive-heading">
      <div class="jz-section__head">
        <h2 id="jz-kollektive-heading">🤝 Kollektive &amp; Netzwerke im DACH-Raum (${db.kollektive_und_netzwerke_dach.length})</h2>
        <p>Selbstorganisation, Bildungsarbeit, Community-Räume und Antirassismus-Initiativen in Österreich, Deutschland und der Schweiz.</p>
      </div>
      <div class="jz-mini-grid">
${collectivesHtml}
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="site-footer__inner">
      <p><strong>Black History Month – Digitale Ausstellung</strong> · Jetztzeit-Datenbank v2.0 (FSK 0 · ${counts.photos} verifizierte Wikimedia-Porträts)</p>
      <p><a href="../">Startseite</a> · <a href="../touren/">Audio-Touren</a> · <a href="../datenschutz/">Datenschutz &amp; Impressum</a></p>
    </div>
  </footer>
</body>
</html>
`;

fs.mkdirSync(path.join(REPO, "jetztzeit"), { recursive: true });
fs.writeFileSync(path.join(REPO, "jetztzeit", "index.html"), jetztzeitHtml, "utf8");
console.log("Created jetztzeit/index.html with", allProfiles.length, "profiles,", db.podcasts_und_formate.length, "podcasts,", db.kollektive_und_netzwerke_dach.length, "collectives.");

// 2. Inject 'Jetztzeit 44' nav link into ALL existing HTML pages with <nav class="site-nav">
function walkHtml(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === ".git" || e.name === ".github" || e.name === "node_modules") continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkHtml(p, out);
    else if (e.name.endsWith(".html")) out.push(p);
  }
  return out;
}

const allHtmls = walkHtml(REPO);
let navUpdated = 0;
for (const fp of allHtmls) {
  if (fp.endsWith(path.join("jetztzeit", "index.html"))) continue;
  let txt = fs.readFileSync(fp, "utf8");
  if (!txt.includes('class="site-nav"')) continue;
  if (txt.includes('site-nav__link--now')) continue;

  const relDir = path.relative(path.dirname(fp), REPO).replace(/\\/g, "/");
  const prefix = relDir ? `${relDir}/` : "";
  const linkLine = `        <a href="${prefix}jetztzeit/" class="site-nav__link site-nav__link--now">Jetztzeit <span class="site-nav__count">${counts.all}</span></a>`;

  const next = txt.replace(
    /(<a href="[^"]*gedenken\/" class="site-nav__link site-nav__link--memorial"[^>]*>Gedenken <span class="site-nav__count">30<\/span><\/a>)/,
    `$1\n${linkLine}`
  );
  if (next !== txt) {
    fs.writeFileSync(fp, next, "utf8");
    navUpdated++;
  }
}
console.log("Injected Jetztzeit nav link into", navUpdated, "HTML files.");

// 3. Also add Jetztzeit CTA button in Home hero callout (index.html)
const homePath = path.join(REPO, "index.html");
let homeTxt = fs.readFileSync(homePath, "utf8");
if (!homeTxt.includes('href="jetztzeit/" class="btn')) {
  homeTxt = homeTxt.replace(
    '<a href="ereignisse/" class="btn btn--ghost">Historische Momente (50) →</a>',
    '<a href="jetztzeit/" class="btn btn--ghost">Jetztzeit: 44 Stimmen &amp; 17 Podcasts →</a>\n          <a href="ereignisse/" class="btn btn--ghost">Historische Momente (50) →</a>'
  );
  fs.writeFileSync(homePath, homeTxt, "utf8");
  console.log("Added Jetztzeit button to index.html hero callout.");
}

// 4. Add .jz-* and .site-nav__link--now CSS to assets/style.css (idempotent)
const cssPath = path.join(REPO, "assets", "style.css");
let css = fs.readFileSync(cssPath, "utf8");
const cssMarker = "/* === JETZTZEIT BEREICH (44 Stimmen, 17 Podcasts, 7 Kollektive) === */";
if (!css.includes(cssMarker)) {
  const jzCss = `

${cssMarker}
.site-nav__link--now {
  border-color: var(--tokiwa);
}
.dates-medallion--now {
  background: var(--tokiwa);
  color: var(--washi);
  border-color: var(--kachi);
}
.jz-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 310px), 1fr));
  gap: 1.25rem;
  margin-bottom: 2.5rem;
}
.jz-card {
  display: flex;
  flex-direction: column;
  background: var(--washi-bright);
  border: 3px solid var(--kachi);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 6px 6px 0 var(--card-accent, var(--karashi));
}
.jz-card__media {
  margin: 0;
  position: relative;
  background: var(--torinoko);
  border-bottom: 2.5px solid var(--kachi);
}
.jz-card__photo {
  display: block;
  inline-size: 100%;
  block-size: 215px;
  object-fit: cover;
  object-position: center 20%;
}
.jz-card__monogram {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.9rem 1.15rem;
  background: var(--card-primary, var(--kachi));
  color: var(--washi);
  border-bottom: 2.5px solid var(--kachi);
  font-family: var(--font-display);
}
.jz-card__monogram span {
  display: inline-grid;
  place-items: center;
  inline-size: 46px;
  block-size: 46px;
  border-radius: 12px;
  background: var(--washi);
  color: var(--kachi);
  font-size: 1.15rem;
  font-weight: 900;
  border: 2px solid var(--kachi);
}
.jz-card__monogram small {
  font-size: 0.78rem;
  font-weight: 900;
  letter-spacing: 0.08em;
  padding: 0.2rem 0.55rem;
  border-radius: var(--radius-pill);
  background: rgba(253, 247, 231, 0.16);
}
.jz-card__body {
  padding: 1rem 1.05rem 1.1rem;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  flex: 1;
}
.jz-card__top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.35rem;
}
.jz-card__region {
  padding: 0.14rem 0.55rem;
  border-radius: var(--radius-pill);
  background: var(--kachi);
  color: var(--karashi);
  font-family: var(--font-display);
  font-size: 0.72rem;
  font-weight: 900;
}
.jz-card__born {
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--kachi-soft);
}
.jz-card__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.2rem;
  line-height: 1.2;
  color: var(--kachi);
}
.jz-card__role {
  margin: 0;
  font-size: 0.86rem;
  font-weight: 800;
  color: var(--bengara);
  line-height: 1.35;
}
.jz-card__summary {
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.5;
  color: var(--kachi-soft);
}
.jz-tags, .jz-plats {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}
.jz-tag {
  padding: 0.12rem 0.48rem;
  border-radius: var(--radius-pill);
  background: var(--torinoko);
  color: var(--kachi);
  font-size: 0.72rem;
  font-weight: 800;
}
.jz-plat {
  padding: 0.12rem 0.48rem;
  border-radius: 8px;
  border: 1.5px solid var(--kachi);
  background: var(--washi);
  color: var(--kachi);
  font-size: 0.72rem;
  font-weight: 800;
}
.jz-details {
  margin-top: auto;
  padding-top: 0.45rem;
  border-top: 1.5px dashed rgba(28, 36, 64, 0.2);
}
.jz-details__sum {
  cursor: pointer;
  font-family: var(--font-display);
  font-size: 0.8rem;
  font-weight: 900;
  color: var(--tokiwa);
  list-style: none;
}
.jz-details__sum::-webkit-details-marker { display: none; }
.jz-details__body {
  margin-top: 0.55rem;
  display: grid;
  gap: 0.4rem;
}
.jz-details__label {
  margin: 0.25rem 0 0;
  font-size: 0.74rem;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--kachi);
}
.jz-list, .jz-sources {
  margin: 0;
  padding-inline-start: 1.15rem;
  font-size: 0.82rem;
  line-height: 1.45;
  color: var(--kachi-soft);
}
.jz-sources a {
  color: var(--tokiwa);
  font-weight: 800;
  text-decoration: underline;
}

.jz-section {
  margin-top: 2.5rem;
  padding-top: 1.8rem;
  border-top: 3px solid var(--kachi);
}
.jz-section__head h2 {
  margin: 0 0 0.35rem;
  font-family: var(--font-display);
  font-size: clamp(1.35rem, 1.1rem + 1vw, 1.75rem);
  color: var(--kachi);
}
.jz-section__head p {
  margin: 0 0 1.2rem;
  color: var(--kachi-soft);
  max-width: 70ch;
}
.jz-mini-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
  gap: 1rem;
}
.jz-mini-card {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  padding: 1rem 1.05rem;
  background: var(--washi-bright);
  border: 2.5px solid var(--kachi);
  border-radius: 18px;
  box-shadow: 5px 5px 0 var(--karashi);
}
.jz-mini-card--col {
  box-shadow: 5px 5px 0 var(--tokiwa);
}
.jz-mini-card__top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.35rem;
}
.jz-mini-card__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.08rem;
  color: var(--kachi);
}
.jz-mini-card__hosts {
  margin: 0;
  font-size: 0.82rem;
  color: var(--bengara);
}
.jz-mini-card__focus {
  margin: 0;
  font-size: 0.86rem;
  line-height: 1.48;
  color: var(--kachi-soft);
}
.jz-mini-card__link {
  margin-top: auto;
  padding-top: 0.35rem;
  font-family: var(--font-display);
  font-size: 0.82rem;
  font-weight: 900;
  color: var(--tokiwa);
  text-decoration: underline;
}
`;
  fs.writeFileSync(cssPath, css.trimEnd() + jzCss, "utf8");
  console.log("Appended Jetztzeit CSS to assets/style.css.");
}
