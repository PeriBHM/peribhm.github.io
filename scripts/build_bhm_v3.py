#!/usr/bin/env python3
"""
Generator v3 für die digitale Black-History-Month-Ausstellung:
- Startseite (index.html) mit allen 56 Persönlichkeiten (26 Plakat- + 30 Web-Persönlichkeiten),
  Live-Suche, Kategoriefiltern & direktem Einstieg zu den 20 historischen Ereignissen
- 56 Personenseiten (p/<slug>/index.html) mit 3× ausgebautem Wissen, verifizierten Zitaten,
  individuellen japanischen Farbpaletten, verknüpften Ereignissen & 4–6 geprüften Quellen
- Bereich „Historische Momente & Ereignisse“ (ereignisse/index.html + 20 Detailseiten)
- Aktualisierte manifest.json (56 Persönlichkeiten + 20 Ereignisse)
- Lässt qr/ (die 26 farbcodierten QR-Codes) 100 % unberührt!
"""

import base64
import csv
import hashlib
import html
import json
import re
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse

REPO_DIR = Path("/home/antigravity/bhm-ausstellung")
BASE_URL = "https://tobiasjana11-bot.github.io/bhm-ausstellung"

CSP_POLICY = (
    "default-src 'self'; "
    "script-src 'self'; "
    "style-src 'self' 'unsafe-inline'; "
    "img-src 'self' data:; "
    "font-src 'self'; "
    "connect-src 'self' https://get.geojs.io https://ipwho.is https://ipapi.co; "
    "object-src 'none'; "
    "base-uri 'self'; "
    "form-action 'none'; "
    "upgrade-insecure-requests"
)


def compute_sri_sha384(file_path: Path) -> str:
    """Berechnet einen Subresource-Integrity-Hash (SHA-384, Base64) für eine lokale Asset-Datei."""
    digest = hashlib.sha384(file_path.read_bytes()).digest()
    return "sha384-" + base64.b64encode(digest).decode("ascii")


def get_asset_sri() -> dict[str, str]:
    """Berechnet dynamisch aktuelle SHA-384-SRI-Hashes für alle zentralen CSS- und JS-Dateien."""
    return {
        "style": compute_sri_sha384(REPO_DIR / "assets" / "style.css"),
        "guard": compute_sri_sha384(REPO_DIR / "assets" / "cyborg-guard.js"),
        "app": compute_sri_sha384(REPO_DIR / "assets" / "app.js"),
    }

POSTERS_EXTRACTED_PATH = Path("/tmp/posters_extracted.json")
BHM_20_CSV_PATH = Path("/tmp/bhm_20.csv")
JP_PALETTES_26_PATH = Path("/tmp/bhm_26_jp_palettes.json")
EXPANDED_26_PATH = Path("/home/antigravity/peri-agents/wissenspakete/work/expanded_26.json")
NEW_30_PATH = Path("/home/antigravity/peri-agents/wissenspakete/work/new_30_people.json")
EVENTS_20_PATH = Path("/home/antigravity/peri-agents/wissenspakete/work/bhm_events_20.json")

# ---------------------------------------------------------------------------
# Feste 26 Plakat-Slugs (KRITISCH: 100 % unverändert für alle QR-Codes!)
# ---------------------------------------------------------------------------
POSTER_SLUGS = {
    "00": "rosa-parks",
    "01": "01-mansa-musa",
    "02": "02-toussaint-louverture",
    "03": "03-harriet-tubman",
    "04": "04-web-du-bois",
    "05": "05-nelson-mandela",
    "06": "06-nanny-of-the-maroons",
    "07": "07-claudia-jones",
    "08": "08-alice-ball",
    "09": "09-wangari-maathai",
    "10": "10-angelo-soliman",
    "11": "11-lonnie-johnson",
    "12": "12-jerry-lawson",
    "13": "13-marie-und-albert-brown",
    "14": "14-james-e-west",
    "15": "15-gladys-west",
    "16": "16-marian-croak",
    "17": "17-frederick-mckinley-jones",
    "18": "18-garrett-morgan",
    "19": "19-patricia-bath",
    "20": "20-sister-rosetta-tharpe",
    "21": "21-bayard-rustin",
    "22": "22-may-ayim",
    "23": "23-lewis-latimer",
    "24": "24-mary-beatrice-davidson-kenner",
    "25": "25-mark-dean",
}

POSTER_DISPLAY_NAMES = {
    "00": "Rosa Parks",
    "01": "Mansa Musa",
    "02": "Toussaint Louverture",
    "03": "Harriet Tubman",
    "04": "W. E. B. Du Bois",
    "05": "Nelson Mandela",
    "06": "Nanny of the Maroons",
    "07": "Claudia Jones",
    "08": "Alice Ball",
    "09": "Wangari Maathai",
    "10": "Angelo Soliman",
    "11": "Lonnie Johnson",
    "12": "Jerry Lawson",
    "13": "Marie Van Brittan Brown & Albert Brown",
    "14": "James E. West",
    "15": "Dr. Gladys West",
    "16": "Dr. Marian Croak",
    "17": "Frederick McKinley Jones",
    "18": "Garrett Morgan",
    "19": "Dr. Patricia Bath",
    "20": "Sister Rosetta Tharpe",
    "21": "Bayard Rustin",
    "22": "May Ayim",
    "23": "Lewis Latimer",
    "24": "Mary Beatrice Davidson Kenner",
    "25": "Mark Dean",
}

EXTRA_META_26 = {
    "00": {
        "zeitraum": "1913–2005 · Montgomery & Detroit (USA)",
        "wirkungsfeld": "Bürgerrechte, NAACP-Ermittlungsarbeit & Zivilcourage",
    },
    "21": {
        "zeitraum": "1912–1987 · Vereinigte Staaten",
        "wirkungsfeld": "Gewaltfreier Widerstand, Arbeitsrechte & Queer History",
    },
    "22": {
        "zeitraum": "1960–1996 · Hamburg, Berlin & deutschsprachiger Raum",
        "wirkungsfeld": "Lyrik, Pädagogik, Logopädie & afrodeutsche Bewegung",
    },
    "23": {
        "zeitraum": "1848–1928 · USA & Europa",
        "wirkungsfeld": "Elektrotechnik, Patentzeichnung & Stadtbeleuchtung",
    },
    "24": {
        "zeitraum": "1912–2006 · Vereinigte Staaten",
        "wirkungsfeld": "Alltagserfindungen, Hygiene & Barrierefreiheit",
    },
    "25": {
        "zeitraum": "seit 1957 · IBM & University of Tennessee (USA)",
        "wirkungsfeld": "Computerarchitektur, PC-Hardware & Halbleitertechnik",
    },
}

# 4 einheitliche, ausgewogene Kategorien für alle 56 Persönlichkeiten
PERSON_CATEGORIES = [
    ("buergerrechte", "Bürgerrechte & Widerstand"),
    ("wissenschaft", "Wissenschaft & Erfindungen"),
    ("kultur", "Literatur & Kultur"),
    ("globale-geschichte", "Globale Geschichte"),
]

PERSON_CAT_LABELS = dict(PERSON_CATEGORIES)

POSTER_CATEGORY_MAP = {
    "00": "buergerrechte",
    "01": "globale-geschichte",
    "02": "globale-geschichte",
    "03": "buergerrechte",
    "04": "buergerrechte",
    "05": "globale-geschichte",
    "06": "globale-geschichte",
    "07": "buergerrechte",
    "08": "wissenschaft",
    "09": "globale-geschichte",
    "10": "globale-geschichte",
    "11": "wissenschaft",
    "12": "wissenschaft",
    "13": "wissenschaft",
    "14": "wissenschaft",
    "15": "wissenschaft",
    "16": "wissenschaft",
    "17": "wissenschaft",
    "18": "wissenschaft",
    "19": "wissenschaft",
    "20": "kultur",
    "21": "buergerrechte",
    "22": "kultur",
    "23": "wissenschaft",
    "24": "wissenschaft",
    "25": "wissenschaft",
}

NEW30_CATEGORY_MAP = {
    "Widerstand & Bürgerrechte": "buergerrechte",
    "Wissenschaft & Forschung": "wissenschaft",
    "Literatur, Kultur & Kunst": "kultur",
    "Antikolonialismus & Globale Geschichte": "globale-geschichte",
}

# Harmonische japanische Kategorie-Paletten (WCAG AA/AAA >= 6,5:1 auf #FDF7E7)
CATEGORY_PALETTES = {
    "buergerrechte": {
        "primary": "#8F2D36",    # Enji-iro (Karminrot)
        "secondary": "#1F4A5C",  # Aiiro (Nachtindigo)
        "accent": "#E5A93B",     # Karashi-iro (Senfgold)
        "ink": "#1C2440",
    },
    "wissenschaft": {
        "primary": "#1E5650",    # Tokiwa-iro (Tannengrün)
        "secondary": "#1E3A68",  # Ruri-kon (Lapislazuli)
        "accent": "#E5B543",     # Yamabuki (Goldgelb)
        "ink": "#162636",
    },
    "kultur": {
        "primary": "#5B2C6F",    # Edo-murasaki (Violett)
        "secondary": "#9A3248",  # Suō-iro (Karmesin)
        "accent": "#E8B23B",     # Kihada (Warmgold)
        "ink": "#24182D",
    },
    "globale-geschichte": {
        "primary": "#7A5210",    # Kogane-cha (Königsgold-Ocker)
        "secondary": "#215B3E",  # Matsu-ba (Kieferngrün)
        "accent": "#E5A93B",     # Karashi-iro
        "ink": "#1F1E18",
    },
}

# 4 Ereignis-Kategorien
EVENT_CATEGORIES = [
    ("widerstand", "Widerstand & Befreiung"),
    ("buergerrechte", "Bürgerrechte & Gesetzgebung"),
    ("kultur", "Kultur, Wissen & Identität"),
    ("solidaritaet", "Globale Solidarität & Dekolonisierung"),
]

EVENT_CAT_BY_LABEL = {label: cid for cid, label in EVENT_CATEGORIES}

EVENT_CATEGORY_PALETTES = {
    "widerstand": {
        "primary": "#8F2D36",
        "secondary": "#1B3B4B",
        "accent": "#E6B83C",
        "ink": "#1C2440",
    },
    "buergerrechte": {
        "primary": "#1E466E",
        "secondary": "#8C4130",
        "accent": "#E5B742",
        "ink": "#172236",
    },
    "kultur": {
        "primary": "#5B2C6F",
        "secondary": "#7A5210",
        "accent": "#E8B23B",
        "ink": "#24182D",
    },
    "solidaritaet": {
        "primary": "#1E563B",
        "secondary": "#1E2E58",
        "accent": "#E8AE33",
        "ink": "#172620",
    },
}


