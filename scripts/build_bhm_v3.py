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
import sys
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from person_symbols import (
    POSTER_UI_ICONS,
    get_event_emblem_svg,
    get_memorial_emblem_svg,
    get_person_symbol_meta,
    get_person_symbol_svg,
    get_tour_emblem_svg,
)
import re
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse

REPO_DIR = Path(__file__).resolve().parent.parent
BASE_URL = "https://peribhm.github.io"

CSP_POLICY = (
    "default-src 'self'; "
    "script-src 'self'; "
    "style-src 'self' 'unsafe-inline'; "
    "img-src 'self' data:; "
    "font-src 'self'; "
    "connect-src 'self' https://get.geojs.io https://ipwho.is https://ipapi.co; "
    "object-src 'none'; "
    "base-uri 'none'; "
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
        "interactive": compute_sri_sha384(REPO_DIR / "assets" / "interactive.js"),
        "worldmap3d": compute_sri_sha384(REPO_DIR / "assets" / "worldmap3d.js"),
        "quizapp": compute_sri_sha384(REPO_DIR / "assets" / "quizapp.js"),
        "tourdata": compute_sri_sha384(REPO_DIR / "assets" / "tour-data.js"),
        "tourapp": compute_sri_sha384(REPO_DIR / "assets" / "tourapp.js"),
        "cyborg_media": compute_sri_sha384(REPO_DIR / "assets" / "cyborg-media.js"),
    }

POSTERS_EXTRACTED_PATH = REPO_DIR / "data" / "src" / "posters_extracted.json"
BHM_20_CSV_PATH = REPO_DIR / "data" / "src" / "bhm_20.csv"
JP_PALETTES_26_PATH = REPO_DIR / "data" / "src" / "jp_palettes_26.json"
EXPANDED_26_PATH = REPO_DIR / "data" / "src" / "expanded_26.json"
NEW_30_PATH = REPO_DIR / "data" / "src" / "new_30_people.json"
EVENTS_20_PATH = REPO_DIR / "data" / "src" / "bhm_events_20.json"
EVENTS_EXTRA_30_PATH = REPO_DIR / "data" / "events_30_extra.json"
GEDENKEN_30_PATH = REPO_DIR / "data" / "gedenken_30.json"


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

MEMORIAL_CATEGORIES = [
    ("versklavung", "Versklavung & Entrechtung"),
    ("kolonialismus", "Kolonialismus & Ausbeutung"),
    ("rassismus", "Rassistische Gewalt & Ausschluss"),
    ("aufarbeitung", "Erinnerung, Aufarbeitung & Mahnmale"),
]

MEMORIAL_CAT_BY_LABEL = {label: cid for cid, label in MEMORIAL_CATEGORIES}

MEMORIAL_CATEGORY_PALETTES = {
    "versklavung": {
        "primary": "#3A204B",
        "secondary": "#2C4461",
        "accent": "#D4A43C",
        "ink": "#1C1829",
    },
    "kolonialismus": {
        "primary": "#4A2530",
        "secondary": "#203A43",
        "accent": "#D9A84E",
        "ink": "#21161C",
    },
    "rassismus": {
        "primary": "#2C2E4F",
        "secondary": "#542736",
        "accent": "#E0B24C",
        "ink": "#181A2E",
    },
    "aufarbeitung": {
        "primary": "#1F424A",
        "secondary": "#3A204B",
        "accent": "#E2B548",
        "ink": "#142429",
    },
}

# ---------------------------------------------------------------------------
# Feature A & B: 6 Schwerpunktregionen, Epochen & kuratierte Themen-Touren
# ---------------------------------------------------------------------------
REGIONS = [
    {
        "id": "west-zentralafrika",
        "label": "West- & Zentralafrika",
        "short": "West- & Zentralafrika",
        "desc": "Mali-Reich & Timbuktu, Ghana/Aschanti, Kongo, Burkina Faso, Angola/Ndongo & Borno.",
        "fill": "#dfc999",
        "hover": "#e5b543",
        "active": "#7A5210",
        "accent": "#7A5210",
    },
    {
        "id": "ost-suedafrika",
        "label": "Ost- & Südafrika",
        "short": "Ost- & Südafrika",
        "desc": "Kenia, Südafrika, Soweto-Aufstand & Überwindung der Apartheid.",
        "fill": "#b9d4c4",
        "hover": "#e5b543",
        "active": "#215B3E",
        "accent": "#215B3E",
    },
    {
        "id": "karibik",
        "label": "Karibik",
        "short": "Karibik",
        "desc": "Haiti, Jamaika/Maroons, Trinidad, Martinique & karibische Diaspora.",
        "fill": "#d7c3df",
        "hover": "#e5b543",
        "active": "#5B2C6F",
        "accent": "#5B2C6F",
    },
    {
        "id": "nordamerika",
        "label": "Nordamerika",
        "short": "Nordamerika",
        "desc": "USA – Abolition, Bürgerrechtsbewegung, Harlem, NASA/STEM & Alltagserfindungen.",
        "fill": "#e4bdc0",
        "hover": "#e5b543",
        "active": "#8F2D36",
        "accent": "#8F2D36",
    },
    {
        "id": "europa-uk",
        "label": "Großbritannien & Westeuropa",
        "short": "UK & Westeuropa",
        "desc": "London/Windrush/Notting Hill, Krimkrieg/Seacole, Paris & transatlantische Brücken.",
        "fill": "#becce0",
        "hover": "#e5b543",
        "active": "#1E3A68",
        "accent": "#1E3A68",
    },
    {
        "id": "dach",
        "label": "Österreich & Deutschland (DACH)",
        "short": "Österreich & DACH",
        "desc": "Wien (Angelo Soliman, Percy Julian), Berlin (May Ayim, Audre Lorde, ISD), Halle (Amo) & Fasia Jansen.",
        "fill": "#b8d5d0",
        "hover": "#e5b543",
        "active": "#1E5650",
        "accent": "#1E5650",
    },
]

REGION_BY_ID = {r["id"]: r for r in REGIONS}

# 100 % faktenbasierte Zuordnung aller 56 Persönlichkeiten zu den 6 Regionen
PERSON_REGIONS = {
    "rosa-parks": ["nordamerika"],
    "01-mansa-musa": ["west-zentralafrika"],
    "02-toussaint-louverture": ["karibik", "europa-uk"],
    "03-harriet-tubman": ["nordamerika"],
    "04-web-du-bois": ["nordamerika", "west-zentralafrika"],
    "05-nelson-mandela": ["ost-suedafrika"],
    "06-nanny-of-the-maroons": ["karibik"],
    "07-claudia-jones": ["karibik", "nordamerika", "europa-uk"],
    "08-alice-ball": ["nordamerika"],
    "09-wangari-maathai": ["ost-suedafrika"],
    "10-angelo-soliman": ["west-zentralafrika", "dach"],
    "11-lonnie-johnson": ["nordamerika"],
    "12-jerry-lawson": ["nordamerika"],
    "13-marie-und-albert-brown": ["nordamerika"],
    "14-james-e-west": ["nordamerika"],
    "15-gladys-west": ["nordamerika"],
    "16-marian-croak": ["nordamerika"],
    "17-frederick-mckinley-jones": ["nordamerika"],
    "18-garrett-morgan": ["nordamerika"],
    "19-patricia-bath": ["nordamerika", "dach"],
    "20-sister-rosetta-tharpe": ["nordamerika"],
    "21-bayard-rustin": ["nordamerika"],
    "22-may-ayim": ["dach"],
    "23-lewis-latimer": ["nordamerika", "europa-uk"],
    "24-mary-beatrice-davidson-kenner": ["nordamerika"],
    "25-mark-dean": ["nordamerika"],
    "carter-g-woodson": ["nordamerika"],
    "martin-luther-king-jr": ["nordamerika"],
    "malcolm-x": ["nordamerika"],
    "angela-davis": ["nordamerika", "dach"],
    "audre-lorde": ["nordamerika", "karibik", "dach"],
    "james-baldwin": ["nordamerika", "europa-uk"],
    "toni-morrison": ["nordamerika"],
    "maya-angelou": ["nordamerika", "west-zentralafrika"],
    "frederick-douglass": ["nordamerika"],
    "sojourner-truth": ["nordamerika"],
    "ida-b-wells": ["nordamerika"],
    "fannie-lou-hamer": ["nordamerika"],
    "shirley-chisholm": ["nordamerika", "karibik"],
    "john-lewis": ["nordamerika"],
    "marsha-p-johnson": ["nordamerika"],
    "katherine-johnson": ["nordamerika"],
    "mae-jemison": ["nordamerika"],
    "george-washington-carver": ["nordamerika"],
    "charles-r-drew": ["nordamerika"],
    "percy-lavon-julian": ["nordamerika", "dach"],
    "frantz-fanon": ["karibik", "europa-uk"],
    "thomas-sankara": ["west-zentralafrika"],
    "patrice-lumumba": ["west-zentralafrika"],
    "queen-nzinga": ["west-zentralafrika"],
    "yaa-asantewaa": ["west-zentralafrika"],
    "mary-seacole": ["karibik", "europa-uk"],
    "nina-simone": ["nordamerika", "europa-uk", "west-zentralafrika", "karibik"],
    "miriam-makeba": ["ost-suedafrika", "west-zentralafrika", "nordamerika"],
    "anton-wilhelm-amo": ["west-zentralafrika", "dach"],
    "fasia-jansen": ["dach"],
}

# 100 % faktenbasierte Zuordnung aller 20 historischen Ereignisse
EVENT_REGIONS = {
    "mali-reich-und-timbuktu": ["west-zentralafrika"],
    "widerstand-der-maroons": ["karibik"],
    "haitianische-revolution": ["karibik"],
    "underground-railroad": ["nordamerika", "karibik"],
    "juneteenth-und-abschaffung-sklaverei": ["nordamerika"],
    "reconstruction-und-schwarze-demokratie": ["nordamerika"],
    "gruendung-der-naacp": ["nordamerika"],
    "harlem-renaissance": ["nordamerika"],
    "entstehung-black-history-month": ["nordamerika", "dach", "europa-uk"],
    "windrush-generation": ["europa-uk", "karibik"],
    "montgomery-bus-boycott": ["nordamerika"],
    "little-rock-nine": ["nordamerika"],
    "sit-ins-und-freedom-rides": ["nordamerika"],
    "march-on-washington": ["nordamerika"],
    "civil-rights-und-voting-rights-act": ["nordamerika"],
    "stonewall-und-schwarze-queer-befreiung": ["nordamerika"],
    "soweto-aufstand": ["ost-suedafrika"],
    "afrodeutsche-bewegung-isd-farbe-bekennen": ["dach"],
    "ende-der-apartheid-suedafrika": ["ost-suedafrika"],
    "black-lives-matter-und-schwarze-geschichte-dach": ["nordamerika", "dach"],
}

EPOCHS = [
    ("13-18", "13.–18. Jh."),
    ("19", "19. Jh."),
    ("1900-1969", "1900–1969"),
    ("ab-1970", "ab 1970"),
]

# Kuratierte Museums-Themen-Touren (56/56 Persönlichkeiten abgedeckt, reale Wirkungs-Zeitspannen)
TOURS = [
    {
        "id": "tour-alltagserfindungen",
        "num": "Tour 1",
        "title": "Erfindungen in deinem Alltag",
        "display_span": "1848–heute",
        "description": "Von GPS, Videokonferenzen und Smartphone-Mikrofonen über die Ampel und Spielkonsole bis zu Kühl-Lkw, Glühlampe und Personal Computer: Diese 8 Stationen zeigen, wie Schwarze Erfinder:innen unsere tägliche Technik geprägt haben.",
        "primary": "#1E5650",
        "accent": "#E5B543",
        "stations": [
            ("person", "15-gladys-west"),
            ("person", "16-marian-croak"),
            ("person", "14-james-e-west"),
            ("person", "18-garrett-morgan"),
            ("person", "12-jerry-lawson"),
            ("person", "17-frederick-mckinley-jones"),
            ("person", "23-lewis-latimer"),
            ("person", "25-mark-dean"),
        ],
    },
    {
        "id": "tour-starke-frauen",
        "num": "Tour 2",
        "title": "Starke Frauen des Widerstands & der Wissenschaft",
        "display_span": "1583–heute",
        "description": "Aktivistinnen, Befreiungsstrateginnen, Wissenschaftlerinnen, Journalistinnen und Dichterinnen aus fünf Jahrhunderten: Elf außergewöhnliche Perspektiven auf Mut, Selbstbestimmung und Wissen.",
        "primary": "#8F2D36",
        "accent": "#E5A93B",
        "stations": [
            ("person", "rosa-parks"),
            ("person", "03-harriet-tubman"),
            ("person", "06-nanny-of-the-maroons"),
            ("person", "07-claudia-jones"),
            ("person", "09-wangari-maathai"),
            ("person", "angela-davis"),
            ("person", "audre-lorde"),
            ("person", "ida-b-wells"),
            ("person", "katherine-johnson"),
            ("person", "queen-nzinga"),
            ("person", "marsha-p-johnson"),
        ],
    },
    {
        "id": "tour-dach-geschichte",
        "num": "Tour 3",
        "title": "Schwarze Geschichte in Wien, Österreich & Deutschland",
        "display_span": "1703–heute",
        "description": "Von Angelo Soliman im Wien des 18. Jahrhunderts und Anton Wilhelm Amo in Halle über Dr. Percy Lavon Julians Promotion an der Universität Wien bis zu May Ayim, Fasia Jansen und der modernen Schwarzen Selbstorganisation im DACH-Raum.",
        "primary": "#1E3A68",
        "accent": "#E5A93B",
        "stations": [
            ("person", "10-angelo-soliman"),
            ("person", "anton-wilhelm-amo"),
            ("person", "percy-lavon-julian"),
            ("person", "22-may-ayim"),
            ("person", "fasia-jansen"),
            ("event", "afrodeutsche-bewegung-isd-farbe-bekennen"),
            ("event", "black-lives-matter-und-schwarze-geschichte-dach"),
        ],
    },
    {
        "id": "tour-globale-freiheit",
        "num": "Tour 4",
        "title": "Globale Freiheit, Wissen & Dekolonisierung",
        "display_span": "1235–1994",
        "description": "Eine transatlantische Reise durch afrikanische Wissensmetropolen, karibische Befreiungskämpfe und den globalen Widerstand gegen Kolonialismus und Apartheid – vom Mali-Reich (1235) bis zum Ende der Apartheid (1994).",
        "primary": "#7A5210",
        "accent": "#E8B23B",
        "stations": [
            ("person", "01-mansa-musa"),
            ("person", "02-toussaint-louverture"),
            ("person", "05-nelson-mandela"),
            ("person", "frantz-fanon"),
            ("person", "thomas-sankara"),
            ("person", "patrice-lumumba"),
            ("person", "yaa-asantewaa"),
            ("event", "mali-reich-und-timbuktu"),
            ("event", "haitianische-revolution"),
            ("event", "soweto-aufstand"),
            ("event", "ende-der-apartheid-suedafrika"),
        ],
    },
    {
        "id": "tour-weg-zur-gleichberechtigung",
        "num": "Tour 5",
        "title": "Der lange Weg zur Gleichberechtigung in den USA",
        "display_span": "1797–1976",
        "description": "Von der Underground Railroad über Carter G. Woodson und die Entstehung des Black History Month bis zum Busboykott von Montgomery und dem Marsch auf Washington: Diese Route zeigt, wie Mut, kluge Organisation und entschlossener Protest den Civil Rights Act (1964) und den Voting Rights Act (1965) erkämpften – und wie Shirley Chisholm 1968 als erste Schwarze Frau ins US-Repräsentantenhaus gewählt wurde.",
        "primary": "#4E2F63",
        "accent": "#E9A7B5",
        "stations": [
            ("event", "underground-railroad"),
            ("person", "sojourner-truth"),
            ("person", "frederick-douglass"),
            ("person", "04-web-du-bois"),
            ("person", "carter-g-woodson"),
            ("event", "entstehung-black-history-month"),
            ("event", "montgomery-bus-boycott"),
            ("person", "martin-luther-king-jr"),
            ("person", "21-bayard-rustin"),
            ("person", "malcolm-x"),
            ("person", "john-lewis"),
            ("person", "fannie-lou-hamer"),
            ("event", "march-on-washington"),
            ("event", "civil-rights-und-voting-rights-act"),
            ("person", "shirley-chisholm"),
        ],
    },
    {
        "id": "tour-stimmen-klaenge-worte",
        "num": "Tour 6",
        "title": "Stimmen, Klänge & Worte: Musik und Literatur",
        "display_span": "1915–2019",
        "description": "Von der Harlem Renaissance über Sister Rosetta Tharpes frühen Rock ’n’ Roll bis zu Nina Simones Protestsongs, Miriam Makebas Stimme gegen die Apartheid und Toni Morrisons Literaturnobelpreis (1993): Hier wird Kunst zur Kraft für Würde und Freiheit.",
        "primary": "#2D2833",
        "accent": "#F0936C",
        "stations": [
            ("event", "harlem-renaissance"),
            ("person", "20-sister-rosetta-tharpe"),
            ("person", "james-baldwin"),
            ("person", "maya-angelou"),
            ("person", "toni-morrison"),
            ("person", "miriam-makeba"),
            ("person", "nina-simone"),
        ],
    },
    {
        "id": "tour-forschen-heilen-erfinden",
        "num": "Tour 7",
        "title": "Forschen, heilen, erfinden – bis ins All",
        "display_span": "1805–1992",
        "description": "Von Mary Seacoles Krankenpflege im Krimkrieg über Alice Balls Lepra-Therapie, Charles R. Drews Blutbanken und Patricia Baths Laser-Behandlung des Grauen Stars bis zu Mae Jemisons Flug ins All (1992): Stationen über Forschung, Medizin und Erfindungen, die Leben verbessern.",
        "primary": "#1A5872",
        "accent": "#A9CB80",
        "stations": [
            ("person", "mary-seacole"),
            ("person", "george-washington-carver"),
            ("person", "08-alice-ball"),
            ("person", "charles-r-drew"),
            ("person", "24-mary-beatrice-davidson-kenner"),
            ("person", "13-marie-und-albert-brown"),
            ("person", "19-patricia-bath"),
            ("person", "11-lonnie-johnson"),
            ("person", "mae-jemison"),
        ],
    },
]

DACH_BRIDGE_SLUGS = {
    "10-angelo-soliman",
    "22-may-ayim",
    "fasia-jansen",
    "anton-wilhelm-amo",
    "percy-lavon-julian",
    "afrodeutsche-bewegung-isd-farbe-bekennen",
    "black-lives-matter-und-schwarze-geschichte-dach",
    "black-history-month-oesterreich-pamo",
}


def _build_tour_lookups() -> tuple[dict[str, list[dict]], dict[str, list[dict]]]:
    """Erstellt inverse Lookups von Personen- und Ereignis-Slugs auf ihre zugehörigen Themen-Touren."""
    person_to_tours: dict[str, list[dict]] = {}
    event_to_tours: dict[str, list[dict]] = {}
    for tour in TOURS:
        for st_type, slug in tour["stations"]:
            target = person_to_tours if st_type == "person" else event_to_tours
            target.setdefault(slug, []).append(tour)
    return person_to_tours, event_to_tours


def _render_tour_badges(tours_list: list[dict], slug: str, asset_prefix: str) -> str:
    """Rendert klickbare 'Teil von Themen-Tour →'-Chips für Personen- & Ereignis-Detailseiten."""
    if not tours_list:
        return ""
    chips = []
    for t in tours_list:
        href = f"{asset_prefix}touren/{esc(t['id'])}/?station={esc(slug)}"
        chips.append(
            f'          <a href="{href}" class="tour-badge-link" '
            f'style="--tour-primary: {esc(t["primary"])}; --tour-accent: {esc(t["accent"])};">'
            f'<span class="tour-badge-link__num">{esc(t["num"])}</span>'
            f'<span class="tour-badge-link__title">{esc(t["title"])}</span>'
            f'<span aria-hidden="true">→</span></a>'
        )
    return (
        f'\n      <section class="tour-badges-section" aria-label="Zugehörige Themen-Touren">\n'
        f'        <p class="tour-badges-section__label">Teil von Themen-Tour (inkl. Audio-Guide DE/EN):</p>\n'
        f'        <div class="tour-badges-list">\n'
        + "\n".join(chips)
        + "\n        </div>\n      </section>"
    )


def render_poster_footband(band_label: str) -> str:
    """Rendert das randlose Canva-Signatur-Fußband am unteren Rand von .poster-sheet."""
    return f"""      <footer class="poster-footband" aria-label="Plakat-Signatur">
        <span class="poster-footband__star" aria-hidden="true">★</span>
        <span class="poster-footband__text">{esc(band_label)} · BLACK HISTORY MONTH</span>
        <span class="poster-footband__star" aria-hidden="true">★</span>
      </footer>"""


def extract_person_sort_year(dates_str: str) -> int:
    """Liest das Geburts- bzw. Schlüssel-Jahr einer Persönlichkeit aus dem Datums-Feld."""
    match = re.search(r"\b(1[2-9]\d{2}|20[0-2]\d)\b", dates_str or "")
    if match:
        return int(match.group(1))
    raise ValueError(f"Kein gültiges Jahr gefunden in: {dates_str!r}")


def get_epoch_id(year: int) -> str:
    if year < 1800:
        return "13-18"
    if year < 1900:
        return "19"
    if year < 1970:
        return "1900-1969"
    return "ab-1970"


def _strip_md_and_normalize_spoken(text: str) -> str:
    """Bereinigt Text für flüssiges Vorlesen über die Web Speech API."""
    s = clean_text(text or "")
    # Markdown-Kursiv entfernen, Gender-Sternchen (Aktivist*innen) nicht antasten
    s = re.sub(r"(?<!\w)\*([^*]+?)\*(?!\w)", r"\1", s)
    # Häufige Abkürzungen sprechfreundlich ausschreiben
    replacements = [
        ("z. B.", "zum Beispiel"),
        ("z.B.", "zum Beispiel"),
        ("u. a.", "unter anderem"),
        ("u.a.", "unter anderem"),
        ("bzw.", "beziehungsweise"),
        ("ca.", "etwa"),
        ("v. a.", "vor allem"),
        ("Jh.", "Jahrhundert"),
        ("Nr.", "Nummer"),
        ("Mio.", "Millionen"),
        ("Mrd.", "Milliarden"),
    ]
    for old, new in replacements:
        s = s.replace(old, new)
    s = s.replace("~", "etwa ")
    s = s.replace("·", ",")
    s = re.sub(r"\s+", " ", s).strip()
    return s


