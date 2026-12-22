# DESIGN.md — PeriBHM Black History Month Ausstellung (Elevated Canva-Poster Classic)

> **Single Source of Truth** für das Design-System von **`https://peribhm.github.io`** (`PeriBHM/peribhm.github.io`, Fork `tobiasjana11-bot/peribhm.github.io`).  
> Synthetisiert aus der **Canva-Ausstellungsposter-Serie** (16 live vermessene Plakate inkl. Rosa Parks 06/10, Dr. Charles R. Drew 09/10, Ida B. Wells 05/10, Angelo Soliman 10/25, Jerry Lawson 12/25, May Ayim 22/25, Mali-Reich, Haitianische Revolution, 100 Jahre BHM, Erinnern heißt Verantwortung) und dem japanischen **Wada-Sanzō-Washi-Farbkonzept** (`GUENTHER`, `ELENA`, `KAZUO`, `MARCO`).  
> *Hinweis:* Dieser Stand ersetzt den früheren Stitch-`ROUND_FOUR`-Zwischenentwurf (Serif-Display / `1px`-Hairlines / `4px`-Ecken / Soft-Shadows) vollständig durch **Elevated Canva-Poster Classic**.

---

## 1. Unantastbare Marken- & Gestaltungs-DNA

- **Ästhetik:** Würdevolle, fette, museumstaugliche **Canva-Poster-Ästhetik auf japanischem Washi-Papier** — lebendig, kontraststark, schul- und jugendtauglich (**FSK 0**), mit klaren Tuscherahmen und haptischen Offset-Schatten (*Ink-Press*).
- **Sprache:** `de-AT` (z. B. *Jänner* statt *Januar*, korrekte Genus-Form *Mentorin* für Daisy Bates; wörtliche Buch- und Quellentitel bleiben unverändert).
- **Live-Domain & QR-Architektur:**
  - Kanonische Root-Domain: **`https://peribhm.github.io`** (ausschließlich Root-Pfade in `404.html`, `robots.txt` mit `Disallow: /qr-uebersicht.html` und `Sitemap: https://peribhm.github.io/sitemap.xml`, `site.webmanifest` mit `start_url: "/"` & `scope: "/"`).
  - **61 QR-Codes gesamt:** 26 Originale in `qr/*.png` (unantastbar, `640×770` RGBA), 30 erweiterte Persönlichkeiten in `qr/erweitert/*.png` (`640×770` RGBA, Ziel-URL `https://peribhm.github.io/p/<slug>/`), 5 Spezial- & Orientierungsplakate in `qr/spezial/*.png`.
  - `qr-uebersicht.html`: A4-Druckbogen mit allen **56 + 5 = 61 QR-Codes**, `<meta name="robots" content="noindex, nofollow">`, öffentlich **nicht** verlinkt.

## 2. Kanonische Washi-Palette & WCAG-2.2-Kontraste (`:root` Single Source of Truth)

```css
:root {
  color-scheme: light;

  /* Flächen & Papier */
  --washi: #FAF7F0;           /* Torinoko-Papier — Seiten-Canvas (15,18:1 mit --ink) */
  --washi-bright: #FFFFFF;    /* Reine Galerie-Kartenfläche */
  --torinoko: #F2ECE0;        /* Warmes Recessed-Papier (Badges, Callouts, Pill-Flächen) */
  --torinoko-deep: #DDD2BC;   /* Papier-Trennlinie */

  /* Tusche & Text (alle AAA >= 7:1 auf #FAF7F0) */
  --ink: #1C1F33;             /* Kon-Iro — Haupttext, 2px-Tuscherahmen, Ink-Press-Offset */
  --ink-soft: #3B425E;        /* Sekundärtext (9,3:1 AAA auf #FAF7F0) */
  --ink-muted: #4B526E;       /* Tertiärtext, Credits, Meta-Labels (7,2:1 AAA auf #FAF7F0) */

  /* Primär- & Bereichsakzente */
  --enji: #8E2B3A;            /* Enji-Iro — Primärakzent & CTAs (7,68:1 AAA) */
  --enji-dark: #74212E;       /* Hover-Zustand für Primär-Buttons */
  --tetsu: #1B4D4F;           /* Tetsu-Nando — Sekundärakzent (8,84:1 AAA) */
  --tetsu-dark: #13393B;
  --yamabuki: #D99B26;        /* Yamabuki-Gold — Medaillon, Highlights (6,70:1 mit --ink) */
  --yamabuki-soft: #F3DFAC;   /* Zarter Highlight-Wash (ausschließlich mit --ink-Text) */
  --suo: #7A2444;             /* Suō-iro — Podcasts-Akzent (9,71:1 auf #FFFFFF) */
}
```