# ---------------------------------------------------------------------------
# INFO-SPRACHE: Typografie- & Textnormalisierung (ohne Quellen-URLs zu ändern)
# ---------------------------------------------------------------------------
def clean_text(text: str) -> str:
    """Normalisiert deutsche Typografie: Leerzeichen, Auslassungen, Gedankenstriche, Anführungszeichen."""
    if not text:
        return ""
    s = text.strip()
    # Mehrfache Leerzeichen innerhalb einer Zeile glätten (Zeilenumbrüche erhalten)
    s = re.sub(r"[ \t]{2,}", " ", s)
    # Typografische Auslassungspunkte
    s = s.replace(" ... ", " … ").replace("...", "…")
    # Gedankenstriche mit Leerzeichen
    s = re.sub(r" - ", " – ", s)
    # Jahreszahlen-Spannen ohne Leerzeichen (DIN 5008 / Duden Bis-Strich, z. B. 1913 – 2005 -> 1913–2005)
    s = re.sub(r"\b(\d{4})\s*[–-]\s*(\d{4})\b", r"\1–\2", s)
    # Gerade doppelte Anführungszeichen -> deutsche typografische „…“
    s = re.sub(r'"([^"]+)"', r"„\1“", s)
    # Apostrophe in engl./frz. Wörtern (I'm, don't, people's, n'a, l'arbre, Women's, Parks')
    s = re.sub(r"(?<=[A-Za-zÄÖÜäöüß])'(?=[A-Za-zÄÖÜäöüß])", "’", s)
    s = re.sub(r"(?<=[sS])'(?=\s|$|[.,;:!?])", "’", s)
    # Gerade einfache Anführungszeichen um Phrasen -> deutsche ‚…‘
    s = re.sub(r"(?<!\w)'([^']+)'", r"‚\1‘", s)
    # Leerzeichen vor Satzzeichen entfernen (außer vor …)
    s = re.sub(r"\s+([,.;:!?])", r"\1", s)
    return s


def clean_subtitle(text: str) -> str:
    s = clean_text(text)
    # Im Untertitel alleinstehende einfache Anführungszeichen in doppelte wandeln
    s = re.sub(r"‚([^‘]+)‘", r"„\1“", s)
    return s


def render_inline_html(text: str) -> str:
    """Escaped HTML sicher und wandelt Markdown-Kursiv (*Begriff*) in <em> um, ohne Gender-Sternchen (Aktivist*innen) zu verändern."""
    cleaned = clean_text(text)
    escaped = html.escape(cleaned)
    # Nur gepaarte *…*, bei denen vor dem ersten * kein Buchstabe steht (schützt Aktivist*innen!)
    return re.sub(r"(?<!\w)\*([^*]+?)\*(?!\w)", r"<em>\1</em>", escaped)


def render_paragraphs(content) -> str:
    """Wandelt String (mit \n\n) oder Liste von Absätzen in saubere <p>-Elemente um."""
    if isinstance(content, list):
        paras = [p.strip() for p in content if isinstance(p, str) and p.strip()]
    else:
        raw = (content or "").strip()
        paras = [p.strip() for p in re.split(r"\n\s*\n", raw) if p.strip()]
    return "\n".join(f"          <p>{render_inline_html(p)}</p>" for p in paras)


def extract_domain(url: str) -> str:
    try:
        host = urlparse(url).netloc.lower()
        return host[4:] if host.startswith("www.") else host
    except Exception:
        return ""


def format_medallion_dates(dates_str: str) -> str:
    """Formatiert Lebensdaten kompakt zweizeilig für das runde Medaillon."""
    s = clean_text(dates_str).replace(" · ", " ")
    if "†" in s:
        left, right = s.split("†", 1)
        return f"{html.escape(left.strip())}<br>† {html.escape(right.strip())}"
    parts = s.split()
    if len(parts) >= 3:
        return f"{html.escape(' '.join(parts[:2]))}<br>{html.escape(' '.join(parts[2:]))}"
    return html.escape(s)


def format_event_medallion(period_str: str) -> str:
    """Formatiert Ereignis-Zeiträume harmonisch für das kreisrunde Poster-Medaillon."""
    s = clean_text(period_str)
    if " / " in s:
        left, right = s.split(" / ", 1)
        return f"{html.escape(left.strip())}<br>/ {html.escape(right.strip())}"
    if " " in s:
        parts = s.split()
        if len(parts) == 2:
            return f"{html.escape(parts[0])}<br>{html.escape(parts[1])}"
        mid = len(parts) // 2
        return f"{html.escape(' '.join(parts[:mid]))}<br>{html.escape(' '.join(parts[mid:]))}"
    if "–" in s:
        left, right = s.split("–", 1)
        return f"{html.escape(left.strip())}–<br>{html.escape(right.strip())}"
    return html.escape(s)


def format_card_dates(dates_str: str) -> str:
    """Kompakte, einheitliche Datumszeile für die Startseiten-Kacheln."""
    s = clean_text(dates_str)
    s = s.replace(" · ", " · ")
    if "†" in s and "·" not in s:
        s = re.sub(r"\s*†\s*", " · † ", s)
    return s


# ---------------------------------------------------------------------------
# Daten laden & zusammenführen (56 Persönlichkeiten + 20 Ereignisse)
# ---------------------------------------------------------------------------
def load_all_data():
    posters = json.loads(POSTERS_EXTRACTED_PATH.read_text(encoding="utf-8"))
    exp26 = json.loads(EXPANDED_26_PATH.read_text(encoding="utf-8"))
    new30 = json.loads(NEW_30_PATH.read_text(encoding="utf-8"))
    events20_raw = json.loads(EVENTS_20_PATH.read_text(encoding="utf-8"))
    palettes26 = json.loads(JP_PALETTES_26_PATH.read_text(encoding="utf-8"))

    csv_by_num = {}
    if BHM_20_CSV_PATH.exists():
        with BHM_20_CSV_PATH.open(encoding="utf-8-sig") as f:
            for row in csv.DictReader(f):
                num = row["Nummer"].split("/")[0].strip().zfill(2)
                csv_by_num[num] = row

    people = []

    # 1) Die 26 Plakat-Persönlichkeiten (mit unveränderten Slugs & individuellen japanischen Paletten)
    ordered_keys = ["00"] + [f"{i:02d}" for i in range(1, 26)]
    for num in ordered_keys:
        ex = posters[num]
        e26 = exp26[num]
        pal = palettes26[num]
        slug = POSTER_SLUGS[num]
        assert slug == e26["slug"], f"Slug mismatch for {num}: {slug} vs {e26['slug']}"

        cat_id = POSTER_CATEGORY_MAP[num]
        cat_label = PERSON_CAT_LABELS[cat_id]
        if num in csv_by_num:
            zeitraum = clean_text(csv_by_num[num]["Zeitraum_und_Ort"])
            wirkungsfeld = clean_text(csv_by_num[num]["Wirkungsfeld"])
        else:
            zeitraum = clean_text(EXTRA_META_26[num]["zeitraum"])
            wirkungsfeld = clean_text(EXTRA_META_26[num]["wirkungsfeld"])

        people.append({
            "slug": slug,
            "name": POSTER_DISPLAY_NAMES[num],
            "is_poster": True,
            "poster_num": num,
            "url": f"{BASE_URL}/p/{slug}/",
            "portrait_rel": f"assets/portraits/{slug}.jpg",
            "qr_url": f"{BASE_URL}/qr/{slug}.png",
            "dates": clean_text(ex["dates"]),
            "subtitle": clean_subtitle(ex["subtitle"]),
            "cat_id": cat_id,
            "cat_label": cat_label,
            "zeitraum": zeitraum,
            "wirkungsfeld": wirkungsfeld,
            "leben": clean_text(ex["leben"]),
            "leistung": clean_text(ex["leistung"]),
            "wusstest": clean_text(ex["wusstest"]),
            "expanded_bio": e26["expanded_bio"],
            "expanded_facts": [clean_text(x) for x in e26["expanded_facts"]],
            "timeline": [[clean_text(y), clean_text(d)] for y, d in e26["expanded_timeline"]],
            "historical_context": clean_text(e26["historical_context"]),
            "legacy_impact": clean_text(e26["legacy_impact"]),
            "reflection": clean_text(e26["reflection"]),
            "related_events": list(e26.get("related_events", [])),
            "verified_quote": {
                "text": clean_text(e26["verified_quote"]["text"]),
                "attribution": clean_text(e26["verified_quote"]["attribution"]),
                "source_url": e26["verified_quote"]["source_url"].strip(),
            },
            "sources": [[clean_text(t), u.strip(), clean_text(c)] for t, u, c in e26["sources"]],
            "palette": {
                "primary": pal["primary"],
                "secondary": pal["secondary"],
                "accent": pal["accent"],
                "ink": pal["ink"],
            },
        })

    # 2) Die 30 neuen Web-Persönlichkeiten
    for p in new30:
        slug = p["slug"].strip()
        cat_id = NEW30_CATEGORY_MAP[p["category"]]
        cat_label = PERSON_CAT_LABELS[cat_id]
        pal = CATEGORY_PALETTES[cat_id]

        people.append({
            "slug": slug,
            "name": clean_text(p["name"]),
            "is_poster": False,
            "poster_num": None,
            "url": f"{BASE_URL}/p/{slug}/",
            "portrait_rel": f"assets/portraits/{slug}.jpg",
            "qr_url": None,
            "dates": clean_text(p["dates"]),
            "subtitle": clean_subtitle(p["subtitle"]),
            "cat_id": cat_id,
            "cat_label": cat_label,
            "zeitraum": clean_text(p["zeitraum"]),
            "wirkungsfeld": clean_text(p["wirkungsfeld"]),
            "leben": clean_text(p["leben"]),
            "leistung": clean_text(p["leistung"]),
            "wusstest": clean_text(p["wusstest"]),
            "expanded_bio": p["expanded_bio"],
            "expanded_facts": [clean_text(x) for x in p["expanded_facts"]],
            "timeline": [[clean_text(y), clean_text(d)] for y, d in p["timeline"]],
            "historical_context": clean_text(p["historical_context"]),
            "legacy_impact": clean_text(p["legacy_impact"]),
            "reflection": clean_text(p["reflection"]),
            "related_events": list(p.get("related_events", [])),
            "verified_quote": {
                "text": clean_text(p["verified_quote"]["text"]),
                "attribution": clean_text(p["verified_quote"]["attribution"]),
                "source_url": p["verified_quote"]["source_url"].strip(),
            },
            "sources": [[clean_text(t), u.strip(), clean_text(c)] for t, u, c in p["sources"]],
            "palette": pal,
        })

    people_by_slug = {p["slug"]: p for p in people}

    # 3) Die 20 historischen Ereignisse (chronologisch nach sort_year)
    events = []
    for e in sorted(events20_raw, key=lambda x: (x["sort_year"], x["slug"])):
        slug = e["slug"].strip()
        cat_label = clean_text(e["category"])
        cat_id = EVENT_CAT_BY_LABEL[cat_label]
        pal = EVENT_CATEGORY_PALETTES[cat_id]

        # Nur existierende Slugs aus unseren 56 Persönlichkeiten zulassen!
        valid_related_people = []
        for ps in e.get("related_people", []):
            if ps in people_by_slug and ps not in valid_related_people:
                valid_related_people.append(ps)

        events.append({
            "slug": slug,
            "title": clean_text(e["title"]),
            "url": f"{BASE_URL}/ereignisse/{slug}/",
            "period": clean_text(e["period"]),
            "sort_year": int(e["sort_year"]),
            "location": clean_text(e["location"]),
            "cat_id": cat_id,
            "cat_label": cat_label,
            "summary": clean_text(e["summary"]),
            "narrative": e["narrative"],
            "key_facts": [clean_text(x) for x in e["key_facts"]],
            "timeline": [[clean_text(y), clean_text(d)] for y, d in e["timeline"]],
            "related_people": valid_related_people,
            "impact": clean_text(e["impact"]),
            "reflection": clean_text(e["reflection"]),
            "verified_quote": {
                "text": clean_text(e["verified_quote"]["text"]),
                "attribution": clean_text(e["verified_quote"]["attribution"]),
                "source_url": e["verified_quote"]["source_url"].strip(),
            },
            "sources": [[clean_text(t), u.strip(), clean_text(c)] for t, u, c in e["sources"]],
            "palette": pal,
        })

    events_by_slug = {e["slug"]: e for e in events}

    # Auch related_events bei allen 56 Personen gegen existierende 20 Event-Slugs absichern
    # sowie jede Verknüpfung Event -> Person bidirektional auf Person -> Event spiegeln
    for p in people:
        seen = []
        for es in p["related_events"]:
            if es in events_by_slug and es not in seen:
                seen.append(es)
        p["related_events"] = seen

    for ev in events:
        for ps in ev["related_people"]:
            if ev["slug"] not in people_by_slug[ps]["related_events"]:
                people_by_slug[ps]["related_events"].append(ev["slug"])

    # Verknüpfte Ereignisse je Person chronologisch nach sort_year ordnen
    for p in people:
        p["related_events"].sort(key=lambda es: (events_by_slug[es]["sort_year"], es))

    return people, people_by_slug, events, events_by_slug