def _format_spoken_dates(dates_str: str) -> str:
    s = clean_text(dates_str or "")
    if s.startswith("Patent "):
        return f"bekannt durch das Patent aus dem Jahr {s.replace('Patent ', '').strip()}"
    s = s.replace("✶", "geboren ").replace("†", ", gestorben ")
    s = s.replace("·", ",")
    s = s.replace("~", "etwa ").replace("ca.", "etwa ")
    s = re.sub(r",\s*,", ",", s)
    # „geboren 1957 USA“ glätten
    s = re.sub(r"\bUSA\b", "in den Vereinigten Staaten", s)
    s = re.sub(r"\s+,", ",", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def _split_german_sentences(text: str) -> list[str]:
    """Teilt deutschen Text nur an echten Satzenden (schützt Daten wie '7. März', 'Dr.', 'geb.', 'E.')."""
    protected = text
    # Geschützte Abkürzungen & Ordinalzahlen temporär maskieren
    protected = re.sub(r"\b(\d{1,2})\.\s", r"\1<DOT> ", protected)
    protected = re.sub(r"\b(Dr|Prof|St|Nr|geb|bzw|ca|usw|vgl|Mio|Mrd|Inc|Jr|Sr|Ltd|Co|vs)\.\s", r"\1<DOT> ", protected)
    protected = re.sub(r"\b([A-ZÄÖÜ])\.\s", r"\1<DOT> ", protected)
    protected = re.sub(r"\b(u|z)\.\s*(a|B)\.\s", lambda m: f"{m.group(1)}<DOT> {m.group(2)}<DOT> ", protected)
    sents = [seg.strip().replace("<DOT>", ".") for seg in re.split(r"(?<=[.!?])\s+(?=[A-ZÄÖÜ„])", protected) if seg.strip()]
    return sents


def _trim_to_sentence_words(text: str, max_words: int, hard_limit: bool = False) -> str:
    """Wählt vollständige deutsche Sätze bis max_words ohne Abkürzungs- oder Datumsbrüche."""
    text = text.strip()
    if not text:
        return ""
    if len(text.split()) <= max_words:
        return text if text.endswith((".", "!", "?")) else text + "."
    sentences = _split_german_sentences(text)
    if not sentences:
        return text if text.endswith((".", "!", "?")) else text + "."
    picked: list[str] = []
    count = 0
    for sent in sentences:
        sw = len(sent.split())
        if count + sw <= max_words or not picked:
            picked.append(sent)
            count += sw
        else:
            break
    out = " ".join(picked)
    if hard_limit and len(out.split()) > max_words + 16:
        # Nur als letzter Ausweg an Gedankenstrich/Semikolon/Komma kürzen
        for sep in (" – ", "; ", ", "):
            if sep in out:
                head = out.split(sep, 1)[0].strip()
                if len(head.split()) >= 12:
                    return head.rstrip(".,;:") + "."
    return out if out.endswith((".", "!", "?")) else out + "."


def _format_quote_line(quote_txt: str, max_words: int = 24) -> str:
    q = _trim_to_sentence_words(quote_txt, max_words, hard_limit=True).strip()
    # Doppelte Satzzeichen vor schließendem Anführungszeichen vermeiden
    q_inner = q.rstrip(".,;:")
    if not q_inner.endswith(("!", "?")):
        q_inner += "."
    return f"Ein prägendes Zitat lautet: „{q_inner}“"


def generate_audio_guide_script(p: dict) -> str:
    """Erzeugt ein flüssig sprechbares 60-Sekunden-Museums-Audio-Guide-Skript (~115–155 Wörter)."""
    name = _strip_md_and_normalize_spoken(p["name"])
    dates_spoken = _format_spoken_dates(p["dates"])
    intro = f"Willkommen bei {name}, {dates_spoken}."

    leben = _strip_md_and_normalize_spoken(p["leben"])
    # Knappe Poster-Stichpunktanfänge flüssig anmoderieren
    if leben.startswith(("Wuchs ", "Erwarb ")):
        leben = f"{name} {leben[0].lower()}{leben[1:]}"
    leistung = _strip_md_and_normalize_spoken(p["leistung"])
    quote_txt = _strip_md_and_normalize_spoken(p["verified_quote"]["text"])
    wusstest = _strip_md_and_normalize_spoken(p["wusstest"])
    outro = "Entdecke jetzt unten den Zeitstrahl, die vertiefte Biografie und alle geprüften Quellen."

    leben_short = _trim_to_sentence_words(leben, 36)
    leistung_short = _trim_to_sentence_words(leistung, 40)
    quote_line = _format_quote_line(quote_txt, 22)
    wusstest_short = _trim_to_sentence_words(wusstest, 34)
    wusstest_line = f"Wusstest du? {wusstest_short}"

    parts = [intro, leben_short, leistung_short, quote_line, wusstest_line, outro]
    script = " ".join(parts)

    # Wenn zu kurz (< 115 Wörter), vollständigen ersten Satz der Leistung/Wusstest/Bio großzügiger behalten
    if len(script.split()) < 115:
        leben_short = _trim_to_sentence_words(leben, 50)
        leistung_short = _trim_to_sentence_words(leistung, 54)
        wusstest_short = _trim_to_sentence_words(wusstest, 42)
        parts = [intro, leben_short, leistung_short, quote_line, f"Wusstest du? {wusstest_short}", outro]
        script = " ".join(parts)

    # Falls noch < 115 Wörter (knappe Poster-Kurztexte), vollständige Sätze aus expanded_bio ergänzen
    if len(script.split()) < 115 and p.get("expanded_bio"):
        first_bio = (
            p["expanded_bio"][0]
            if isinstance(p["expanded_bio"], list)
            else re.split(r"\n\s*\n", p["expanded_bio"].strip())[0]
        )
        bio_clean = _strip_md_and_normalize_spoken(first_bio)
        bio_sents = _split_german_sentences(bio_clean)
        insert_pos = 2
        for extra_raw in bio_sents[:2]:
            extra = extra_raw.strip()
            if not extra.endswith((".", "!", "?")):
                extra += "."
            if extra.lower()[:28] not in leben_short.lower() and extra.lower()[:28] not in leistung_short.lower():
                if len(script.split()) + len(extra.split()) <= 156:
                    parts.insert(insert_pos, extra)
                    insert_pos += 1
                    script = " ".join(parts)
            if len(script.split()) >= 115:
                break

    # Falls über 156 Wörter, sauber an Satz- oder Nebensatzgrenzen straffen (kein Wortabbruch)
    if len(script.split()) > 156:
        leben_short = _trim_to_sentence_words(leben, 28, hard_limit=True)
        leistung_short = _trim_to_sentence_words(leistung, 30, hard_limit=True)
        quote_line = _format_quote_line(quote_txt, 18)
        wusstest_short = _trim_to_sentence_words(wusstest, 24, hard_limit=True)
        parts = [intro, leben_short, leistung_short, quote_line, f"Wusstest du? {wusstest_short}", outro]
        script = " ".join(parts)

    if len(script.split()) > 162:
        # Falls ein einzelner Satz immer noch sehr lang ist, Zitat knapp weglassen (steht direkt links neben dem Porträt)
        parts = [intro, leben_short, leistung_short, f"Wusstest du? {wusstest_short}", outro]
        script = " ".join(parts)

    return re.sub(r"\s+", " ", script).strip()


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

    # 3) Alle 50 historischen Ereignisse (20 Basis + 30 Erweiterung, chronologisch nach sort_year)
    events_extra_30_raw = json.loads(EVENTS_EXTRA_30_PATH.read_text(encoding="utf-8"))
    all_events_raw = list(events20_raw) + list(events_extra_30_raw)
    events = []
    for e in sorted(all_events_raw, key=lambda x: (int(x["sort_year"]), x["slug"])):
        slug = e["slug"].strip()
        cat_label = clean_text(e["category"])
        cat_id = EVENT_CAT_BY_LABEL[cat_label]
        pal = EVENT_CATEGORY_PALETTES[cat_id]

        # Nur existierende Slugs aus unseren 56 Persönlichkeiten zulassen!
        valid_related_people = []
        for ps in e.get("related_people", []):
            if ps in people_by_slug and ps not in valid_related_people:
                valid_related_people.append(ps)

        if "coords" in e and isinstance(e["coords"], (list, tuple)) and len(e["coords"]) == 2:
            WORLDMAP3D_EVENT_COORDS[slug] = (int(e["coords"][0]), int(e["coords"][1]))
        if "regions" in e and e["regions"]:
            EVENT_REGIONS[slug] = list(e["regions"])

        valid_gallery = []
        for gi in e.get("gallery", []):
            ps = gi.get("person_slug", "")
            if ps in people_by_slug:
                valid_gallery.append({"person_slug": ps, "caption": clean_text(gi.get("caption", ""))})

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
            "gallery": valid_gallery,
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

    # 4) Die 30 Kapitel „Mahnmale & Gedenken“ (streng FSK 0, würdevoll & historisch fundiert)
    gedenken_30_raw = json.loads(GEDENKEN_30_PATH.read_text(encoding="utf-8"))
    memorials = []
    for g in sorted(gedenken_30_raw, key=lambda x: (int(x["sort_year"]), x["slug"])):
        slug = g["slug"].strip()
        cat_label = clean_text(g["category"])
        cat_id = MEMORIAL_CAT_BY_LABEL[cat_label]
        pal = MEMORIAL_CATEGORY_PALETTES[cat_id]

        valid_related_people = []
        for ps in g.get("related_people", []):
            if ps in people_by_slug and ps not in valid_related_people:
                valid_related_people.append(ps)

        valid_gallery = []
        for gi in g.get("gallery", []):
            ps = gi.get("person_slug", "")
            if ps in people_by_slug:
                valid_gallery.append({"person_slug": ps, "caption": clean_text(gi.get("caption", ""))})

        memorials.append({
            "slug": slug,
            "title": clean_text(g["title"]),
            "url": f"{BASE_URL}/gedenken/{slug}/",
            "period": clean_text(g["period"]),
            "sort_year": int(g["sort_year"]),
            "location": clean_text(g["location"]),
            "cat_id": cat_id,
            "cat_label": cat_label,
            "regions": list(g["regions"]),
            "coords": (int(g["coords"][0]), int(g["coords"][1])),
            "epoch": get_epoch_id(int(g["sort_year"])),
            "summary": clean_text(g["summary"]),
            "narrative": g["narrative"],
            "key_facts": [clean_text(x) for x in g["key_facts"]],
            "timeline": [[clean_text(y), clean_text(d)] for y, d in g["timeline"]],
            "related_people": valid_related_people,
            "gallery": valid_gallery,
            "impact": clean_text(g["impact"]),
            "reflection": clean_text(g["reflection"]),
            "verified_quote": {
                "text": clean_text(g["verified_quote"]["text"]),
                "attribution": clean_text(g["verified_quote"]["attribution"]),
                "source_url": g["verified_quote"]["source_url"].strip(),
            },
            "sources": [[clean_text(t), u.strip(), clean_text(c)] for t, u, c in g["sources"]],
            "palette": pal,
        })

    memorials_by_slug = {m["slug"]: m for m in memorials}

    # Auch related_events bei allen 56 Personen gegen existierende 50 Event-Slugs absichern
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
    # sowie Regionen, sort_year, Epoche & 60-Sekunden-Audio-Guide-Skript ergänzen
    photo_sources_path = REPO_DIR / "data" / "photo_sources.json"
    photo_map = {}
    if photo_sources_path.exists():
        photo_map = json.loads(photo_sources_path.read_text(encoding="utf-8")).get("events_and_memorials", {})

    for p in people:
        p["related_events"].sort(key=lambda es: (events_by_slug[es]["sort_year"], es))
        p["regions"] = list(PERSON_REGIONS[p["slug"]])
        p["sort_year"] = extract_person_sort_year(p["dates"])
        p["epoch"] = get_epoch_id(p["sort_year"])
        p["audio_script"] = generate_audio_guide_script(p)
        src0 = p["sources"][0] if p["sources"] else ["Archiv & Quellen", BASE_URL, "Archiv"]
        p["portrait_source"] = {"label": f"{src0[0]} ({extract_domain(src0[1])})", "url": src0[1]}

    for ev in events:
        ev["regions"] = list(EVENT_REGIONS[ev["slug"]])
        ev["epoch"] = get_epoch_id(ev["sort_year"])
        ev["photo"] = photo_map.get(ev["slug"])

    for m in memorials:
        m["photo"] = photo_map.get(m["slug"])

    return people, people_by_slug, events, events_by_slug, memorials, memorials_by_slug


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
    noindex: bool = False,
    include_interactive: bool = False,
    include_worldmap3d: bool = False,
    include_quizapp: bool = False,
    include_tourdata: bool = False,
    include_tourapp: bool = False,
) -> str:
    esc = html.escape
    hashes = sri if sri is not None else get_asset_sri()
    effective_og_image = og_image if og_image else f"{BASE_URL}/assets/portraits/rosa-parks.jpg"
    robots_tag = '\n  <meta name="robots" content="noindex, nofollow">' if noindex else ""
    og_image_tag = (
        f'\n  <meta property="og:image" content="{esc(effective_og_image)}">'
        f'\n  <meta name="twitter:card" content="summary_large_image">'
        f'\n  <meta name="twitter:image" content="{esc(effective_og_image)}">'
    )
    interactive_tag = (
        f'\n  <script defer src="{asset_prefix}assets/interactive.js" integrity="{hashes["interactive"]}" crossorigin="anonymous"></script>'
        if include_interactive
        else ""
    )
    worldmap3d_tag = (
        f'\n  <script defer src="{asset_prefix}assets/worldmap3d.js" integrity="{hashes["worldmap3d"]}" crossorigin="anonymous"></script>'
        if include_worldmap3d
        else ""
    )
    quizapp_tag = (
        f'\n  <script defer src="{asset_prefix}assets/quizapp.js" integrity="{hashes["quizapp"]}" crossorigin="anonymous"></script>'
        if include_quizapp
        else ""
    )
    tourdata_tag = (
        f'\n  <script defer src="{asset_prefix}assets/tour-data.js" integrity="{hashes["tourdata"]}" crossorigin="anonymous"></script>'
        if include_tourdata
        else ""
    )
    tourapp_tag = (
        f'\n  <script defer src="{asset_prefix}assets/tourapp.js" integrity="{hashes["tourapp"]}" crossorigin="anonymous"></script>'
        if include_tourapp
        else ""
    )
    privacy_href = f"{asset_prefix}datenschutz/"
    mode_attr = ' data-cyborg-mode="privacy"' if privacy_mode else ""
    return f"""<!DOCTYPE html>
<html lang="de-AT">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta http-equiv="Content-Security-Policy" content="{CSP_POLICY}">
  <meta name="referrer" content="no-referrer">{robots_tag}
  <title>{esc(title)}</title>
  <meta name="description" content="{esc(description)}">
  <meta name="theme-color" content="#FAF7F0">
  <link rel="icon" type="image/svg+xml" href="{asset_prefix}assets/favicon.svg">
  <link rel="manifest" href="{asset_prefix}site.webmanifest">
  <link rel="canonical" href="{esc(canonical_url)}">
  <link rel="expect" href="#main-content" blocking="render">
  <meta property="og:type" content="{esc(og_type)}">
  <meta property="og:locale" content="de_AT">
  <meta property="og:site_name" content="Black History Month – Digitale Ausstellung">
  <meta property="og:title" content="{esc(title)}">
  <meta property="og:description" content="{esc(description)}">
  <meta property="og:url" content="{esc(canonical_url)}">{og_image_tag}
  <link rel="stylesheet" href="{asset_prefix}assets/style.css" integrity="{hashes['style']}" crossorigin="anonymous">
  <script src="{asset_prefix}assets/cyborg-guard.js" integrity="{hashes['guard']}" crossorigin="anonymous" data-privacy-href="{privacy_href}"{mode_attr}></script>
  <script defer src="{asset_prefix}assets/app.js" integrity="{hashes['app']}" crossorigin="anonymous"></script>
  <script defer src="{asset_prefix}assets/cyborg-media.js" integrity="{hashes['cyborg_media']}" crossorigin="anonymous"></script>{interactive_tag}{worldmap3d_tag}{quizapp_tag}{tourdata_tag}{tourapp_tag}
</head>"""


esc = html.escape

def _get_live_counts(jz_data: dict | None = None) -> dict[str, int]:
    """Leitet Jetztzeit-, Foto-, Podcast-, Kollektiv- und Touren-Zähler dynamisch aus den Daten ab."""
    data = jz_data if jz_data is not None else load_jetztzeit_data()
    dach = data.get("dach_raum", [])
    intl = data.get("international", [])
    all_profiles = dach + intl
    n_jz_photos = sum(
        1 for prof in all_profiles
        if prof.get("photo", {}).get("status") == "VERIFIED_WIKIMEDIA_DOWNLOADED"
        and (REPO_DIR / "assets" / "jetztzeit" / f"{prof['slug']}.jpg").exists()
    )
    n_podcasts = len(data.get("podcasts_und_formate", []))
    n_collectives = len(data.get("kollektive_und_netzwerke_dach", []))
    quiz_path = REPO_DIR / "data" / "quiz-katalog-100.json"
    n_quiz = len(json.loads(quiz_path.read_text(encoding="utf-8"))) if quiz_path.exists() else 100
    return {
        "jz_total": len(all_profiles),
        "jz_dach": len(dach),
        "jz_intl": len(intl),
        "jz_photos": n_jz_photos,
        "podcasts": n_podcasts,
        "collectives": n_collectives,
        "podcasts_total": n_podcasts + n_collectives,
        "tours": len(TOURS),
        "tour_stations": sum(len(t["stations"]) for t in TOURS),
        "quiz": n_quiz,
    }


SECTION_ICONS = {
    "people": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="12" cy="9.5" r="2.8"/><path d="M7.2 18.2a5.2 5.2 0 0 1 9.6 0"/><circle cx="12" cy="5.2" r="0.6" fill="currentColor" stroke="none"/></svg>',
    "events": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.8 14.6 9.4 21.2 12 14.6 14.6 12 21.2 9.4 14.6 2.8 12 9.4 9.4Z"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/></svg>',
    "memorials": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 6.5c1.9 2.3 3 4.1 3 5.8a3 3 0 1 1-6 0c0-1.7 1.1-3.5 3-5.8Z"/><path d="M8.5 17.5h7"/></svg>',
    "jetztzeit": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.2"/><path d="M12 3.5v2.3M12 18.2v2.3M3.5 12h2.3M18.2 12h2.3"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/></svg>',
    "podcasts": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9.2" y="4" width="5.6" height="9.2" rx="2.8"/><path d="M6.2 11.4a5.8 5.8 0 0 0 11.6 0"/><path d="M12 17.2V20M9 20h6"/><path d="M3.5 9.5v3M20.5 9.5v3"/></svg>',
    "explore": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2"/><polygon points="15.8 8.2 13.6 13.6 8.2 15.8 10.4 10.4 15.8 8.2"/></svg>',
    "worldmap3d": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4.2" ry="9"/><path d="M3.4 9.2h17.2M3.4 14.8h17.2"/></svg>',
    "tours": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6.2-5.4-6.2-10.4a6.2 6.2 0 1 1 12.4 0C18.2 15.6 12 21 12 21Z"/><polygon points="12 7.8 14.5 10.6 12 13.4 9.5 10.6 12 7.8"/></svg>',
    "quiz": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 4.5h9v4.8a4.5 4.5 0 0 1-9 0V4.5Z"/><path d="M7.5 6.2H4.5v1.6a2.6 2.6 0 0 0 3 2.5M16.5 6.2h3v1.6a2.6 2.6 0 0 1-3 2.5"/><path d="M12 13.8v4.7M8.5 19.5h7"/></svg>',
    "privacy": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.2 19 6v5.8c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6l7-2.8Z"/><path d="m9.2 12.2 2 2 3.8-4"/></svg>',
}

SECTION_LABELS = {
    "people": "Persönlichkeiten",
    "events": "Momente",
    "memorials": "Gedenken",
    "jetztzeit": "Jetztzeit",
    "podcasts": "Podcasts & Vereine",
    "explore": "Zeitreise",
    "worldmap3d": "3D-Weltkarte",
    "tours": "Touren",
    "quiz": "Quiz",
    "privacy": "Datenschutz",
}


def render_header(
    root_prefix: str,
    active_section: str,
    people_count: int,
    events_count: int,
    narrow: bool = False,
    show_detail_actions: bool = False,
    memorials_count: int = 30,
    jetztzeit_count: int | None = None,
    podcasts_total_count: int | None = None,
    podcasts_count: int | None = None,
    collectives_count: int | None = None,
    tours_count: int | None = None,
    quiz_count: int | None = None,
) -> str:
    counts = _get_live_counts()
    n_jz = jetztzeit_count if jetztzeit_count is not None else counts["jz_total"]
    n_pod = podcasts_count if podcasts_count is not None else counts["podcasts"]
    n_col = collectives_count if collectives_count is not None else counts["collectives"]
    n_pod_total = podcasts_total_count if podcasts_total_count is not None else (n_pod + n_col)
    n_tours = tours_count if tours_count is not None else counts["tours"]
    n_quiz = quiz_count if quiz_count is not None else counts["quiz"]

    inner_cls = "site-header__inner site-header__inner--narrow" if narrow else "site-header__inner"
    people_href = root_prefix if root_prefix else "./"
    privacy_href = f"{root_prefix}datenschutz/"

    active_label = SECTION_LABELS.get(active_section, "Ausstellung")
    active_icon = SECTION_ICONS.get(active_section, SECTION_ICONS["people"])

    groups = [
        (
            "Ausstellung & Geschichte",
            [
                ("people", people_href, "Persönlichkeiten", "Porträts, Biografien & Zeitstrahlen", str(people_count), "#8F2D36", False),
                ("events", f"{root_prefix}ereignisse/", "Momente", "Meilensteine von 1235 bis heute", str(events_count), "#1D3564", False),
                ("memorials", f"{root_prefix}gedenken/", "Gedenken", "Mahnmale · würdevoll & FSK 0", str(memorials_count), "#2B3245", False),
            ],
        ),
        (
            "Gegenwart & Community",
            [
                ("jetztzeit", f"{root_prefix}jetztzeit/", "Jetztzeit", f"{n_jz} Stimmen · DACH & International", str(n_jz), "#0F5C5C", True),
                ("podcasts", f"{root_prefix}podcasts/", "Podcasts & Vereine", f"{n_pod} Podcasts & {n_col} DACH-Kollektive", str(n_pod_total), "#7A2444", True),
            ],
        ),
        (
            "Interaktiv entdecken",
            [
                ("explore", f"{root_prefix}entdecken/", "Zeitreise", "Gesamt-Zeitstrahl & Regionen", "", "#1E5650", False),
                ("worldmap3d", f"{root_prefix}weltkarte/", "3D-Weltkarte", "Stationen weltweit anfliegen", "", "#134E5E", False),
                ("tours", f"{root_prefix}touren/", "Touren", f"{n_tours} kuratierte Entdeckungsreisen", str(n_tours), "#9C4221", False),
                ("quiz", f"{root_prefix}quiz/", "Quiz", f"{n_quiz} Fragen · Zufallsmodus", str(n_quiz), "#4A2C6B", False),
            ],
        ),
    ]

    item_idx = 0
    groups_html = []
    for group_title, entries in groups:
        links_html = []
        for sec_id, href, label, sub, count_str, color_hex, is_new in entries:
            cur = ' aria-current="page"' if sec_id == active_section else ""
            icon_svg = SECTION_ICONS[sec_id]
            new_badge = '<span class="nav-drawer__new">NEU</span>' if is_new else ""
            count_badge = f'<span class="nav-drawer__badge">{esc(count_str)}</span>' if count_str else '<span class="nav-drawer__badge" aria-hidden="true">→</span>'
            links_html.append(
                f'''              <li>
                <a href="{href}" class="nav-drawer__link"{cur} style="--item-color: {color_hex}; --item-i: {item_idx};">
                  <span class="nav-drawer__icon">{icon_svg}</span>
                  <span class="nav-drawer__text">
                    <span class="nav-drawer__label">{esc(label)} {new_badge}</span>
                    <span class="nav-drawer__sub">{esc(sub)}</span>
                  </span>
                  {count_badge}
                </a>
              </li>'''
            )
            item_idx += 1
        groups_html.append(
            f'''          <div class="nav-drawer__group">
            <p class="nav-drawer__group-title">{esc(group_title)}</p>
            <ul class="nav-drawer__list">
{chr(10).join(links_html)}
            </ul>
          </div>'''
        )

    share_html = ""
    if show_detail_actions:
        share_html = f'        <button type="button" id="share-btn" class="btn btn--ghost header-share-btn" aria-label="Diese Seite teilen">{POSTER_UI_ICONS["share"]}<span class="header-share-btn__label">Teilen</span></button>\n'

    return f"""  <header class="site-header">
    <div class="{inner_cls}">
      <a href="{people_href}" class="brand-link">
        <span class="brand-mark" aria-hidden="true"></span>
        <span>BLACK HISTORY MONTH</span>
      </a>
      <div class="header-controls">
        <span class="header-section-pill" aria-label="Aktueller Bereich: {esc(active_label)}">
          <span class="header-section-pill__icon">{active_icon}</span>
          <span>{esc(active_label)}</span>
          <span class="header-section-pill__dot" aria-hidden="true"></span>
        </span>
{share_html}        <button type="button" id="nav-drawer-open" class="menu-trigger" aria-expanded="false" aria-controls="nav-drawer" aria-label="Menü und Bereiche öffnen">
          <span class="menu-trigger__bars" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
          </span>
          <span class="menu-trigger__label">Menü</span>
        </button>
      </div>
    </div>
  </header>
  <dialog class="nav-drawer" id="nav-drawer" closedby="any" aria-label="Bereiche der Ausstellung">
    <div class="nav-drawer__scroller">
      <nav class="nav-drawer__sheet" aria-label="Hauptnavigation">
        <div class="nav-drawer__head">
          <div class="nav-drawer__brand">
            <span class="nav-drawer__eyebrow">Black History Month</span>
            <span class="nav-drawer__title">Bereiche der Ausstellung</span>
          </div>
          <button type="button" id="nav-drawer-close" class="nav-drawer__close" aria-label="Menü schließen" autofocus>✕</button>
        </div>
        <div class="nav-drawer__body">
{chr(10).join(groups_html)}
        </div>
        <div class="nav-drawer__foot">
          <a href="{privacy_href}">Datenschutz &amp; Sicherheit</a>
          <span class="nav-drawer__fsk">FSK 0</span>
        </div>
      </nav>
      <div class="nav-drawer__spacer" aria-hidden="true"></div>
    </div>
  </dialog>"""


def render_footer(
    root_prefix: str,
    people_count: int,
    events_count: int,
    narrow: bool = False,
    memorials_count: int = 30,
    jetztzeit_count: int | None = None,
    podcasts_total_count: int | None = None,
) -> str:
    counts = _get_live_counts()
    n_jz = jetztzeit_count if jetztzeit_count is not None else counts["jz_total"]
    n_pod_total = podcasts_total_count if podcasts_total_count is not None else counts["podcasts_total"]
    inner_cls = "site-footer__inner site-footer__inner--narrow" if narrow else "site-footer__inner"
    people_href = root_prefix if root_prefix else "./"
    events_href = f"{root_prefix}ereignisse/"
    memorials_href = f"{root_prefix}gedenken/"
    jetztzeit_href = f"{root_prefix}jetztzeit/"
    podcasts_href = f"{root_prefix}podcasts/"
    explore_href = f"{root_prefix}entdecken/"
    world3d_href = f"{root_prefix}weltkarte/"
    tours_href = f"{root_prefix}touren/"
    quiz_href = f"{root_prefix}quiz/"
    privacy_href = f"{root_prefix}datenschutz/"
    return f"""  <footer class="site-footer">
    <div class="{inner_cls}">
      <div class="site-footer__grid">
        <div class="site-footer__col site-footer__col--brand">
          <span class="site-footer__brand">★ BLACK HISTORY MONTH ★</span>
          <p class="site-footer__tagline">Digitale Ausstellung zum Black History Month · FSK 0 · Österreich, Deutschland &amp; Schweiz</p>
        </div>
        <nav class="site-footer__col" aria-label="Ausstellung">
          <p class="site-footer__heading">Ausstellung</p>
          <ul class="site-footer__links" role="list">
            <li><a href="{people_href}">Persönlichkeiten ({people_count})</a></li>
            <li><a href="{events_href}">Momente ({events_count})</a></li>
            <li><a href="{memorials_href}">Gedenken ({memorials_count})</a></li>
          </ul>
        </nav>
        <nav class="site-footer__col" aria-label="Gegenwart">
          <p class="site-footer__heading">Gegenwart</p>
          <ul class="site-footer__links" role="list">
            <li><a href="{jetztzeit_href}">Jetztzeit ({n_jz})</a></li>
            <li><a href="{podcasts_href}">Podcasts &amp; Vereine ({n_pod_total})</a></li>
            <li><a href="{privacy_href}">Datenschutz &amp; Sicherheit</a></li>
          </ul>
        </nav>
        <nav class="site-footer__col" aria-label="Entdecken">
          <p class="site-footer__heading">Entdecken</p>
          <ul class="site-footer__links" role="list">
            <li><a href="{explore_href}">Zeitreise</a></li>
            <li><a href="{world3d_href}">3D-Weltkarte</a></li>
            <li><a href="{tours_href}">{counts['tours']} Touren</a></li>
            <li><a href="{quiz_href}">Quiz-App ({counts['quiz']})</a></li>
          </ul>
        </nav>
      </div>
      <p class="site-footer__colophon">0 Tracking-Cookies · 0 Drittanbieter-Schriftarten · HTTPS, CSP &amp; SHA-384-SRI · peribhm.github.io</p>
    </div>
  </footer>"""


def render_journey_strip(
    root_prefix: str,
    active_section: str,
    people_count: int,
    events_count: int,
    memorials_count: int = 30,
    jetztzeit_count: int | None = None,
    podcasts_total_count: int | None = None,
    jz_photos_count: int | None = None,
    podcasts_count: int | None = None,
    collectives_count: int | None = None,
    tours_count: int | None = None,
    quiz_count: int | None = None,
    dach_callout: bool = False,
) -> str:
    counts = _get_live_counts()
    n_jz = jetztzeit_count if jetztzeit_count is not None else counts["jz_total"]
    n_photos = jz_photos_count if jz_photos_count is not None else counts["jz_photos"]
    n_pod = podcasts_count if podcasts_count is not None else counts["podcasts"]
    n_col = collectives_count if collectives_count is not None else counts["collectives"]
    n_pod_total = podcasts_total_count if podcasts_total_count is not None else (n_pod + n_col)
    n_tours = tours_count if tours_count is not None else counts["tours"]
    n_quiz = quiz_count if quiz_count is not None else counts["quiz"]

    people_href = root_prefix if root_prefix else "./"
    items = [
        ("people", people_href, f"Persönlichkeiten ({people_count})", "Porträts, Biografien, Zeitstrahlen & Quellen"),
        ("events", f"{root_prefix}ereignisse/", f"Momente ({events_count})", "Meilensteine von 1235 bis heute"),
        ("memorials", f"{root_prefix}gedenken/", f"Mahnmale & Gedenken ({memorials_count})", "Schwere Kapitel · würdevoll & FSK 0"),
        ("jetztzeit", f"{root_prefix}jetztzeit/", f"Jetztzeit ({n_jz})", f"{n_jz} Stimmen · DACH & International · {n_photos} CC-Porträts"),
        ("podcasts", f"{root_prefix}podcasts/", f"Podcasts & Vereine ({n_pod_total})", f"{n_pod} Podcasts & {n_col} DACH-Kollektive zum Weiterhören"),
        ("worldmap3d", f"{root_prefix}weltkarte/", "3D-Weltkarte", f"{people_count + events_count + memorials_count} Stationen interaktiv anfliegen"),
        ("tours", f"{root_prefix}touren/", f"{n_tours} Touren", "Klickbare Zeitstrahl-Entdeckungsreisen"),
        ("quiz", f"{root_prefix}quiz/", "Quiz-App", f"{n_quiz} Fragen · Zufallsmodus & Rekorde"),
    ]
    cards = []
    for sec_id, href, title, sub in items:
        cur = ' aria-current="page"' if sec_id == active_section else ""
        cards.append(
            f'''        <a href="{href}" class="journey-card"{cur}>
          <span class="journey-card__top"><span>{title}</span><span aria-hidden="true">→</span></span>
          <span class="journey-card__sub">{sub}</span>
        </a>'''
        )
    dach_html = ""
    if dach_callout:
        dach_html = f"""      <aside class="journey-dach-callout" aria-label="Brücke in die DACH-Gegenwart">
        <p><strong>Heute aktiv im DACH-Raum:</strong> Entdecke {counts['jz_dach']} Gegenwarts-Stimmen &amp; {n_col} Vereine in Österreich, Deutschland und der Schweiz.</p>
        <div class="journey-dach-callout__links">
          <a href="{root_prefix}jetztzeit/" class="btn btn--ghost">Jetztzeit entdecken →</a>
          <a href="{root_prefix}podcasts/" class="btn btn--ghost">Podcasts &amp; Vereine →</a>
        </div>
      </aside>
"""
    return f"""    <nav class="journey-strip" aria-label="Weiter durch die Ausstellung">
      <div class="journey-strip__head">
        <h2 class="journey-strip__title">Weiter durch die Ausstellung</h2>
        <span class="journey-strip__fsk">FSK 0 · Für alle Altersgruppen</span>
      </div>
{dach_html}      <div class="journey-strip__grid">
{chr(10).join(cards)}
      </div>
    </nav>"""