### Verbindliche Kontrastregeln
- **Niemals** `--yamabuki` (`#D99B26`) oder `#E5A93B` als Textfarbe auf `#FAF7F0` oder `#FFFFFF` (nur ~`2,1–2,26:1`!) — immer `#1C1F33`-Text auf Goldflächen oder als umrandeter Akzent.
- **Niemals** weißer Text auf Tour-6-Akzent `#F0936C` / `#EE7A4D` — immer `#1C1F33` (`>= 7,0:1` mit `#F0936C`).
- **56 individuelle Personenpaletten** (`--person-primary`, `--person-secondary`, `--person-accent`, `--person-ink`) und **10 dezente Bereichs-Themes** (`body[data-section]`) steuern Header-Akzentlinie, Top-Akzentbalken (`border-top: 6px`), Icon-Siegel, aktive Filter-Pills und Medaillonfarben — sie überschreiben **niemals** den kanonischen `2px solid var(--ink)`-Rahmen oder den Ink-Press-Offset-Schatten.
- **Gedenken (`/gedenken/`):** Ruhige, würdevolle Tonalität innerhalb der Washi-Ink-DNA (`var(--torinoko)`, `#2B3245`-Schieferakzent statt Lila `#F6F1FA`), gedämpfter Hover (`translateY(-2px)`).
- Rückwärtskompatible Aliase (`--kachi`, `--kachi-soft`, `--bengara`, `--bengara-dark`, `--tokiwa`, `--tokiwa-dark`, `--karashi`, `--karashi-soft`, `--washi-soft`) verweisen auf die kanonischen Tokens.

## 3. Radien, Rahmen & Ink-Press-Elevation

| Token | Wert | Einsatz |
| :--- | :--- | :--- |
| `--radius-badge` | `999px` | Pill-Badges, Chips, Filter-Pills, Buttons, Info-Pills (`.stat-chip`) |
| `--radius-tile` | `12px` | Icon-Kacheln, Symbol-Plaketten, Eingabefelder, Sub-Thumbnails |
| `--radius-card` | `16px` | Galerie-, Ereignis-, Gedenken-, Podcast-, Jetztzeit- & Journey-Karten |
| `--radius-sheet` | `22px` | Hero-Panels, Poster-Sheets, Command-Filter-Docks, Dialoge |

- **Standardrahmen:** `--border-ink: 2px solid var(--ink)`, stärker `--border-ink-strong: 2.5px solid var(--ink)`, Doppelrahmen-Bühne `--border-ink-frame: 3px solid var(--ink)` (`4px` für Porträt- & Slideshow-Doppelrahmen).
- **Ink-Press-Offset-Schatten:**
  - `--shadow-press-xs: 2px 2px 0 var(--ink)` (Badges, aktive Filter-Pills, `.story-badge`)
  - `--shadow-press-sm: 3px 3px 0 var(--ink)` (Karten, Story-Panels, `.stat-chip`/`.hero-stat`, Callouts)
  - `--shadow-press-md: 4px 4px 0 var(--ink)` (Hero-Panels, Filter-Docks, `.tour-card`, `.privacy-hero`, `.journey-strip`)
  - `--shadow-press-lg: 6px 6px 0 var(--ink)` (Hover-Lift)
  - `--shadow-press-btn: 0 3px 0 var(--ink)` / Hover `0 5px 0 var(--ink)` / Active `0 1px 0 var(--ink)`
- **Performanz:** `backdrop-filter` ausschließlich auf `.site-header` und geöffneten Modal-Dialogen (`.nav-drawer::backdrop`, `dialog.ta-popup::backdrop`). Below-the-fold-Karten nutzen `content-visibility: auto`.

## 4. Typografie (100 % lokal, CSP- & DSGVO-konform)

- **Display / UI (geometrische Sans):** `ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` (0 externe Google-Fonts-Anfragen).
- **Body:** `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`.
- **Serif (ausschließlich Blockquotes):** `Georgia, "Iowan Old Style", "Palatino Linotype", "Times New Roman", serif`.
- **Mikro-Label-Untergrenze:** **Alle** lesbaren Labels, Credits, Badges, Jahre und Hinweise sind mindestens **`0.75rem` (`12px`)**.
- **Lesbarkeits- & Zahlenregeln:** `text-wrap: balance` auf Überschriften/Kartentiteln, `text-wrap: pretty` auf Leads/Prosa, `font-variant-numeric: tabular-nums` auf KPIs, Jahreszahlen, Zählern, Timern und Quiz-Fortschritt. Zeilenlänge Fließtext `62ch–66ch`. Keine festen Höhen auf Textcontainern (`min-block-size` für WCAG 1.4.12).