# ---------------------------------------------------------------------------
# Gemeinsame Layout-Komponenten
# ---------------------------------------------------------------------------
def render_head(
    title: str,
    description: str,
    asset_prefix: str,
    canonical_url: str,
    og_type: str = "website",
    og_image: str | None = None,
    sri: dict[str, str] | None = None,
    privacy_mode: bool = False,
) -> str:
    esc = html.escape
    hashes = sri if sri is not None else get_asset_sri()
    og_image_tag = (
        f'\n  <meta property="og:image" content="{esc(og_image)}">'
        if og_image
        else ""
    )
    privacy_href = f"{asset_prefix}datenschutz/"
    mode_attr = ' data-cyborg-mode="privacy"' if privacy_mode else ""
    return f"""<!DOCTYPE html>
<html lang="de-AT">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="{CSP_POLICY}">
  <meta name="referrer" content="no-referrer">
  <title>{esc(title)}</title>
  <meta name="description" content="{esc(description)}">
  <meta name="theme-color" content="#FDF7E7">
  <link rel="icon" type="image/svg+xml" href="{asset_prefix}assets/favicon.svg">
  <link rel="canonical" href="{esc(canonical_url)}">
  <meta property="og:type" content="{esc(og_type)}">
  <meta property="og:locale" content="de_AT">
  <meta property="og:site_name" content="Black History Month – Digitale Ausstellung">
  <meta property="og:title" content="{esc(title)}">
  <meta property="og:description" content="{esc(description)}">
  <meta property="og:url" content="{esc(canonical_url)}">{og_image_tag}
  <link rel="stylesheet" href="{asset_prefix}assets/style.css" integrity="{hashes['style']}" crossorigin="anonymous">
  <script src="{asset_prefix}assets/cyborg-guard.js" integrity="{hashes['guard']}" crossorigin="anonymous" data-privacy-href="{privacy_href}"{mode_attr}></script>
  <script defer src="{asset_prefix}assets/app.js" integrity="{hashes['app']}" crossorigin="anonymous"></script>
</head>"""


def render_header(
    root_prefix: str,
    active_section: str,
    people_count: int,
    events_count: int,
    narrow: bool = False,
    show_detail_actions: bool = False,
) -> str:
    inner_cls = "site-header__inner site-header__inner--narrow" if narrow else "site-header__inner"
    people_href = root_prefix if root_prefix else "./"
    events_href = f"{root_prefix}ereignisse/"
    people_current = ' aria-current="page"' if active_section == "people" else ""
    events_current = ' aria-current="page"' if active_section == "events" else ""

    actions_html = ""
    if show_detail_actions:
        actions_html = """      <div class="header-actions">
        <button type="button" id="read-aloud-btn" class="btn btn--primary" aria-pressed="false">Vorlesen</button>
        <button type="button" id="share-btn" class="btn btn--ghost">Teilen</button>
      </div>"""

    return f"""  <header class="site-header">
    <div class="{inner_cls}">
      <a href="{people_href}" class="brand-link">
        <span class="brand-mark" aria-hidden="true"></span>
        <span>BLACK HISTORY MONTH</span>
      </a>
      <nav class="site-nav" aria-label="Hauptnavigation">
        <a href="{people_href}" class="site-nav__link"{people_current}>Persönlichkeiten <span class="site-nav__count">{people_count}</span></a>
        <a href="{events_href}" class="site-nav__link"{events_current}>Historische Momente <span class="site-nav__count">{events_count}</span></a>
      </nav>
{actions_html}
    </div>
  </header>"""


def render_footer(root_prefix: str, people_count: int, events_count: int, narrow: bool = False) -> str:
    inner_cls = "site-footer__inner site-footer__inner--narrow" if narrow else "site-footer__inner"
    people_href = root_prefix if root_prefix else "./"
    events_href = f"{root_prefix}ereignisse/"
    privacy_href = f"{root_prefix}datenschutz/"
    return f"""  <footer class="site-footer">
    <div class="{inner_cls}">
      <span class="site-footer__brand">★ BLACK HISTORY MONTH · DIGITALE AUSSTELLUNG ★</span>
      <span class="site-footer__links">
        <a href="{people_href}">Persönlichkeiten ({people_count})</a>
        <a href="{events_href}">Historische Momente ({events_count})</a>
        <a href="{privacy_href}">Datenschutz &amp; Sicherheit</a>
      </span>
    </div>
  </footer>"""


def render_quote_block(quote: dict) -> str:
    esc = html.escape
    url = quote["source_url"]
    domain = extract_domain(url) or "Quelle"
    text_html = render_inline_html(quote["text"])
    attr_html = render_inline_html(quote["attribution"])
    return f"""          <figure class="quote-figure">
            <blockquote cite="{esc(url)}">
              <p>„{text_html}“</p>
            </blockquote>
            <figcaption>— {attr_html} · <cite><a href="{esc(url)}" target="_blank" rel="noopener noreferrer">{esc(domain)} ↗</a></cite></figcaption>
          </figure>"""


def render_sources_list(sources: list) -> str:
    esc = html.escape
    items = []
    for title, url, category in sources:
        domain = extract_domain(url)
        domain_span = f'<span class="source-domain">{esc(domain)}</span>' if domain else ""
        items.append(f"""              <li>
                <a href="{esc(url)}" target="_blank" rel="noopener noreferrer">
                  <span class="source-link__meta">
                    <span class="source-link__title">{esc(title)}</span>
                    <span class="source-link__tags">
                      <span class="source-badge">{esc(category)}</span>
                      {domain_span}
                    </span>
                  </span>
                  <span class="source-link__arrow" aria-hidden="true">↗</span>
                </a>
              </li>""")
    return "\n".join(items)


def render_timeline_items(timeline: list, highlight_idx: int = 2) -> str:
    items = []
    for idx, (year, desc) in enumerate(timeline):
        hl = " timeline-item--highlight" if idx == highlight_idx else ""
        dt_attr = f' datetime="{html.escape(year)}"' if re.fullmatch(r"\d{4}", year) else ""
        items.append(f"""          <li class="timeline-item{hl}">
            <time class="timeline-year"{dt_attr}>{html.escape(year)}</time>
            <span class="timeline-dot-track" aria-hidden="true"><span class="timeline-dot"></span></span>
            <span class="timeline-desc">{render_inline_html(desc)}</span>
          </li>""")
    return "\n".join(items)