def render_slideshow_html(
    gallery_items: list,
    people_by_slug: dict,
    asset_prefix: str,
    section_title: str = "Bildergalerie & Zeitzeug:innen",
    heading_id: str = "sec-slideshow",
) -> str:
    esc = html.escape
    if not gallery_items:
        return ""
    slides = []
    for idx, gi in enumerate(gallery_items):
        if gi.get("photo_rel"):
            img_src = f"{asset_prefix}{gi['photo_rel']}"
            img_alt = gi.get("alt") or gi.get("title") or "Historisches Ausstellungsfoto"
            name_html = esc(gi.get("title") or "Historische Aufnahme")
            caption = gi.get("caption") or img_alt
            src_url = gi.get("source_url") or ""
            src_label = gi.get("source_label") or "Wikimedia Commons"
            credit_html = (
                f'\n            <p class="photo-credit">Bildquelle: <a href="{esc(src_url)}" target="_blank" rel="noopener noreferrer">{esc(src_label)} ↗</a></p>'
                if src_url
                else ""
            )
            img_prio = 'fetchpriority="high"' if idx == 0 else ('loading="eager"' if idx == 1 else 'loading="lazy"')
            slides.append(
                f'''        <figure class="bhm-slideshow__slide bhm-slideshow__slide--photo" data-slide-index="{idx}">
          <div class="bhm-slideshow__img-col">
            <div class="bhm-slideshow__img-frame">
              <img class="bhm-slideshow__img bhm-slideshow__img--wide" src="{esc(img_src)}" alt="{esc(img_alt)}" data-source-url="{esc(src_url)}" data-source-label="{esc(src_label)}" width="640" height="440" {img_prio} decoding="async">
              <button type="button" class="portrait-zoom-btn bhm-slideshow__zoom-pill" data-cyborg-zoom aria-label="Bild im Vollbild öffnen und zoomen">{POSTER_UI_ICONS["expand"]}<span>Vollbild</span></button>
            </div>{credit_html}
          </div>
          <figcaption class="bhm-slideshow__meta">
            <p class="bhm-slideshow__name">{name_html}</p>
            <p class="bhm-slideshow__caption">{esc(caption)}</p>
            <div class="bhm-slideshow__actions">
              <button type="button" class="btn btn--primary" data-cyborg-zoom>{POSTER_UI_ICONS["expand"]}<span>Vollbild &amp; Zoom</span></button>
            </div>
          </figcaption>
        </figure>'''
            )
            continue

        ps = gi.get("person_slug", "")
        if ps not in people_by_slug:
            continue
        person = people_by_slug[ps]
        caption = gi.get("caption") or f"{person['name']} ({person['dates']}): {person['subtitle']}"
        psrc = person.get("portrait_source") or {}
        src_url = psrc.get("url", "")
        src_label = psrc.get("label", "Archivquelle")
        credit_html = (
            f'\n            <p class="photo-credit">Bildquelle: <a href="{esc(src_url)}" target="_blank" rel="noopener noreferrer">{esc(src_label)} ↗</a></p>'
            if src_url
            else ""
        )
        img_prio = 'fetchpriority="high"' if idx == 0 else ('loading="eager"' if idx == 1 else 'loading="lazy"')
        slides.append(
            f'''        <figure class="bhm-slideshow__slide" data-slide-index="{idx}">
          <div class="bhm-slideshow__img-col">
            <div class="bhm-slideshow__img-frame bhm-slideshow__img-frame--portrait">
              <img class="bhm-slideshow__img" src="{asset_prefix}assets/portraits/{esc(ps)}.jpg" alt="Porträt von {esc(person['name'])}" data-source-url="{esc(src_url)}" data-source-label="{esc(src_label)}" width="320" height="420" {img_prio} decoding="async">
              <button type="button" class="portrait-zoom-btn bhm-slideshow__zoom-pill" data-cyborg-zoom aria-label="Porträt von {esc(person['name'])} im Vollbild öffnen und zoomen">{POSTER_UI_ICONS["expand"]}<span>Vollbild</span></button>
            </div>{credit_html}
          </div>
          <figcaption class="bhm-slideshow__meta">
            <p class="bhm-slideshow__name">{esc(person['name'])} <span aria-hidden="true">·</span> {esc(format_card_dates(person['dates']))}</p>
            <p class="bhm-slideshow__caption">{esc(caption)}</p>
            <div class="bhm-slideshow__actions">
              <button type="button" class="btn btn--primary" data-cyborg-zoom>{POSTER_UI_ICONS["expand"]}<span>Vollbild &amp; Zoom</span></button>
              <a href="{asset_prefix}p/{esc(ps)}/" class="btn btn--ghost">Biografie öffnen →</a>
            </div>
          </figcaption>
        </figure>'''
        )
    if not slides:
        return ""
    controls = ""
    if len(slides) > 1:
        controls = '''        <div class="bhm-slideshow__controls">
          <button type="button" class="bhm-slideshow__btn" data-slide-dir="prev" aria-label="Vorheriges Bild">‹</button>
          <button type="button" class="bhm-slideshow__btn" data-slide-dir="next" aria-label="Nächstes Bild">›</button>
        </div>'''
    return f"""      <section class="bhm-slideshow" aria-labelledby="{esc(heading_id)}" aria-roledescription="carousel">
        <div class="bhm-slideshow__head">
          <h2 id="{esc(heading_id)}" class="bhm-slideshow__title">{esc(section_title)} ({len(slides)})</h2>
{controls}
        </div>
        <div class="bhm-slideshow__track" tabindex="0">
{chr(10).join(slides)}
        </div>
        <div class="bhm-slideshow__markers" aria-label="Folienauswahl"></div>
        <p class="bhm-slideshow__status visually-hidden" aria-live="polite">Bild 1 von {len(slides)}</p>
      </section>"""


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
def render_index_page(
    people: list,
    events: list,
    memorials_count: int = 30,
    sri: dict[str, str] | None = None,
) -> str:
    esc = html.escape
    n_people = len(people)
    n_events = len(events)
    counts = _get_live_counts()
    n_jz = counts["jz_total"]
    n_pod_total = counts["podcasts_total"]
    n_tours = counts["tours"]
    n_quiz = counts["quiz"]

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
        if idx < 2:
            img_loading = 'fetchpriority="high"'
        elif idx < 4:
            img_loading = 'loading="eager"'
        else:
            img_loading = 'loading="lazy"'
        pal = p["palette"]
        card_style = (
            f'--card-primary: {pal["primary"]}; '
            f'--card-secondary: {pal["secondary"]}; '
            f'--card-accent: {pal["accent"]}; '
            f'--card-ink: {pal["ink"]};'
        )
        card_dates = format_card_dates(p["dates"])
        sym_label, _ = get_person_symbol_meta(p["slug"])
        cards.append(f"""      <article class="card" data-filter-item data-category="{esc(p['cat_id'])}" data-search="{esc(search_blob)}" style="{card_style}">
        <img src="{esc(p['portrait_rel'])}" alt="Porträt von {esc(p['name'])}" width="454" height="701" {img_loading} decoding="async">
        <div class="card__body">
          <div class="card__meta">
            <span class="card__dates">{esc(card_dates)}</span>
            <span class="card__cat">{esc(p['cat_label'])}</span>
          </div>
          <div class="card__title-row">
            <h3><a href="p/{esc(p['slug'])}/" class="card-link">{esc(p['name'])}</a></h3>
            <span class="card__poster-sym" style="--sym-p: {pal['primary']}; --sym-s: {pal['secondary']}; --sym-a: {pal['accent']}; --sym-ink: {pal['ink']};" title="Symbol: {esc(sym_label)}">{get_person_symbol_svg(p['slug'], "poster-sym")}</span>
          </div>
          <p class="card__sub">{esc(p['subtitle'])}</p>
        </div>
      </article>""")

    # Kompakte Vorschau von 4 Schlüsselereignissen aus 4 verschiedenen Epochen (exakt 4 direkte Kinder!)
    teaser_slugs = [
        "mali-reich-und-timbuktu",
        "haitianische-revolution",
        "entstehung-black-history-month",
        "march-on-washington",
    ]
    events_by_slug = {e["slug"]: e for e in events}
    people_by_slug = {p["slug"]: p for p in people}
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
        n_rel = len(ev["related_people"])
        rel_label = f"{n_rel} verknüpfte Persönlichkeit" if n_rel == 1 else f"{n_rel} verknüpfte Persönlichkeiten"
        ev_photo = ev.get("photo")
        if ev_photo:
            ev_img_html = f'''          <figure class="event-card__media">
            <img class="event-card__photo{' event-card__photo--tall' if ev_photo.get('height', 0) > ev_photo.get('width', 0) else ''}" src="{esc(ev_photo['photo_rel'])}" alt="{esc(ev['title'])}" data-source-url="{esc(ev_photo['url'])}" data-source-label="{esc(ev_photo['label'])}" width="420" height="236" loading="lazy" decoding="async">
            <figcaption class="photo-credit photo-credit--card">Quelle: <a href="{esc(ev_photo['url'])}" target="_blank" rel="noopener noreferrer">{esc(ev_photo['license'])} ↗</a></figcaption>
          </figure>'''
        elif ev["related_people"] and ev["related_people"][0] in people_by_slug:
            rp = people_by_slug[ev["related_people"][0]]
            ev_img_html = f'''          <figure class="event-card__media">
            <img class="event-card__photo event-card__photo--portrait" src="assets/portraits/{esc(rp['slug'])}.jpg" alt="Porträt von {esc(rp['name'])}" data-source-url="{esc(rp['portrait_source']['url'])}" data-source-label="{esc(rp['portrait_source']['label'])}" width="420" height="236" loading="lazy" decoding="async">
            <figcaption class="photo-credit photo-credit--card">Quelle: <a href="{esc(rp['portrait_source']['url'])}" target="_blank" rel="noopener noreferrer">{esc(extract_domain(rp['portrait_source']['url']))} ↗</a></figcaption>
          </figure>'''
        else:
            ev_img_html = '          <figure class="event-card__media event-card__media--empty" aria-hidden="true"></figure>'
        ev_emblem = get_event_emblem_svg(ev["cat_id"], "poster-emblem poster-emblem--xs", decorative=True)
        teaser_cards.append(f"""        <article class="event-card" style="{ev_style}">
{ev_img_html}
          <header class="event-card__head">
            <div class="event-card__top">
              <span class="event-card__period">{esc(ev['period'])}</span>
              <span class="event-card__cat">{ev_emblem}<span>{esc(ev['cat_label'])}</span></span>
            </div>
            <h3><a href="ereignisse/{esc(ev['slug'])}/" class="card-link">{esc(ev['title'])}</a></h3>
            <p class="event-card__location">{esc(ev['location'])}</p>
          </header>
          <div class="event-card__content">
            <p class="event-card__summary">{esc(ev['summary'])}</p>
          </div>
          <footer class="event-card__foot">
            <span>{esc(rel_label)}</span>
            <span aria-hidden="true">Details →</span>
          </footer>
        </article>""")

    head = render_head(
        title=f"Black History Month – {n_people} Persönlichkeiten, {n_events} Momente, {memorials_count} Gedenken & {n_jz} Stimmen heute",
        description=f"Digitale Black-History-Month-Ausstellung (FSK 0): {n_people} Persönlichkeiten, {n_events} historische Momente, {memorials_count} Mahnmale & Gedenken, {n_jz} Stimmen der Jetztzeit, {counts['podcasts']} Podcasts, {counts['collectives']} DACH-Kollektive, {n_tours} DE/EN Audio-Touren, 3D-Weltkarte & {n_quiz}-Fragen-Quiz.",
        asset_prefix="",
        canonical_url=f"{BASE_URL}/",
        og_type="website",
        og_image=f"{BASE_URL}/assets/portraits/rosa-parks.jpg",
        sri=sri,
    )
    header = render_header("", "people", n_people, n_events, narrow=False, show_detail_actions=False, memorials_count=memorials_count)
    footer = render_footer("", n_people, n_events, narrow=False, memorials_count=memorials_count)

    return f"""{head}
<body data-section="people">
  <a href="#main-content" class="skip-link">Zum Hauptinhalt springen</a>

{header}

  <main class="main--wide">
    <section class="home-hero home-hero--split">
      <div class="home-hero__main">
        <h1 id="main-content" tabindex="-1">Schwarze Geschichte, Persönlichkeiten &amp; Wendepunkte</h1>
        <p class="home-hero__lead">
          Der Black History Month macht weltweit die Geschichte, Errungenschaften und Perspektiven Schwarzer Menschen sichtbar –
          von Pionier:innen aus Wissenschaft, Literatur, Kunst und Bürgerrechtsbewegung bis zu globalen Befreiungsbewegungen und Stimmen der Gegenwart.
          Entdecke Biografien, Zeitstrahlen, historische Fotos und geprüfte Quellen im Überblick oder interaktiv auf der 3D-Weltkarte.
        </p>
        <div class="home-hero__actions">
          <a href="weltkarte/" class="btn btn--primary">{POSTER_UI_ICONS["globe"]}<span>3D-Weltkarte entdecken →</span></a>
          <a href="jetztzeit/" class="btn btn--ghost">{POSTER_UI_ICONS["clock"]}<span>Jetztzeit ({n_jz}) →</span></a>
          <a href="podcasts/" class="btn btn--ghost">{POSTER_UI_ICONS["podcasts"]}<span>Podcasts &amp; Vereine ({n_pod_total}) →</span></a>
          <a href="touren/" class="btn btn--ghost">{POSTER_UI_ICONS["routes"]}<span>{n_tours} Themen-Touren →</span></a>
          <a href="quiz/" class="btn btn--ghost">{POSTER_UI_ICONS["quiz"]}<span>Quiz-App starten →</span></a>
        </div>
      </div>
      <nav class="home-hero__stats" aria-label="Ausstellungsbereiche im Überblick">
        <a href="#people-grid-heading" class="hero-stat hero-stat--people">
          <span class="hero-stat__poster-icon" aria-hidden="true">{POSTER_UI_ICONS["people"]}</span>
          <strong class="hero-stat__num">{n_people}</strong>
          <span class="hero-stat__label">Persönlichkeiten</span>
        </a>
        <a href="ereignisse/" class="hero-stat hero-stat--events">
          <span class="hero-stat__poster-icon" aria-hidden="true">{POSTER_UI_ICONS["events"]}</span>
          <strong class="hero-stat__num">{n_events}</strong>
          <span class="hero-stat__label">Historische Momente</span>
        </a>
        <a href="gedenken/" class="hero-stat hero-stat--memorials">
          <span class="hero-stat__poster-icon" aria-hidden="true">{POSTER_UI_ICONS["memorials"]}</span>
          <strong class="hero-stat__num">{memorials_count}</strong>
          <span class="hero-stat__label">Mahnmale &amp; Gedenken</span>
        </a>
        <a href="quiz/" class="hero-stat hero-stat--quiz">
          <span class="hero-stat__poster-icon" aria-hidden="true">{POSTER_UI_ICONS["quiz"]}</span>
          <strong class="hero-stat__num">{n_quiz}</strong>
          <span class="hero-stat__label">Quiz-Fragen</span>
        </a>
      </nav>
    </section>

    <section class="filter-toolbar filter-toolbar--surface" aria-label="Persönlichkeiten durchsuchen und filtern">
      <div class="filter-toolbar__top">
        <search class="filter-toolbar__search">
          <label for="search-input" class="visually-hidden">Persönlichkeit, Erfindung, Epoche oder Thema suchen</label>
          <div class="search-box">
            <span class="search-box__icon" aria-hidden="true">{POSTER_UI_ICONS["search"]}</span>
            <input type="search" id="search-input" placeholder="Nach Name, Erfindung, Epoche oder Stichwort suchen (z. B. GPS, Bürgerrechte, Musik, Wien) …">
            <button type="button" id="search-clear-btn" class="search-clear-btn" aria-label="Suchfeld leeren" hidden>✕</button>
          </div>
        </search>
        <p id="results-status" class="results-status" aria-live="polite">Alle {n_people} Persönlichkeiten im Überblick</p>
      </div>
      <div class="filter-pills" role="group" aria-label="Nach Themenbereich filtern">
{chr(10).join(pills_html)}
      </div>
    </section>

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
          <h2 id="events-teaser-heading">Historische Momente &amp; Ereignisse</h2>
        </div>
        <a href="ereignisse/" class="btn btn--primary">Alle {n_events} Ereignisse entdecken →</a>
      </div>
      <div class="events-grid events-grid--teaser">
{chr(10).join(teaser_cards)}
      </div>
    </section>

{render_journey_strip("", "people", n_people, n_events, memorials_count)}
  </main>

{footer}
</body>
</html>
"""


# ---------------------------------------------------------------------------
# 2. Personenseiten (56 Seiten unter p/<slug>/index.html) – Exakte Poster-Anatomie
# ---------------------------------------------------------------------------
def render_person_page(
    p: dict,
    prev_p: dict,
    next_p: dict,
    events_by_slug: dict,
    n_people: int,
    n_events: int,
    memorials_count: int = 30,
    sri: dict[str, str] | None = None,
    person_to_tours: dict[str, list[dict]] | None = None,
) -> str:
    esc = html.escape
    pal = p["palette"]
    body_style = (
        f"--person-primary: {pal['primary']}; "
        f"--person-secondary: {pal['secondary']}; "
        f"--person-accent: {pal['accent']}; "
        f"--person-ink: {pal['ink']};"
    )

    sym_label, _ = get_person_symbol_meta(p["slug"])
    medallion_html = format_medallion_dates(p["dates"])
    quote_html = render_quote_block(p["verified_quote"])
    bio_html = render_paragraphs(p["expanded_bio"])
    tl_html = render_timeline_items(p["timeline"], highlight_idx=min(2, len(p["timeline"]) - 1))
    facts_html = "\n".join(f"          <li>{render_inline_html(f)}</li>" for f in p["expanded_facts"])
    sources_html = render_sources_list(p["sources"])

    # Direkte „Teil von Themen-Tour →“-Badges
    p_tours_map = person_to_tours if person_to_tours is not None else _build_tour_lookups()[0]
    tour_badges_html = _render_tour_badges(p_tours_map.get(p["slug"], []), p["slug"], "../../")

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
        sri=sri,
    )
    header = render_header("../../", "people", n_people, n_events, narrow=True, show_detail_actions=True, memorials_count=memorials_count)
    footer = render_footer("../../", n_people, n_events, narrow=True, memorials_count=memorials_count)

    return f"""{head}
<body class="poster-page" data-section="people" style="{body_style}">
  <a href="#main-content" class="skip-link">Zum Hauptinhalt springen</a>
  <div class="read-progress" aria-hidden="true"></div>

{header}

  <main id="person-content">
    <article class="poster-sheet">
      <header class="poster-header">
        <div class="poster-header__main">
          <h1 id="main-content" tabindex="-1" class="poster-title">{esc(p['name'])}</h1>
          <p class="person-subtitle">{esc(p['subtitle'])}</p>
          <div class="meta-row">
            <span class="meta-chip">{esc(p['zeitraum'])}</span>
            <span class="meta-chip">{esc(p['wirkungsfeld'])}</span>
          </div>
        </div>
        <div class="poster-header__emblems">
          <figure class="person-poster-symbol-wrap" style="--sym-p: {pal['primary']}; --sym-s: {pal['secondary']}; --sym-a: {pal['accent']}; --sym-ink: {pal['ink']};">
            <span class="person-poster-symbol">{get_person_symbol_svg(p['slug'], "poster-sym poster-sym--lg")}</span>
            <figcaption class="person-poster-symbol__caption">{esc(sym_label)}</figcaption>
          </figure>
          <div class="dates-medallion" aria-label="Lebensdaten oder Meilenstein: {esc(p['dates'])}">
            {medallion_html}
          </div>
        </div>
      </header>

      <section class="poster-stage" aria-label="Porträt, Zitat und Kurzüberblick">
        <div class="poster-left">
          <figure class="person-portrait portrait-frame">
            <div class="person-portrait__stage">
              <img src="../../assets/portraits/{esc(p['slug'])}.jpg" alt="Porträt von {esc(p['name'])}" data-source-url="{esc(p['portrait_source']['url'])}" data-source-label="{esc(p['portrait_source']['label'])}" width="454" height="701" fetchpriority="high" decoding="async">
              <button type="button" class="portrait-zoom-btn" data-cyborg-zoom aria-label="Porträt von {esc(p['name'])} im Vollbild öffnen und zoomen">{POSTER_UI_ICONS["expand"]}<span>Vollbild</span></button>
            </div>
            <figcaption class="photo-credit">Bildquelle: <a href="{esc(p['portrait_source']['url'])}" target="_blank" rel="noopener noreferrer">{esc(p['portrait_source']['label'])} ↗</a></figcaption>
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
      </section>{tour_badges_html}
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
{render_poster_footband(p['cat_label'].upper())}
    </article>

{render_journey_strip("../../", "people", n_people, n_events, memorials_count, dach_callout=(p['slug'] in DACH_BRIDGE_SLUGS))}
  </main>

{footer}
</body>
</html>
"""


# ---------------------------------------------------------------------------
# 3. Ereignis-Übersicht (ereignisse/index.html)
# ---------------------------------------------------------------------------
def render_events_index_page(
    events: list,
    people_by_slug: dict,
    n_people: int,
    memorials_count: int = 30,
    sri: dict[str, str] | None = None,
) -> str:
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
    for idx, ev in enumerate(events):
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
        img_prio = 'fetchpriority="high"' if idx < 2 else ('loading="eager"' if idx < 4 else 'loading="lazy"')
        ev_photo = ev.get("photo")
        if ev_photo:
            ev_img_html = f'''        <figure class="event-card__media">
          <img class="event-card__photo{' event-card__photo--tall' if ev_photo.get('height', 0) > ev_photo.get('width', 0) else ''}" src="../{esc(ev_photo['photo_rel'])}" alt="{esc(ev['title'])}" data-source-url="{esc(ev_photo['url'])}" data-source-label="{esc(ev_photo['label'])}" width="420" height="236" {img_prio} decoding="async">
          <figcaption class="photo-credit photo-credit--card">Quelle: <a href="{esc(ev_photo['url'])}" target="_blank" rel="noopener noreferrer">{esc(ev_photo['license'])} ↗</a></figcaption>
        </figure>'''
        elif ev["related_people"]:
            rp = people_by_slug[ev["related_people"][0]]
            ev_img_html = f'''        <figure class="event-card__media">
          <img class="event-card__photo event-card__photo--portrait" src="../assets/portraits/{esc(rp['slug'])}.jpg" alt="Porträt von {esc(rp['name'])}" data-source-url="{esc(rp['portrait_source']['url'])}" data-source-label="{esc(rp['portrait_source']['label'])}" width="420" height="236" {img_prio} decoding="async">
          <figcaption class="photo-credit photo-credit--card">Quelle: <a href="{esc(rp['portrait_source']['url'])}" target="_blank" rel="noopener noreferrer">{esc(extract_domain(rp['portrait_source']['url']))} ↗</a></figcaption>
        </figure>'''
        else:
            ev_img_html = '        <figure class="event-card__media event-card__media--empty" aria-hidden="true"></figure>'
        ev_emblem = get_event_emblem_svg(ev["cat_id"], "poster-emblem poster-emblem--xs", decorative=True)
        cards.append(f"""      <article class="event-card" data-filter-item data-category="{esc(ev['cat_id'])}" data-search="{esc(search_blob)}" style="{ev_style}">
{ev_img_html}
        <header class="event-card__head">
          <div class="event-card__top">
            <span class="event-card__period">{esc(ev['period'])}</span>
            <span class="event-card__cat">{ev_emblem}<span>{esc(ev['cat_label'])}</span></span>
          </div>
          <h3><a href="{esc(ev['slug'])}/" class="card-link">{esc(ev['title'])}</a></h3>
          <p class="event-card__location">{esc(ev['location'])}</p>
        </header>
        <div class="event-card__content">
          <p class="event-card__summary">{esc(ev['summary'])}</p>
        </div>
        <footer class="event-card__foot">
          <span>{esc(rel_label)}</span>
          <span aria-hidden="true">Details →</span>
        </footer>
      </article>""")

    head = render_head(
        title=f"Historische Momente & Ereignisse ({n_events}) – Black History Month",
        description=f"Chronologische Übersicht über {n_events} zentrale historische Ereignisse, Widerstandsbewegungen und Wendepunkte in der Geschichte Schwarzer Menschen von 1235 bis heute (FSK 0).",
        asset_prefix="../",
        canonical_url=f"{BASE_URL}/ereignisse/",
        og_type="website",
        sri=sri,
    )
    header = render_header("../", "events", n_people, n_events, narrow=False, show_detail_actions=False, memorials_count=memorials_count)
    footer = render_footer("../", n_people, n_events, narrow=False, memorials_count=memorials_count)

    return f"""{head}
<body data-section="events">
  <a href="#main-content" class="skip-link">Zum Hauptinhalt springen</a>

{header}

  <main class="main--wide">
    <section class="home-hero">
      <div class="home-hero__main">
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

    <section class="filter-toolbar filter-toolbar--surface" aria-label="Historische Ereignisse durchsuchen und filtern">
      <div class="filter-toolbar__top">
        <search class="filter-toolbar__search">
          <label for="search-input" class="visually-hidden">Ereignis, Jahr, Ort oder Thema suchen</label>
          <div class="search-box">
            <span class="search-box__icon" aria-hidden="true">{POSTER_UI_ICONS["search"]}</span>
            <input type="search" id="search-input" placeholder="Nach Ereignis, Jahr, Ort oder Bewegung suchen (z. B. Timbuktu, 1963, Apartheid, Harlem) …">
            <button type="button" id="search-clear-btn" class="search-clear-btn" aria-label="Suchfeld leeren" hidden>✕</button>
          </div>
        </search>
        <p id="results-status" class="results-status" aria-live="polite">Alle {n_events} historischen Momente &amp; Ereignisse im Überblick</p>
      </div>
      <div class="filter-pills" role="group" aria-label="Nach Themenbereich filtern">
{chr(10).join(pills_html)}
      </div>
    </section>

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

{render_journey_strip("../", "events", n_people, n_events, memorials_count)}
  </main>

{footer}
</body>
</html>
"""


# ---------------------------------------------------------------------------
# 4. Ereignis-Detailseiten (50 Seiten unter ereignisse/<slug>/index.html)
# ---------------------------------------------------------------------------
def render_event_detail_page(
    ev: dict,
    prev_ev: dict,
    next_ev: dict,
    people_by_slug: dict,
    n_people: int,
    n_events: int,
    memorials_count: int = 30,
    sri: dict[str, str] | None = None,
    event_to_tours: dict[str, list[dict]] | None = None,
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
    ev_emblem_html = get_event_emblem_svg(ev["cat_id"], "poster-emblem poster-emblem--lg")

    e_tours_map = event_to_tours if event_to_tours is not None else _build_tour_lookups()[1]
    tour_badges_html = _render_tour_badges(e_tours_map.get(ev["slug"], []), ev["slug"], "../../")

    # Bildergalerie / Slideshow: historisches Hauptfoto + verknüpfte Persönlichkeiten
    ev_gallery = []
    if ev.get("photo"):
        ph = ev["photo"]
        ev_gallery.append({
            "photo_rel": ph["photo_rel"],
            "title": ev["title"],
            "alt": f"{ev['title']} – {ph['caption']}",
            "caption": f"{ev['location']} ({ev['period']}): {ph['caption']}",
            "source_url": ph["url"],
            "source_label": ph["label"],
        })
    ev_gallery.extend(ev.get("gallery") or [
        {"person_slug": ps, "caption": f"{people_by_slug[ps]['name']} ({people_by_slug[ps]['dates']}): {people_by_slug[ps]['subtitle']}"}
        for ps in ev["related_people"]
    ])
    slideshow_html = render_slideshow_html(
        ev_gallery, people_by_slug, "../../",
        section_title="Bildergalerie & Zeitzeug:innen",
        heading_id="sec-slideshow",
    ) if ev_gallery else ""

    # Verknüpfte Persönlichkeiten nur anzeigen, wenn keine Bildergalerie oben bereits alle Porträts & Bio-Links zeigt
    related_people_html = ""
    if ev["related_people"] and not slideshow_html:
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
        else (f"{BASE_URL}/{ev['photo']['photo_rel']}" if ev.get("photo") else None)
    )

    head = render_head(
        title=page_title,
        description=meta_desc,
        asset_prefix="../../",
        canonical_url=ev["url"],
        og_type="article",
        og_image=og_img,
        sri=sri,
    )
    header = render_header("../../", "events", n_people, n_events, narrow=True, show_detail_actions=True, memorials_count=memorials_count)
    footer = render_footer("../../", n_people, n_events, narrow=True, memorials_count=memorials_count)

    return f"""{head}
<body class="poster-page" data-section="events" style="{body_style}">
  <a href="#main-content" class="skip-link">Zum Hauptinhalt springen</a>
  <div class="read-progress" aria-hidden="true"></div>

{header}

  <main id="event-content">
    <article class="poster-sheet">
      <header class="poster-header">
        <div class="poster-header__main">
          <h1 id="main-content" tabindex="-1" class="poster-title poster-title--event">{esc(ev['title'])}</h1>
          <div class="meta-row">
            <span class="meta-chip">{esc(ev['location'])}</span>
            <span class="meta-chip">{esc(ev['cat_label'])}</span>
          </div>
        </div>
        <div class="poster-header__emblems">
          <span class="person-poster-symbol" style="--sym-p: {pal['primary']}; --sym-s: {pal['secondary']}; --sym-a: {pal['accent']}; --sym-ink: {pal['ink']};">{ev_emblem_html}</span>
          <div class="dates-medallion dates-medallion--event" aria-label="Zeitraum: {esc(ev['period'])}">
            {period_medallion_html}
          </div>
        </div>
      </header>

{slideshow_html}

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
      </section>{tour_badges_html}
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
{render_poster_footband("HISTORISCHE MOMENTE")}
    </article>

{render_journey_strip("../../", "events", n_people, n_events, memorials_count, dach_callout=(ev['slug'] in DACH_BRIDGE_SLUGS))}
  </main>

{footer}
</body>
</html>
"""


