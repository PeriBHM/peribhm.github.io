# Black History Month – Digitale Ausstellung (`PeriBHM`)

**Live-URL:** <https://peribhm.github.io> · **Repository:** `PeriBHM/peribhm.github.io` · **Einstufung:** FSK 0 · **Sprache:** `de-AT`

Eine statische, barrierearme und datensparsame digitale Ausstellung zum **Black History Month** im Elevated Canva-Poster Classic Design-System (Washi-Palette `#FAF7F0` / `#1C1F33` / `#8E2B3A` / `#1B4D4F` / `#D99B26`, inspiriert von japanischer Farbharmonie).

## Inhalte im Überblick (v5)

- **56 Persönlichkeiten** (`/p/<slug>/`) mit Porträts, Biografien, individuellen Postern, 56 kuratierten SVG-Symbolen, Zeitstrahlen, verifizierten Zitaten & Quellen
- **50 historische Momente & Ereignisse** (`/ereignisse/`) von 1235 bis heute
- **30 Mahnmale & Gedenken** (`/gedenken/`) – sachlich, würdevoll und FSK-0-aufbereitet
- **44 Stimmen der Jetztzeit** (`/jetztzeit/`) aus Österreich, Deutschland, der Schweiz und international (inkl. **31 verifizierter Creative-Commons-Porträts**)
- **17 Podcasts & 7 DACH-Kollektive** (`/podcasts/`) – bidirektional vernetzt mit den Profilen der Jetztzeit
- **7 kuratierte Themen-Touren mit DE/EN-Audio-Guides** (`/touren/`, 14 MP3s, 68 Stationen, **56/56 Persönlichkeiten** abgedeckt)
- **Interaktive Zeitreise** (`/entdecken/`) & **3D-Relief-Weltkarte** (`/weltkarte/`, 136 Stationen)
- **Ausstellungs-Quiz** (`/quiz/`) mit 100 Fragen, Zufallsgenerator, Themen-Filtern & lokalem XP-/Rekord-Speicher
- **QR-Druckbogen** (`qr-uebersicht.html`, bewusst `noindex, nofollow` & öffentlich unverlinkt): 26 Original-Plakat-Codes (`qr/*.png`), 30 erweiterte Personen-Codes (`qr/erweitert/*.png`) & 5 Spezialposter (`qr/spezial/*.png`) = **61 QR-Codes**

## Sicherheit & Datenschutz

- Reine statische Webseite ohne Cookies, Tracker, Benutzerkonten oder Drittanbieter-Schriftarten
- Strikte Content Security Policy (`script-src 'self'`, `object-src 'none'`, `base-uri 'none'`, `form-action 'none'`), 0 Inline-Skripte
- SHA-384 Subresource Integrity (SRI) für alle Stylesheets & Skripte sowie SHA-256 Integritätsmanifest (`security/integrity-manifest.sha256`)
- Regionaler Schutz (`assets/cyborg-guard.js`) und Foto-Schutz (`assets/cyborg-media.js`), dokumentiert unter `/datenschutz/`

## Lokaler Build & Prüfung

```bash
python3 scripts/build_bhm_v3.py
python3 scripts/cyborg_monitor.py --repo-dir . --skip-live
node scripts/cyborg_verify_local.mjs
python3 scripts/zensor_engine.py
```

Alle Build-Quellen liegen portabel im Repository unter `data/` und `data/src/`.