# ---------------------------------------------------------------------------
# 1. Startseite (index.html) – 56 Mini-Poster-Kacheln + Einstieg zu 20 Ereignissen
# ---------------------------------------------------------------------------
def render_index_page(people: list, events: list) -> str:
    esc = html.escape
    n_people = len(people)
    n_events = len(events)

    # Kategorie-Zähler
    cat_counts = {cid: 0 for cid, _ in PERSON_CATEGORIES}
    for p in people:
        cat_counts[p["cat_id"]] += 1

    pills_html = [
        f'        <button type="button" class="filter-pill" data-filter="alle" aria-pressed="true">Alle ({n_people})</button>'
    ]
    for cid, clabel in PERSON_CATEGORIES:
        pills_html.append(
            f'        <button type="button" class="filter-pill" data-filter="{esc(cid)}" aria-pressed="false">{esc(clabel)} ({cat_counts[cid]})</button>'
        )

    cards = []
    for idx, p in enumerate(people):
        search_blob = " ".join([
            p["name"], p["subtitle"], p["cat_label"],
            p["wirkungsfeld"], p["zeitraum"], p["dates"],
            p["leben"], p["leistung"],
        ])
        img_loading = 'fetchpriority="high"' if idx < 4 else 'loading="lazy"'
        pal = p["palette"]
        card_style = (
            f'--card-primary: {pal["primary"]}; '
            f'--card-secondary: {pal["secondary"]}; '
            f'--card-accent: {pal["accent"]}; '
            f'--card-ink: {pal["ink"]};'
        )
        card_dates = format_card_dates(p["dates"])
        cards.append(f"""      <article class="card" data-filter-item data-category="{esc(p['cat_id'])}" data-search="{esc(search_blob)}" style="{card_style}">
        <img src="{esc(p['portrait_rel'])}" alt="Porträt von {esc(p['name'])}" width="454" height="701" {img_loading} decoding="async">
        <div class="card__body">
          <p class="card__dates">{esc(card_dates)}</p>
          <h3><a href="p/{esc(p['slug'])}/" class="card-link">{esc(p['name'])}</a></h3>
          <p class="card__sub">{esc(p['subtitle'])}</p>
        </div>
      </article>""")

    # Kompakte Vorschau von 4 Schlüsselereignissen aus 4 verschiedenen Epochen
    teaser_slugs = [
        "mali-reich-und-timbuktu",
        "haitianische-revolution",
        "entstehung-black-history-month",
        "march-on-washington",
    ]
    events_by_slug = {e["slug"]: e for e in events}
    teaser_cards = []
    for es in teaser_slugs:
        if es not in events_by_slug:
            continue
        ev = events_by_slug[es]
        pal = ev["palette"]
        ev_style = (
            f'--card-primary: {pal["primary"]}; '
            f'--card-secondary: {pal["secondary"]}; '
            f'--card-accent: {pal["accent"]}; '
            f'--card-ink: {pal["ink"]};'
        )
        teaser_cards.append(f"""        <article class="event-card" style="{ev_style}">
          <div class="event-card__top">
            <span class="event-card__period">{esc(ev['period'])}</span>
            <span class="event-card__cat">{esc(ev['cat_label'])}</span>
          </div>
          <h3><a href="ereignisse/{esc(ev['slug'])}/" class="card-link">{esc(ev['title'])}</a></h3>
          <p class="event-card__location">{esc(ev['location'])}</p>
          <p class="event-card__summary">{esc(ev['summary'])}</p>
        </article>""")

    head = render_head(
        title="Black History Month – 56 Persönlichkeiten & 20 historische Momente",
        description="Informationen zum Black History Month, Porträts von 56 bedeutenden Schwarzen Persönlichkeiten sowie 20 zentrale historische Momente & Ereignisse mit geprüften Quellen.",
        asset_prefix="",
        canonical_url=f"{BASE_URL}/",
        og_type="website",
        og_image=f"{BASE_URL}/assets/portraits/rosa-parks.jpg",
    )
    header = render_header("", "people", n_people, n_events, narrow=False, show_detail_actions=False)
    footer = render_footer("", n_people, n_events, narrow=False)

    return f"""{head}
<body>
  <a href="#main-content" class="skip-link">Zum Hauptinhalt springen</a>

{header}

  <main class="main--wide">
    <section class="home-hero">
      <div class="home-hero__main">
        <p class="kicker kicker--bengara">Black History Month · Digitale Ausstellung</p>
        <h1 id="main-content" tabindex="-1">Schwarze Geschichte, Persönlichkeiten &amp; Wendepunkte</h1>
        <p class="home-hero__lead">
          Der Black History Month macht weltweit die Geschichte, Errungenschaften und Perspektiven Schwarzer Menschen sichtbar –
          darunter Pionier:innen aus Wissenschaft, Bürgerrechtsbewegung, Literatur, Kunst und globaler Befreiungsgeschichte, deren
          Beiträge lange übersehen wurden. Unten findest du {n_people} bedeutende Schwarze Persönlichkeiten zum Entdecken sowie
          einen eigenen Bereich zu {n_events} zentralen historischen Momenten und Ereignissen – jeweils mit vertieften Biografien,
          Zeitstrahlen und geprüften Quellen.
        </p>
      </div>
      <a href="ereignisse/" class="home-hero__medallion" aria-label="Zu den {n_events} historischen Momenten und Ereignissen">
        <strong>{n_events}</strong>
        <span>Historische<br>Momente</span>
      </a>
      <div class="hero-callout">
        <p class="hero-callout__text">
          <strong>Neu entdecken:</strong> Von Timbuktu (1235) über die Haitianische Revolution bis zur modernen Bürgerrechts- und afrodeutschen Bewegung – alle {n_events} historischen Momente im Überblick.
        </p>
        <a href="ereignisse/" class="btn btn--primary">Historische Momente ({n_events}) →</a>
      </div>
    </section>

    <section class="filter-toolbar" aria-label="Persönlichkeiten durchsuchen und filtern">
      <search>
        <label for="search-input" class="visually-hidden">Persönlichkeit, Erfindung, Epoche oder Thema suchen</label>
        <div class="search-box">
          <span aria-hidden="true">⌕</span>
          <input type="search" id="search-input" placeholder="Nach Name, Erfindung, Epoche oder Stichwort suchen (z. B. GPS, Bürgerrechte, Musik, Wien) …">
        </div>
      </search>
      <div class="filter-pills" role="group" aria-label="Nach Themenbereich filtern">
{chr(10).join(pills_html)}
      </div>
    </section>

    <p id="results-status" class="results-status" aria-live="polite">Alle {n_people} Persönlichkeiten im Überblick</p>

    <div id="empty-state" class="empty-state" hidden>
      <p>Keine Persönlichkeit passt zur aktuellen Suche oder Filterauswahl.</p>
      <button type="button" id="reset-filters-btn" class="btn">Filter zurücksetzen</button>
    </div>

    <section aria-labelledby="people-grid-heading">
      <h2 id="people-grid-heading" class="visually-hidden">Alle {n_people} Persönlichkeiten des Black History Month</h2>
      <div class="card-grid" data-filter-grid data-item-plural="Persönlichkeiten" data-item-of="Persönlichkeiten">
{chr(10).join(cards)}
      </div>
    </section>

    <section class="events-teaser" aria-labelledby="events-teaser-heading">
      <div class="events-teaser__head">
        <div>
          <p class="kicker">Historischer Überblick · 1235 bis heute</p>
          <h2 id="events-teaser-heading">Historische Momente &amp; Ereignisse</h2>
        </div>
        <a href="ereignisse/" class="btn btn--primary">Alle {n_events} Ereignisse entdecken →</a>
      </div>
      <div class="events-grid events-grid--teaser">
{chr(10).join(teaser_cards)}
      </div>
    </section>
  </main>

{footer}
</body>
</html>
"""


# ---------------------------------------------------------------------------
# 2. Personenseiten (56 Seiten unter p/<slug>/index.html) – Exakte Poster-Anatomie
# ---------------------------------------------------------------------------
def render_person_page(p: dict, prev_p: dict, next_p: dict, events_by_slug: dict, n_people: int, n_events: int) -> str:
    esc = html.escape
    pal = p["palette"]
    body_style = (
        f"--person-primary: {pal['primary']}; "
        f"--person-secondary: {pal['secondary']}; "
        f"--person-accent: {pal['accent']}; "
        f"--person-ink: {pal['ink']};"
    )

    medallion_html = format_medallion_dates(p["dates"])
    quote_html = render_quote_block(p["verified_quote"])
    bio_html = render_paragraphs(p["expanded_bio"])
    tl_html = render_timeline_items(p["timeline"], highlight_idx=min(2, len(p["timeline"]) - 1))
    facts_html = "\n".join(f"          <li>{render_inline_html(f)}</li>" for f in p["expanded_facts"])
    sources_html = render_sources_list(p["sources"])

    # Verknüpfte historische Ereignisse
    related_events_html = ""
    if p["related_events"]:
        ev_chips = []
        for es in p["related_events"]:
            ev = events_by_slug[es]
            ev_chips.append(f"""          <li>
            <a href="../../ereignisse/{esc(ev['slug'])}/" class="related-event-chip">
              <span class="related-event-chip__period">{esc(ev['period'])}</span>
              <span class="related-event-chip__title">{esc(ev['title'])}</span>
            </a>
          </li>""")
        related_events_html = f"""
      <section class="related-section" aria-labelledby="sec-related-events">
        <h2 id="sec-related-events" class="poster-section-heading">Verknüpfte historische Momente &amp; Ereignisse</h2>
        <ul class="related-events-list" role="list">
{chr(10).join(ev_chips)}
        </ul>
      </section>"""

    head = render_head(
        title=f"{p['name']} – Black History Month",
        description=f"{p['name']}: {p['subtitle']}. Porträt, vertiefte Biografie, Zeitstrahl, Fakten und geprüfte Quellen zum Black History Month.",
        asset_prefix="../../",
        canonical_url=p["url"],
        og_type="article",
        og_image=f"{BASE_URL}/{p['portrait_rel']}",
    )
    header = render_header("../../", "people", n_people, n_events, narrow=True, show_detail_actions=True)
    footer = render_footer("../../", n_people, n_events, narrow=True)

    return f"""{head}
<body class="poster-page" style="{body_style}">
  <a href="#main-content" class="skip-link">Zum Hauptinhalt springen</a>

{header}

  <main id="person-content">
    <article class="poster-sheet">
      <header class="poster-header">
        <div class="poster-header__main">
          <p class="kicker">{esc(p['cat_label'])}</p>
          <h1 id="main-content" tabindex="-1" class="poster-title">{esc(p['name'])}</h1>
          <p class="person-subtitle">{esc(p['subtitle'])}</p>
          <div class="meta-row">
            <span class="meta-chip">{esc(p['zeitraum'])}</span>
            <span class="meta-chip">{esc(p['wirkungsfeld'])}</span>
          </div>
        </div>
        <div class="dates-medallion" aria-label="Lebensdaten oder Meilenstein: {esc(p['dates'])}">
          {medallion_html}
        </div>
      </header>

      <section class="poster-stage" aria-label="Porträt, Zitat und Kurzüberblick">
        <div class="poster-left">
          <figure class="person-portrait">
            <img src="../../assets/portraits/{esc(p['slug'])}.jpg" alt="Porträt von {esc(p['name'])}" width="454" height="701" fetchpriority="high" decoding="async">
          </figure>
{quote_html}
        </div>

        <div class="story-stack">
          <section class="story-panel story-panel--primary" aria-labelledby="sec-leben">
            <h2 id="sec-leben" class="story-badge">Leben</h2>
            <p>{render_inline_html(p['leben'])}</p>
          </section>

          <section class="story-panel story-panel--secondary" aria-labelledby="sec-leistung">
            <h2 id="sec-leistung" class="story-badge">Außergewöhnliche Leistung</h2>
            <p>{render_inline_html(p['leistung'])}</p>
          </section>

          <section class="story-panel story-panel--primary" aria-labelledby="sec-wusstest">
            <h2 id="sec-wusstest" class="story-badge">Wusstest du?</h2>
            <p>{render_inline_html(p['wusstest'])}</p>
          </section>
        </div>
      </section>

      <section class="timeline-section" aria-labelledby="timeline-heading">
        <h2 id="timeline-heading" class="poster-section-heading">Meilensteine · Chronologischer Zeitstrahl</h2>
        <ol class="timeline-list" role="list">
{tl_html}
        </ol>
      </section>

      <section class="bio-section" aria-labelledby="sec-biografie">
        <h2 id="sec-biografie" class="poster-section-heading">Vertiefte Biografie</h2>
        <div class="bio-section__body">
{bio_html}
        </div>
      </section>

      <section class="facts-box" aria-labelledby="sec-fakten">
        <h2 id="sec-fakten" class="poster-section-heading">Vertiefende Fakten</h2>
        <ul class="facts-list">
{facts_html}
        </ul>
      </section>
{related_events_html}

      <div class="disclosure-group">
        <details class="info-disclosure" open>
          <summary>Historischer Kontext &amp; Einordnung</summary>
          <div class="disclosure-body">
            <p>{render_inline_html(p['historical_context'])}</p>
          </div>
        </details>

        <details class="info-disclosure" open>
          <summary>Wirkung &amp; Bedeutung bis heute</summary>
          <div class="disclosure-body">
            <p>{render_inline_html(p['legacy_impact'])}</p>
          </div>
        </details>

        <details class="info-disclosure">
          <summary>Zum Nachdenken &amp; Diskutieren</summary>
          <div class="disclosure-body">
            <p>{render_inline_html(p['reflection'])}</p>
          </div>
        </details>

        <details class="info-disclosure" open>
          <summary>Geprüfte Quellen &amp; Weiterlesen ({len(p['sources'])})</summary>
          <div class="disclosure-body">
            <p>Verifizierte Archive, Museen, Universitäten und Bildungsportale zum Vertiefen:</p>
            <ul class="sources-list" role="list">
{sources_html}
            </ul>
          </div>
        </details>
      </div>

      <nav class="pager-nav" aria-label="Zwischen Persönlichkeiten wechseln">
        <a href="../{esc(prev_p['slug'])}/" class="pager-link">
          <span class="pager-link__dir">← Vorherige Persönlichkeit</span>
          <span class="pager-link__name">{esc(prev_p['name'])}</span>
        </a>
        <a href="../{esc(next_p['slug'])}/" class="pager-link pager-link--next">
          <span class="pager-link__dir">Nächste Persönlichkeit →</span>
          <span class="pager-link__name">{esc(next_p['name'])}</span>
        </a>
      </nav>
    </article>
  </main>

{footer}
</body>
</html>
"""