# ---------------------------------------------------------------------------
# 4b. Bereich „Mahnmale & Gedenken“ (gedenken/index.html + 30 Detailseiten, FSK 0)
# ---------------------------------------------------------------------------
def render_memorials_index_page(
    memorials: list,
    people_by_slug: dict,
    n_people: int,
    n_events: int,
    sri: dict[str, str] | None = None,
) -> str:
    esc = html.escape
    n_memorials = len(memorials)

    cat_counts = {cid: 0 for cid, _ in MEMORIAL_CATEGORIES}
    for m in memorials:
        cat_counts[m["cat_id"]] += 1

    pills_html = [
        f'        <button type="button" class="filter-pill" data-filter="alle" aria-pressed="true">Alle ({n_memorials})</button>'
    ]
    for cid, clabel in MEMORIAL_CATEGORIES:
        pills_html.append(
            f'        <button type="button" class="filter-pill" data-filter="{esc(cid)}" aria-pressed="false">{esc(clabel)} ({cat_counts[cid]})</button>'
        )

    cards = []
    for idx, m in enumerate(memorials):
        pal = m["palette"]
        m_style = (
            f'--card-primary: {pal["primary"]}; '
            f'--card-secondary: {pal["secondary"]}; '
            f'--card-accent: {pal["accent"]}; '
            f'--card-ink: {pal["ink"]};'
        )
        rel_names = [people_by_slug[s]["name"] for s in m["related_people"] if s in people_by_slug]
        search_blob = " ".join([
            m["title"], m["period"], m["location"], m["cat_label"],
            m["summary"], m["impact"], " ".join(rel_names),
        ])
        n_rel = len(m["related_people"])
        rel_label = f"{n_rel} verknüpfte Persönlichkeit" if n_rel == 1 else f"{n_rel} verknüpfte Persönlichkeiten"
        img_prio = 'fetchpriority="high"' if idx < 2 else ('loading="eager"' if idx < 4 else 'loading="lazy"')
        m_photo = m.get("photo")
        if m_photo:
            m_img_html = f'''        <figure class="event-card__media">
          <img class="event-card__photo{' event-card__photo--tall' if m_photo.get('height', 0) > m_photo.get('width', 0) else ''}" src="../{esc(m_photo['photo_rel'])}" alt="{esc(m['title'])}" data-source-url="{esc(m_photo['url'])}" data-source-label="{esc(m_photo['label'])}" width="420" height="236" {img_prio} decoding="async">
          <figcaption class="photo-credit photo-credit--card">Quelle: <a href="{esc(m_photo['url'])}" target="_blank" rel="noopener noreferrer">{esc(m_photo['license'])} ↗</a></figcaption>
        </figure>'''
        elif m["related_people"]:
            rp = people_by_slug[m["related_people"][0]]
            m_img_html = f'''        <figure class="event-card__media">
          <img class="event-card__photo event-card__photo--portrait" src="../assets/portraits/{esc(rp['slug'])}.jpg" alt="Porträt von {esc(rp['name'])}" data-source-url="{esc(rp['portrait_source']['url'])}" data-source-label="{esc(rp['portrait_source']['label'])}" width="420" height="236" {img_prio} decoding="async">
          <figcaption class="photo-credit photo-credit--card">Quelle: <a href="{esc(rp['portrait_source']['url'])}" target="_blank" rel="noopener noreferrer">{esc(extract_domain(rp['portrait_source']['url']))} ↗</a></figcaption>
        </figure>'''
        else:
            m_img_html = '        <figure class="event-card__media event-card__media--empty" aria-hidden="true"></figure>'
        m_emblem = get_memorial_emblem_svg(m["cat_id"], "poster-emblem poster-emblem--xs", decorative=True)
        cards.append(f"""      <article class="event-card" data-filter-item data-category="{esc(m['cat_id'])}" data-search="{esc(search_blob)}" style="{m_style}">
{m_img_html}
        <header class="event-card__head">
          <div class="event-card__top">
            <span class="event-card__period">{esc(m['period'])}</span>
            <span class="event-card__cat">{m_emblem}<span>{esc(m['cat_label'])}</span></span>
          </div>
          <h3><a href="{esc(m['slug'])}/" class="card-link">{esc(m['title'])}</a></h3>
          <p class="event-card__location">{esc(m['location'])}</p>
        </header>
        <div class="event-card__content">
          <p class="event-card__summary">{esc(m['summary'])}</p>
        </div>
        <footer class="event-card__foot">
          <span>{esc(rel_label)}</span>
          <span aria-hidden="true">Gedenken &amp; Fakten →</span>
        </footer>
      </article>""")

    head = render_head(
        title=f"Mahnmale & Gedenken ({n_memorials}) – Black History Month",
        description=f"Würdevoller, FSK-0-geprüfter Überblick über {n_memorials} schmerzhafte historische Kapitel, Unrechtssysteme und Orte des Gedenkens von 1482 bis heute.",
        asset_prefix="../",
        canonical_url=f"{BASE_URL}/gedenken/",
        og_type="website",
        sri=sri,
    )
    header = render_header("../", "memorials", n_people, n_events, narrow=False, show_detail_actions=False, memorials_count=n_memorials)
    footer = render_footer("../", n_people, n_events, narrow=False, memorials_count=n_memorials)

    return f"""{head}
<body data-section="memorials">
  <a href="#main-content" class="skip-link">Zum Hauptinhalt springen</a>

{header}

  <main class="main--wide">
    <section class="home-hero">
      <div class="home-hero__main">
        <h1 id="main-content" tabindex="-1">Mahnmale &amp; Gedenken</h1>
        <p class="home-hero__lead">
          Geschichte ehrlich zu erzählen bedeutet auch, an schmerzhafte Kapitel von Versklavung, Kolonialismus und rassistischer
          Ausgrenzung zu erinnern. Diese {n_memorials} Kapitel dokumentieren historisches Unrecht sachlich, würdevoll und
          altersgerecht aufbereitet – und würdigen den Mut jener Menschen, die Widerstand leisteten und Erinnerungsarbeit tragen.
        </p>
      </div>
      <div class="dates-medallion dates-medallion--event" aria-label="Zeitspanne: 1482 bis heute">
        1482<br>bis heute
      </div>
    </section>

    <aside class="memorial-banner" aria-label="Hinweis zu FSK 0 und Erinnerungskultur">
      <strong>Würdevoll &amp; FSK 0:</strong> Alle Texte und Porträts auf dieser Seite sind sachlich, respektvoll und ohne grafische Gewaltdarstellungen aufbereitet. Im Mittelpunkt stehen historische Fakten, Menschenrechte, Resilienz und lebendige Erinnerungskultur.
    </aside>

    <section class="filter-toolbar filter-toolbar--surface" aria-label="Gedenk-Kapitel durchsuchen und filtern">
      <div class="filter-toolbar__top">
        <search class="filter-toolbar__search">
          <label for="search-input" class="visually-hidden">Gedenk-Kapitel, Jahr, Ort oder Thema suchen</label>
          <div class="search-box">
            <span class="search-box__icon" aria-hidden="true">{POSTER_UI_ICONS["search"]}</span>
            <input type="search" id="search-input" placeholder="Nach Ort, Jahr oder Thema suchen (z. B. Gorée, Tulsa, Soweto, Apartheid) …">
            <button type="button" id="search-clear-btn" class="search-clear-btn" aria-label="Suchfeld leeren" hidden>✕</button>
          </div>
        </search>
        <p id="results-status" class="results-status" aria-live="polite">Alle {n_memorials} Kapitel zu Mahnmalen &amp; Gedenken im Überblick</p>
      </div>
      <div class="filter-pills" role="group" aria-label="Nach Themenbereich filtern">
{chr(10).join(pills_html)}
      </div>
    </section>

    <div id="empty-state" class="empty-state" hidden>
      <p>Kein Kapitel passt zur aktuellen Suche oder Filterauswahl.</p>
      <button type="button" id="reset-filters-btn" class="btn">Filter zurücksetzen</button>
    </div>

    <section aria-labelledby="memorials-grid-heading">
      <h2 id="memorials-grid-heading" class="visually-hidden">Alle {n_memorials} Kapitel zu Mahnmalen und Gedenken</h2>
      <div class="events-grid" data-filter-grid data-item-plural="Gedenk-Kapitel" data-item-of="Gedenk-Kapiteln">
{chr(10).join(cards)}
      </div>
    </section>

{render_journey_strip("../", "memorials", n_people, n_events, n_memorials)}
  </main>

{footer}
</body>
</html>
"""


def render_memorial_detail_page(
    m: dict,
    prev_m: dict,
    next_m: dict,
    people_by_slug: dict,
    n_people: int,
    n_events: int,
    n_memorials: int,
    sri: dict[str, str] | None = None,
) -> str:
    esc = html.escape
    pal = m["palette"]
    body_style = (
        f"--person-primary: {pal['primary']}; "
        f"--person-secondary: {pal['secondary']}; "
        f"--person-accent: {pal['accent']}; "
        f"--person-ink: {pal['ink']};"
    )

    period_medallion_html = format_event_medallion(m["period"])
    quote_html = render_quote_block(m["verified_quote"])
    narrative_html = render_paragraphs(m["narrative"])
    tl_html = render_timeline_items(m["timeline"], highlight_idx=min(2, len(m["timeline"]) - 1))
    facts_html = "\n".join(f"              <li>{render_inline_html(f)}</li>" for f in m["key_facts"])
    sources_html = render_sources_list(m["sources"])
    m_emblem_html = get_memorial_emblem_svg(m["cat_id"], "poster-emblem poster-emblem--lg")

    m_gallery = []
    if m.get("photo"):
        ph = m["photo"]
        m_gallery.append({
            "photo_rel": ph["photo_rel"],
            "title": m["title"],
            "alt": f"{m['title']} – {ph['caption']}",
            "caption": f"{m['location']} ({m['period']}): {ph['caption']}",
            "source_url": ph["url"],
            "source_label": ph["label"],
        })
    m_gallery.extend(m.get("gallery") or [
        {"person_slug": ps, "caption": f"{people_by_slug[ps]['name']} ({people_by_slug[ps]['dates']}): {people_by_slug[ps]['subtitle']}"}
        for ps in m["related_people"]
    ])
    slideshow_html = render_slideshow_html(
        m_gallery, people_by_slug, "../../",
        section_title="Bildergalerie: Menschen, Stimmen & Widerstand",
        heading_id="sec-slideshow",
    ) if m_gallery else ""

    related_people_html = ""
    if m["related_people"] and not slideshow_html:
        p_cards = []
        for ps in m["related_people"]:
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

    page_title = f"{m['title']} – Mahnmale & Gedenken – Black History Month"
    meta_desc = f"{m['title']} ({m['period']}, {m['location']}): {m['summary']}"
    og_img = (
        f"{BASE_URL}/{people_by_slug[m['related_people'][0]]['portrait_rel']}"
        if m["related_people"]
        else (f"{BASE_URL}/{m['photo']['photo_rel']}" if m.get("photo") else None)
    )

    head = render_head(
        title=page_title,
        description=meta_desc,
        asset_prefix="../../",
        canonical_url=m["url"],
        og_type="article",
        og_image=og_img,
        sri=sri,
    )
    header = render_header("../../", "memorials", n_people, n_events, narrow=True, show_detail_actions=True, memorials_count=n_memorials)
    footer = render_footer("../../", n_people, n_events, narrow=True, memorials_count=n_memorials)

    return f"""{head}
<body class="poster-page" data-section="memorials" style="{body_style}">
  <a href="#main-content" class="skip-link">Zum Hauptinhalt springen</a>
  <div class="read-progress" aria-hidden="true"></div>

{header}

  <main id="event-content">
    <article class="poster-sheet">
      <header class="poster-header">
        <div class="poster-header__main">
          <h1 id="main-content" tabindex="-1" class="poster-title poster-title--event">{esc(m['title'])}</h1>
          <div class="meta-row">
            <span class="meta-chip">{esc(m['location'])}</span>
            <span class="meta-chip">{esc(m['cat_label'])}</span>
          </div>
        </div>
        <div class="poster-header__emblems">
          <span class="person-poster-symbol" style="--sym-p: {pal['primary']}; --sym-s: {pal['secondary']}; --sym-a: {pal['accent']}; --sym-ink: {pal['ink']};">{m_emblem_html}</span>
          <div class="dates-medallion dates-medallion--event" aria-label="Zeitraum: {esc(m['period'])}">
            {period_medallion_html}
          </div>
        </div>
      </header>

{slideshow_html}

      <section class="poster-stage poster-stage--event" aria-label="Zusammenfassung, Zitat, Schlüsselfakten und Erinnerungskultur">
        <div class="poster-left poster-left--stacked">
          <section class="story-panel story-panel--primary" aria-labelledby="sec-zusammenfassung">
            <h2 id="sec-zusammenfassung" class="story-badge">Historischer Überblick</h2>
            <p>{render_inline_html(m['summary'])}</p>
          </section>
{quote_html}
          <section class="story-panel story-panel--primary" aria-labelledby="sec-wirkung">
            <h2 id="sec-wirkung" class="story-badge">Erinnerung &amp; Bedeutung bis heute</h2>
            <p>{render_inline_html(m['impact'])}</p>
          </section>
        </div>

        <div class="story-stack">
          <section class="story-panel story-panel--secondary" aria-labelledby="sec-fakten">
            <h2 id="sec-fakten" class="story-badge">Zentrale Fakten</h2>
            <ul class="facts-list">
{facts_html}
            </ul>
          </section>
        </div>
      </section>

      <section class="deep-section" aria-labelledby="sec-geschichte">
        <h2 id="sec-geschichte" class="poster-section-heading">Hintergrund &amp; Aufarbeitung</h2>
        <div class="deep-prose">
{narrative_html}
        </div>
      </section>

      <section class="timeline-section deep-section" aria-labelledby="sec-zeitstrahl">
        <h2 id="sec-zeitstrahl" class="poster-section-heading">Zeitstrahl</h2>
        <ol class="timeline-list" role="list">
{tl_html}
        </ol>
      </section>

      <section class="reflection-box" aria-labelledby="sec-reflexion">
        <h2 id="sec-reflexion">Denkanstoß für heute</h2>
        <p>{render_inline_html(m['reflection'])}</p>
      </section>
{related_people_html}

      <section class="sources-section" aria-labelledby="sec-quellen">
        <h2 id="sec-quellen" class="poster-section-heading">Quellen &amp; weiterführende Links</h2>
        <ul class="sources-list">
{sources_html}
        </ul>
      </section>

      <nav class="detail-nav" aria-label="Zwischen Gedenk-Kapiteln wechseln">
        <a href="../{esc(prev_m['slug'])}/">
          <span class="detail-nav__label">← Vorheriges Kapitel</span>
          <span class="detail-nav__name">{esc(prev_m['title'])}</span>
        </a>
        <a href="../" class="detail-nav__center">Alle {n_memorials} Gedenk-Kapitel</a>
        <a href="../{esc(next_m['slug'])}/" class="detail-nav__next">
          <span class="detail-nav__label">Nächstes Kapitel →</span>
          <span class="detail-nav__name">{esc(next_m['title'])}</span>
        </a>
      </nav>
{render_poster_footband("ERINNERN & VERANTWORTUNG")}
    </article>

{render_journey_strip("../../", "memorials", n_people, n_events, n_memorials)}
  </main>

{footer}
</body>
</html>
"""


# ---------------------------------------------------------------------------
# 5. DSGVO-konforme Datenschutz- & Sicherheitsseite (datenschutz/index.html)
# ---------------------------------------------------------------------------
def render_privacy_page(n_people: int, n_events: int, sri: dict[str, str], n_memorials: int = 30) -> str:
    counts = _get_live_counts()
    head = render_head(
        title="Datenschutz & Sicherheit – Black History Month",
        description="Transparente Informationen zu Datenschutz (DSGVO/DSG Österreich), HTTPS, Content Security Policy, Subresource Integrity, regionalem Zugriffsschutz und 24/7-Sicherheitsmonitoring.",
        asset_prefix="../",
        canonical_url=f"{BASE_URL}/datenschutz/",
        og_type="website",
        sri=sri,
        privacy_mode=True,
    )
    header = render_header("../", "privacy", n_people, n_events, narrow=True, show_detail_actions=False, memorials_count=n_memorials)
    footer = render_footer("../", n_people, n_events, narrow=True, memorials_count=n_memorials)

    return f"""{head}
<body data-section="privacy">
  <a href="#main-content" class="skip-link">Zum Hauptinhalt springen</a>

{header}

  <main class="privacy-main">
    <header class="privacy-hero">
      <h1 id="main-content" tabindex="-1">Datenschutz &amp; Sicherheit</h1>
      <p class="home-hero__lead">
        Diese digitale Ausstellung zum Black History Month folgt dem Grundsatz strikter Datensparsamkeit
        (Art.&nbsp;5 DSGVO) und moderner Web-Sicherheit (Stand: Dezember 2026). Auf dieser Seite erfährst du vollständig und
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
          <p class="privacy-badge-card__desc">Automatisierte SHA-256-, TLS- und Schadcode-Prüfung über GitHub Actions.</p>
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
        Das gilt auch für die Gegenwarts-Bereiche <code>/jetztzeit/</code> ({counts['jz_total']} Profile,
        {counts['jz_photos']} lokal gehostete Creative-Commons-Porträts) und <code>/podcasts/</code>
        ({counts['podcasts']} Podcasts &amp; {counts['collectives']} DACH-Kollektive): Alle Bilder liegen direkt
        im eigenen Repository; externe Links zu Podcasts, Vereinen und Quellen werden erst durch deinen Klick geöffnet.
      </p>
      <ul>
        <li><strong>Durchgängige HTTPS-Verschlüsselung (TLS):</strong> Sämtliche Seiten und Assets werden ausschließlich verschlüsselt ausgeliefert; unverschlüsselte HTTP-Anfragen werden automatisch auf HTTPS umgeleitet.</li>
        <li><strong>Content Security Policy (CSP):</strong> Verhindert die Ausführung nicht autorisierter Skripte (<code>script-src 'self'</code>), sperrt Plugins (<code>object-src 'none'</code>), schützt gegen Base-Tag-Manipulation (<code>base-uri 'none'</code>) sowie Formular-Datenabfluss (<code>form-action 'none'</code>) und erzwingt HTTPS.</li>
        <li><strong>Subresource Integrity (SHA-384):</strong> Alle Stylesheets und Skripte tragen kryptografische SHA-384-Prüfsummen, damit der Browser manipulierte Dateien sofort blockiert.</li>
        <li><strong>Referrer-Schutz (<code>no-referrer</code>):</strong> Beim Klick auf externe Quellen-, Podcast- oder Vereinslinks wird deine Herkunftsadresse nicht an Drittseiten übermittelt; externe Links öffnen sicher mit <code>rel="noopener noreferrer"</code>.</li>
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
        Diese digitale Ausstellung ist gezielt für Besucher:innen in <strong>Wien und Umgebung (Österreich,
        Radius 65&nbsp;km um das Wiener Stadtzentrum)</strong> freigeschaltet (Stand: Dezember 2026). Zur Umsetzung dieses regionalen
        Zugangsschutzes prüft das lokale Schutzmodul (<code>assets/cyborg-guard.js</code>) beim Aufruf einer
        Ausstellungsseite über eine verschlüsselte HTTPS-Abfrage die ungefähre geografische Region deiner
        Verbindung (Rechtsgrundlage: berechtigtes Interesse an Zugriffsschutz und Missbrauchsabwehr gemäß
        Art.&nbsp;6 Abs.&nbsp;1 lit.&nbsp;f DSGVO).
      </p>
      <ul>
        <li><strong>Parallele Abfrage (<code>Promise.any</code>, ohne Cookies &amp; ohne Referrer):</strong> <code>get.geojs.io</code>, <code>ipwho.is</code> und <code>ipapi.co</code> werden parallel mit kurzem Timeout (2,5&nbsp;s) abgefragt; sobald der erste Dienst ein gültiges Ergebnis liefert, werden die übrigen Abfragen sofort abgebrochen.</li>
        <li><strong>Keine dauerhafte IP-Speicherung:</strong> Deine IP-Adresse wird von unserer Webseite zu keinem Zeitpunkt gespeichert oder protokolliert. Lediglich das Prüfergebnis (Zulassungsstatus und grober Regionscode, z.&nbsp;B. <code>AT · Vienna</code>) wird für 30&nbsp;Minuten im flüchtigen <code>sessionStorage</code> (Schlüssel <code>cyborg_geo_v1</code>) zwischengespeichert und beim Schließen des Tabs automatisch gelöscht.</li>
        <li><strong>Immer zugängliche Datenschutzseite:</strong> Diese Seite (<code>datenschutz/</code>) ist bewusst von der regionalen Sperre ausgenommen, damit die Datenschutzinformationen jederzeit weltweit abrufbar bleiben.</li>
      </ul>
    </section>

    <section class="privacy-section" aria-labelledby="sec-monitoring">
      <h2 id="sec-monitoring">4. Sicherheitsmonitoring &amp; lokaler Browser-Speicher</h2>
      <p>
        Zum Schutz vor Manipulation, Defacement, Schadcode-Einschleusung und unbefugten Änderungen überwacht
        der automatisierte <strong>CYBORG-Sicherheitswächter</strong> diese Webseite über GitHub Actions:
      </p>
      <ul>
        <li>Überprüfung der HTTPS-/TLS-Zertifikatsgültigkeit und der automatischen HTTP-zu-HTTPS-Weiterleitung.</li>
        <li>Kryptografischer Byte-für-Byte-SHA-256-Integritätsvergleich aller ausgelieferten Live-Dateien gegen das Manifest (<code>security/integrity-manifest.sha256</code>).</li>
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
      <p>
        <strong>CYBORG Fotoschutz &amp; Vollbild-Zoom:</strong> Alle historischen Porträts auf dieser Website sind
        im Browser durch den CYBORG-Mediaschutz abgesichert (Deaktivierung von Rechtsklick/Drag-and-Drop,
        Vollbild-Ansicht über geschütztes Canvas mit dezentem Wasserzeichen sowie automatisches Ausblenden bei
        bekannten Screenshot-Tastenkürzeln oder Fokusverlust). <em>Offener technischer Hinweis:</em> Kein Webbrowser
        kann Betriebssystem-Screenshots oder externe Kameras vollständig blockieren – der Schutz greift so weit, wie
        moderne Webstandards es zulassen.
      </p>
      <p>
        <strong>Weitere rein lokale Speicher-Schlüssel (<code>localStorage</code>):</strong>
        Die <strong>Quiz-App</strong> (<code>quiz/</code>) merkt sich lokal unter <code>bhm_quiz_app</code> deine persönlichen
        Rekorde (XP und richtige Antworten je Modus), bereits gespielte Frage-IDs sowie den Sound-Status.
        Die <strong>interaktiven Touren</strong> (<code>touren/</code>) speichern unter <code>bhm_tour_progress</code>
        deine besuchten Stationen, aufgedeckten Aha-Fakten und Stempelpass-Einträge. Es gibt kein Konto, keine Namen
        und keine Übertragung an Server – du kannst alle Werte jederzeit über die Browser-Einstellungen („Websitedaten löschen“) entfernen.
      </p>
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

{render_journey_strip("../", "privacy", n_people, n_events, n_memorials)}
  </main>

{footer}
</body>
</html>
"""


# ---------------------------------------------------------------------------
# 6. Feature A: Zeitreise – Gesamt-Zeitstrahl mit Epoche×Ort-Filter (entdecken/index.html)
# ---------------------------------------------------------------------------
def render_explore_page(people: list, events: list, memorials: list, sri: dict[str, str]) -> str:
    esc = html.escape
    n_people = len(people)
    n_events = len(events)
    n_memorials = len(memorials)
    n_total = n_people + n_events + n_memorials

    # Alle Stationen chronologisch nach sort_year vereinen
    combined = []
    for p in people:
        combined.append({
            "type": "person",
            "sort_year": p["sort_year"],
            "year_display": str(p["sort_year"]),
            "title": p["name"],
            "meta": p["dates"],
            "desc": p["subtitle"],
            "href": f"../p/{p['slug']}/",
            "regions": p["regions"],
            "epoch": p["epoch"],
            "palette": p["palette"],
            "portrait_slug": p["slug"],
            "search": " ".join([
                p["name"], p["subtitle"], p["cat_label"], p["dates"], p["zeitraum"],
                p["wirkungsfeld"], p["leben"], p["leistung"],
                " ".join(REGION_BY_ID[rid]["label"] for rid in p["regions"]),
                "Persönlichkeit",
            ]),
        })
    for ev in events:
        combined.append({
            "type": "event",
            "sort_year": ev["sort_year"],
            "year_display": str(ev["sort_year"]),
            "title": ev["title"],
            "meta": f"{ev['period']} · {ev['location']}",
            "desc": ev["summary"],
            "href": f"../ereignisse/{ev['slug']}/",
            "regions": ev["regions"],
            "epoch": ev["epoch"],
            "palette": ev["palette"],
            "portrait_slug": None,
            "photo_rel": ev["photo"]["photo_rel"] if ev.get("photo") else None,
            "search": " ".join([
                ev["title"], ev["period"], ev["location"], ev["cat_label"], ev["summary"],
                " ".join(REGION_BY_ID[rid]["label"] for rid in ev["regions"]),
                "Ereignis Moment",
            ]),
        })

    for m in memorials:
        combined.append({
            "type": "memorial",
            "sort_year": m["sort_year"],
            "year_display": str(m["sort_year"]),
            "title": m["title"],
            "meta": f"{m['period']} · {m['location']}",
            "desc": m["summary"],
            "href": f"../gedenken/{m['slug']}/",
            "regions": m["regions"],
            "epoch": m["epoch"],
            "palette": m["palette"],
            "portrait_slug": None,
            "photo_rel": m["photo"]["photo_rel"] if m.get("photo") else None,
            "search": " ".join([
                m["title"], m["period"], m["location"], m["cat_label"], m["summary"],
                " ".join(REGION_BY_ID[rid]["label"] for rid in m["regions"]),
                "Gedenken Mahnmal",
            ]),
        })

    combined.sort(key=lambda s: (s["sort_year"], 0 if s["type"] == "event" else (1 if s["type"] == "memorial" else 2), s["title"].lower()))

    station_items = []
    for st in combined:
        pal = st["palette"]
        card_style = (
            f"--card-primary: {pal['primary']}; "
            f"--card-accent: {pal['accent']}; "
            f"--card-ink: {pal['ink']};"
        )
        regions_attr = ",".join(st["regions"])
        region_tags = "\n".join(
            f'                <span class="station-region-tag">{esc(REGION_BY_ID[rid]["short"])}</span>'
            for rid in st["regions"]
        )
        is_event = st["type"] == "event"
        is_memorial = st["type"] == "memorial"
        card_cls = (
            "explore-station__card explore-station__card--event"
            if (is_event or is_memorial)
            else "explore-station__card"
        )
        type_badge = (
            '<span class="station-type-badge station-type-badge--event">Moment</span>'
            if is_event
            else (
                '<span class="station-type-badge station-type-badge--event">Gedenken</span>'
                if is_memorial
                else '<span class="station-type-badge station-type-badge--person">Persönlichkeit</span>'
            )
        )
        if st["type"] == "person" and st["portrait_slug"]:
            thumb_html = f'\n              <img class="explore-station__thumb" src="../assets/portraits/{esc(st["portrait_slug"])}.jpg" alt="Porträt von {esc(st["title"])}" width="56" height="76" loading="lazy" decoding="async">'
        elif st.get("photo_rel"):
            thumb_html = f'\n              <img class="explore-station__thumb explore-station__thumb--photo" src="../{esc(st["photo_rel"])}" alt="{esc(st["title"])}" width="76" height="58" loading="lazy" decoding="async">'
        else:
            thumb_html = "" 
        station_items.append(f"""        <li class="explore-station" data-station data-type="{st['type']}" data-epoch="{esc(st['epoch'])}" data-regions="{esc(regions_attr)}" data-search="{esc(st['search'])}">
          <div class="explore-station__node" aria-hidden="true">
            <span class="explore-station__year">{esc(st['year_display'])}</span>
          </div>
          <article class="{card_cls}" style="{card_style}">{thumb_html}
            <div class="explore-station__body">
              <div class="explore-station__badges">
                {type_badge}
{region_tags}
              </div>
              <h3><a href="{esc(st['href'])}" class="card-link">{esc(st['title'])}</a></h3>
              <p class="explore-station__meta">{esc(st['meta'])}</p>
              <p class="explore-station__desc">{esc(st['desc'])}</p>
            </div>
          </article>
        </li>""")

    head = render_head(
        title=f"Zeitreise ({n_total} Stationen) – Black History Month",
        description=f"Chronologischer Gesamt-Zeitstrahl von 1235 bis heute: alle {n_people} Persönlichkeiten, {n_events} historischen Momente und {n_memorials} Gedenk-Kapitel nach Epoche, Ort, Typ und Stichwort entdecken.",
        asset_prefix="../",
        canonical_url=f"{BASE_URL}/entdecken/",
        og_type="website",
        sri=sri,
        include_interactive=True,
    )
    header = render_header("../", "explore", n_people, n_events, narrow=False, show_detail_actions=False, memorials_count=n_memorials)
    footer = render_footer("../", n_people, n_events, narrow=False, memorials_count=n_memorials)

    return f"""{head}
<body data-section="explore">
  <a href="#main-content" class="skip-link">Zum Hauptinhalt springen</a>
  <div class="read-progress" aria-hidden="true"></div>

{header}

  <main class="main--wide">
    <section class="home-hero home-hero--split">
      <div class="home-hero__main">
        <h1 id="main-content" tabindex="-1">Zeitreise</h1>
        <p class="home-hero__lead">
          Schwarze Geschichte verbindet Kontinente und Jahrhunderte: Kombiniere <strong>Epoche &amp; Ort</strong>, um den
          Zeitstrahl über alle {n_total} Stationen zu filtern – oder entdecke alles auf der <strong>3D-Relief-Weltkarte</strong>
          mit Porträtfotos &amp; Zoom.
        </p>
        <div class="home-hero__actions">
          <a href="../weltkarte/" class="btn btn--primary">{POSTER_UI_ICONS["globe"]}<span>3D-Relief-Weltkarte öffnen →</span></a>
          <a href="../touren/" class="btn btn--ghost">{POSTER_UI_ICONS["routes"]}<span>{len(TOURS)} Themen-Touren →</span></a>
        </div>
      </div>
      <nav class="home-hero__stats" aria-label="Stationen im Zeitstrahl">
        <a href="#combined-timeline-heading" class="hero-stat hero-stat--people">
          <strong class="hero-stat__num">{n_total}</strong>
          <span class="hero-stat__label">Stationen gesamt</span>
        </a>
        <a href="../" class="hero-stat hero-stat--events">
          <strong class="hero-stat__num">{n_people}</strong>
          <span class="hero-stat__label">Persönlichkeiten</span>
        </a>
        <a href="../ereignisse/" class="hero-stat hero-stat--quiz">
          <strong class="hero-stat__num">{n_events}</strong>
          <span class="hero-stat__label">Historische Momente</span>
        </a>
        <a href="../gedenken/" class="hero-stat hero-stat--memorials">
          <strong class="hero-stat__num">{n_memorials}</strong>
          <span class="hero-stat__label">Mahnmale &amp; Gedenken</span>
        </a>
      </nav>
    </section>

    <section class="worldmap-card worldmap-card--filter-only" aria-labelledby="map-heading">
      <div class="worldmap-card__head">
        <div>
          <h2 id="map-heading">Zeitstrahl filtern</h2>
        </div>
        <div class="worldmap-card__actions">
          <button type="button" id="reset-region-btn" class="btn btn--ghost" hidden>Filter zurücksetzen</button>
        </div>
      </div>

      <div class="map-filter-bar" role="region" aria-label="Zeitstrahl gemeinsam nach Epoche, Ort, Typ und Stichwort filtern">
        <button type="button" id="explore-search-toggle" class="icon-search-btn" aria-label="Suche öffnen oder schließen" aria-expanded="false" aria-controls="explore-search-popover">
          {POSTER_UI_ICONS["search"]}
        </button>
        <div class="map-select-wrap">
          <label for="map-epoch-select" class="visually-hidden">Epoche wählen</label>
          <select id="map-epoch-select" class="map-select">
            <option value="alle">Epoche: Alle Epochen</option>
            <option value="13-18">Epoche: 13.–18. Jh.</option>
            <option value="19">Epoche: 19. Jahrhundert</option>
            <option value="1900-1969">Epoche: 1900–1969</option>
            <option value="ab-1970">Epoche: ab 1970</option>
          </select>
        </div>
        <div class="map-select-wrap">
          <label for="map-region-select" class="visually-hidden">Ort oder Region wählen</label>
          <select id="map-region-select" class="map-select">
            <option value="alle">Ort: Alle Regionen ({n_total})</option>
            <option value="nordamerika">Ort: Nordamerika</option>
            <option value="karibik">Ort: Karibik</option>
            <option value="europa-uk">Ort: UK &amp; Westeuropa</option>
            <option value="dach">Ort: Österreich &amp; DACH</option>
            <option value="west-zentralafrika">Ort: West- &amp; Zentralafrika</option>
            <option value="ost-suedafrika">Ort: Ost- &amp; Südafrika</option>
          </select>
        </div>
        <div class="map-select-wrap">
          <label for="map-type-select" class="visually-hidden">Typ wählen</label>
          <select id="map-type-select" class="map-select">
            <option value="alle">Typ: Alle ({n_total})</option>
            <option value="person">Persönlichkeiten ({n_people})</option>
            <option value="event">Momente ({n_events})</option>
            <option value="memorial">Gedenken ({n_memorials})</option>
          </select>
        </div>
      </div>

      <div id="explore-search-popover" class="explore-search-popover" hidden>
        <search>
          <label for="explore-search" class="visually-hidden">Station, Name, Ort, Erfindung oder Thema suchen</label>
          <div class="search-box">
            <span class="search-box__icon" aria-hidden="true">{POSTER_UI_ICONS["search"]}</span>
            <input type="search" id="explore-search" placeholder="{n_total} Stationen suchen (z. B. Wien, GPS, 1963, Tulsa) …">
          </div>
        </search>
        <button type="button" id="explore-search-close" class="map3d-search-panel__close" aria-label="Suche schließen">✕</button>
      </div>

    </section>

    <section aria-labelledby="combined-timeline-heading">
      <h2 id="combined-timeline-heading" class="poster-section-heading">Gesamt-Zeitstrahl · 1235 bis heute ({n_total} Stationen)</h2>

      <p id="explore-status" class="results-status" aria-live="polite">Alle {n_total} Stationen ({n_people} Persönlichkeiten · {n_events} Momente · {n_memorials} Gedenken) im Überblick</p>

      <div id="explore-empty" class="empty-state" hidden>
        <p>Keine Station entspricht deiner aktuellen Kombination aus Epoche, Ort, Typ und Suche.</p>
        <button type="button" id="reset-explore-btn" class="btn">Alle Filter zurücksetzen</button>
      </div>

      <ol id="explore-timeline" class="explore-timeline" role="list">
{chr(10).join(station_items)}
      </ol>
    </section>

{render_journey_strip("../", "explore", n_people, n_events, n_memorials)}

    <button type="button" id="scroll-top-btn" class="scroll-top-fab" aria-label="Schnell nach oben scrollen" hidden>
      <span class="scroll-top-fab__icon" aria-hidden="true">↑</span>
      <span class="scroll-top-fab__label">Nach oben</span>
    </button>
  </main>

{footer}
</body>
</html>
"""