## 5. Ikonische Canva-Poster-Komponenten

- **Doppelring-Medaillon (`.dates-medallion`):** Immer kreisrund (`aspect-ratio: 1 / 1; border-radius: 50%; flex-shrink: 0;`), `2.5px solid var(--ink)`, innerer Papier-Lichtring + `3px 3px 0 var(--ink)` — auch auf Mobile niemals zur Pille gequetscht.
- **56 Persönlichkeits-Symbole + 15 Bereichs-Embleme:** `viewBox="0 0 48 48"`, `stroke="var(--sym-ink, #1C1F33)"`, `stroke-width >= 2`, mit deutschen Labels (`role="img"` + `<title>` bzw. sichtbarer Beschriftung `.person-poster-symbol__caption` auf `/p/*` und `.qr-card__sym-label` auf `qr-uebersicht.html`). Plus 4 Ereignis-, 4 Gedenken- und 7 Touren-Embleme.
- **Randloses Poster-Signatur-Fußband (`.poster-footband`):** Sitzt direkt vor `</article>` im `.poster-sheet` (`padding-bottom: 0; overflow: clip;`) mit `★ <BEREICH> · BLACK HISTORY MONTH ★` in `var(--person-primary, var(--ink))`, `#FAF7F0`-Text und Sternen in `var(--person-accent, #E5A93B)`.
- **Doppelrahmen-Porträt & Slideshow (`.person-portrait`, `.bhm-slideshow__img-frame`):** `4px solid var(--person-ink)` + `10px 10px 0 var(--person-accent)` (auf `body[data-section="memorials"]` ruhiger `3px` + `7px 7px 0`), runde `44×44px` Pfeil-Buttons und `>= 44×44px` Dot-Trefferflächen.
- **4-Farben-Zeitstrahl (`.timeline-list` & `.timeline`):** Auf Desktop horizontal mit `column-gap: 0.65rem`, `hyphens: auto`, Highlight-Ring auf `.timeline-item--highlight .timeline-dot`, Primärfarbe auf jedem `4n+3`-Jahr und automatischem `3×2`-Poster-Raster ab 6 Einträgen unter `1180px`; auf Mobile vertikal.
- **Startseite (`/`):** Framed Split-Hero mit 2×2-KPI-Bento-Matrix (`.hero-stat`), 4 Hero-CTAs auf Mobile (`<= 640px`) als kompaktes `2×2`-Raster + geklemmter Intro-Text, sodass die ersten Porträts sofort sichtbar sind.
- **Command-Filter-Dock & Scroll-Fades:** `.filter-toolbar--surface` / `.worldmap-card--filter-only` mit Inline-Count, Suchbox + Clear-Button sowie rechten Scroll-Fade-Masken an `.filter-pills`, `.tl-years` und `.tl-audio__stops`.
- **Navigation-Drawer (`#nav-drawer`):** `min(392px, 84dvw, 100dvw - 24px)`, `100svh`, Live-Seiten-Peek rechts, ruhige Zeilen mit Ink-Press bei Hover und `aria-current="page"`.
- **4-Spalten-Poster-Footer (`.site-footer__grid`):** `Marke · Ausstellung · Gegenwart · Entdecken` + ruhiges `.site-footer__colophon` (ohne Link auf `qr-uebersicht.html`).
- **3D-Weltkarte (`/weltkarte/`):** Washi-Ink-Press Floating Controls, starker `:focus-visible`-Doppelring auf `.map3d-pin`, `>= 44×44px` Touch-Halos (`pointer: coarse`), `.map3d-cluster`-Badges, kompakte Kurzmarke `BHM` im Header (`<= 640px`), einzeilige Mobile-Sheet-Pfeile (`‹`/`›` `44×44px`).
- **Quiz (`/quiz/`):** `.qa-segments` Fortschrittsschiene (`tabular-nums`, aktives Segment mit Doppelring), Coursera-Optionen ohne `border-width`-Sprung, `2×2`-Perk-Pills, Themen-Filter-Chips (`.qa-topic-pills`), Ergebnis-Teilen-Button.
- **Bewegung & Transitions:** Genau **ein** globales `@view-transition`-System, `.read-progress` (`scroll(root)`) und dezentes Scroll-Entry (`view()`) strikt innerhalb `@media (prefers-reduced-motion: no-preference)` und `@supports`. Kein destruktiver `0.01ms !important`-Global-Override.