# ---------------------------------------------------------------------------
# 3. Ereignis-Übersicht (ereignisse/index.html)
# ---------------------------------------------------------------------------
def render_events_index_page(events: list, people_by_slug: dict, n_people: int) -> str:
    esc = html.escape
    n_events = len(events)

    cat_counts = {cid: 0 for cid, _ in EVENT_CATEGORIES}
    for ev in events:
        cat_counts[ev["cat_id"]] += 1

    pills_html = [
        f'        <button type="button" class="filter-pill" data-filter="alle" aria-pressed="true">Alle ({n_events})</button>'
    ]
    for cid, clabel in EVENT_CATEGORIES:
        pills_html.append(
            f'        <button type="button" class="filter-pill" data-filter="{esc(cid)}" aria-pressed="false">{esc(clabel)} ({cat_counts[cid]})</button>'
        )

    cards = []
    for ev in events:
        pal = ev["palette"]
        ev_style = (
            f'--card-primary: {pal["primary"]}; '
            f'--card-secondary: {pal["secondary"]}; '
            f'--card-accent: {pal["accent"]}; '
            f'--card-ink: {pal["ink"]};'
        )
        rel_names = [people_by_slug[s]["name"] for s in ev["related_people"] if s in people_by_slug]
        search_blob = " ".join([
            ev["title"], ev["period"], ev["location"], ev["cat_label"],
            ev["summary"], ev["impact"], " ".join(rel_names),
        ])
        n_rel = len(ev["related_people"])
        rel_label = f"{n_rel} verknüpfte Persönlichkeit" if n_rel == 1 else f"{n_rel} verknüpfte Persönlichkeiten"
        cards.append(f"""      <article class="event-card" data-filter-item data-category="{esc(ev['cat_id'])}" data-search="{esc(search_blob)}" style="{ev_style}">
        <div class="event-card__top">
          <span class="event-card__period">{esc(ev['period'])}</span>
          <span class="event-card__cat">{esc(ev['cat_label'])}</span>
        </div>
        <h3><a href="{esc(ev['slug'])}/" class="card-link">{esc(ev['title'])}</a></h3>
        <p class="event-card__location">{esc(ev['location'])}</p>
        <p class="event-card__summary">{esc(ev['summary'])}</p>
        <div class="event-card__foot">
          <span>{esc(rel_label)}</span>
          <span aria-hidden="true">Details →</span>
        </div>
      </article>""")

    head = render_head(
        title="Historische Momente & Ereignisse (20) – Black History Month",
        description="Chronologische Übersicht über 20 zentrale historische Ereignisse, Widerstandsbewegungen und Wendepunkte in der Geschichte Schwarzer Menschen von 1235 bis heute.",
        asset_prefix="../",
        canonical_url=f"{BASE_URL}/ereignisse/",
        og_type="website",
    )
    header = render_header("../", "events", n_people, n_events, narrow=False, show_detail_actions=False)
    footer = render_footer("../", n_people, n_events, narrow=False)

    return f"""{head}
<body>
  <a href="#main-content" class="skip-link">Zum Hauptinhalt springen</a>

{header}

  <main class="main--wide">
    <section class="home-hero">
      <div class="home-hero__main">
        <p class="kicker kicker--bengara">Chronologische Übersicht · ca. 1235 bis heute</p>
        <h1 id="main-content" tabindex="-1">Historische Momente &amp; Ereignisse</h1>
        <p class="home-hero__lead">
          Schwarze Geschichte ist nicht nur die Geschichte herausragender Einzelpersonen, sondern vor allem die Geschichte
          kollektiver Bewegungen, geistiger Zentren und mutiger Kämpfe für Freiheit und Menschenrechte. Hier findest du {n_events}
          historische Meilensteine in chronologischer Reihenfolge – verknüpft mit den passenden Persönlichkeiten und geprüften Quellen.
        </p>
      </div>
      <div class="dates-medallion dates-medallion--event" aria-label="Zeitspanne: 1235 bis heute">
        1235<br>bis heute
      </div>
    </section>

    <section class="filter-toolbar" aria-label="Historische Ereignisse durchsuchen und filtern">
      <search>
        <label for="search-input" class="visually-hidden">Ereignis, Jahr, Ort oder Thema suchen</label>
        <div class="search-box">
          <span aria-hidden="true">⌕</span>
          <input type="search" id="search-input" placeholder="Nach Ereignis, Jahr, Ort oder Bewegung suchen (z. B. Timbuktu, 1963, Apartheid, Harlem) …">
        </div>
      </search>
      <div class="filter-pills" role="group" aria-label="Nach Themenbereich filtern">
{chr(10).join(pills_html)}
      </div>
    </section>

    <p id="results-status" class="results-status" aria-live="polite">Alle {n_events} historischen Momente &amp; Ereignisse im Überblick</p>

    <div id="empty-state" class="empty-state" hidden>
      <p>Kein Ereignis passt zur aktuellen Suche oder Filterauswahl.</p>
      <button type="button" id="reset-filters-btn" class="btn">Filter zurücksetzen</button>
    </div>

    <section aria-labelledby="events-grid-heading">
      <h2 id="events-grid-heading" class="visually-hidden">Alle {n_events} historischen Momente und Ereignisse</h2>
      <div class="events-grid" data-filter-grid data-item-plural="historischen Ereignisse" data-item-of="historischen Ereignissen">
{chr(10).join(cards)}
      </div>
    </section>
  </main>

{footer}
</body>
</html>
"""