# ---------------------------------------------------------------------------
# 6b. Feature C: Interaktive 3D-Relief-Weltkarte (weltkarte/index.html)
# ---------------------------------------------------------------------------
# Historisch-geografische Koordinaten (x, y) auf der 1400x760 3D-Relief-Weltkarte
# mit dezenter optischer Entzerrung in Ballungsräumen (USA-Ostküste, DACH, Karibik).
WORLDMAP3D_PEOPLE_COORDS: dict[str, tuple[int, int, str]] = {
    # Nordamerika (Westküste, Mittlerer Westen, Süden, Ostküste)
    "08-alice-ball": (132, 278, "Seattle & Honolulu (USA)"),
    "12-jerry-lawson": (162, 244, "Silicon Valley / Kalifornien (USA)"),
    "19-patricia-bath": (178, 286, "Los Angeles & Harlem (USA)"),
    "17-frederick-mckinley-jones": (244, 198, "Minneapolis / Minnesota (USA)"),
    "malcolm-x": (228, 240, "Omaha & Harlem (USA)"),
    "18-garrett-morgan": (282, 218, "Cleveland / Ohio (USA)"),
    "toni-morrison": (262, 248, "Lorain / Ohio & New York (USA)"),
    "george-washington-carver": (248, 286, "Missouri & Tuskegee (USA)"),
    "20-sister-rosetta-tharpe": (222, 304, "Cotton Plant / Arkansas (USA)"),
    "mae-jemison": (212, 336, "Houston / NASA & Alabama (USA)"),
    "ida-b-wells": (266, 318, "Memphis / Tennessee & Chicago (USA)"),
    "fannie-lou-hamer": (246, 344, "Mississippi (USA)"),
    "rosa-parks": (282, 346, "Montgomery / Alabama (USA)"),
    "martin-luther-king-jr": (306, 332, "Atlanta / Georgia (USA)"),
    "john-lewis": (292, 366, "Selma & Atlanta (USA)"),
    "11-lonnie-johnson": (272, 368, "Mobile / Alabama & Atlanta (USA)"),
    "25-mark-dean": (314, 308, "Tennessee & Boca Raton / IBM (USA)"),
    "nina-simone": (334, 326, "North Carolina, Paris & Liberia"),
    "maya-angelou": (316, 284, "St. Louis, New York & Ghana"),
    "15-gladys-west": (338, 294, "Dahlgren / Virginia (USA)"),
    "katherine-johnson": (356, 282, "Hampton / NASA Virginia (USA)"),
    "carter-g-woodson": (322, 262, "Virginia & Washington, D.C. (USA)"),
    "charles-r-drew": (346, 258, "Washington, D.C. (USA)"),
    "24-mary-beatrice-davidson-kenner": (368, 260, "Washington, D.C. (USA)"),
    "03-harriet-tubman": (334, 236, "Maryland & New York (USA)"),
    "frederick-douglass": (356, 234, "Maryland & Rochester (USA)"),
    "14-james-e-west": (376, 234, "New Jersey / Bell Labs (USA)"),
    "16-marian-croak": (396, 238, "New Jersey & Kalifornien (USA)"),
    "21-bayard-rustin": (346, 212, "Pennsylvania & New York (USA)"),
    "marsha-p-johnson": (368, 210, "Greenwich Village / New York (USA)"),
    "13-marie-und-albert-brown": (390, 214, "Queens / New York City (USA)"),
    "shirley-chisholm": (408, 224, "Brooklyn / New York & Barbados"),
    "sojourner-truth": (354, 188, "New York & Michigan (USA)"),
    "23-lewis-latimer": (382, 184, "Boston & New York (USA)"),
    "04-web-du-bois": (330, 182, "Massachusetts, Atlanta & Ghana"),
    # Karibik
    "06-nanny-of-the-maroons": (354, 384, "Blue Mountains / Jamaika"),
    "mary-seacole": (376, 396, "Kingston / Jamaika & London"),
    "02-toussaint-louverture": (398, 376, "Saint-Domingue / Haiti"),
    "frantz-fanon": (428, 386, "Martinique, Frankreich & Algerien"),
    "audre-lorde": (408, 404, "New York, St. Croix & Berlin"),
    "07-claudia-jones": (446, 402, "Trinidad, New York & London"),
    # Großbritannien & Westeuropa
    "james-baldwin": (654, 226, "Harlem & Paris / Saint-Paul-de-Vence"),
    # Österreich & Deutschland (DACH)
    "fasia-jansen": (688, 192, "Hamburg & Oberhausen (Deutschland)"),
    "anton-wilhelm-amo": (712, 210, "Ghana, Halle & Jena (Deutschland)"),
    "22-may-ayim": (736, 178, "Hamburg & Berlin (Deutschland)"),
    "angela-davis": (708, 168, "Birmingham/USA, Frankfurt & Berlin"),
    "10-angelo-soliman": (756, 224, "Borno & Wien (Österreich)"),
    "percy-lavon-julian": (726, 244, "Alabama/USA & Universität Wien"),
    # West- & Zentralafrika
    "01-mansa-musa": (646, 378, "Mali-Reich & Timbuktu"),
    "thomas-sankara": (668, 404, "Ouagadougou / Burkina Faso"),
    "yaa-asantewaa": (652, 434, "Kumasi / Aschanti-Reich (Ghana)"),
    "patrice-lumumba": (738, 464, "Kinshasa / DR Kongo"),
    "queen-nzinga": (728, 512, "Ndongo & Matamba (Angola)"),
    # Ost- & Südafrika
    "09-wangari-maathai": (826, 464, "Nairobi / Kenia"),
    "miriam-makeba": (794, 558, "Johannesburg / Südafrika & Guinea"),
    "05-nelson-mandela": (764, 594, "Robben Island & Südafrika"),
}

WORLDMAP3D_EVENT_COORDS: dict[str, tuple[int, int]] = {
    "mali-reich-und-timbuktu": (668, 366),
    "widerstand-der-maroons": (346, 366),
    "haitianische-revolution": (392, 358),
    "underground-railroad": (306, 246),
    "juneteenth-und-abschaffung-sklaverei": (218, 326),
    "reconstruction-und-schwarze-demokratie": (294, 304),
    "gruendung-der-naacp": (378, 198),
    "harlem-renaissance": (402, 196),
    "entstehung-black-history-month": (312, 224),
    "windrush-generation": (634, 182),
    "montgomery-bus-boycott": (264, 350),
    "little-rock-nine": (236, 308),
    "sit-ins-und-freedom-rides": (324, 314),
    "march-on-washington": (358, 246),
    "civil-rights-und-voting-rights-act": (296, 350),
    "stonewall-und-schwarze-queer-befreiung": (386, 226),
    "soweto-aufstand": (782, 574),
    "afrodeutsche-bewegung-isd-farbe-bekennen": (744, 196),
    "ende-der-apartheid-suedafrika": (798, 592),
    "black-lives-matter-und-schwarze-geschichte-dach": (760, 214),
}


def render_worldmap3d_relief_svgs() -> str:
    """Erzeugt die 3 gestapelten 3D-Topografie-Relief-Schichten (1400x760, 100 % lokal)."""
    # Gemeinsame präzise Kontinent-Pfade (1400 x 760 Weltkoordinaten)
    land_context = """
      <!-- Grönland -->
      <path d="M430 48 L544 38 L572 94 L520 148 L458 140 L422 98 Z"/>
      <!-- Island -->
      <path d="M582 108 L614 102 L624 120 L590 124 Z"/>
      <!-- Südamerika -->
      <path d="M388 424 L448 418 L508 456 L544 508 L516 568 L478 618 L452 686 L422 714 L402 680 L396 608 L372 552 L364 486 Z"/>
      <!-- Nordafrika -->
      <path d="M618 292 L682 276 L746 286 L798 286 L838 308 L848 348 L762 358 L678 360 L612 346 Z"/>
      <!-- Skandinavien & Nord-/Osteuropa -->
      <path d="M694 74 L750 64 L788 94 L772 138 L740 152 L708 142 L688 114 Z"/>
      <path d="M744 152 L808 142 L856 160 L866 226 L822 262 L778 260 L756 230 L754 184 Z"/>
      <!-- Russland, Asien & Naher Osten -->
      <path d="M852 158 L924 110 L1046 82 L1182 88 L1296 122 L1344 158 L1304 188 L1238 194 L1208 242 L1180 282 L1146 328 L1106 364 L1072 400 L1044 372 L1022 414 L992 406 L968 352 L934 336 L906 388 L866 394 L842 348 L828 308 L798 286 L814 248 L852 216 Z"/>
      <!-- Japan (Washi-Hommage) -->
      <path d="M1222 224 L1238 238 L1232 268 L1214 294 L1204 282 L1216 254 Z"/>
      <!-- Südostasien-Inseln -->
      <path d="M1104 414 L1140 408 L1160 430 L1116 442 Z"/>
      <path d="M1170 424 L1234 436 L1248 458 L1180 452 Z"/>
      <!-- Australien & Neuseeland -->
      <path d="M1142 512 L1224 498 L1292 542 L1304 606 L1260 648 L1182 638 L1126 600 L1124 552 Z"/>
      <path d="M1330 652 L1350 646 L1346 684 L1320 702 L1312 684 Z"/>
      <!-- Madagaskar -->
      <path d="M866 518 L888 514 L882 576 L858 582 L854 542 Z"/>
    """

    region_paths = {
        "nordamerika": "M88 134 L182 104 L304 96 L406 108 L446 154 L418 192 L422 236 L376 284 L348 330 L318 356 L306 384 L334 410 L316 420 L274 382 L240 344 L194 314 L172 268 L154 220 L106 200 Z",
        "karibik": "M336 364 C358 344, 418 344, 456 370 C470 384, 464 410, 434 416 C394 422, 344 410, 330 390 C324 380, 326 372, 336 364 Z",
        "europa-uk": "M624 148 L650 144 L658 178 L642 196 L620 188 Z M606 168 L620 168 L618 188 L602 184 Z M614 206 L666 196 L690 206 L692 252 L660 272 L616 276 L598 248 Z",
        "dach": "M688 168 L742 164 L766 202 L756 236 L734 252 L696 246 L686 208 Z",
        "west-zentralafrika": "M604 346 L678 360 L762 358 L784 408 L776 482 L734 514 L702 484 L684 434 L636 434 L604 410 L588 380 Z",
        "ost-suedafrika": "M764 356 L848 348 L886 392 L872 444 L854 504 L832 568 L798 618 L754 618 L728 568 L734 514 L776 482 L784 408 Z",
    }

    extrude_shapes = land_context + "\n".join(
        f'      <path d="{d}"/>' for d in region_paths.values()
    )

    region_fills = {
        "nordamerika": ("#D4DFDC", "#1E5650"),
        "karibik": ("#E5D4D6", "#8F2D36"),
        "europa-uk": ("#D6DCE7", "#1E3A68"),
        "dach": ("#EBDDA8", "#7A5210"),
        "west-zentralafrika": ("#DFD4BE", "#8F5A1C"),
        "ost-suedafrika": ("#D2DEC8", "#2B6644"),
    }

    interactive_region_svg = []
    for rid, d in region_paths.items():
        fill_c, stroke_c = region_fills[rid]
        interactive_region_svg.append(
            f'      <path data-relief-region="{rid}" d="{d}" fill="{fill_c}" stroke="{stroke_c}" stroke-width="2.2" stroke-linejoin="round"/>'
        )

    return f"""        <!-- Schicht 1: Washi-Ozean & Bathymetrie -->
        <svg class="map3d-layer map3d-layer--ocean" viewBox="0 0 1400 760" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="oceanGrad3d" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#DCE6E6"/>
              <stop offset="48%" stop-color="#EAE6D5"/>
              <stop offset="100%" stop-color="#D5E0E2"/>
            </linearGradient>
            <radialGradient id="oceanGlow3d" cx="50%" cy="44%" r="60%">
              <stop offset="0%" stop-color="#FFFDF7" stop-opacity="0.58"/>
              <stop offset="100%" stop-color="#1C2440" stop-opacity="0.12"/>
            </radialGradient>
          </defs>
          <rect x="0" y="0" width="1400" height="760" rx="22" fill="url(#oceanGrad3d)"/>
          <rect x="0" y="0" width="1400" height="760" rx="22" fill="url(#oceanGlow3d)"/>
          <!-- Feines Gradnetz & Äquator -->
          <g stroke="#B8C4C2" stroke-width="1" fill="none" opacity="0.72">
            <line x1="0" y1="148" x2="1400" y2="148" stroke-dasharray="5 8"/>
            <line x1="0" y1="278" x2="1400" y2="278"/>
            <line x1="0" y1="392" x2="1400" y2="392" stroke="#C8962E" stroke-width="1.5" stroke-dasharray="10 7"/>
            <line x1="0" y1="510" x2="1400" y2="510" stroke-dasharray="5 8"/>
            <line x1="0" y1="630" x2="1400" y2="630" stroke-dasharray="5 8"/>
            <line x1="280" y1="0" x2="280" y2="760" stroke-dasharray="5 10"/>
            <line x1="560" y1="0" x2="560" y2="760" stroke-dasharray="5 10"/>
            <line x1="840" y1="0" x2="840" y2="760" stroke-dasharray="5 10"/>
            <line x1="1120" y1="0" x2="1120" y2="760" stroke-dasharray="5 10"/>
          </g>
          <!-- Transatlantische & globale Verbindungsbögen -->
          <g stroke="#C8962E" stroke-width="1.6" stroke-dasharray="4 6" fill="none" opacity="0.52">
            <path d="M652 382 Q520 310 398 374"/>
            <path d="M398 374 Q360 300 356 244"/>
            <path d="M376 218 Q510 156 636 184"/>
            <path d="M654 226 Q698 188 746 224"/>
            <path d="M668 404 Q712 316 742 228"/>
            <path d="M742 464 Q774 522 778 584"/>
          </g>
          <!-- Seigaiha-Wellenornamente -->
          <g stroke="#B8B097" stroke-width="1.3" fill="none" opacity="0.72">
            <path d="M70 656a28 28 0 0 1 56 0M84 656a14 14 0 0 1 28 0M126 656a28 28 0 0 1 56 0M140 656a14 14 0 0 1 28 0M98 674a28 28 0 0 1 56 0M112 674a14 14 0 0 1 28 0"/>
            <path d="M960 598a26 26 0 0 1 52 0M1012 598a26 26 0 0 1 52 0M986 616a26 26 0 0 1 52 0"/>
          </g>
          <!-- Kompassrose -->
          <g transform="translate(122, 578)" stroke="#1C2440" fill="none">
            <circle cx="0" cy="0" r="28" stroke-width="1.6" fill="#FDF7E7" fill-opacity="0.86"/>
            <circle cx="0" cy="0" r="22" stroke="#C8962E" stroke-width="1" stroke-dasharray="3 3"/>
            <polygon points="0,-21 6,0 0,-5 -6,0" fill="#8F2D36" stroke="none"/>
            <polygon points="0,21 6,0 0,5 -6,0" fill="#1C2440" stroke="none"/>
            <polygon points="21,0 0,5 4,0 0,-5" fill="#C8962E" stroke="none"/>
            <polygon points="-21,0 0,5 -4,0 0,-5" fill="#C8962E" stroke="none"/>
            <text x="0" y="-33" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" font-weight="900" fill="#1C2440" stroke="none">N</text>
          </g>
          <rect x="8" y="8" width="1384" height="744" rx="16" fill="none" stroke="#1C2440" stroke-width="2" opacity="0.5"/>
        </svg>

        <!-- Schicht 2: Extrudierte 3D-Kontinent-Kante (plastische Relief-Tiefe) -->
        <svg class="map3d-layer map3d-layer--extrude" viewBox="0 0 1400 760" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
          <g transform="translate(0, 7)" fill="#6C604B" stroke="#4D4334" stroke-width="2" stroke-linejoin="round">
{extrude_shapes}
          </g>
        </svg>

        <!-- Schicht 3: Modellierte Topografie-Relief-Oberfläche + Höhenlinien + 6 Regionen -->
        <svg class="map3d-layer map3d-layer--relief" viewBox="0 0 1400 760" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="landContextGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#EDE2C7"/>
              <stop offset="100%" stop-color="#D8C7A2"/>
            </linearGradient>
          </defs>
          <!-- Kontext-Kontinente -->
          <g fill="url(#landContextGrad)" stroke="#A79470" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">
{land_context}
          </g>
          <!-- 6 interaktive Ausstellungs-Regionen als erhabene Relief-Plateaus -->
          <g>
{chr(10).join(interactive_region_svg)}
          </g>
          <!-- Topografische Höhenlinien & Gebirgs-Relief-Schraffuren (Rockies, Anden, Alpen, Atlas, Ostafrika, Himalaya) -->
          <g fill="none" stroke="#7A6A4E" stroke-width="1.35" stroke-linecap="round" opacity="0.45" aria-hidden="true">
            <!-- Rockies -->
            <path d="M142 152 Q168 205 186 268 M156 168 Q178 214 196 262"/>
            <!-- Appalachen -->
            <path d="M342 222 Q326 262 298 296"/>
            <!-- Anden -->
            <path d="M388 456 Q384 548 416 664 M402 470 Q398 552 426 654"/>
            <!-- Alpen (DACH) -->
            <path d="M694 226 Q724 218 756 226 M704 234 Q726 228 748 234"/>
            <!-- Atlas & Sahara-Plateaus -->
            <path d="M626 306 Q664 298 702 308 M642 332 Q696 326 742 336"/>
            <!-- Ostafrikanischer Grabenbruch & Drakensberge -->
            <path d="M816 392 Q834 446 818 504 M796 544 Q784 578 764 602"/>
            <!-- Himalaya -->
            <path d="M982 268 Q1038 286 1094 274 M996 280 Q1042 294 1084 286"/>
          </g>
          <!-- Dezente Regions-Namen auf der Relief-Ebene -->
          <g font-family="system-ui, sans-serif" font-size="13" font-weight="800" fill="#1C2440" opacity="0.48" letter-spacing="1.2" aria-hidden="true">
            <text x="206" y="160">NORDAMERIKA</text>
            <text x="366" y="438">KARIBIK</text>
            <text x="580" y="138">UK &amp; WESTEUROPA</text>
            <text x="752" y="156">DACH</text>
            <text x="614" y="468">WEST- &amp; ZENTRALAFRIKA</text>
            <text x="794" y="534">OST- &amp; SÜDAFRIKA</text>
          </g>
        </svg>"""


def render_worldmap3d_page(people: list, events: list, memorials: list, sri: dict[str, str]) -> str:
    esc = html.escape
    n_people = len(people)
    n_events = len(events)
    n_memorials = len(memorials)
    n_total = n_people + n_events + n_memorials
    epoch_label_map = dict(EPOCHS)

    pin_nodes = []
    # 1. Alle 56 Persönlichkeiten als 3D-Porträtfoto-Medaillon-Pins
    for p_idx, p in enumerate(people):
        slug = p["slug"]
        x, y, loc = WORLDMAP3D_PEOPLE_COORDS[slug]
        pal = p["palette"]
        region_labels = "|".join(REGION_BY_ID[rid]["short"] for rid in p["regions"])
        regions_csv = ",".join(p["regions"])
        ep_label = epoch_label_map.get(p["epoch"], "")
        search_blob = " ".join([
            p["name"], p["subtitle"], p["cat_label"], p["dates"], loc,
            " ".join(REGION_BY_ID[rid]["label"] for rid in p["regions"]),
            ep_label, "Persönlichkeit",
        ])
        short_name = p["name"].replace("Dr. ", "").replace("Königin ", "")
        if len(short_name) > 20:
            parts = short_name.split()
            short_name = f"{parts[0]} {parts[-1]}" if len(parts) >= 2 else short_name[:20]
        pin_prio = 'fetchpriority="high"' if p_idx < 2 else ('loading="eager"' if p_idx < 4 else 'loading="lazy"')

        pin_nodes.append(
            f"""          <button type="button" class="map3d-pin map3d-pin--person" aria-pressed="false"
            style="--px:{x};--py:{y};--pin-primary:{pal['primary']};--pin-accent:{pal['accent']};"
            data-id="p-{esc(slug)}" data-type="person" data-x="{x}" data-y="{y}"
            data-title="{esc(p['name'])}" data-short-title="{esc(short_name)}"
            data-dates="{esc(p['dates'])}" data-location="{esc(loc)}"
            data-desc="{esc(p['subtitle'])}" data-href="../p/{esc(slug)}/"
            data-portrait="../assets/portraits/{esc(slug)}.jpg"
            data-primary="{esc(pal['primary'])}" data-accent="{esc(pal['accent'])}"
            data-epoch="{esc(p['epoch'])}" data-epoch-label="{esc(ep_label)}"
            data-regions="{esc(regions_csv)}" data-region-labels="{esc(region_labels)}"
            data-search="{esc(search_blob)}"
            aria-label="{esc(p['name'])} ({esc(loc)}) – auf der 3D-Karte heranzoomen">
            <span class="map3d-pin__badge">
              <img class="map3d-pin__photo" src="../assets/portraits/{esc(slug)}.jpg" alt="" width="44" height="44" {pin_prio} decoding="async">
            </span>
            <span class="map3d-pin__label">{esc(short_name)}</span>
            <span class="map3d-pin__stem" aria-hidden="true"></span>
            <span class="map3d-pin__dot" aria-hidden="true"></span>
          </button>"""
        )

    # 2. Alle 20 historischen Momente als goldene 3D-Rauten-Marker
    for ev in events:
        slug = ev["slug"]
        x, y = WORLDMAP3D_EVENT_COORDS[slug]
        pal = ev["palette"]
        region_labels = "|".join(REGION_BY_ID[rid]["short"] for rid in ev["regions"])
        regions_csv = ",".join(ev["regions"])
        ep_label = epoch_label_map.get(ev["epoch"], "")
        search_blob = " ".join([
            ev["title"], ev["period"], ev["location"], ev["cat_label"], ev["summary"],
            " ".join(REGION_BY_ID[rid]["label"] for rid in ev["regions"]),
            ep_label, "Ereignis Moment",
        ])
        short_title = ev["title"].split(":")[0].split("–")[0].strip()
        if len(short_title) > 22:
            short_title = short_title[:21].rstrip() + "…"

        pin_nodes.append(
            f"""          <button type="button" class="map3d-pin map3d-pin--event" aria-pressed="false"
            style="--px:{x};--py:{y};--pin-primary:{pal['primary']};--pin-accent:{pal['accent']};"
            data-id="e-{esc(slug)}" data-type="event" data-x="{x}" data-y="{y}"
            data-title="{esc(ev['title'])}" data-short-title="{esc(short_title)}"
            data-dates="{esc(ev['period'])}" data-location="{esc(ev['location'])}"
            data-desc="{esc(ev['summary'])}" data-href="../ereignisse/{esc(slug)}/"
            data-portrait=""
            data-primary="{esc(pal['primary'])}" data-accent="{esc(pal['accent'])}"
            data-epoch="{esc(ev['epoch'])}" data-epoch-label="{esc(ep_label)}"
            data-regions="{esc(regions_csv)}" data-region-labels="{esc(region_labels)}"
            data-search="{esc(search_blob)}"
            aria-label="Historischer Moment: {esc(ev['title'])} ({esc(ev['period'])}) – heranzoomen">
            <span class="map3d-pin__badge">
              <span class="map3d-pin__year">{esc(str(ev['sort_year']))}</span>
            </span>
            <span class="map3d-pin__label">{esc(short_title)}</span>
            <span class="map3d-pin__stem" aria-hidden="true"></span>
            <span class="map3d-pin__dot" aria-hidden="true"></span>
          </button>"""
        )

    # 3. Alle 30 Mahnmale & Gedenk-Kapitel als würdevolle 3D-Marker
    for m in memorials:
        slug = m["slug"]
        x, y = m["coords"]
        pal = m["palette"]
        region_labels = "|".join(REGION_BY_ID[rid]["short"] for rid in m["regions"])
        regions_csv = ",".join(m["regions"])
        ep_label = epoch_label_map.get(m["epoch"], "")
        search_blob = " ".join([
            m["title"], m["period"], m["location"], m["cat_label"], m["summary"],
            " ".join(REGION_BY_ID[rid]["label"] for rid in m["regions"]),
            ep_label, "Gedenken Mahnmal",
        ])
        short_title = m["title"].split(":")[0].split("–")[0].strip()
        if len(short_title) > 22:
            short_title = short_title[:21].rstrip() + "…"

        pin_nodes.append(
            f"""          <button type="button" class="map3d-pin map3d-pin--event map3d-pin--memorial" aria-pressed="false"
            style="--px:{x};--py:{y};--pin-primary:{pal['primary']};--pin-accent:{pal['accent']};"
            data-id="m-{esc(slug)}" data-type="memorial" data-x="{x}" data-y="{y}"
            data-title="{esc(m['title'])}" data-short-title="{esc(short_title)}"
            data-dates="{esc(m['period'])}" data-location="{esc(m['location'])}"
            data-desc="{esc(m['summary'])}" data-href="../gedenken/{esc(slug)}/"
            data-portrait=""
            data-primary="{esc(pal['primary'])}" data-accent="{esc(pal['accent'])}"
            data-epoch="{esc(m['epoch'])}" data-epoch-label="{esc(ep_label)}"
            data-regions="{esc(regions_csv)}" data-region-labels="{esc(region_labels)}"
            data-search="{esc(search_blob)}"
            aria-label="Mahnmale &amp; Gedenken: {esc(m['title'])} ({esc(m['period'])}) – heranzoomen">
            <span class="map3d-pin__badge">
              <span class="map3d-pin__year">{esc(str(m['sort_year']))}</span>
            </span>
            <span class="map3d-pin__label">{esc(short_title)}</span>
            <span class="map3d-pin__stem" aria-hidden="true"></span>
            <span class="map3d-pin__dot" aria-hidden="true"></span>
          </button>"""
        )

    relief_svgs = render_worldmap3d_relief_svgs()
    head = render_head(
        title=f"Interaktive 3D-Relief-Weltkarte ({n_total} Stationen) – Black History Month",
        description=f"Spielerische interaktive 3D-Relief-Weltkarte mit allen {n_people} Persönlichkeiten, {n_events} historischen Momenten und {n_memorials} Gedenk-Kapiteln: gemeinsam nach Epoche & Ort filtern, anklicken und heranzoomen.",
        asset_prefix="../",
        canonical_url=f"{BASE_URL}/weltkarte/",
        og_type="website",
        og_image=f"{BASE_URL}/assets/portraits/rosa-parks.jpg",
        sri=sri,
        include_worldmap3d=True,
    )
    header = render_header("../", "worldmap3d", n_people, n_events, narrow=False, show_detail_actions=False, memorials_count=n_memorials)

    return f"""{head}
<body class="worldmap3d-page" data-section="worldmap3d">
  <a href="#main-content" class="skip-link">Zur interaktiven 3D-Weltkarte springen</a>

{header}

  <main id="main-content" class="map3d-main" tabindex="-1">
    <h1 class="visually-hidden">Interaktive 3D-Relief-Weltkarte – {n_people} Persönlichkeiten, {n_events} historische Momente und {n_memorials} Gedenk-Kapitel</h1>

    <section id="map3d-stage" class="map3d-stage" aria-label="Interaktive 3D-Relief-Weltkarte">
      <!-- Minimalistisches Top-HUD -->
      <div class="map3d-hud">
        <div class="map3d-hud__pill" aria-live="polite">
          <span id="map3d-hud-count" class="map3d-hud__count">{n_total} / {n_total} Stationen</span>
          <span id="map3d-hud-sub" class="map3d-hud__sub">{n_people} Personen · {n_events} Momente · {n_memorials} Gedenken</span>
        </div>
        <div class="map3d-hud__right">
          <button type="button" id="map3d-back-btn" class="map3d-chip-btn" hidden>↺ Zurück rauszoomen</button>
        </div>
      </div>

      <!-- Die 3D-Relief-Ebene -->
      <div id="map3d-world" class="map3d-world">
        <div class="map3d-plinth" aria-hidden="true"></div>
{relief_svgs}
        <div class="map3d-pins" role="group" aria-label="Alle {n_total} Stationen auf der 3D-Weltkarte">
{chr(10).join(pin_nodes)}
        </div>
      </div>

      <!-- Hinweis bei 0 Treffern -->
      <div id="map3d-empty-toast" class="map3d-empty-toast" hidden role="status">
        <p>Keine Station passt zu dieser Kombination aus Epoche, Ort und Suche.</p>
        <button type="button" id="map3d-empty-reset" class="btn btn--primary">Alle {n_total} wieder zeigen</button>
      </div>

      <!-- Rechte Daumen-Steuerung (Zoom, 3D-Neigung, Zufalls-Sprung) -->
      <div class="map3d-rail" role="group" aria-label="Karten-Steuerung">
        <button type="button" id="map3d-random-btn" class="map3d-rail__btn" aria-label="Zufällige Persönlichkeit oder Moment anfliegen" title="Zufällige Station entdecken">{POSTER_UI_ICONS["dice"]}</button>
        <button type="button" id="map3d-tilt-btn" class="map3d-rail__btn map3d-rail__btn--text" aria-label="3D-Neigung umschalten (aktuell: 3D)" title="3D-Neigung umschalten">3D</button>
        <button type="button" id="map3d-zoom-in" class="map3d-rail__btn" aria-label="Hineinzoomen" title="Hineinzoomen">+</button>
        <button type="button" id="map3d-zoom-out" class="map3d-rail__btn" aria-label="Herauszoomen" title="Herauszoomen">−</button>
      </div>

      <!-- Aufklappbares Lupen-Such-Popover (nur bei Klick auf Lupe sichtbar!) -->
      <div id="map3d-search-panel" class="map3d-search-panel" hidden role="dialog" aria-label="Auf der 3D-Weltkarte suchen">
        <div class="map3d-search-panel__bar">
          <label for="map3d-search-input" class="visually-hidden">Name, Ort, Erfindung oder Moment suchen</label>
          <input type="search" id="map3d-search-input" class="map3d-search-panel__input" placeholder="Person, Ort oder Moment suchen (z. B. Wien, GPS) …" autocomplete="off">
          <button type="button" id="map3d-search-clear" class="map3d-search-panel__close" hidden aria-label="Suchtext löschen">↺</button>
          <button type="button" id="map3d-search-close" class="map3d-search-panel__close" aria-label="Suche schließen">✕</button>
        </div>
        <div id="map3d-search-results" class="map3d-search-panel__results" role="region" aria-label="Suchtreffer"></div>
      </div>

      <!-- Einhändiges Detail-Bottom-Sheet bei Klick auf Person / Moment -->
      <aside id="map3d-sheet" class="map3d-sheet" hidden aria-label="Ausgewählte Station">
        <div class="map3d-sheet__top">
          <img id="map3d-sheet-img" class="map3d-sheet__portrait" src="../assets/portraits/rosa-parks.jpg" alt="" width="66" height="86" hidden>
          <span id="map3d-sheet-emblem" class="map3d-sheet__emblem" hidden aria-hidden="true">★</span>
          <div class="map3d-sheet__info">
            <span id="map3d-sheet-type" class="map3d-sheet__type">Persönlichkeit</span>
            <h2 id="map3d-sheet-title" class="map3d-sheet__title">Station</h2>
            <p id="map3d-sheet-meta" class="map3d-sheet__meta"></p>
          </div>
        </div>
        <p id="map3d-sheet-desc" class="map3d-sheet__desc"></p>
        <div id="map3d-sheet-tags" class="map3d-sheet__tags"></div>
        <div class="map3d-sheet__actions">
          <a id="map3d-sheet-open" class="map3d-sheet__open" href="../p/rosa-parks/">Steckbrief öffnen →</a>
          <button type="button" id="map3d-sheet-zoomout" class="map3d-sheet__zoomout">↺ Rauszoomen</button>
          <div class="map3d-sheet__nav" role="group" aria-label="Zur vorherigen oder nächsten Station springen">
            <button type="button" id="map3d-sheet-prev" class="map3d-sheet__step" aria-label="Vorherige Station">‹</button>
            <button type="button" id="map3d-sheet-next" class="map3d-sheet__step" aria-label="Nächste Station">›</button>
          </div>
        </div>
      </aside>

      <!-- Einhändiges Bottom Control Dock: Lupen-Icon + Epoche Dropdown + Ort Dropdown + Typ -->
      <div class="map3d-dock" role="toolbar" aria-label="Kartenfilter und Suche">
        <button type="button" id="map3d-search-btn" class="icon-search-btn" aria-label="Suche öffnen" aria-expanded="false" aria-controls="map3d-search-panel" title="Suchen">
          {POSTER_UI_ICONS["search"]}
        </button>

        <div class="map3d-dock__select-wrap">
          <label for="map3d-epoch" class="visually-hidden">Nach Epoche filtern</label>
          <select id="map3d-epoch" class="map3d-dock__select">
            <option value="alle">Epoche: Alle</option>
            <option value="13-18">13.–18. Jh.</option>
            <option value="19">19. Jh.</option>
            <option value="1900-1969">1900–1969</option>
            <option value="ab-1970">ab 1970</option>
          </select>
        </div>

        <div class="map3d-dock__select-wrap">
          <label for="map3d-region" class="visually-hidden">Nach Ort oder Region filtern</label>
          <select id="map3d-region" class="map3d-dock__select">
            <option value="alle">Ort: Alle</option>
            <option value="nordamerika">Nordamerika</option>
            <option value="karibik">Karibik</option>
            <option value="europa-uk">UK &amp; Westeuropa</option>
            <option value="dach">Österreich &amp; DACH</option>
            <option value="west-zentralafrika">West-/Zentralafrika</option>
            <option value="ost-suedafrika">Ost-/Südafrika</option>
          </select>
        </div>

        <button type="button" id="map3d-type-btn" class="map3d-dock__type" aria-pressed="false" title="Typ umschalten: Alle / Personen / Momente">Alle</button>
        <button type="button" id="map3d-reset-btn" class="map3d-dock__reset" hidden aria-label="Alle Filter zurücksetzen" title="Filter zurücksetzen">↺</button>
      </div>
    </section>
  </main>
</body>
</html>
"""