## 6. Audio-, Sicherheits- & Inhalts-Guardrails

- **Audio-Guardrail (präzisiert):** **0 Vorlese-/TTS-Buttons auf normalen Text- und Biografieseiten.** Die **7 kuratierten DE/EN-Audio-Touren (14 MP3s)** in `/touren/<id>/` bleiben **100 % aktiv** und erhalten das veredelte, klebrige 3-Zonen-Washi-Ink-Press-Dock (`.tl-audio-dock`) am unteren Rand (`inset-block-end: max(0.65rem, env(safe-area-inset-bottom))`).
- **Zero Overline-Kicker über `<h1>`:** Keine Eyebrows/Kicker über Hauptüberschriften (`<h1>`) auf sämtlichen Seiten (auch nicht auf `/jetztzeit/`, `/podcasts/` oder `qr-uebersicht.html`).
- **Zero Marcel-Maskottchen:** Tote `.marcel-*`-Styles und Widget-Reste sind entfernt. Der reale Podcast-Host **Marcel Aburakia** (*Kanackische Welle*) bleibt vollständig geschützt.
- **Strikte CYBORG-Sicherheit & CSP:**
  - `script-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none';`
  - **0 Inline-Skripte**, **0 JSON-LD**, **0 `.innerHTML`**, **0 Google Fonts / Drittanbieter-CDNs**, **0 verbotene Substrings** (auch nicht in Kommentaren!).
  - SHA-384 SRI für alle Assets, SHA-256 `security/integrity-manifest.sha256` (rekursiv inkl. `qr/erweitert/`).
  - `cyborg-guard.js` (AT/Wien-Geo-Schutz mit `sessionStorage` + `Promise.any`) und `cyborg-media.js` (Screenshot-/Rechtsklick-/Wasserzeichen-Schutz) bleiben **100 % aktiv**.
- **A4-Druck (`@media print`):** `@page { size: A4 portrait; margin: 11mm; }`. Nav, Audio-Dock, Filter, Lightbox, Buttons und Fußlinks werden ausgeblendet; **Porträts** (inkl. Bildnachweis) und **alle 61 QR-Codes** (`3`-Spalten-Raster mit gestrichelter Schnittlinie) bleiben gestochen scharf **sichtbar** (`visibility: visible !important; filter: none !important; print-color-adjust: exact !important;`).

## 7. Eingefrorene Schnittstellen-Verträge (DOM ↔ CSS)

1. **Tour-Stationen (`.tl-node__card`):** `<article class="tl-node__card">` mit den Geschwister-Buttons `button.tl-node__open` (vollständiger Button-Reset) und optional `button.tl-node__listen` (`>= 44×44px`). Fokus-Ring auf `article.tl-node__card:has(.tl-node__open:focus-visible)`.
2. **Subgrid-Kindanzahl (`4 / 4 / 3`):**
   - `.event-card` -> exakt 4 Kinder: `__media`, `__head`, `__content`, `__foot` (`grid-row: span 4`)
   - `.jz-card` -> exakt 4 Kinder: `__stage`, `__head`, `__content`, `__foot` (`grid-row: span 4`)
   - `.pod-card` -> exakt 3 Kinder: `__head`, `__content`, `__foot` (`grid-row: span 3`)
3. **Header-Teilen-Button (`.header-share-btn__label`):** SVG bleibt erhalten; auf `<= 480px` ist der Button `44×44px` mit visually-hidden `.header-share-btn__label`.
4. **Hero-Stat vs. Info-Pill:** Pfeil `::after { content: "→"; }` **ausschließlich** auf `a.hero-stat::after`. Nicht-klickbare Info-Pills nutzen `.stat-chip` ohne Pfeil.
5. **Plakat-Signatur (`.poster-footband`):** Direkt vor `</article>` in `.poster-sheet` (alle 56 Personen, 50 Momente, 30 Gedenken-Kapitel).
6. **Symbol-Beschriftung & QR-Raster:** `.person-poster-symbol-wrap` + `.person-poster-symbol__caption` auf `/p/*`; `.qr-section-title`, `.qr-grid`, `.qr-card`, `.qr-card__meta`, `.qr-card__sym`, `.qr-card__title`, `.qr-card__sym-label`, `.qr-card__links` auf `qr-uebersicht.html`.