# ---------------------------------------------------------------------------
# 4. Ereignis-Detailseiten (20 Seiten unter ereignisse/<slug>/index.html)
# ---------------------------------------------------------------------------
def render_event_detail_page(
    ev: dict,
    prev_ev: dict,
    next_ev: dict,
    people_by_slug: dict,
    n_people: int,
    n_events: int,
) -> str:
    esc = html.escape
    pal = ev["palette"]
    body_style = (
        f"--person-primary: {pal['primary']}; "
        f"--person-secondary: {pal['secondary']}; "
        f"--person-accent: {pal['accent']}; "
        f"--person-ink: {pal['ink']};"
    )

    period_medallion_html = format_event_medallion(ev["period"])
    quote_html = render_quote_block(ev["verified_quote"])
    narrative_html = render_paragraphs(ev["narrative"])
    tl_html = render_timeline_items(ev["timeline"], highlight_idx=min(2, len(ev["timeline"]) - 1))
    facts_html = "\n".join(f"              <li>{render_inline_html(f)}</li>" for f in ev["key_facts"])
    sources_html = render_sources_list(ev["sources"])

    # Verknüpfte Persönlichkeiten (Mini-Poster-Karten mit individueller japanischer Palette)
    related_people_html = ""
    if ev["related_people"]:
        p_cards = []
        for ps in ev["related_people"]:
            person = people_by_slug[ps]
            ppal = person["palette"]
            p_style = (
                f'--card-primary: {ppal["primary"]}; '
                f'--card-accent: {ppal["accent"]}; '
                f'--card-ink: {ppal["ink"]};'
            )
            p_cards.append(f"""          <li>
            <a href="../../p/{esc(person['slug'])}/" class="mini-person-card" style="{p_style}">
              <img src="../../assets/portraits/{esc(person['slug'])}.jpg" alt="Porträt von {esc(person['name'])}" width="56" height="76" decoding="async">
              <span class="mini-person-card__text">
                <span class="mini-person-card__name">{esc(person['name'])}</span>
                <span class="mini-person-card__dates">{esc(format_card_dates(person['dates']))}</span>
                <span class="mini-person-card__sub">{esc(person['subtitle'])}</span>
              </span>
            </a>
          </li>""")
        related_people_html = f"""
      <section class="related-section" aria-labelledby="sec-related-people">
        <h2 id="sec-related-people" class="poster-section-heading">Verknüpfte Persönlichkeiten</h2>
        <ul class="related-people-grid" role="list">
{chr(10).join(p_cards)}
        </ul>
      </section>"""

    period_years = re.findall(r"\b\d{4}\b", ev["period"])
    years_already_in_title = bool(period_years) and all(y in ev["title"] for y in period_years)
    page_title = (
        f"{ev['title']} – Black History Month"
        if years_already_in_title
        else f"{ev['title']} ({ev['period']}) – Black History Month"
    )
    meta_desc = (
        f"{ev['title']} ({ev['location']}): {ev['summary']}"
        if years_already_in_title
        else f"{ev['title']} ({ev['period']}, {ev['location']}): {ev['summary']}"
    )
    og_img = (
        f"{BASE_URL}/{people_by_slug[ev['related_people'][0]]['portrait_rel']}"
        if ev["related_people"]
        else None
    )

    head = render_head(
        title=page_title,
        description=meta_desc,
        asset_prefix="../../",
        canonical_url=ev["url"],
        og_type="article",
        og_image=og_img,
    )
    header = render_header("../../", "events", n_people, n_events, narrow=True, show_detail_actions=True)
    footer = render_footer("../../", n_people, n_events, narrow=True)

    return f"""{head}
<body class="poster-page" style="{body_style}">
  <a href="#main-content" class="skip-link">Zum Hauptinhalt springen</a>

{header}

  <main id="event-content">
    <article class="poster-sheet">
      <header class="poster-header">
        <div class="poster-header__main">
          <p class="kicker">{esc(ev['cat_label'])}</p>
          <h1 id="main-content" tabindex="-1" class="poster-title poster-title--event">{esc(ev['title'])}</h1>
          <div class="meta-row">
            <span class="meta-chip">{esc(ev['location'])}</span>
            <span class="meta-chip">{esc(ev['cat_label'])}</span>
          </div>
        </div>
        <div class="dates-medallion dates-medallion--event" aria-label="Zeitraum: {esc(ev['period'])}">
          {period_medallion_html}
        </div>
      </header>

      <section class="poster-stage poster-stage--event" aria-label="Zusammenfassung, Zitat, Schlüsselfakten und Wirkung">
        <div class="poster-left poster-left--stacked">
          <section class="story-panel story-panel--primary" aria-labelledby="sec-zusammenfassung">
            <h2 id="sec-zusammenfassung" class="story-badge">Zusammenfassung</h2>
            <p>{render_inline_html(ev['summary'])}</p>
          </section>
{quote_html}
          <section class="story-panel story-panel--primary" aria-labelledby="sec-wirkung">
            <h2 id="sec-wirkung" class="story-badge">Wirkung bis heute</h2>
            <p>{render_inline_html(ev['impact'])}</p>
          </section>
        </div>

        <div class="story-stack">
          <section class="story-panel story-panel--secondary" aria-labelledby="sec-fakten">
            <h2 id="sec-fakten" class="story-badge">Schlüsselfakten</h2>
            <ul class="facts-list facts-list--on-dark">
{facts_html}
            </ul>
          </section>
        </div>
      </section>

      <section class="timeline-section" aria-labelledby="timeline-heading">
        <h2 id="timeline-heading" class="poster-section-heading">Meilensteine · Etappen &amp; Verlauf</h2>
        <ol class="timeline-list" role="list">
{tl_html}
        </ol>
      </section>

      <section class="bio-section" aria-labelledby="sec-einordnung">
        <h2 id="sec-einordnung" class="poster-section-heading">Historische Einordnung</h2>
        <div class="bio-section__body">
{narrative_html}
        </div>
      </section>
{related_people_html}

      <div class="disclosure-group">
        <details class="info-disclosure">
          <summary>Zum Nachdenken &amp; Diskutieren</summary>
          <div class="disclosure-body">
            <p>{render_inline_html(ev['reflection'])}</p>
          </div>
        </details>

        <details class="info-disclosure" open>
          <summary>Geprüfte Quellen &amp; Weiterlesen ({len(ev['sources'])})</summary>
          <div class="disclosure-body">
            <p>Verifizierte Archive, Museen, Universitäten und Fachportale zum Vertiefen:</p>
            <ul class="sources-list" role="list">
{sources_html}
            </ul>
          </div>
        </details>
      </div>

      <nav class="pager-nav" aria-label="Zwischen historischen Ereignissen wechseln">
        <a href="../{esc(prev_ev['slug'])}/" class="pager-link">
          <span class="pager-link__dir">← Vorheriges Ereignis ({esc(prev_ev['period'])})</span>
          <span class="pager-link__name">{esc(prev_ev['title'])}</span>
        </a>
        <a href="../{esc(next_ev['slug'])}/" class="pager-link pager-link--next">
          <span class="pager-link__dir">Nächstes Ereignis ({esc(next_ev['period'])}) →</span>
          <span class="pager-link__name">{esc(next_ev['title'])}</span>
        </a>
      </nav>
    </article>
  </main>

{footer}
</body>
</html>
"""