# ---------------------------------------------------------------------------
# 7. Feature B: Kuratierte Themen-Touren & Quiz (touren/index.html)
# ---------------------------------------------------------------------------
def render_tours_page(
    people_by_slug: dict,
    events_by_slug: dict,
    n_people: int,
    n_events: int,
    sri: dict[str, str],
    memorials_count: int = 30,
) -> str:
    esc = html.escape
    n_tours = len(TOURS)
    counts = _get_live_counts()
    n_quiz = counts["quiz"]

    jump_links = []
    tour_cards = []
    for tour in TOURS:
        jump_links.append(f'        <a href="#{esc(tour["id"])}" class="btn btn--ghost">{esc(tour["num"])}: {esc(tour["title"])}</a>')

        station_html = []
        preview_avatars = []
        for st_type, slug in tour["stations"]:
            if st_type == "person":
                person = people_by_slug[slug]
                ppal = person["palette"]
                p_style = (
                    f"--card-primary: {ppal['primary']}; "
                    f"--card-accent: {ppal['accent']}; "
                    f"--card-ink: {ppal['ink']};"
                )
                sym_label, _ = get_person_symbol_meta(person["slug"])
                if len(preview_avatars) < 4:
                    preview_avatars.append(
                        f'<img src="../assets/portraits/{esc(person["slug"])}.jpg" alt="{esc(person["name"])}" width="40" height="40" loading="lazy" decoding="async">'
                    )
                station_html.append(f"""              <li>
                <a href="../p/{esc(person['slug'])}/" class="mini-person-card" style="{p_style}">
                  <img src="../assets/portraits/{esc(person['slug'])}.jpg" alt="Porträt von {esc(person['name'])}" width="56" height="76" loading="lazy" decoding="async">
                  <span class="mini-person-card__text">
                    <span class="mini-person-card__name">{esc(person['name'])}</span>
                    <span class="mini-person-card__dates">{esc(format_card_dates(person['dates']))}</span>
                    <span class="mini-person-card__sub">{esc(person['subtitle'])}</span>
                  </span>
                  <span class="mini-person-card__sym" style="--sym-p: {ppal['primary']}; --sym-s: {ppal['secondary']}; --sym-a: {ppal['accent']}; --sym-ink: {ppal['ink']};" title="Symbol: {esc(sym_label)}">{get_person_symbol_svg(person['slug'], "poster-sym poster-sym--sm")}</span>
                </a>
              </li>""")
            else:
                ev = events_by_slug[slug]
                epal = ev["palette"]
                e_style = (
                    f"--card-primary: {epal['primary']}; "
                    f"--card-accent: {epal['accent']}; "
                    f"--card-ink: {epal['ink']};"
                )
                if len(preview_avatars) < 4 and ev.get("photo"):
                    preview_avatars.append(
                        f'<img src="../{esc(ev["photo"]["photo_rel"])}" alt="{esc(ev["title"])}" width="40" height="40" loading="lazy" decoding="async">'
                    )
                station_html.append(f"""              <li>
                <a href="../ereignisse/{esc(ev['slug'])}/" class="mini-event-card" style="{e_style}">
                  <span class="mini-event-card__top">
                    <span class="mini-event-card__period">{esc(ev['period'])}</span>
                    <span class="mini-event-card__type">Moment</span>
                  </span>
                  <span class="mini-event-card__title">{esc(ev['title'])}</span>
                  <span class="mini-event-card__loc">{esc(ev['location'])}</span>
                </a>
              </li>""")

        avatars_html = (
            f'<div class="tour-card__avatars" aria-hidden="true">{"".join(preview_avatars)}<span class="tour-card__avatars-more">+{max(0, len(tour["stations"]) - len(preview_avatars))}</span></div>'
            if preview_avatars
            else ""
        )
        tour_style = f"--tour-primary: {tour['primary']}; --tour-accent: {tour['accent']};"
        tour_emblem = get_tour_emblem_svg(tour["id"], "poster-emblem poster-emblem--sm", decorative=True)
        tour_span = tour.get("display_span", "")
        span_pill = f'<span class="tour-card__span">{esc(tour_span)}</span>' if tour_span else ""
        tour_cards.append(f"""      <article id="{esc(tour['id'])}" class="tour-card" style="{tour_style}">
        <header class="tour-card__header">
          <div class="tour-card__top-row">
            <span class="tour-card__badge">{tour_emblem}<span>{esc(tour['num'])}</span></span>
            <div class="tour-card__meta-pills">
              {span_pill}
              <span class="tour-card__count">{len(tour['stations'])} Stationen</span>
              <span class="tour-card__progress" data-tour-progress="{esc(tour['id'])}" data-tour-total="{len(tour['stations'])}" hidden></span>
            </div>
          </div>
          <div class="tour-card__header-main">
            <h3>{esc(tour['title'])}</h3>
            <p class="tour-card__desc">{esc(tour['description'])}</p>
          </div>
          <div class="tour-card__footer-row">
            {avatars_html}
            <a href="{esc(tour['id'])}/" class="btn btn--primary tour-card__start" aria-label="{esc(tour['num'])} interaktiv starten: {esc(tour['title'])}">{POSTER_UI_ICONS["play"]}<span>Tour starten →</span></a>
          </div>
        </header>
        <details class="tour-card__details">
          <summary class="tour-card__summary">Alle {len(tour['stations'])} Stationen im Überblick anzeigen</summary>
          <div class="tour-card__body">
            <ul class="tour-stations-grid" role="list">
{chr(10).join(station_html)}
            </ul>
          </div>
        </details>
      </article>""")

    head = render_head(
        title="Themen-Touren – Black History Month",
        description=f"{len(TOURS)} kuratierte Themen-Touren durch die digitale Black-History-Month-Ausstellung (Alltagserfindungen, Starke Frauen, Wien & DACH, Globale Freiheit, Bürgerrechte USA, Musik & Literatur, Wissenschaft & Medizin) – inkl. DE/EN Audio-Guides & direktem Einstieg in die Quiz-App.",
        asset_prefix="../",
        canonical_url=f"{BASE_URL}/touren/",
        og_type="website",
        sri=sri,
        include_tourapp=True,
    )
    header = render_header("../", "tours", n_people, n_events, narrow=False, show_detail_actions=False, memorials_count=memorials_count)
    footer = render_footer("../", n_people, n_events, narrow=False, memorials_count=memorials_count)

    return f"""{head}
<body data-section="tours">
  <a href="#main-content" class="skip-link">Zum Hauptinhalt springen</a>

{header}

  <main class="main--wide">
    <section class="home-hero home-hero--split">
      <div class="home-hero__main">
        <h1 id="main-content" tabindex="-1">Themen-Touren</h1>
        <p class="home-hero__lead">
          Erkunde die Ausstellung auf {n_tours} kuratierten Themen-Routen – von Erfindungen in deinem Alltag über starke Frauen,
          Schwarze Geschichte in Wien und die US-Bürgerrechtsbewegung bis zu Musik, Literatur und Forschung.
          Jede Tour startet als eigener interaktiver Zeitstrahl mit DE/EN-Audio-Guide.
        </p>
        <div class="home-hero__actions">
          <a href="#tour-alltagserfindungen" class="btn btn--primary">{POSTER_UI_ICONS["routes"]}<span>Erste Tour starten →</span></a>
          <a href="../quiz/" class="btn btn--ghost">{POSTER_UI_ICONS["quiz"]}<span>Quiz-App starten →</span></a>
          <a href="../weltkarte/" class="btn btn--ghost">{POSTER_UI_ICONS["globe"]}<span>3D-Weltkarte →</span></a>
        </div>
      </div>
      <nav class="home-hero__stats" aria-label="Touren und Ausstellung im Überblick">
        <a href="#tours-heading" class="hero-stat hero-stat--people">
          <strong class="hero-stat__num">{n_tours}</strong>
          <span class="hero-stat__label">Themen-Touren</span>
        </a>
        <a href="#tours-heading" class="hero-stat hero-stat--events">
          <strong class="hero-stat__num">{sum(len(t["stations"]) for t in TOURS)}</strong>
          <span class="hero-stat__label">Tour-Stationen</span>
        </a>
        <a href="../quiz/" class="hero-stat hero-stat--quiz">
          <strong class="hero-stat__num">{n_quiz}</strong>
          <span class="hero-stat__label">Quiz-Fragen</span>
        </a>
        <a href="../weltkarte/" class="hero-stat hero-stat--memorials">
          <strong class="hero-stat__num">3D</strong>
          <span class="hero-stat__label">Relief-Weltkarte</span>
        </a>
      </nav>
    </section>

    <section aria-labelledby="tours-heading">
      <h2 id="tours-heading" class="poster-section-heading">{n_tours} kuratierte Themen-Touren</h2>
      <div class="tours-grid">
{chr(10).join(tour_cards)}
      </div>
    </section>

    <section id="ausstellungs-quiz" class="quiz-cta" aria-labelledby="quiz-heading">
      <div class="quiz-cta__logo" aria-hidden="true"><span>BHM</span><span>Quiz</span></div>
      <div class="quiz-cta__body">
        <h2 id="quiz-heading" class="quiz-cta__title">Bereit für die Quiz-App?</h2>
        <p class="quiz-cta__lead">{n_quiz} Fragen zu Gaming, Musik, Weltraum, Mut, Afrika und Wien – jede Runde wird frisch zufällig für dich gemischt. Mit XP, Abzeichen, Tipps, 2. Chance und drei Jokern.</p>
        <a href="../quiz/" class="btn btn--primary quiz-cta__btn">Quiz-App starten →</a>
      </div>
    </section>

{render_journey_strip("../", "tours", n_people, n_events, memorials_count)}
  </main>

{footer}
</body>
</html>
"""



TOUR_BADGE_TITLES = {
    "tour-alltagserfindungen": "Alltags-Erfinder:innen-Profi",
    "tour-starke-frauen": "Starke-Stimmen-Entdecker:in",
    "tour-dach-geschichte": "Wien-&-DACH-Spürnase",
    "tour-globale-freiheit": "Weltgeschichts-Scout",
    "tour-weg-zur-gleichberechtigung": "Bürgerrechts-Kenner:in",
    "tour-stimmen-klaenge-worte": "Kultur-&-Sound-Profi",
    "tour-forschen-heilen-erfinden": "Forschungs-Pionier:in",
}


def _to_paragraphs(val) -> list[str]:
    if not val:
        return []
    if isinstance(val, list):
        return [_strip_md_and_normalize_spoken(str(x)) for x in val if str(x).strip()]
    parts = [x.strip() for x in re.split(r"\n\s*\n+", str(val)) if x.strip()]
    return [_strip_md_and_normalize_spoken(x) for x in parts]


def _norm_sources(items) -> list[list[str]]:
    out = []
    for it in (items or [])[:4]:
        if isinstance(it, dict):
            lbl = str(it.get("title") or it.get("label") or it.get("name") or "")
            url = str(it.get("url") or "")
        elif isinstance(it, (list, tuple)) and len(it) >= 2:
            lbl, url = str(it[0]), str(it[1])
        else:
            continue
        if lbl and url.startswith(("http://", "https://")):
            out.append([lbl, url])
    return out


def write_tour_data_js(people_by_slug: dict, events_by_slug: dict) -> Path:
    """Generiert assets/tour-data.js für alle 7 interaktiven Zeitstrahl-Touren (chronologisch + reale Wirkungs-Zeitspannen)."""
    catalog_path = REPO_DIR / "data" / "quiz-katalog-100.json"
    quiz_by_slug: dict[str, dict] = {}
    if catalog_path.exists():
        catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
        for q in sorted(catalog, key=lambda item: 0 if item.get("difficulty") == "leicht" else 1):
            slug = q.get("slug")
            if slug and slug not in quiz_by_slug:
                quiz_by_slug[slug] = {
                    "question": q["question"],
                    "hint": q.get("hint", ""),
                    "options": q["options"],
                    "correctIndex": q["correctIndex"],
                    "explanation": q["explanation"],
                }

    tours_payload = {}
    for idx, tour in enumerate(TOURS):
        next_tour = TOURS[(idx + 1) % len(TOURS)]
        stations_out = []
        for st_type, slug in tour["stations"]:
            mc = quiz_by_slug.get(slug)
            if st_type == "person":
                p = people_by_slug[slug]
                vq = p.get("verified_quote") or {}
                leben = _strip_md_and_normalize_spoken(p.get("leben") or "")
                leistung = _strip_md_and_normalize_spoken(p.get("leistung") or "")
                story = f"{leben} {leistung}".strip() if (leben and leistung and leben != leistung) else (leistung or leben)
                bio_paras = _to_paragraphs(p.get("expanded_bio"))
                facts = [_strip_md_and_normalize_spoken(str(f)) for f in (p.get("expanded_facts") or []) if str(f).strip()]
                tl = [[str(y), _strip_md_and_normalize_spoken(str(txt))] for y, txt in (p.get("timeline") or [])]
                sources = _norm_sources(p.get("sources"))
                stations_out.append({
                    "type": "person",
                    "slug": slug,
                    "year": int(p["sort_year"]),
                    "yearLabel": str(p["sort_year"]),
                    "name": p["name"],
                    "dates": format_card_dates(p["dates"]),
                    "subtitle": p["subtitle"],
                    "location": p.get("zeitraum", ""),
                    "story": story,
                    "wowFact": _strip_md_and_normalize_spoken(p.get("wusstest") or ""),
                    "bio": bio_paras,
                    "facts": facts,
                    "timeline": tl,
                    "context": _strip_md_and_normalize_spoken(p.get("historical_context") or ""),
                    "legacy": _strip_md_and_normalize_spoken(p.get("legacy_impact") or ""),
                    "quote": _strip_md_and_normalize_spoken(vq.get("text") or ""),
                    "quoteAttr": _strip_md_and_normalize_spoken(vq.get("attribution") or ""),
                    "reflection": _strip_md_and_normalize_spoken(p.get("reflection") or ""),
                    "sources": sources,
                    "audioText": p.get("audio_script") or story,
                    "detailHref": f"../../p/{slug}/",
                    "portraitSrc": f"../../assets/portraits/{slug}.jpg",
                    "portraitAlt": f"Porträt von {p['name']}",
                    "miniCheck": mc,
                })
            else:
                ev = events_by_slug[slug]
                vq = ev.get("verified_quote") or {}
                kf = [_strip_md_and_normalize_spoken(str(f)) for f in (ev.get("key_facts") or []) if str(f).strip()]
                wow = kf[0] if kf else _strip_md_and_normalize_spoken(ev.get("impact") or "")
                tl = [[str(y), _strip_md_and_normalize_spoken(str(txt))] for y, txt in (ev.get("timeline") or [])]
                sources = _norm_sources(ev.get("sources"))
                rel_portrait = ""
                rel_alt = ""
                for rslug in (ev.get("related_people") or []):
                    if rslug in people_by_slug:
                        rel_portrait = f"../../assets/portraits/{rslug}.jpg"
                        rel_alt = f"Porträt von {people_by_slug[rslug]['name']} (verbunden mit {ev['title']})"
                        break
                stations_out.append({
                    "type": "event",
                    "slug": slug,
                    "year": int(ev["sort_year"]),
                    "yearLabel": str(ev["sort_year"]),
                    "name": ev["title"],
                    "dates": ev["period"],
                    "subtitle": ev["cat_label"],
                    "location": ev.get("location", ""),
                    "story": _strip_md_and_normalize_spoken(ev.get("summary") or ""),
                    "wowFact": wow,
                    "bio": _to_paragraphs(ev.get("narrative")),
                    "facts": kf,
                    "timeline": tl,
                    "context": "",
                    "legacy": _strip_md_and_normalize_spoken(ev.get("impact") or ""),
                    "quote": _strip_md_and_normalize_spoken(vq.get("text") or ""),
                    "quoteAttr": _strip_md_and_normalize_spoken(vq.get("attribution") or ""),
                    "reflection": _strip_md_and_normalize_spoken(ev.get("reflection") or ""),
                    "sources": sources,
                    "audioText": _strip_md_and_normalize_spoken(f"{ev['title']}. {ev.get('summary', '')} {ev.get('impact', '')}"),
                    "detailHref": f"../../ereignisse/{slug}/",
                    "portraitSrc": rel_portrait,
                    "portraitAlt": rel_alt,
                    "miniCheck": mc,
                })

        stations_out.sort(key=lambda item: (item["year"], item["name"]))
        span = tour.get("display_span") or (f"{stations_out[0]['year']}–{stations_out[-1]['year']}" if stations_out else "")

        tours_payload[tour["id"]] = {
            "id": tour["id"],
            "num": tour["num"],
            "title": tour["title"],
            "span": span,
            "badgeTitle": TOUR_BADGE_TITLES.get(tour["id"], "Entdecker:in"),
            "description": tour["description"],
            "primary": tour["primary"],
            "accent": tour["accent"],
            "nextId": next_tour["id"],
            "nextTitle": f"{next_tour['num']}: {next_tour['title']}",
            "stations": stations_out,
        }

    out_path = REPO_DIR / "assets" / "tour-data.js"
    js_body = (
        "/* Automatisch generierte Zeitstrahl-Daten für die 7 interaktiven Touren (build_bhm_v3.py). */\n"
        "window.BHM_TOURS_DATA = "
        + json.dumps(tours_payload, ensure_ascii=False, separators=(",", ":"))
        + ";\n"
    )
    audio_json_path = Path(__file__).resolve().parent / "tour_audio_data.json"
    if audio_json_path.exists():
        audio_raw = json.dumps(json.loads(audio_json_path.read_text(encoding="utf-8")), ensure_ascii=False, separators=(",", ":"))
        js_body = js_body.rstrip() + "\n/* === BHM_TOUR_AUDIO_DATA (Audio Zeitstrahl) === */\nwindow.BHM_TOUR_AUDIO_DATA = " + audio_raw + ";\n"
    out_path.write_text(js_body, encoding="utf-8")
    return out_path


def render_interactive_tour_page(
    tour: dict,
    people_by_slug: dict,
    events_by_slug: dict,
    sri: dict[str, str],
    memorials_count: int = 30,
) -> str:
    esc = html.escape
    n_people = len(people_by_slug)
    n_events = len(events_by_slug)
    head = render_head(
        title=f"{tour['num']}: {tour['title']} (Interaktive Tour) – Black History Month",
        description=f"Interaktiver Zeitstrahl zur Tour „{tour['title']}“ ({len(tour['stations'])} Stationen): Station anklicken, Pop-up mit Foto & Infos öffnen, vertiefende Biografie, Fakten & Mini-Check entdecken.",
        asset_prefix="../../",
        canonical_url=f"{BASE_URL}/touren/{tour['id']}/",
        og_type="website",
        og_image=f"{BASE_URL}/assets/portraits/rosa-parks.jpg",
        sri=sri,
        include_tourdata=True,
        include_tourapp=True,
    )

    fallback_rows = []
    for st_type, slug in tour["stations"]:
        if st_type == "person":
            p = people_by_slug[slug]
            fallback_rows.append((int(p["sort_year"]), p["name"], f'          <li><a href="../../p/{esc(slug)}/">{esc(str(p["sort_year"]))} – {esc(p["name"])}</a></li>'))
        else:
            ev = events_by_slug[slug]
            fallback_rows.append((int(ev["sort_year"]), ev["title"], f'          <li><a href="../../ereignisse/{esc(slug)}/">{esc(str(ev["sort_year"]))} – {esc(ev["title"])}</a></li>'))
    fallback_rows.sort(key=lambda r: (r[0], r[1]))
    fallback_items = [row[2] for row in fallback_rows]

    return f"""{head}
<body class="tourapp-page" data-section="tours" style="--tour-primary: {esc(tour['primary'])}; --tour-accent: {esc(tour['accent'])};">
  <a href="#ta-screen" class="skip-link">Direkt zur interaktiven Tour springen</a>

  <header class="ta-appbar">
    <a href="../" class="ta-appbar__back"><span aria-hidden="true">←</span> Alle Touren</a>
    <p class="ta-appbar__brand"><span class="brand-mark" aria-hidden="true"></span> <span id="ta-appbar-step">{esc(tour['num'])}</span></p>
    <span aria-hidden="true"></span>
  </header>

  <main id="ta-shell" class="ta-shell" data-tour-id="{esc(tour['id'])}">
    <h1 class="visually-hidden">{esc(tour['num'])}: {esc(tour['title'])} – Interaktive Tour</h1>
    <div id="ta-screen" class="ta-screen" tabindex="-1">
      <section class="ta-card">
        <h2>{esc(tour['num'])}: {esc(tour['title'])}</h2>
        <p>{esc(tour['description'])}</p>
        <p>Die interaktive Tour benötigt JavaScript. Du kannst alle Stationen auch direkt öffnen:</p>
        <ul>
{chr(10).join(fallback_items)}
        </ul>
      </section>
    </div>
{render_journey_strip("../../", "tours", n_people, n_events, memorials_count)}
  </main>

  <dialog id="ta-popup" class="ta-popup" closedby="any" aria-labelledby="ta-popup-title">
    <div id="ta-popup-content" class="ta-popup__content"></div>
  </dialog>
</body>
</html>
"""

# ---------------------------------------------------------------------------
# 7b. Feature D: Eigenständige Quiz-App (quiz/index.html)
# ---------------------------------------------------------------------------
def render_quiz_page(n_people: int, n_events: int, sri: dict[str, str], n_memorials: int = 30) -> str:
    head = render_head(
        title="Quiz-App – Black History Month",
        description="Die Quiz-App zur digitalen Black-History-Month-Ausstellung: 100-Fragen-Katalog mit Zufallsgenerator (Schnellrunde, Klassik oder Marathon) – mit XP, Serien, Abzeichen, Tipps, 2. Chance und 50:50-Joker.",
        asset_prefix="../",
        canonical_url=f"{BASE_URL}/quiz/",
        og_type="website",
        og_image=f"{BASE_URL}/assets/portraits/rosa-parks.jpg",
        sri=sri,
        include_quizapp=True,
    )
    return f"""{head}
<body class="quizapp-page" data-section="quiz">
  <a href="#qa-screen" class="skip-link">Direkt zum Quiz springen</a>

  <header class="qa-appbar">
    <a href="../" class="qa-appbar__back"><span aria-hidden="true">←</span> Ausstellung</a>
    <p class="qa-appbar__brand"><span class="brand-mark" aria-hidden="true"></span> BHM Quiz</p>
    <button type="button" id="qa-sound" class="qa-appbar__sound" aria-pressed="false" aria-label="Soundeffekte">
      <span class="qa-appbar__sound-icon" aria-hidden="true">{POSTER_UI_ICONS["sound_off"]}</span>
    </button>
  </header>

  <main id="qa-shell" class="qa-shell">
    <h1 class="visually-hidden">Ausstellungs-Quiz zu {n_people} Persönlichkeiten, {n_events} historischen Momenten, {n_memorials} Gedenk-Kapiteln und BHM-Geschichte</h1>
    <div id="qa-screen" class="qa-screen" tabindex="-1">
      <section class="qa-card qa-start">
        <h2>Ausstellungs-Quiz</h2>
        <p>Die Quiz-App benötigt JavaScript. Entdecke die Ausstellung alternativ über die <a href="../touren/">Themen-Touren</a>.</p>
      </section>
    </div>
{render_journey_strip("../", "quiz", n_people, n_events, n_memorials)}
  </main>
</body>
</html>
"""


SPECIAL_QR_ITEMS = [
    ("ausstellung-start.png", "Startseite & Orientierung", "./", "#8F2D36", "#E5A93B", "Willkommen, Überblick & Navigation"),
    ("ev-mali-timbuktu.png", "Mali-Reich & Timbuktu", "ereignisse/mali-reich-und-timbuktu/", "#7A5210", "#E8B23B", "Wissensmetropole & Mansa Musa"),
    ("ev-haitianische-revolution.png", "Haitianische Revolution", "ereignisse/haitianische-revolution/", "#1D3564", "#E4BE54", "Erste freie Republik (1804)"),
    ("ev-entstehung-bhm.png", "100 Jahre Black History Month", "ereignisse/entstehung-black-history-month/", "#1E563B", "#E8AE33", "Von 1926 bis heute"),
    ("ev-afrodeutsche-bewegung.png", "Afrodeutsche Bewegung", "ereignisse/afrodeutsche-bewegung-isd-farbe-bekennen/", "#4E2F63", "#E9A7B5", "ISD & Farbe bekennen"),
]


def render_qr_overview_page(
    people: list,
    sri: dict[str, str],
    n_events: int = 50,
    memorials_count: int = 30,
) -> str:
    """Erzeugt die unverlinkte, noindex-markierte A4-Druckseite qr-uebersicht.html mit allen 61 QR-Codes (5 + 26 + 30)."""
    n_people = len(people)
    special_cards = []
    for fname, title, href, c_primary, c_accent, sub in SPECIAL_QR_ITEMS:
        special_cards.append(f"""        <article class="qr-card" style="--card-primary: {c_primary}; --card-accent: {c_accent};">
          <img src="qr/spezial/{esc(fname)}" alt="QR-Code für {esc(title)}" width="170" height="205" loading="lazy" decoding="async">
          <h3 class="qr-card__title">{esc(title)}</h3>
          <p class="qr-card__sym-label">{esc(sub)}</p>
          <div class="qr-card__links">
            <a href="{esc(href)}">Infoseite</a>
            <a href="qr/spezial/{esc(fname)}" download="{esc(fname)}">PNG laden</a>
          </div>
        </article>""")

    orig_cards = []
    ext_cards = []
    for p in people:
        slug = p["slug"]
        pal = p["palette"]
        sym_label, _ = get_person_symbol_meta(slug)
        sym_svg = get_person_symbol_svg(slug, "poster-sym poster-sym--sm", decorative=True)
        if p.get("is_poster") and (REPO_DIR / "qr" / f"{slug}.png").exists():
            qr_rel = f"qr/{slug}.png"
            target_list = orig_cards
        else:
            qr_rel = f"qr/erweitert/{slug}.png"
            target_list = ext_cards
        target_list.append(f"""        <article class="qr-card" style="--card-primary: {esc(pal['primary'])}; --card-accent: {esc(pal['accent'])}; --sym-p: {esc(pal['primary'])}; --sym-s: {esc(pal['secondary'])}; --sym-a: {esc(pal['accent'])}; --sym-ink: {esc(pal['ink'])};">
          <img src="{esc(qr_rel)}" alt="QR-Code zur Informationsseite von {esc(p['name'])}" width="170" height="205" loading="lazy" decoding="async">
          <div class="qr-card__meta">
            <span class="qr-card__sym" aria-hidden="true">{sym_svg}</span>
            <h3 class="qr-card__title">{esc(p['name'])}</h3>
          </div>
          <p class="qr-card__sym-label">{esc(sym_label)}</p>
          <div class="qr-card__links">
            <a href="p/{esc(slug)}/">Infoseite</a>
            <a href="{esc(qr_rel)}" download="{esc(slug)}-qr.png">PNG laden</a>
          </div>
        </article>""")

    total_qrs = len(special_cards) + len(orig_cards) + len(ext_cards)
    head = render_head(
        title=f"QR-Druckbogen ({total_qrs} Codes) – Black History Month",
        description=f"Druckbare A4-Übersicht und Einzel-Downloads aller {total_qrs} farbcodierten QR-Codes der digitalen Black-History-Month-Ausstellung.",
        asset_prefix="",
        canonical_url=f"{BASE_URL}/qr-uebersicht.html",
        og_type="website",
        sri=sri,
        noindex=True,
    )
    header = render_header("", "people", n_people, n_events, narrow=False, show_detail_actions=False, memorials_count=memorials_count)
    footer = render_footer("", n_people, n_events, narrow=False, memorials_count=memorials_count)

    return f"""{head}
<body data-section="people">
  <a href="#main-content" class="skip-link">Zum Hauptinhalt springen</a>

{header}

  <main class="main--wide">
    <section class="home-hero">
      <div class="home-hero__main">
        <h1 id="main-content" tabindex="-1">QR-Code-Druckbogen ({total_qrs} Codes)</h1>
        <p class="home-hero__lead">
          Farblich abgestimmte QR-Codes im Elevated Canva-Poster Classic Design-System (Washi-Palette, hoher Scan-Kontrast)
          für die digitale Black-History-Month-Ausstellung unter <strong>peribhm.github.io</strong>.
          Optimal formatiert für den A4-Schnittbogen-Druck.
        </p>
        <div class="home-hero__actions">
          <button type="button" id="print-btn" class="btn btn--primary">{POSTER_UI_ICONS["print"]}<span>Druckbogen drucken (A4)</span></button>
          <a href="./" class="btn btn--ghost">Zur Startseite →</a>
        </div>
      </div>
      <div class="dates-medallion" aria-label="Insgesamt {total_qrs} QR-Codes">
        <strong>{total_qrs}</strong><br>QR-Codes
      </div>
    </section>

    <section aria-labelledby="qr-special-heading">
      <h2 id="qr-special-heading" class="qr-section-title">Spezial- &amp; Orientierungsposter ({len(special_cards)})</h2>
      <div class="qr-grid">
{chr(10).join(special_cards)}
      </div>
    </section>

    <section aria-labelledby="qr-orig-heading">
      <h2 id="qr-orig-heading" class="qr-section-title">Ausstellungs-Persönlichkeiten ({len(orig_cards)})</h2>
      <div class="qr-grid">
{chr(10).join(orig_cards)}
      </div>
    </section>

    <section aria-labelledby="qr-ext-heading">
      <h2 id="qr-ext-heading" class="qr-section-title">Erweiterte Persönlichkeiten ({len(ext_cards)})</h2>
      <div class="qr-grid">
{chr(10).join(ext_cards)}
      </div>
    </section>
  </main>

{footer}
</body>
</html>
"""


def harden_qr_overview(sri: dict[str, str]):
    """Rückwärtskompatibler Wrapper: erzeugt die vollständige 61-QR-Übersichtsseite via render_qr_overview_page()."""
    people, _, events, _, memorials, _ = load_all_data()
    out = render_qr_overview_page(people, sri, n_events=len(events), memorials_count=len(memorials))
    (REPO_DIR / "qr-uebersicht.html").write_text(out, encoding="utf-8")


def render_404_page(
    sri: dict[str, str],
    n_people: int = 56,
    n_events: int = 50,
    n_memorials: int = 30,
) -> str:
    """Erzeugt 404.html ausschließlich mit Root-Pfaden (/...) für GitHub Pages auf https://peribhm.github.io."""
    counts = _get_live_counts()
    head = render_head(
        title="Seite nicht gefunden (404) – Black History Month",
        description="Diese Seite existiert nicht oder wurde verschoben. Zurück zur digitalen Black-History-Month-Ausstellung auf peribhm.github.io.",
        asset_prefix="/",
        canonical_url=f"{BASE_URL}/404.html",
        og_type="website",
        sri=sri,
        noindex=True,
    )
    header = render_header("/", "notfound", n_people, n_events, narrow=False, show_detail_actions=False, memorials_count=n_memorials)
    footer = render_footer("/", n_people, n_events, narrow=False, memorials_count=n_memorials)

    return f"""{head}
<body data-section="people">
  <a href="#main-content" class="skip-link">Zum Hauptinhalt springen</a>

{header}

  <main class="main--wide">
    <section class="home-hero home-hero--split">
      <div class="home-hero__main">
        <h1 id="main-content" tabindex="-1">Seite nicht gefunden (404)</h1>
        <p class="home-hero__lead">
          Der gesuchte Pfad existiert leider nicht oder wurde umbenannt. Über die Direktlinks unten gelangst du sofort
          zurück in die digitale Ausstellung zum Black History Month.
        </p>
        <div class="home-hero__actions">
          <a href="/" class="btn btn--primary">{POSTER_UI_ICONS["people"]}<span>Zur Startseite →</span></a>
          <a href="/entdecken/" class="btn btn--ghost">{POSTER_UI_ICONS["clock"]}<span>Zeitreise →</span></a>
          <a href="/weltkarte/" class="btn btn--ghost">{POSTER_UI_ICONS["globe"]}<span>3D-Weltkarte →</span></a>
          <a href="/touren/" class="btn btn--ghost">{POSTER_UI_ICONS["routes"]}<span>{counts['tours']} Themen-Touren →</span></a>
          <a href="/quiz/" class="btn btn--ghost">{POSTER_UI_ICONS["quiz"]}<span>Quiz-App →</span></a>
        </div>
      </div>
      <div class="dates-medallion dates-medallion--404" aria-label="Fehler 404">
        <strong>404</strong><br>Nicht<br>gefunden
      </div>
    </section>

{render_journey_strip("/", "notfound", n_people, n_events, n_memorials)}
  </main>

{footer}
</body>
</html>
"""


def write_sitemap_xml(people: list, events: list, memorials: list) -> Path:
    """Erzeugt sitemap.xml mit allen 153 öffentlichen kanonischen URLs (ohne qr-uebersicht.html & 404.html)."""
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    urls: list[tuple[str, str]] = [
        (f"{BASE_URL}/", "1.0"),
        (f"{BASE_URL}/ereignisse/", "0.9"),
        (f"{BASE_URL}/gedenken/", "0.9"),
        (f"{BASE_URL}/jetztzeit/", "0.9"),
        (f"{BASE_URL}/podcasts/", "0.8"),
        (f"{BASE_URL}/entdecken/", "0.8"),
        (f"{BASE_URL}/weltkarte/", "0.9"),
        (f"{BASE_URL}/touren/", "0.9"),
        (f"{BASE_URL}/quiz/", "0.8"),
        (f"{BASE_URL}/datenschutz/", "0.5"),
    ]
    for p in people:
        urls.append((f"{BASE_URL}/p/{p['slug']}/", "0.8"))
    for ev in events:
        urls.append((f"{BASE_URL}/ereignisse/{ev['slug']}/", "0.7"))
    for m in memorials:
        urls.append((f"{BASE_URL}/gedenken/{m['slug']}/", "0.7"))
    for t in TOURS:
        urls.append((f"{BASE_URL}/touren/{t['id']}/", "0.8"))

    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ]
    for loc, prio in urls:
        lines.append("  <url>")
        lines.append(f"    <loc>{esc(loc)}</loc>")
        lines.append(f"    <lastmod>{today}</lastmod>")
        lines.append(f"    <priority>{prio}</priority>")
        lines.append("  </url>")
    lines.append("</urlset>")
    out_path = REPO_DIR / "sitemap.xml"
    out_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return out_path


def _domain_label(url: str) -> str:
    """Erzeugt ein kurzes, lesbares Quellen-Label aus einer URL."""
    clean = re.sub(r"^https?://(www\.)?", "", url).split("/", 1)[0].lower()
    mapping = [
        ("wikipedia.org", "Wikipedia"),
        ("instagram.com", "Instagram"),
        ("youtube.com", "YouTube"),
        ("youtu.be", "YouTube"),
        ("spotify.com", "Spotify"),
        ("podcasts.apple.com", "Apple Podcasts"),
        ("ardaudiothek.de", "ARD Audiothek"),
        ("deutschlandfunk", "Deutschlandfunk"),
        ("o94.at", "o94.at"),
        ("sosmitmensch.at", "SOS Mitmensch"),
        ("blackvoices.at", "Black Voices Austria"),
        ("histnoire.ch", "histnoire.ch"),
        ("frb.admin.ch", "FRB Schweiz"),
        ("rosalux.de", "Rosa-Luxemburg-Stiftung"),
        ("acast.com", "Acast"),
        ("tupoka.de", "tupoka.de"),
        ("ibramxkendi.com", "ibramxkendi.com"),
        ("wearethemeteor.com", "The Meteor"),
        ("migration-lab.net", "Migration Lab"),
        ("trevornoah.com", "trevornoah.com"),
        ("nunyola.ch", "nunyola.ch"),
        ("eoto-archiv.de", "EOTO"),
        ("isdonline.de", "ISD"),
        ("blackaustria.info", "blackaustria.info"),
        ("bghra.org", "BGHRA"),
        ("bpb.de", "bpb"),
        ("srf.ch", "SRF"),
        ("orf.at", "ORF"),
    ]
    for needle, label in mapping:
        if needle in clean:
            return label
    return clean.split(".")[0].capitalize() if clean else "Quelle"


def _podcast_cta_label(url: str) -> str:
    """Gibt ein ehrliches CTA-Label passend zur echten Ziel-Plattform zurück."""
    low = (url or "").lower()
    if "wikipedia.org" in low:
        return "Infos auf Wikipedia ↗"
    if "o94.at" in low:
        return "Sendereihe auf o94.at ↗"
    if "sosmitmensch.at" in low:
        return "Artikel lesen ↗"
    if "tupoka.de/presse" in low:
        return "Infos & Presse ↗"
    if "trevornoah.com/about" in low:
        return "Infos & Show ↗"
    if any(dom in low for dom in (
        "podcasts.apple.com", "spotify.com", "ardaudiothek.de", "acast.com",
        "frb.admin.ch", "rosalux.de", "ibramxkendi.com", "wearethemeteor.com",
        "migration-lab.net", "trevornoah.com", "nunyola.ch",
    )):
        return "Podcast anhören ↗"
    return f"Zum Format ({_domain_label(url)}) ↗"


def _profile_initials(name: str) -> str:
    parts = [re.sub(r"[^A-Za-zÄÖÜäöüß]", "", tok) for tok in name.split()]
    parts = [p for p in parts if p and p.lower() not in {"dr", "prof", "von", "de", "la", "und"}]
    if not parts:
        return "BH"
    if len(parts) == 1:
        return parts[0][:2].upper()
    return (parts[0][0] + parts[-1][0]).upper()


def load_jetztzeit_data() -> dict:
    jz_path = REPO_DIR / "data" / "jetztzeit_v2.json"
    return json.loads(jz_path.read_text(encoding="utf-8"))


def render_jetztzeit_page(
    jz_data: dict,
    n_people: int,
    n_events: int,
    n_memorials: int = 30,
    sri: dict[str, str] | None = None,
) -> str:
    dach = jz_data.get("dach_raum", [])
    intl = jz_data.get("international", [])
    all_profiles = dach + intl
    podcasts = jz_data.get("podcasts_und_formate", [])
    collectives = jz_data.get("kollektive_und_netzwerke_dach", [])
    pod_by_slug = {pod.get("slug"): pod for pod in podcasts if pod.get("slug")}
    col_by_slug = {col.get("slug"): col for col in collectives if col.get("slug")}

    n_total = len(all_profiles)
    n_at = sum(1 for p in dach if p.get("country") == "AT")
    n_de = sum(1 for p in dach if p.get("country") == "DE")
    n_ch = sum(1 for p in dach if p.get("country") == "CH")
    n_intl = len(intl)
    n_podcasts_total = len(podcasts) + len(collectives)
    n_photos = sum(
        1 for p in all_profiles
        if p.get("photo", {}).get("status") == "VERIFIED_WIKIMEDIA_DOWNLOADED"
        and (REPO_DIR / "assets" / "jetztzeit" / f"{p['slug']}.jpg").exists()
    )

    head = render_head(
        title=f"Jetztzeit – {n_total} Schwarze Stimmen heute · Black History Month",
        description=f"{n_total} redaktionell geprüfte Schwarze Stimmen der Gegenwart aus Österreich, Deutschland, der Schweiz und weltweit – mit {n_photos} CC-Porträts, Antirassismus, Feminismus, Kultur, Journalismus & Bildung (FSK 0).",
        canonical_url=f"{BASE_URL}/jetztzeit/",
        asset_prefix="../",
        sri=sri,
    )

    jz_palettes = [
        ("#1E5650", "#D99B26"),
        ("#1D3564", "#D99B26"),
        ("#1E5650", "#E5A93B"),
        ("#6B2D38", "#D99B26"),
    ]

    cards_html = []
    photo_seen = 0
    for idx, p in enumerate(all_profiles):
        slug = p["slug"]
        name = p["name"]
        country = p.get("country", "")
        is_dach = p in dach
        cat_key = country.lower() if (is_dach and country in {"AT", "DE", "CH"}) else "international"
        region_cls = "jz-card__region" if is_dach else "jz-card__region jz-card__region--intl"
        c_primary, c_accent = jz_palettes[idx % len(jz_palettes)]

        photo = p.get("photo", {})
        img_file = REPO_DIR / "assets" / "jetztzeit" / f"{slug}.jpg"
        if photo.get("status") == "VERIFIED_WIKIMEDIA_DOWNLOADED" and img_file.exists():
            if photo_seen < 2:
                img_prio = 'fetchpriority="high"'
            elif photo_seen < 4:
                img_prio = 'loading="eager"'
            else:
                img_prio = 'loading="lazy"'
            photo_seen += 1
            media_html = (
                f'<div class="jz-card__stage">'
                f'<img src="../assets/jetztzeit/{esc(slug)}.jpg" '
                f'alt="Porträt von {esc(name)}" class="jz-card__portrait" '
                f'{img_prio} decoding="async" width="420" height="460">'
                f'<span class="{region_cls}">{esc(p.get("region", ""))}</span>'
                f'</div>'
            )
            desc_url = photo.get("description_url", "")
            credit = photo.get("credit", "Wikimedia Commons")
            lic = photo.get("license", "CC")
            if desc_url:
                credit_html = (
                    f'<p class="jz-credit">Foto: {esc(credit)} · '
                    f'<a href="{esc(desc_url)}" target="_blank" rel="noopener noreferrer">{esc(lic)} (Wikimedia)</a></p>'
                )
            else:
                credit_html = f'<p class="jz-credit">Foto: {esc(credit)} · {esc(lic)}</p>'
        else:
            initials = _profile_initials(name)
            sub_code = country if country else "INTL"
            media_html = (
                f'<div class="jz-card__stage jz-card__stage--monogram">'
                f'<div class="jz-monogram-seal" aria-hidden="true">'
                f'<span class="jz-monogram-seal__ring">'
                f'<span class="jz-monogram-seal__letters">{esc(initials)}</span>'
                f'<span class="jz-monogram-seal__code">{esc(sub_code)}</span>'
                f'</span>'
                f'</div>'
                f'<span class="{region_cls}">{esc(p.get("region", ""))}</span>'
                f'</div>'
            )
            ref_url = photo.get("reference_url", "")
            ref_src = photo.get("source", "Offizielle Profilquelle")
            if ref_url:
                credit_html = (
                    f'<p class="jz-credit">Bildreferenz: '
                    f'<a href="{esc(ref_url)}" target="_blank" rel="noopener noreferrer">{esc(ref_src)} ↗</a></p>'
                )
            else:
                credit_html = '<p class="jz-credit">Siegel · Offizielle Profilquellen unten</p>'

        works = p.get("key_works", [])[:3]
        works_html = ""
        if works:
            items_li = "\n".join(f"              <li>{esc(w)}</li>" for w in works)
            works_html = f'\n            <ul class="jz-card__works">\n{items_li}\n            </ul>'

        tags = (p.get("categories", [])[:3] + p.get("platforms", [])[:2])
        tags_html = "".join(f'<span class="jz-tag">{esc(t)}</span>' for t in tags)

        # Bidirektionale Links zu Podcasts & DACH-Kollektiven (innerhalb .jz-card__content!)
        cross_links = []
        for ps in p.get("podcast_slugs", []):
            if ps in pod_by_slug:
                pod_title = pod_by_slug[ps].get("title", ps)
                short_pod = pod_title.split("–")[0].split("(")[0].strip()
                cross_links.append(
                    f'<a href="../podcasts/#pod-{esc(ps)}" class="jz-pod-link">→ Zum Podcast: {esc(short_pod)}</a>'
                )
        for cs in p.get("collective_slugs", []):
            if cs in col_by_slug:
                col_name = col_by_slug[cs].get("name", cs)
                short_col = col_name.split("–")[0].strip()
                cross_links.append(
                    f'<a href="../podcasts/#col-{esc(cs)}" class="jz-pod-link jz-pod-link--col">→ Zum Kollektiv: {esc(short_col)}</a>'
                )
        cross_links_html = f'\n            <div class="jz-cross-links">{"".join(cross_links)}</div>' if cross_links else ""

        sources = p.get("sources", [])[:3]
        sources_html = "".join(
            f'<a href="{esc(u)}" class="jz-source-link" target="_blank" rel="noopener noreferrer">{esc(_domain_label(u))} ↗</a>'
            for u in sources
        )

        search_blob = " ".join([
            name,
            p.get("region", ""),
            country,
            p.get("role", ""),
            p.get("summary", ""),
            " ".join(p.get("categories", [])),
            " ".join(p.get("platforms", [])),
            " ".join(p.get("key_works", [])),
        ])

        cards_html.append(f"""        <article id="jz-{esc(slug)}" class="jz-card" data-filter-item data-category="{esc(cat_key)}" data-search="{esc(search_blob)}" style="--card-primary: {c_primary}; --card-accent: {c_accent};">
          {media_html}
          <header class="jz-card__head">
            <p class="jz-card__born">✶ {esc(p.get("born", ""))}</p>
            <h3 class="jz-card__name">{esc(name)}</h3>
            <p class="jz-card__role">{esc(p.get("role", ""))}</p>
          </header>
          <div class="jz-card__content">
            <p class="jz-card__summary">{esc(p.get("summary", ""))}</p>{works_html}
            <div class="jz-tags">{tags_html}</div>{cross_links_html}
          </div>
          <footer class="jz-card__foot">
            <div class="jz-sources">{sources_html}</div>
            {credit_html}
          </footer>
        </article>""")

    return f"""{head}
<body data-section="jetztzeit">
  <a href="#main-content" class="skip-link">Zum Hauptinhalt springen</a>
{render_header("../", "jetztzeit", n_people, n_events, narrow=False, memorials_count=n_memorials, jetztzeit_count=n_total, podcasts_total_count=n_podcasts_total, podcasts_count=len(podcasts), collectives_count=len(collectives))}

  <main id="main-content" class="overview-main">
    <section class="overview-hero">
      <h1 class="overview-hero__title">Stimmen der Jetztzeit</h1>
      <p class="overview-hero__lead">
        Der Black History Month endet nicht in den Geschichtsbüchern: Hier stellen wir <strong>{n_total} redaktionell geprüfte Schwarze Persönlichkeiten der Gegenwart</strong> vor – Journalist:innen, Autor:innen, Aktivist:innen, Podcaster:innen und Bildungsstimmen aus <strong>Österreich ({n_at}), Deutschland ({n_de}), der Schweiz ({n_ch})</strong> sowie <strong>weltweit ({n_intl})</strong>, ergänzt durch <strong>{n_photos} verifizierte Creative-Commons-Porträts</strong>.
      </p>
      <div class="overview-hero__stats">
        <span class="stat-chip">FSK 0 · DACH &amp; International</span>
        <span class="stat-chip"><strong>{n_total}</strong> Profile</span>
        <span class="stat-chip"><strong>{len(dach)}</strong> DACH-Raum</span>
        <span class="stat-chip"><strong>{n_intl}</strong> International</span>
        <span class="stat-chip"><strong>{n_photos}</strong> CC-Porträts</span>
        <a href="../podcasts/" class="hero-stat hero-stat--link">Podcasts &amp; Vereine ({n_podcasts_total})</a>
      </div>
    </section>

    <section class="filter-toolbar filter-toolbar--surface" aria-label="Suche und Regionsfilter">
      <div class="filter-toolbar__top">
        <search class="filter-toolbar__search">
          <label for="search-input" class="visually-hidden">Stimmen der Jetztzeit durchsuchen</label>
          <div class="search-box">
            <span class="search-box__icon" aria-hidden="true">{POSTER_UI_ICONS["search"]}</span>
            <input type="search" id="search-input" placeholder="Name, Thema, Land oder Plattform suchen …" autocomplete="off">
            <button type="button" id="search-clear-btn" class="search-clear-btn" aria-label="Suchfeld leeren" hidden>✕</button>
          </div>
        </search>
        <p id="results-status" class="results-status" aria-live="polite">Alle {n_total} Stimmen der Jetztzeit im Überblick</p>
      </div>
      <div class="filter-pills" role="group" aria-label="Nach Region filtern">
        <button type="button" class="filter-pill" data-filter="alle" aria-pressed="true">Alle ({n_total})</button>
        <button type="button" class="filter-pill" data-filter="at" aria-pressed="false">Österreich ({n_at})</button>
        <button type="button" class="filter-pill" data-filter="de" aria-pressed="false">Deutschland ({n_de})</button>
        <button type="button" class="filter-pill" data-filter="ch" aria-pressed="false">Schweiz ({n_ch})</button>
        <button type="button" class="filter-pill" data-filter="international" aria-pressed="false">International ({n_intl})</button>
      </div>
    </section>

    <section aria-labelledby="jz-grid-heading">
      <h2 id="jz-grid-heading" class="visually-hidden">Profile der Jetztzeit</h2>
      <div class="jz-grid" data-filter-grid data-item-plural="Stimmen der Jetztzeit" data-item-of="Stimmen">
{chr(10).join(cards_html)}
      </div>
      <div id="empty-state" class="empty-state" hidden>
        <p>Keine Profile für diese Filterkombination gefunden.</p>
        <button type="button" id="reset-filters-btn" class="btn btn--primary">Filter zurücksetzen</button>
      </div>
    </section>

{render_journey_strip("../", "jetztzeit", n_people, n_events, n_memorials, n_total, n_podcasts_total, n_photos, len(podcasts), len(collectives))}
  </main>

{render_footer("../", n_people, n_events, narrow=False, memorials_count=n_memorials, jetztzeit_count=n_total, podcasts_total_count=n_podcasts_total)}
</body>
</html>"""


def render_podcasts_page(
    jz_data: dict,
    n_people: int,
    n_events: int,
    n_memorials: int = 30,
    sri: dict[str, str] | None = None,
) -> str:
    podcasts = jz_data.get("podcasts_und_formate", [])
    collectives = jz_data.get("kollektive_und_netzwerke_dach", [])
    all_profiles = jz_data.get("dach_raum", []) + jz_data.get("international", [])
    profile_by_slug = {p["slug"]: p for p in all_profiles}
    n_jz = len(all_profiles)
    n_photos = sum(
        1 for p in all_profiles
        if p.get("photo", {}).get("status") == "VERIFIED_WIKIMEDIA_DOWNLOADED"
        and (REPO_DIR / "assets" / "jetztzeit" / f"{p['slug']}.jpg").exists()
    )

    n_pod_dach = sum(1 for p in podcasts if p.get("region", "").startswith("DACH"))
    n_pod_intl = len(podcasts) - n_pod_dach
    n_coll = len(collectives)
    n_total = len(podcasts) + n_coll

    head = render_head(
        title="Podcasts, Kollektive & Vereine – Black History Month",
        description=f"{len(podcasts)} empfehlenswerte Podcasts (DACH & International) und {n_coll} zentrale Schwarze Vereine, Initiativen und Kollektive im deutschsprachigen Raum.",
        canonical_url=f"{BASE_URL}/podcasts/",
        asset_prefix="../",
        sri=sri,
    )

    cards_html = []
    for pod in podcasts:
        reg = pod.get("region", "")
        is_dach = reg.startswith("DACH")
        cat_key = "podcast-dach" if is_dach else "podcast-intl"
        type_label = "Podcast · DACH" if is_dach else "Podcast · International"
        pod_slug = pod.get("slug") or re.sub(r"[^a-z0-9]+", "-", pod.get("title", "").lower()).strip("-")
        hosts_str = pod.get("hosts", "").strip()
        hosts_html = f'\n            <p class="pod-card__hosts">Hosts: {esc(hosts_str)}</p>' if hosts_str else ""
        host_links = [
            f'<a href="../jetztzeit/#jz-{esc(hs)}" class="pod-jz-link">→ Profil in Jetztzeit: {esc(profile_by_slug[hs]["name"])}</a>'
            for hs in pod.get("host_slugs", [])
            if hs in profile_by_slug
        ]
        host_links_html = f'\n            <div class="pod-cross-links">{"".join(host_links)}</div>' if host_links else ""
        pod_url = pod.get("url", "#")
        search_blob = " ".join([
            pod.get("title", ""),
            reg,
            hosts_str,
            pod.get("focus", ""),
            "podcast audio hören",
        ])
        cards_html.append(f"""        <article id="pod-{esc(pod_slug)}" class="pod-card" data-filter-item data-category="{cat_key}" data-search="{esc(search_blob)}">
          <header class="pod-card__head">
            <div class="pod-card__top">
              <span class="pod-card__type">{esc(type_label)}</span>
              <span class="pod-card__region">{esc(reg)}</span>
            </div>
            <h3 class="pod-card__title">{esc(pod.get("title", ""))}</h3>{hosts_html}
          </header>
          <div class="pod-card__content">
            <p class="pod-card__focus">{esc(pod.get("focus", ""))}</p>{host_links_html}
          </div>
          <footer class="pod-card__foot">
            <a href="{esc(pod_url)}" class="pod-card__cta" target="_blank" rel="noopener noreferrer">{esc(_podcast_cta_label(pod_url))}</a>
          </footer>
        </article>""")

    for col in collectives:
        reg = col.get("region", "")
        col_slug = col.get("slug") or re.sub(r"[^a-z0-9]+", "-", col.get("name", "").lower()).strip("-")
        member_links = [
            f'<a href="../jetztzeit/#jz-{esc(ms)}" class="pod-jz-link">→ Profil in Jetztzeit: {esc(profile_by_slug[ms]["name"])}</a>'
            for ms in col.get("member_slugs", [])
            if ms in profile_by_slug
        ]
        member_links_html = f'\n            <div class="pod-cross-links">{"".join(member_links)}</div>' if member_links else ""
        search_blob = " ".join([
            col.get("name", ""),
            reg,
            col.get("focus", ""),
            "verein kollektiv netzwerk organisation initiative dach",
        ])
        cards_html.append(f"""        <article id="col-{esc(col_slug)}" class="pod-card pod-card--collective" data-filter-item data-category="vereine" data-search="{esc(search_blob)}">
          <header class="pod-card__head">
            <div class="pod-card__top">
              <span class="pod-card__type">Verein &amp; Kollektiv</span>
              <span class="pod-card__region">{esc(reg)}</span>
            </div>
            <h3 class="pod-card__title">{esc(col.get("name", ""))}</h3>
          </header>
          <div class="pod-card__content">
            <p class="pod-card__focus">{esc(col.get("focus", ""))}</p>{member_links_html}
          </div>
          <footer class="pod-card__foot">
            <a href="{esc(col.get("url", "#"))}" class="pod-card__cta" target="_blank" rel="noopener noreferrer">Zur Organisation ({esc(_domain_label(col.get("url", "")))}) ↗</a>
          </footer>
        </article>""")

    return f"""{head}
<body data-section="podcasts">
  <a href="#main-content" class="skip-link">Zum Hauptinhalt springen</a>
{render_header("../", "podcasts", n_people, n_events, narrow=False, memorials_count=n_memorials, jetztzeit_count=n_jz, podcasts_total_count=n_total, podcasts_count=len(podcasts), collectives_count=n_coll)}

  <main id="main-content" class="overview-main">
    <section class="overview-hero">
      <h1 class="overview-hero__title">
        Podcasts, Kollektive &amp; Vereine
        <span class="pod-wave-decor" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span></span>
      </h1>
      <p class="overview-hero__lead">
        Zum Weiterhören, Vernetzen und Vertiefen: <strong>{len(podcasts)} geprüfte Podcasts</strong> aus dem DACH-Raum ({n_pod_dach}) und international ({n_pod_intl}) sowie <strong>{n_coll} zentrale Schwarze Vereine, Netzwerke und Initiativen</strong> in Österreich, Deutschland und der Schweiz.
      </p>
      <div class="overview-hero__stats">
        <span class="stat-chip">Audio, Community &amp; Engagement · FSK 0</span>
        <span class="stat-chip"><strong>{len(podcasts)}</strong> Podcasts</span>
        <span class="stat-chip"><strong>{n_coll}</strong> Vereine &amp; Kollektive</span>
        <span class="stat-chip"><strong>{n_total}</strong> Einträge</span>
        <a href="../jetztzeit/" class="hero-stat hero-stat--link">{n_jz} Stimmen der Jetztzeit</a>
      </div>
    </section>

    <section class="filter-toolbar filter-toolbar--surface" aria-label="Suche und Kategoriefilter">
      <div class="filter-toolbar__top">
        <search class="filter-toolbar__search">
          <label for="search-input" class="visually-hidden">Podcasts und Vereine durchsuchen</label>
          <div class="search-box">
            <span class="search-box__icon" aria-hidden="true">{POSTER_UI_ICONS["search"]}</span>
            <input type="search" id="search-input" placeholder="Podcast, Verein, Host oder Thema suchen …" autocomplete="off">
            <button type="button" id="search-clear-btn" class="search-clear-btn" aria-label="Suchfeld leeren" hidden>✕</button>
          </div>
        </search>
        <p id="results-status" class="results-status" aria-live="polite">Alle {n_total} Podcasts &amp; Vereine im Überblick</p>
      </div>
      <div class="filter-pills" role="group" aria-label="Nach Kategorie filtern">
        <button type="button" class="filter-pill" data-filter="alle" aria-pressed="true">Alle ({n_total})</button>
        <button type="button" class="filter-pill" data-filter="podcast-dach" aria-pressed="false">DACH-Podcasts ({n_pod_dach})</button>
        <button type="button" class="filter-pill" data-filter="podcast-intl" aria-pressed="false">Internationale Podcasts ({n_pod_intl})</button>
        <button type="button" class="filter-pill" data-filter="vereine" aria-pressed="false">Vereine &amp; Kollektive ({n_coll})</button>
      </div>
    </section>

    <section aria-labelledby="pod-grid-heading">
      <h2 id="pod-grid-heading" class="visually-hidden">Podcasts, Kollektive und Vereine</h2>
      <div class="pod-grid" data-filter-grid data-item-plural="Podcasts &amp; Vereine" data-item-of="Einträgen">
{chr(10).join(cards_html)}
      </div>
      <div id="empty-state" class="empty-state" hidden>
        <p>Keine Podcasts oder Vereine für diese Filterkombination gefunden.</p>
        <button type="button" id="reset-filters-btn" class="btn btn--primary">Filter zurücksetzen</button>
      </div>
    </section>

{render_journey_strip("../", "podcasts", n_people, n_events, n_memorials, n_jz, n_total, n_photos, len(podcasts), n_coll)}
  </main>

{render_footer("../", n_people, n_events, narrow=False, memorials_count=n_memorials, jetztzeit_count=n_jz, podcasts_total_count=n_total)}
</body>
</html>"""