# ---------------------------------------------------------------------------
# 5. DSGVO-konforme Datenschutz- & Sicherheitsseite (datenschutz/index.html)
# ---------------------------------------------------------------------------
def render_privacy_page(n_people: int, n_events: int, sri: dict[str, str]) -> str:
    head = render_head(
        title="Datenschutz & Sicherheit – Black History Month",
        description="Transparente Informationen zu Datenschutz (DSGVO/DSG Österreich), HTTPS, Content Security Policy, Subresource Integrity, regionalem Zugriffsschutz und 24/7-Sicherheitsmonitoring.",
        asset_prefix="../",
        canonical_url=f"{BASE_URL}/datenschutz/",
        og_type="website",
        sri=sri,
        privacy_mode=True,
    )
    header = render_header("../", "privacy", n_people, n_events, narrow=True, show_detail_actions=False)
    footer = render_footer("../", n_people, n_events, narrow=True)

    return f"""{head}
<body>
  <a href="#main-content" class="skip-link">Zum Hauptinhalt springen</a>

{header}

  <main class="privacy-main">
    <header class="privacy-hero">
      <p class="kicker">DSGVO &amp; DSG (Österreich) · CYBORG-Sicherheitsarchitektur</p>
      <h1 id="main-content" tabindex="-1">Datenschutz &amp; Sicherheit</h1>
      <p class="home-hero__lead">
        Diese digitale Ausstellung zum Black History Month folgt dem Grundsatz strikter Datensparsamkeit
        (Art.&nbsp;5 DSGVO) und moderner Web-Sicherheit. Auf dieser Seite erfährst du vollständig und
        transparent, welche Schutzmechanismen aktiv sind und welche technischen Daten beim Besuch anfallen.
      </p>
      <div class="privacy-status-grid" aria-label="Aktive Schutzmaßnahmen im Überblick">
        <div class="privacy-badge-card">
          <p class="privacy-badge-card__title">0 Cookies &amp; 0 Tracker</p>
          <p class="privacy-badge-card__desc">Keine Tracking-Cookies, keine Werbenetzwerke, keine externen Schriftarten.</p>
        </div>
        <div class="privacy-badge-card">
          <p class="privacy-badge-card__title">HTTPS, CSP &amp; SRI (SHA-384)</p>
          <p class="privacy-badge-card__desc">Verschlüsselte Übertragung, strikte Skript-Sperre &amp; kryptografische Asset-Prüfung.</p>
        </div>
        <div class="privacy-badge-card">
          <p class="privacy-badge-card__title">Regionaler Schutz (Wien &amp; Umgebung)</p>
          <p class="privacy-badge-card__desc">Datensparsame Geo-IP-Prüfung (65-km-Radius um Wien, AT) ohne IP-Speicherung.</p>
        </div>
        <div class="privacy-badge-card">
          <p class="privacy-badge-card__title">24/7-Integritätsmonitoring</p>
          <p class="privacy-badge-card__desc">Stündliche automatische SHA-256-, TLS- und Schadcode-Prüfung rund um die Uhr.</p>
        </div>
      </div>
    </header>

    <section class="privacy-section" aria-labelledby="sec-grundsatz">
      <h2 id="sec-grundsatz">1. Datensparsamkeit &amp; technische Schutzmaßnahmen</h2>
      <p>
        Diese Webseite ist eine rein statische Informations- und Ausstellungsplattform ohne Benutzerkonten,
        Formulare, Kommentare oder Datei-Uploads. Es werden <strong>keine Tracking-Cookies</strong>,
        <strong>keine Analyse-Tracker</strong> und <strong>keine Drittanbieter-Schriftarten</strong>
        (wie Google Fonts) geladen – die Darstellung erfolgt ausschließlich über lokale Systemschriften.
      </p>
      <ul>
        <li><strong>Durchgängige HTTPS-Verschlüsselung (TLS):</strong> Sämtliche Seiten und Assets werden ausschließlich verschlüsselt ausgeliefert; unverschlüsselte HTTP-Anfragen werden automatisch auf HTTPS umgeleitet.</li>
        <li><strong>Content Security Policy (CSP):</strong> Verhindert die Ausführung nicht autorisierter Skripte (<code>script-src 'self'</code>), sperrt Plugins (<code>object-src 'none'</code>) sowie Formular-Datenabfluss (<code>form-action 'none'</code>) und erzwingt HTTPS.</li>
        <li><strong>Subresource Integrity (SHA-384):</strong> Alle Stylesheets und Skripte tragen kryptografische SHA-384-Prüfsummen, damit der Browser manipulierte Dateien sofort blockiert.</li>
        <li><strong>Referrer-Schutz (<code>no-referrer</code>):</strong> Beim Klick auf externe Quellenlinks wird deine Herkunftsadresse nicht an Drittseiten übermittelt; externe Links öffnen sicher mit <code>rel="noopener noreferrer"</code>.</li>
      </ul>
    </section>

    <section class="privacy-section" aria-labelledby="sec-hosting">
      <h2 id="sec-hosting">2. Hosting über GitHub Pages</h2>
      <p>
        Die technische Auslieferung dieser statischen Webseite erfolgt über <strong>GitHub Pages</strong>
        (GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA / Microsoft).
        Beim Aufruf der Webseite verarbeitet GitHub aus technischen Gründen Verbindungsdaten
        (z.&nbsp;B. IP-Adresse, Zeitpunkt des Abrufs, angeforderte URL, Browser-Typ) in Server-Protokollen,
        um die sichere Auslieferung und Abwehr von Missbrauch (Art.&nbsp;6 Abs.&nbsp;1 lit.&nbsp;f DSGVO)
        zu gewährleisten.
      </p>
      <p>
        Weitere Informationen findest du in der
        <a href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">Datenschutzerklärung von GitHub ↗</a>.
      </p>
    </section>

    <section class="privacy-section" aria-labelledby="sec-geolocation">
      <h2 id="sec-geolocation">3. Regionaler Zugangsschutz (Österreich – Wien &amp; Umgebung)</h2>
      <p>
        Diese digitale Ausstellung ist aktuell gezielt für Besucher:innen in <strong>Wien und Umgebung (Österreich,
        Radius 65&nbsp;km um das Wiener Stadtzentrum)</strong> freigeschaltet. Zur Umsetzung dieses regionalen
        Zugangsschutzes prüft das lokale Schutzmodul (<code>assets/cyborg-guard.js</code>) beim Aufruf einer
        Ausstellungsseite über eine verschlüsselte HTTPS-Abfrage die ungefähre geografische Region deiner
        Verbindung (Rechtsgrundlage: berechtigtes Interesse an Zugriffsschutz und Missbrauchsabwehr gemäß
        Art.&nbsp;6 Abs.&nbsp;1 lit.&nbsp;f DSGVO).
      </p>
      <ul>
        <li><strong>Abfragekette (datensparsam, ohne Cookies &amp; ohne Referrer):</strong> Zuerst <code>get.geojs.io</code>, bei Ausfall als Fallback <code>ipwho.is</code> bzw. <code>ipapi.co</code>.</li>
        <li><strong>Keine dauerhafte IP-Speicherung:</strong> Deine IP-Adresse wird von unserer Webseite zu keinem Zeitpunkt gespeichert oder protokolliert. Lediglich das Prüfergebnis (Zulassungsstatus und grober Regionscode, z.&nbsp;B. <code>AT · Vienna</code>) wird für 30&nbsp;Minuten im flüchtigen <code>sessionStorage</code> deines Browsers zwischengespeichert und beim Schließen des Tabs automatisch gelöscht.</li>
        <li><strong>Immer zugängliche Datenschutzseite:</strong> Diese Seite (<code>datenschutz/</code>) ist bewusst von der regionalen Sperre ausgenommen, damit die Datenschutzinformationen jederzeit weltweit abrufbar bleiben.</li>
      </ul>
    </section>

    <section class="privacy-section" aria-labelledby="sec-monitoring">
      <h2 id="sec-monitoring">4. Stündliches 24/7-Sicherheitsmonitoring &amp; datensparsames Zugriffs-Protokoll</h2>
      <p>
        Zum Schutz vor Manipulation, Defacement, Schadcode-Einschleusung und unbefugten Änderungen überwacht
        der automatisierte <strong>CYBORG-Sicherheitswächter</strong> diese Webseite rund um die Uhr
        <strong>jede Stunde automatisch (24/7)</strong> über GitHub Actions:
      </p>
      <ul>
        <li>Überprüfung der HTTPS-/TLS-Zertifikatsgültigkeit und der automatischen HTTP-zu-HTTPS-Weiterleitung.</li>
        <li>Kryptografischer Byte-für-Byte-SHA-256-Integritätsvergleich aller ausgelieferten Live-Dateien gegen das signierte Manifest (<code>security/integrity-manifest.sha256</code>).</li>
        <li>Automatischer Scan aller HTML-, CSS- und JavaScript-Dateien auf Schadcode, unzulässige Skripte, CSP- und SRI-Vollständigkeit sowie Repository-Berechtigungen.</li>
        <li>Auswertung rein aggregierter, anonymer 14-Tage-Seitenaufrufzahlen über die GitHub-Traffic-Statistik (ohne Personenbezug oder einzelne IP-Adressen).</li>
      </ul>
      <p>
        Zusätzlich speichert dein Browser ein rein <strong>lokales, datensparsames Sitzungsprotokoll</strong>
        (<code>cyborg_visit_log</code> im <code>localStorage</code>: Zeitstempel, besuchter Seitenpfad,
        Prüfstatus <code>allowed</code>/<code>blocked</code> und grober Regionscode – <strong>keine IP-Adresse,
        keine personenbezogenen Daten</strong>). Diese Daten verbleiben ausschließlich auf deinem Gerät und
        können hier jederzeit eingesehen und vollständig gelöscht werden:
      </p>
      <div id="cyborg-local-log-summary" class="privacy-log-box" aria-live="polite">
        <p class="privacy-log-box__stats">Lokales Browser-Protokoll wird geladen …</p>
      </div>
    </section>

    <section class="privacy-section" aria-labelledby="sec-rechte">
      <h2 id="sec-rechte">5. Deine Rechte nach DSGVO &amp; österreichischem DSG</h2>
      <p>
        Dir stehen nach der Datenschutz-Grundverordnung (DSGVO) sowie dem österreichischen Datenschutzgesetz (DSG)
        grundsätzlich folgende Rechte zu:
      </p>
      <ul>
        <li><strong>Auskunft</strong> über verarbeitete personenbezogene Daten (Art.&nbsp;15 DSGVO)</li>
        <li><strong>Berichtigung</strong> unrichtiger Daten (Art.&nbsp;16 DSGVO)</li>
        <li><strong>Löschung</strong> („Recht auf Vergessenwerden“, Art.&nbsp;17 DSGVO)</li>
        <li><strong>Einschränkung der Verarbeitung</strong> (Art.&nbsp;18 DSGVO)</li>
        <li><strong>Datenübertragbarkeit</strong> (Art.&nbsp;20 DSGVO)</li>
        <li><strong>Widerspruch</strong> gegen Verarbeitungen aus berechtigtem Interesse (Art.&nbsp;21 DSGVO)</li>
      </ul>
      <p>
        Wenn du der Ansicht bist, dass die Verarbeitung deiner Daten gegen das Datenschutzrecht verstößt,
        hast du das Recht auf Beschwerde bei der zuständigen Aufsichtsbehörde. In Österreich ist dies die
        <strong>Österreichische Datenschutzbehörde (DSB)</strong>, Barichgasse 40–42, 1030 Wien,
        Website: <a href="https://www.dsb.gv.at/" target="_blank" rel="noopener noreferrer">dsb.gv.at ↗</a>.
      </p>
    </section>
  </main>

{footer}
</body>
</html>
"""


def harden_qr_overview(sri: dict[str, str]):
    """Härtet den <head> der optionalen Druckseite qr-uebersicht.html mit CSP, no-referrer, SRI & 0 Google Fonts (ohne sie irgendwo zu verlinken)."""
    qr_page = REPO_DIR / "qr-uebersicht.html"
    if not qr_page.exists():
        return
    content = qr_page.read_text(encoding="utf-8")
    new_head = f"""<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="{CSP_POLICY}">
  <meta name="referrer" content="no-referrer">
  <title>Alle 26 QR-Codes – Black History Month Ausstellung</title>
  <meta name="description" content="Druckbare Übersicht und Download aller 26 farbcodierten QR-Codes im japanischen Farbkonzept für die Black History Month Plakate.">
  <meta name="theme-color" content="#FDF7E7">
  <link rel="stylesheet" href="assets/style.css" integrity="{sri['style']}" crossorigin="anonymous">
  <script src="assets/cyborg-guard.js" integrity="{sri['guard']}" crossorigin="anonymous" data-privacy-href="datenschutz/"></script>
  <script defer src="assets/app.js" integrity="{sri['app']}" crossorigin="anonymous"></script>
</head>"""
    updated, count = re.subn(r"<head>.*?</head>", new_head, content, count=1, flags=re.S)
    if count == 1:
        qr_page.write_text(updated, encoding="utf-8")


def write_integrity_manifest() -> Path:
    """Erstellt security/integrity-manifest.sha256 für alle ausgelieferten Dateien (*.html, assets/*, qr/*, manifest.json)."""
    targets: list[Path] = []
    for html_path in REPO_DIR.rglob("*.html"):
        if ".git" in html_path.parts:
            continue
        targets.append(html_path)
    for folder_name in ("assets", "qr"):
        folder = REPO_DIR / folder_name
        if folder.exists():
            for p in folder.rglob("*"):
                if p.is_file():
                    targets.append(p)
    manifest_json = REPO_DIR / "manifest.json"
    if manifest_json.exists():
        targets.append(manifest_json)

    unique_sorted = sorted(set(targets), key=lambda p: p.relative_to(REPO_DIR).as_posix())
    lines = []
    for path in unique_sorted:
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        rel = path.relative_to(REPO_DIR).as_posix()
        lines.append(f"{digest}  {rel}")

    sec_dir = REPO_DIR / "security"
    sec_dir.mkdir(parents=True, exist_ok=True)
    out_path = sec_dir / "integrity-manifest.sha256"
    out_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return out_path