def write_integrity_manifest() -> Path:
    """Erstellt security/integrity-manifest.sha256 synchron zu cyborg_monitor.py (*.html, assets/*, qr/*, data/*, manifest.json, site.webmanifest, sitemap.xml, robots.txt)."""
    targets: list[Path] = []
    for html_path in REPO_DIR.rglob("*.html"):
        if ".git" in html_path.parts:
            continue
        targets.append(html_path)
    for folder_name in ("assets", "qr", "data"):
        folder = REPO_DIR / folder_name
        if folder.exists():
            for p in folder.rglob("*"):
                if p.is_file():
                    targets.append(p)
    for root_file in ("manifest.json", "site.webmanifest", "sitemap.xml", "robots.txt"):
        rf = REPO_DIR / root_file
        if rf.exists():
            targets.append(rf)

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
    people, people_by_slug, events, events_by_slug, memorials, memorials_by_slug = load_all_data()
    n_people = len(people)
    n_events = len(events)
    n_memorials = len(memorials)

    assert n_people == 56, f"Erwartet 56 Persönlichkeiten, erhalten {n_people}"
    assert n_events == 50, f"Erwartet 50 Ereignisse, erhalten {n_events}"
    assert n_memorials == 30, f"Erwartet 30 Gedenk-Kapitel, erhalten {n_memorials}"

    person_to_tours, event_to_tours = _build_tour_lookups()

    # Dynamische SHA-384-SRI-Hashes für alle finalen CSS/JS-Dateien berechnen
    write_tour_data_js(people_by_slug, events_by_slug)
    sri = get_asset_sri()

    # .nojekyll sicherstellen
    (REPO_DIR / ".nojekyll").write_text("", encoding="utf-8")

    # 1. Startseite schreiben
    (REPO_DIR / "index.html").write_text(
        render_index_page(people, events, memorials_count=n_memorials, sri=sri), encoding="utf-8"
    )

    # 2. Alle 56 Personenseiten schreiben
    for idx, p in enumerate(people):
        prev_p = people[(idx - 1) % n_people]
        next_p = people[(idx + 1) % n_people]
        page_dir = REPO_DIR / "p" / p["slug"]
        page_dir.mkdir(parents=True, exist_ok=True)
        (page_dir / "index.html").write_text(
            render_person_page(
                p, prev_p, next_p, events_by_slug, n_people, n_events,
                memorials_count=n_memorials, sri=sri, person_to_tours=person_to_tours,
            ),
            encoding="utf-8",
        )

    # 3. Ereignis-Übersicht & alle 50 Ereignis-Detailseiten schreiben
    events_dir = REPO_DIR / "ereignisse"
    events_dir.mkdir(parents=True, exist_ok=True)
    (events_dir / "index.html").write_text(
        render_events_index_page(events, people_by_slug, n_people, memorials_count=n_memorials, sri=sri),
        encoding="utf-8",
    )

    for idx, ev in enumerate(events):
        prev_ev = events[(idx - 1) % n_events]
        next_ev = events[(idx + 1) % n_events]
        ev_dir = events_dir / ev["slug"]
        ev_dir.mkdir(parents=True, exist_ok=True)
        (ev_dir / "index.html").write_text(
            render_event_detail_page(
                ev, prev_ev, next_ev, people_by_slug, n_people, n_events,
                memorials_count=n_memorials, sri=sri, event_to_tours=event_to_tours,
            ),
            encoding="utf-8",
        )

    # 3b. Mahnmale & Gedenken (gedenken/index.html + 30 Detailseiten, FSK 0)
    memorials_dir = REPO_DIR / "gedenken"
    memorials_dir.mkdir(parents=True, exist_ok=True)
    (memorials_dir / "index.html").write_text(
        render_memorials_index_page(memorials, people_by_slug, n_people, n_events, sri=sri),
        encoding="utf-8",
    )
    for idx, m in enumerate(memorials):
        prev_m = memorials[(idx - 1) % n_memorials]
        next_m = memorials[(idx + 1) % n_memorials]
        m_dir = memorials_dir / m["slug"]
        m_dir.mkdir(parents=True, exist_ok=True)
        (m_dir / "index.html").write_text(
            render_memorial_detail_page(m, prev_m, next_m, people_by_slug, n_people, n_events, n_memorials, sri=sri),
            encoding="utf-8",
        )

    # 4. Feature A: Interaktive Zeitreise (entdecken/index.html)
    explore_dir = REPO_DIR / "entdecken"
    explore_dir.mkdir(parents=True, exist_ok=True)
    (explore_dir / "index.html").write_text(
        render_explore_page(people, events, memorials, sri), encoding="utf-8"
    )

    # 4b. Feature C: Interaktive 3D-Relief-Weltkarte (weltkarte/index.html)
    world3d_dir = REPO_DIR / "weltkarte"
    world3d_dir.mkdir(parents=True, exist_ok=True)
    (world3d_dir / "index.html").write_text(
        render_worldmap3d_page(people, events, memorials, sri), encoding="utf-8"
    )

    # 5. Feature B: Kuratierte Themen-Touren (touren/index.html + 7 interaktive Touren)
    tours_dir = REPO_DIR / "touren"
    tours_dir.mkdir(parents=True, exist_ok=True)
    (tours_dir / "index.html").write_text(
        render_tours_page(people_by_slug, events_by_slug, n_people, n_events, sri, memorials_count=n_memorials),
        encoding="utf-8",
    )
    for tour in TOURS:
        t_dir = tours_dir / tour["id"]
        t_dir.mkdir(parents=True, exist_ok=True)
        (t_dir / "index.html").write_text(
            render_interactive_tour_page(tour, people_by_slug, events_by_slug, sri, memorials_count=n_memorials),
            encoding="utf-8",
        )

    # 5b. Feature D: Eigenständige Quiz-App (quiz/index.html)
    quiz_dir = REPO_DIR / "quiz"
    quiz_dir.mkdir(parents=True, exist_ok=True)
    (quiz_dir / "index.html").write_text(
        render_quiz_page(n_people, n_events, sri, n_memorials=n_memorials),
        encoding="utf-8",
    )

    # 5c. Feature E: Stimmen der Jetztzeit (jetztzeit/index.html) & Podcasts/Vereine (podcasts/index.html)
    jz_data = load_jetztzeit_data()
    jz_dach = jz_data.get("dach_raum", [])
    jz_intl = jz_data.get("international", [])
    jz_all = jz_dach + jz_intl
    jz_podcasts = jz_data.get("podcasts_und_formate", [])
    jz_collectives = jz_data.get("kollektive_und_netzwerke_dach", [])
    n_jz_profiles = len(jz_all)
    n_jz_podcasts = len(jz_podcasts)
    n_jz_collectives = len(jz_collectives)
    n_jz_photos = sum(
        1 for prof in jz_all
        if prof.get("photo", {}).get("status") == "VERIFIED_WIKIMEDIA_DOWNLOADED"
        and (REPO_DIR / "assets" / "jetztzeit" / f"{prof['slug']}.jpg").exists()
    )

    jetztzeit_dir = REPO_DIR / "jetztzeit"
    jetztzeit_dir.mkdir(parents=True, exist_ok=True)
    (jetztzeit_dir / "index.html").write_text(
        render_jetztzeit_page(jz_data, n_people, n_events, n_memorials, sri=sri),
        encoding="utf-8",
    )

    podcasts_dir = REPO_DIR / "podcasts"
    podcasts_dir.mkdir(parents=True, exist_ok=True)
    (podcasts_dir / "index.html").write_text(
        render_podcasts_page(jz_data, n_people, n_events, n_memorials, sri=sri),
        encoding="utf-8",
    )

    # 6. DSGVO-konforme Datenschutz- & Sicherheitsseite schreiben
    privacy_dir = REPO_DIR / "datenschutz"
    privacy_dir.mkdir(parents=True, exist_ok=True)
    (privacy_dir / "index.html").write_text(
        render_privacy_page(n_people, n_events, sri, n_memorials=n_memorials),
        encoding="utf-8",
    )

    # 6b. 404.html (Root-Pfade), qr-uebersicht.html (61 QR-Codes, noindex, unverlinkt) & sitemap.xml (153 URLs)
    (REPO_DIR / "404.html").write_text(
        render_404_page(sri, n_people=n_people, n_events=n_events, n_memorials=n_memorials),
        encoding="utf-8",
    )
    (REPO_DIR / "qr-uebersicht.html").write_text(
        render_qr_overview_page(people, sri, n_events=n_events, memorials_count=n_memorials),
        encoding="utf-8",
    )
    write_sitemap_xml(people, events, memorials)

    # 7. Erweitertes manifest.json schreiben
    manifest = {
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "base_url": BASE_URL,
        "pages": {
            "explore_url": f"{BASE_URL}/entdecken/",
            "worldmap3d_url": f"{BASE_URL}/weltkarte/",
            "tours_url": f"{BASE_URL}/touren/",
            "quiz_url": f"{BASE_URL}/quiz/",
            "events_url": f"{BASE_URL}/ereignisse/",
            "gedenken_url": f"{BASE_URL}/gedenken/",
            "jetztzeit_url": f"{BASE_URL}/jetztzeit/",
            "podcasts_url": f"{BASE_URL}/podcasts/",
            "privacy_url": f"{BASE_URL}/datenschutz/",
        },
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
            "memorials": n_memorials,
            "historical_stations": n_people + n_events + n_memorials,
            "jetztzeit_profiles": n_jz_profiles,
            "verified_jz_photos": n_jz_photos,
            "podcasts": n_jz_podcasts,
            "dach_collectives": n_jz_collectives,
            "combined_stations": n_people + n_events + n_memorials,
            "tours": len(TOURS),
            "tour_stations": sum(len(t["stations"]) for t in TOURS),
        },
        "regions": [
            {"id": r["id"], "label": r["label"], "desc": r["desc"]}
            for r in REGIONS
        ],
        "people": [
            {
                "slug": p["slug"],
                "name": p["name"],
                "dates": p["dates"],
                "sort_year": p["sort_year"],
                "regions": p["regions"],
                "subtitle": p["subtitle"],
                "category": p["cat_label"],
                "is_poster": p["is_poster"],
                "url": p["url"],
                "portrait_url": f"{BASE_URL}/{p['portrait_rel']}",
                "qr_url": (
                    p["qr_url"]
                    if p.get("qr_url")
                    else f"{BASE_URL}/qr/erweitert/{p['slug']}.png"
                ),
                "tours": [t["id"] for t in person_to_tours.get(p["slug"], [])],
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
                "regions": ev["regions"],
                "location": ev["location"],
                "category": ev["cat_label"],
                "url": ev["url"],
                "tours": [t["id"] for t in event_to_tours.get(ev["slug"], [])],
                "related_people": ev["related_people"],
                "sources_count": len(ev["sources"]),
            }
            for ev in events
        ],
        "memorials": [
            {
                "slug": m["slug"],
                "title": m["title"],
                "period": m["period"],
                "sort_year": m["sort_year"],
                "regions": m["regions"],
                "location": m["location"],
                "category": m["cat_label"],
                "url": m["url"],
                "related_people": m["related_people"],
                "sources_count": len(m["sources"]),
            }
            for m in memorials
        ],
        "jetztzeit": [
            {
                "slug": prof["slug"],
                "name": prof["name"],
                "region": prof.get("region", ""),
                "country": prof.get("country", ""),
                "role": prof.get("role", ""),
                "podcast_slugs": prof.get("podcast_slugs", []),
                "collective_slugs": prof.get("collective_slugs", []),
                "url": f"{BASE_URL}/jetztzeit/#jz-{prof['slug']}",
            }
            for prof in jz_all
        ],
        "podcasts": [
            {
                "slug": pod.get("slug", ""),
                "title": pod.get("title", ""),
                "region": pod.get("region", ""),
                "hosts": pod.get("hosts", ""),
                "host_slugs": pod.get("host_slugs", []),
                "url": pod.get("url", ""),
            }
            for pod in jz_podcasts
        ],
        "dach_collectives": [
            {
                "slug": col.get("slug", ""),
                "name": col.get("name", ""),
                "region": col.get("region", ""),
                "member_slugs": col.get("member_slugs", []),
                "url": col.get("url", ""),
            }
            for col in jz_collectives
        ],
        "tours": [
            {
                "id": t["id"],
                "num": t["num"],
                "title": t["title"],
                "display_span": t.get("display_span", ""),
                "stations_count": len(t["stations"]),
                "url": f"{BASE_URL}/touren/{t['id']}/",
            }
            for t in TOURS
        ],
    }
    (REPO_DIR / "manifest.json").write_text(
        json.dumps(manifest, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )

    # 8. Kryptografisches SHA-256-Integritätsmanifest erstellen
    integrity_path = write_integrity_manifest()

    print(
        f"BUILT: index.html + {n_people} person pages + ereignisse/index.html + "
        f"{n_events} event pages + gedenken/index.html + {n_memorials} memorial pages + "
        f"jetztzeit/index.html ({n_jz_profiles} profiles, {n_jz_photos} CC photos) + "
        f"podcasts/index.html ({n_jz_podcasts} podcasts, {n_jz_collectives} collectives) + "
        f"entdecken/index.html + weltkarte/index.html + touren/index.html + {len(TOURS)} interactive tours + quiz/index.html + "
        f"datenschutz/index.html + 404.html + qr-uebersicht.html + sitemap.xml + manifest.json + {integrity_path.relative_to(REPO_DIR)}"
    )
    verify_site(people, events, memorials, sri)


_VOID_TAGS = frozenset({
    "area", "base", "br", "col", "embed", "hr", "img", "input",
    "link", "meta", "param", "source", "track", "wbr",
})


class _SubgridChildCounter(HTMLParser):
    """Zählt direkte HTML-Kindelemente für .event-card (4), .jz-card (4) und .pod-card (3)."""

    TARGET_COUNTS = {"event-card": 4, "jz-card": 4, "pod-card": 3}

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.stack: list[tuple[str, str | None, int]] = []
        self.violations: list[tuple[str, int, int]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if self.stack:
            pt, pcls, pcnt = self.stack[-1]
            self.stack[-1] = (pt, pcls, pcnt + 1)
        if tag.lower() in _VOID_TAGS:
            return
        attr_map = dict(attrs)
        cls_tokens = set((attr_map.get("class") or "").split())
        matched = None
        for key in self.TARGET_COUNTS:
            if key in cls_tokens:
                matched = key
                break
        self.stack.append((tag.lower(), matched, 0))

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if self.stack:
            pt, pcls, pcnt = self.stack[-1]
            self.stack[-1] = (pt, pcls, pcnt + 1)

    def handle_endtag(self, tag: str) -> None:
        low = tag.lower()
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == low:
                _, matched, count = self.stack[i]
                if matched is not None:
                    expected = self.TARGET_COUNTS[matched]
                    if count != expected:
                        self.violations.append((matched, count, expected))
                del self.stack[i:]
                break


def _resolve_verify_ref(hf: Path, target: str) -> Path:
    clean = target.split("?", 1)[0].split("#", 1)[0]
    if clean.startswith("/"):
        return (REPO_DIR / clean.lstrip("/")).resolve()
    return (hf.parent / clean).resolve()


def verify_site(people: list, events: list, memorials: list, sri: dict[str, str]):
    """Prüft alle 155 generierten HTML-Dateien auf Links, Assets, Subgrid-Kindanzahlen, Overlines, QRs, Touren & CYBORG-Invarianten."""
    interactive_pages = {"entdecken/index.html"}
    worldmap3d_pages = {"weltkarte/index.html"}
    quizapp_pages = {"quiz/index.html"}
    tourdata_pages = {f"touren/{t['id']}/index.html" for t in TOURS}
    tourapp_pages = {"touren/index.html"} | tourdata_pages
    html_files = [
        REPO_DIR / "index.html",
        REPO_DIR / "ereignisse" / "index.html",
        REPO_DIR / "gedenken" / "index.html",
        REPO_DIR / "jetztzeit" / "index.html",
        REPO_DIR / "podcasts" / "index.html",
        REPO_DIR / "entdecken" / "index.html",
        REPO_DIR / "weltkarte" / "index.html",
        REPO_DIR / "touren" / "index.html",
        REPO_DIR / "quiz" / "index.html",
        REPO_DIR / "datenschutz" / "index.html",
        REPO_DIR / "404.html",
        REPO_DIR / "qr-uebersicht.html",
    ]
    for p in people:
        html_files.append(REPO_DIR / "p" / p["slug"] / "index.html")
    for ev in events:
        html_files.append(REPO_DIR / "ereignisse" / ev["slug"] / "index.html")
    for m in memorials:
        html_files.append(REPO_DIR / "gedenken" / m["slug"] / "index.html")
    for t in TOURS:
        html_files.append(REPO_DIR / "touren" / t["id"] / "index.html")

    broken_links = []
    missing_assets = []
    forbidden_hits = []
    markdown_leaks = []
    heading_skips = []
    security_issues = []
    subgrid_issues = []
    overline_hits = []

    href_re = re.compile(r'href="([^"]+)"')
    src_re = re.compile(r'src="([^"]+)"')
    heading_re = re.compile(r"<h([1-6])\b", re.I)
    forbidden_re = re.compile(
        r"qr-uebersicht\.html|Plakat\s+\d+|Sonderplakat|\b0\d/25\b|\b1\d/25\b|\b2[0-5]/25\b|Alle 26 QR-Codes"
    )
    md_italic_re = re.compile(r"(?<!\w)\*[A-Za-zÄÖÜäöüß#][^*<]{1,60}\*(?!\w)")
    inline_script_re = re.compile(r"<script(?![^>]*\bsrc=)[^>]*>", re.I)
    overline_re = re.compile(r'class="[^"]*\b(?:overview-hero__eyebrow|kicker)\b[^"]*"', re.I)

    for hf in html_files:
        assert hf.exists(), f"Fehlende HTML-Datei: {hf}"
        content = hf.read_text(encoding="utf-8")
        rel = hf.relative_to(REPO_DIR).as_posix()

        # Interne Links prüfen (inkl. Root-relative /...-Pfade ohne Query/Hash)
        for target in href_re.findall(content):
            if target.startswith(("http://", "https://", "#", "mailto:")):
                continue
            resolved = _resolve_verify_ref(hf, target)
            if resolved.is_dir():
                resolved = resolved / "index.html"
            if not resolved.exists():
                broken_links.append((rel, target))

        # Bilder & Assets prüfen
        for src in src_re.findall(content):
            if src.startswith(("http://", "https://", "data:")):
                continue
            resolved = _resolve_verify_ref(hf, src)
            if not resolved.exists():
                missing_assets.append((rel, src))

        # Verbotene Elemente (bei qr-uebersicht.html selbst nur canonical/og:url ausnehmen)
        check_forbidden_txt = content
        if rel == "qr-uebersicht.html":
            check_forbidden_txt = re.sub(
                r'<link\s+rel="canonical"\s+href="[^"]*qr-uebersicht\.html">',
                "",
                check_forbidden_txt,
            )
            check_forbidden_txt = re.sub(
                r'<meta\s+property="og:url"\s+content="[^"]*qr-uebersicht\.html">',
                "",
                check_forbidden_txt,
            )
        for m in forbidden_re.findall(check_forbidden_txt):
            forbidden_hits.append((rel, m))

        # CYBORG Sicherheitsinvarianten prüfen
        if 'http-equiv="Content-Security-Policy"' not in content:
            security_issues.append((rel, "missing CSP"))
        if "base-uri 'none'" not in content:
            security_issues.append((rel, "missing base-uri 'none'"))
        if '<meta name="referrer" content="no-referrer">' not in content:
            security_issues.append((rel, "missing referrer=no-referrer"))
        for key, digest in sri.items():
            if key == "interactive" and rel not in interactive_pages:
                continue
            if key == "worldmap3d" and rel not in worldmap3d_pages:
                continue
            if key == "quizapp" and rel not in quizapp_pages:
                continue
            if key == "tourdata" and rel not in tourdata_pages:
                continue
            if key == "tourapp" and rel not in tourapp_pages:
                continue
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

        # 0 Overline-Kicker über H1
        h1_pos = body.find("<h1")
        if h1_pos != -1 and overline_re.search(body[:h1_pos]):
            overline_hits.append(rel)

        # Subgrid-Kindanzahl-Vertrag (4 / 4 / 3)
        sub_parser = _SubgridChildCounter()
        sub_parser.feed(body)
        for cls_name, got, exp in sub_parser.violations:
            subgrid_issues.append((rel, f".{cls_name}: {got} statt {exp} direkte Kinder"))

        # Überschriften-Hierarchie prüfen (keine Sprünge wie h1 -> h3)
        levels = [int(x) for x in heading_re.findall(body)]
        for prev_l, cur_l in zip(levels, levels[1:]):
            if cur_l > prev_l + 1:
                heading_skips.append((rel, f"h{prev_l}->h{cur_l}"))

    # Regionen, sort_year & Audio-Guide-Skripte validieren
    valid_region_ids = set(REGION_BY_ID.keys())
    for p in people:
        assert p["regions"] and set(p["regions"]).issubset(valid_region_ids), f"Ungültige Regionen bei {p['slug']}"
        assert p["slug"] in WORLDMAP3D_PEOPLE_COORDS, f"3D-Karten-Koordinaten fehlen für {p['slug']}"
        assert 1200 <= p["sort_year"] <= 2026, f"Ungültiges Jahr bei {p['slug']}: {p['sort_year']}"
        wc = len(p["audio_script"].split())
        assert 95 <= wc <= 165, f"Audio-Skript Wortanzahl außerhalb Bereich bei {p['slug']}: {wc}"
    for ev in events:
        assert ev["regions"] and set(ev["regions"]).issubset(valid_region_ids), f"Ungültige Regionen bei {ev['slug']}"
        assert ev["slug"] in WORLDMAP3D_EVENT_COORDS, f"3D-Karten-Koordinaten fehlen für {ev['slug']}"

    # Tour-Slugs & 56/56 Personen-Abdeckung prüfen
    p_slugs = {p["slug"] for p in people}
    e_slugs = {ev["slug"] for ev in events}
    covered_people = set()
    for tour in TOURS:
        for st_type, slug in tour["stations"]:
            if st_type == "person":
                assert slug in p_slugs, f"Tour {tour['id']}: fehlende Person {slug}"
                covered_people.add(slug)
            else:
                assert slug in e_slugs, f"Tour {tour['id']}: fehlendes Ereignis {slug}"
    assert covered_people == p_slugs, f"Personen ohne Tour: {sorted(p_slugs - covered_people)}"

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
    manifest_paths = set()
    for ln in manifest_lines:
        expected_hash, rel_path = ln.split("  ", 1)
        manifest_paths.add(rel_path)
        actual_hash = hashlib.sha256((REPO_DIR / rel_path).read_bytes()).hexdigest()
        if actual_hash != expected_hash:
            security_issues.append((rel_path, "integrity manifest hash mismatch"))
    for required in (
        "assets/interactive.js", "assets/worldmap3d.js", "assets/cyborg-media.js",
        "entdecken/index.html", "weltkarte/index.html", "gedenken/index.html",
        "touren/index.html", "assets/quizapp.js", "quiz/index.html",
        "assets/tour-data.js", "assets/tourapp.js", "404.html", "qr-uebersicht.html",
        "sitemap.xml", "robots.txt", "site.webmanifest",
        *[f"touren/{t['id']}/index.html" for t in TOURS],
    ):
        if required not in manifest_paths:
            security_issues.append((required, "missing from integrity manifest"))

    # QR-Assertions (GOD-FIX 2: 26 Originale + 30 erweiterte + 5 spezial)
    qr_files = list((REPO_DIR / "qr").glob("*.png"))
    qr_ext_files = list((REPO_DIR / "qr" / "erweitert").glob("*.png"))
    qr_spec_files = list((REPO_DIR / "qr" / "spezial").glob("*.png"))
    assert len(qr_files) == 26, f"Erwartet 26 Original-QR-PNGs, gefunden {len(qr_files)}"
    assert len(qr_ext_files) == 30, f"Erwartet 30 erweiterte QR-PNGs, gefunden {len(qr_ext_files)}"
    assert len(qr_spec_files) == 5, f"Erwartet 5 Spezial-QR-PNGs, gefunden {len(qr_spec_files)}"

    # Porträts & Jetztzeit-JPGs prüfen
    portrait_files = list((REPO_DIR / "assets" / "portraits").glob("*.jpg"))
    jz_files = list((REPO_DIR / "assets" / "jetztzeit").glob("*.jpg"))
    assert len(portrait_files) == 56, f"Erwartet 56 Portraits, gefunden {len(portrait_files)}"
    assert len(jz_files) == 32, f"Erwartet 32 Jetztzeit-JPGs, gefunden {len(jz_files)}"

    audio_wcs = [len(p["audio_script"].split()) for p in people]
    print(f"VERIFIED {len(html_files)} generated HTML files (+ {len(manifest_lines)} files in SHA-256 manifest):")
    print(f"  Audio-Guide words     : min={min(audio_wcs)}, avg={sum(audio_wcs)/len(audio_wcs):.1f}, max={max(audio_wcs)}")
    print(f"  Tour people coverage  : {len(covered_people)}/{len(p_slugs)}")
    print(f"  Broken internal links : {len(broken_links)}")
    print(f"  Missing local assets  : {len(missing_assets)}")
    print(f"  Forbidden string hits : {len(forbidden_hits)}")
    print(f"  Overline kicker hits  : {len(overline_hits)}")
    print(f"  Subgrid child issues  : {len(subgrid_issues)}")
    print(f"  Markdown italic leaks : {len(markdown_leaks)}")
    print(f"  Heading level skips   : {len(heading_skips)}")
    print(f"  Missing E->P backlinks: {len(missing_backlinks)}")
    print(f"  CYBORG security issues: {len(security_issues)}")
    print(f"  QR PNGs intact        : {len(qr_files)}/26 + {len(qr_ext_files)}/30 erweitert + {len(qr_spec_files)}/5 spezial")
    print(f"  Portrait JPGs intact  : {len(portrait_files)}/56")
    print(f"  Jetztzeit JPGs intact : {len(jz_files)}/32")

    if broken_links:
        raise RuntimeError(f"Broken links found: {broken_links[:10]}")
    if missing_assets:
        raise RuntimeError(f"Missing assets found: {missing_assets[:10]}")
    if forbidden_hits:
        raise RuntimeError(f"Forbidden hits found: {forbidden_hits[:10]}")
    if overline_hits:
        raise RuntimeError(f"Overline kickers found: {overline_hits[:10]}")
    if subgrid_issues:
        raise RuntimeError(f"Subgrid child count mismatches: {subgrid_issues[:10]}")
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