# ---------------------------------------------------------------------------
# Build + Automatischer Integritäts- & Link-Checker
# ---------------------------------------------------------------------------
def build_site():
    people, people_by_slug, events, events_by_slug = load_all_data()
    n_people = len(people)
    n_events = len(events)

    assert n_people == 56, f"Erwartet 56 Persönlichkeiten, erhalten {n_people}"
    assert n_events == 20, f"Erwartet 20 Ereignisse, erhalten {n_events}"

    # Dynamische SHA-384-SRI-Hashes für alle finalen CSS/JS-Dateien berechnen
    sri = get_asset_sri()

    # .nojekyll sicherstellen
    (REPO_DIR / ".nojekyll").write_text("", encoding="utf-8")

    # 1. Startseite schreiben
    (REPO_DIR / "index.html").write_text(
        render_index_page(people, events), encoding="utf-8"
    )

    # 2. Alle 56 Personenseiten schreiben
    for idx, p in enumerate(people):
        prev_p = people[(idx - 1) % n_people]
        next_p = people[(idx + 1) % n_people]
        page_dir = REPO_DIR / "p" / p["slug"]
        page_dir.mkdir(parents=True, exist_ok=True)
        (page_dir / "index.html").write_text(
            render_person_page(p, prev_p, next_p, events_by_slug, n_people, n_events),
            encoding="utf-8",
        )

    # 3. Ereignis-Übersicht & alle 20 Ereignis-Detailseiten schreiben
    events_dir = REPO_DIR / "ereignisse"
    events_dir.mkdir(parents=True, exist_ok=True)
    (events_dir / "index.html").write_text(
        render_events_index_page(events, people_by_slug, n_people),
        encoding="utf-8",
    )

    for idx, ev in enumerate(events):
        prev_ev = events[(idx - 1) % n_events]
        next_ev = events[(idx + 1) % n_events]
        ev_dir = events_dir / ev["slug"]
        ev_dir.mkdir(parents=True, exist_ok=True)
        (ev_dir / "index.html").write_text(
            render_event_detail_page(ev, prev_ev, next_ev, people_by_slug, n_people, n_events),
            encoding="utf-8",
        )

    # 4. DSGVO-konforme Datenschutz- & Sicherheitsseite schreiben
    privacy_dir = REPO_DIR / "datenschutz"
    privacy_dir.mkdir(parents=True, exist_ok=True)
    (privacy_dir / "index.html").write_text(
        render_privacy_page(n_people, n_events, sri),
        encoding="utf-8",
    )

    # 4b. Optionale Druckseite qr-uebersicht.html ebenfalls härten (ohne Verlinkung)
    harden_qr_overview(sri)

    # 5. Aktualisiertes manifest.json schreiben (56 Persönlichkeiten + 20 Ereignisse)
    manifest = {
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "base_url": BASE_URL,
        "security": {
            "privacy_url": f"{BASE_URL}/datenschutz/",
            "integrity_manifest": "security/integrity-manifest.sha256",
            "sri_sha384": sri,
        },
        "counts": {
            "people": n_people,
            "poster_people": sum(1 for p in people if p["is_poster"]),
            "web_only_people": sum(1 for p in people if not p["is_poster"]),
            "events": n_events,
        },
        "people": [
            {
                "slug": p["slug"],
                "name": p["name"],
                "dates": p["dates"],
                "subtitle": p["subtitle"],
                "category": p["cat_label"],
                "is_poster": p["is_poster"],
                "url": p["url"],
                "portrait_url": f"{BASE_URL}/{p['portrait_rel']}",
                **({"qr_url": p["qr_url"]} if p["qr_url"] else {}),
                "related_events": p["related_events"],
                "sources_count": len(p["sources"]),
            }
            for p in people
        ],
        "events": [
            {
                "slug": ev["slug"],
                "title": ev["title"],
                "period": ev["period"],
                "sort_year": ev["sort_year"],
                "location": ev["location"],
                "category": ev["cat_label"],
                "url": ev["url"],
                "related_people": ev["related_people"],
                "sources_count": len(ev["sources"]),
            }
            for ev in events
        ],
    }
    (REPO_DIR / "manifest.json").write_text(
        json.dumps(manifest, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )

    # 6. Kryptografisches SHA-256-Integritätsmanifest erstellen
    integrity_path = write_integrity_manifest()

    print(
        f"BUILT: index.html + {n_people} person pages + ereignisse/index.html + "
        f"{n_events} event pages + datenschutz/index.html + manifest.json + "
        f"{integrity_path.relative_to(REPO_DIR)}"
    )
    verify_site(people, events, sri)


def verify_site(people: list, events: list, sri: dict[str, str]):
    """Prüft alle generierten HTML-Dateien auf Links, Assets, verbotene Inhalte, Heading-Hierarchie & CYBORG-Sicherheitsinvarianten."""
    html_files = [
        REPO_DIR / "index.html",
        REPO_DIR / "ereignisse" / "index.html",
        REPO_DIR / "datenschutz" / "index.html",
    ]
    for p in people:
        html_files.append(REPO_DIR / "p" / p["slug"] / "index.html")
    for ev in events:
        html_files.append(REPO_DIR / "ereignisse" / ev["slug"] / "index.html")

    broken_links = []
    missing_assets = []
    forbidden_hits = []
    markdown_leaks = []
    heading_skips = []
    security_issues = []

    href_re = re.compile(r'href="([^"]+)"')
    src_re = re.compile(r'src="([^"]+)"')
    heading_re = re.compile(r"<h([1-6])\b", re.I)
    forbidden_re = re.compile(
        r"qr-uebersicht\.html|Plakat\s+\d+|Sonderplakat|\b0\d/25\b|\b1\d/25\b|\b2[0-5]/25\b|Alle 26 QR-Codes"
    )
    md_italic_re = re.compile(r"(?<!\w)\*[A-Za-zÄÖÜäöüß#][^*<]{1,60}\*(?!\w)")
    inline_script_re = re.compile(r"<script(?![^>]*\bsrc=)[^>]*>", re.I)

    for hf in html_files:
        assert hf.exists(), f"Fehlende HTML-Datei: {hf}"
        content = hf.read_text(encoding="utf-8")
        rel = str(hf.relative_to(REPO_DIR))

        # Interne Links prüfen
        for target in href_re.findall(content):
            if target.startswith(("http://", "https://", "#", "mailto:")):
                continue
            resolved = (hf.parent / target).resolve()
            if resolved.is_dir():
                resolved = resolved / "index.html"
            if not resolved.exists():
                broken_links.append((rel, target))

        # Bilder & Assets prüfen
        for src in src_re.findall(content):
            if src.startswith(("http://", "https://", "data:")):
                continue
            resolved = (hf.parent / src).resolve()
            if not resolved.exists():
                missing_assets.append((rel, src))

        # Verbotene Elemente (Plakatnummern, QR-Übersichts-Link etc.)
        for m in forbidden_re.findall(content):
            forbidden_hits.append((rel, m))

        # CYBORG Sicherheitsinvarianten prüfen
        if 'http-equiv="Content-Security-Policy"' not in content:
            security_issues.append((rel, "missing CSP"))
        if '<meta name="referrer" content="no-referrer">' not in content:
            security_issues.append((rel, "missing referrer=no-referrer"))
        for key, digest in sri.items():
            if f'integrity="{digest}"' not in content:
                security_issues.append((rel, f"missing SRI for {key}"))
        if inline_script_re.search(content):
            security_issues.append((rel, "inline <script> detected"))
        if "fonts.googleapis.com" in content or "fonts.gstatic.com" in content:
            security_issues.append((rel, "third-party Google Fonts detected"))

        # Unformatierte Markdown-Kursiv-Reste im sichtbaren HTML-Body prüfen
        body = content.split("<body", 1)[1] if "<body" in content else content
        for m in md_italic_re.findall(body):
            markdown_leaks.append((rel, m))

        # Überschriften-Hierarchie prüfen (keine Sprünge wie h1 -> h3)
        levels = [int(x) for x in heading_re.findall(body)]
        for prev_l, cur_l in zip(levels, levels[1:]):
            if cur_l > prev_l + 1:
                heading_skips.append((rel, f"h{prev_l}->h{cur_l}"))

    # Rückverlinkungs-Invariante: Jede Event -> Person Verknüpfung existiert auch als Person -> Event
    people_map = {p["slug"]: set(p["related_events"]) for p in people}
    missing_backlinks = [
        (ev["slug"], ps)
        for ev in events
        for ps in ev["related_people"]
        if ev["slug"] not in people_map.get(ps, set())
    ]

    # Integritätsmanifest prüfen
    manifest_file = REPO_DIR / "security" / "integrity-manifest.sha256"
    assert manifest_file.exists(), "security/integrity-manifest.sha256 fehlt"
    manifest_lines = [ln for ln in manifest_file.read_text(encoding="utf-8").splitlines() if ln.strip()]
    for ln in manifest_lines:
        expected_hash, rel_path = ln.split("  ", 1)
        actual_hash = hashlib.sha256((REPO_DIR / rel_path).read_bytes()).hexdigest()
        if actual_hash != expected_hash:
            security_issues.append((rel_path, "integrity manifest hash mismatch"))

    # Prüfe, dass alle 26 QR-Codes noch vorhanden sind
    qr_files = list((REPO_DIR / "qr").glob("*.png"))
    assert len(qr_files) == 26, f"Erwartet 26 QR-PNGs, gefunden {len(qr_files)}"

    # Prüfe alle 56 Porträts
    portrait_files = list((REPO_DIR / "assets" / "portraits").glob("*.jpg"))
    assert len(portrait_files) == 56, f"Erwartet 56 Portraits, gefunden {len(portrait_files)}"

    print(f"VERIFIED {len(html_files)} generated HTML files (+ {len(manifest_lines)} files in SHA-256 manifest):")
    print(f"  Broken internal links : {len(broken_links)}")
    print(f"  Missing local assets  : {len(missing_assets)}")
    print(f"  Forbidden string hits : {len(forbidden_hits)}")
    print(f"  Markdown italic leaks : {len(markdown_leaks)}")
    print(f"  Heading level skips   : {len(heading_skips)}")
    print(f"  Missing E->P backlinks: {len(missing_backlinks)}")
    print(f"  CYBORG security issues: {len(security_issues)}")
    print(f"  QR PNGs intact        : {len(qr_files)}/26")
    print(f"  Portrait JPGs intact  : {len(portrait_files)}/56")

    if broken_links:
        raise RuntimeError(f"Broken links found: {broken_links[:10]}")
    if missing_assets:
        raise RuntimeError(f"Missing assets found: {missing_assets[:10]}")
    if forbidden_hits:
        raise RuntimeError(f"Forbidden hits found: {forbidden_hits[:10]}")
    if markdown_leaks:
        raise RuntimeError(f"Markdown italic leaks found: {markdown_leaks[:10]}")
    if heading_skips:
        raise RuntimeError(f"Heading level skips found: {heading_skips[:10]}")
    if missing_backlinks:
        raise RuntimeError(f"Missing Event->Person backlinks: {missing_backlinks[:10]}")
    if security_issues:
        raise RuntimeError(f"CYBORG security issues found: {security_issues[:10]}")


if __name__ == "__main__":
    build_site()

