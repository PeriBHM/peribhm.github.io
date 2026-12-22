#!/usr/bin/env python3
"""
56 unique Canva-Poster-style SVG symbols (1 per personality) + unified Poster UI icons.
Visual DNA directly modeled on the Canva exhibition posters (Rosa Parks 06/10, Dr. Charles R. Drew 09/10, Ida B. Wells 05/10):
- Crisp 2.2px Kon-Iro (#1C1F33) ink outline
- Vibrant Washi-palette fills using CSS custom properties (--sym-p, --sym-s, --sym-a) with warm paper highlights
- Zero external assets, 100% inline SVG, CYBORG CSP compliant.
"""

INK = "#1C1F33"
PAPER = "#FAF7F0"

def _wrap(body: str, cls: str = "poster-sym", label: str = "") -> str:
    aria = f'role="img" aria-label="{label}"' if label else 'aria-hidden="true"'
    return (
        f'<svg class="{cls}" viewBox="0 0 48 48" fill="none" '
        f'stroke="{INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" {aria}>'
        f"{body}</svg>"
    )

# 56 unique, iconic Canva-poster-style symbols — 1 per personality slug
PERSON_SYMBOL_BODIES = {
    # 01 Rosa Parks: Montgomery City Bus (matching Rosa Parks Canva Poster 06/10!)
    "rosa-parks": (
        "Montgomery-Bus",
        '<rect x="5" y="13" width="38" height="20" rx="5" fill="var(--sym-s, #1B4D4F)"/>'
        '<rect x="5" y="23" width="38" height="6" fill="var(--sym-a, #D99B26)"/>'
        '<rect x="9" y="16" width="8" height="6" rx="1.5" fill="#FAF7F0"/>'
        '<rect x="20" y="16" width="8" height="6" rx="1.5" fill="#FAF7F0"/>'
        '<rect x="31" y="16" width="8" height="6" rx="1.5" fill="#FAF7F0"/>'
        '<circle cx="14" cy="34" r="4.5" fill="var(--sym-p, #8E2B3A)"/>'
        '<circle cx="14" cy="34" r="1.6" fill="#FAF7F0" stroke="none"/>'
        '<circle cx="34" cy="34" r="4.5" fill="var(--sym-p, #8E2B3A)"/>'
        '<circle cx="34" cy="34" r="1.6" fill="#FAF7F0" stroke="none"/>'
    ),
    # 02 Mansa Musa: Golden Crown & Mali Gold Coin
    "01-mansa-musa": (
        "Krone von Mali",
        '<path d="M8 34h32l3-18-10 7-9-11-9 11-10-7 3 18Z" fill="var(--sym-a, #D99B26)"/>'
        '<rect x="8" y="34" width="32" height="5" rx="2" fill="var(--sym-p, #8E2B3A)"/>'
        '<circle cx="24" cy="26" r="3" fill="#FAF7F0"/>'
        '<circle cx="14" cy="28" r="2" fill="var(--sym-s, #1B4D4F)"/>'
        '<circle cx="34" cy="28" r="2" fill="var(--sym-s, #1B4D4F)"/>'
    ),
    # 03 Toussaint Louverture: Bicorne Hat & Freedom Star
    "02-toussaint-louverture": (
        "Freiheitshut & Kokarde",
        '<path d="M6 31c4-11 11-18 18-18s14 7 18 18c-8 3-28 3-36 0Z" fill="var(--sym-s, #1B4D4F)"/>'
        '<path d="M8 31c8 4 24 4 32 0l-2 5c-8 3-20 3-28 0l-2-5Z" fill="var(--sym-a, #D99B26)"/>'
        '<circle cx="24" cy="22" r="4.5" fill="var(--sym-p, #8E2B3A)"/>'
        '<circle cx="24" cy="22" r="1.8" fill="#FAF7F0" stroke="none"/>'
    ),
    # 04 Harriet Tubman: Underground Railroad Lantern & North Star
    "03-harriet-tubman": (
        "Laterne & Nordstern",
        '<path d="M18 12h12l2 6H16l2-6Z" fill="var(--sym-s, #1B4D4F)"/>'
        '<rect x="15" y="18" width="18" height="16" rx="3" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M24 21v10M20 26h8" stroke="#FAF7F0" stroke-width="2"/>'
        '<rect x="13" y="34" width="22" height="5" rx="2" fill="var(--sym-p, #8E2B3A)"/>'
        '<path d="M20 12a4 4 0 0 1 8 0" fill="none"/>'
    ),
    # 05 W. E. B. Du Bois: Open Scholarly Book & Quill
    "04-web-du-bois": (
        "Buch & Feder",
        '<path d="M7 14c6-2 12-1 17 3 5-4 11-5 17-3v21c-6-2-12-1-17 3-5-4-11-5-17-3V14Z" fill="var(--sym-p, #8E2B3A)"/>'
        '<path d="M24 17v21" stroke="#FAF7F0"/>'
        '<path d="M12 21h7M12 26h7M29 21h7M29 26h7" stroke="#FAF7F0" stroke-width="1.8"/>'
        '<circle cx="35" cy="12" r="4" fill="var(--sym-a, #D99B26)"/>'
    ),
    # 06 Nelson Mandela: Rising Freedom Sun
    "05-nelson-mandela": (
        "Sonne der Freiheit",
        '<path d="M8 34h32" stroke-width="2.6"/>'
        '<path d="M13 34a11 11 0 0 1 22 0Z" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M24 9v6M11 15l4 4M37 15l-4 4M7 26h5M36 26h5" stroke="var(--sym-p, #8E2B3A)" stroke-width="2.5"/>'
        '<rect x="10" y="34" width="28" height="5" rx="2" fill="var(--sym-s, #1B4D4F)"/>'
    ),
    # 07 Nanny of the Maroons: Abeng Horn & Blue Mountains
    "06-nanny-of-the-maroons": (
        "Blue Mountains & Abeng",
        '<path d="M6 36 18 16l7 10 6-8 11 18H6Z" fill="var(--sym-s, #1B4D4F)"/>'
        '<path d="M18 16l4 6-4 2-4-2 4-6Z" fill="#FAF7F0" stroke="none"/>'
        '<circle cx="35" cy="13" r="5" fill="var(--sym-a, #D99B26)"/>'
    ),
    # 08 Claudia Jones: Newspaper & Carnival Star
    "07-claudia-jones": (
        "Zeitung & Karneval-Stern",
        '<rect x="8" y="10" width="26" height="28" rx="3" fill="#FAF7F0"/>'
        '<rect x="12" y="14" width="18" height="6" rx="1.5" fill="var(--sym-p, #8E2B3A)"/>'
        '<path d="M12 24h18M12 29h12M12 34h10"/>'
        '<path d="M35 19l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5Z" fill="var(--sym-a, #D99B26)"/>'
    ),
    # 09 Alice Ball: Chemistry Flask & Healing Leaf
    "08-alice-ball": (
        "Chemiekolben & Heilblatt",
        '<path d="M19 9h10v7l9 16a5 5 0 0 1-4.3 7.5H14.3A5 5 0 0 1 10 32l9-16V9Z" fill="#FAF7F0"/>'
        '<path d="M13 28h22l3 4a5 5 0 0 1-4.3 7.5H14.3A5 5 0 0 1 10 32l3-4Z" fill="var(--sym-s, #1B4D4F)"/>'
        '<circle cx="22" cy="33" r="2.2" fill="var(--sym-a, #D99B26)" stroke="none"/>'
        '<circle cx="28" cy="35" r="1.6" fill="#FAF7F0" stroke="none"/>'
        '<path d="M17 9h14"/>'
    ),
    # 10 Wangari Maathai: Green Belt Tree
    "09-wangari-maathai": (
        "Baum des Green Belt Movement",
        '<circle cx="24" cy="18" r="10" fill="var(--sym-s, #1B4D4F)"/>'
        '<circle cx="16" cy="22" r="6" fill="var(--sym-s, #1B4D4F)"/>'
        '<circle cx="32" cy="22" r="6" fill="var(--sym-s, #1B4D4F)"/>'
        '<rect x="21" y="25" width="6" height="14" rx="1.5" fill="var(--sym-p, #8E2B3A)"/>'
        '<path d="M12 39h24" stroke-width="2.4"/>'
        '<circle cx="24" cy="16" r="2.5" fill="var(--sym-a, #D99B26)" stroke="none"/>'
    ),
    # 11 Angelo Soliman: Enlightenment Compass & Vienna Star
    "10-angelo-soliman": (
        "Kompass der Aufklärung",
        '<circle cx="24" cy="24" r="15" fill="#FAF7F0"/>'
        '<polygon points="24,12 28,24 24,36 20,24" fill="var(--sym-p, #8E2B3A)"/>'
        '<polygon points="12,24 24,20 36,24 24,28" fill="var(--sym-a, #D99B26)"/>'
        '<circle cx="24" cy="24" r="3" fill="#FAF7F0"/>'
    ),
    # 12 Lonnie Johnson: NASA Rocket & Energy Spark
    "11-lonnie-johnson": (
        "Rakete & Erfindergeist",
        '<path d="M24 7c6 5 9 13 9 21H15c0-8 3-16 9-21Z" fill="var(--sym-s, #1B4D4F)"/>'
        '<path d="M15 24l-6 7h6v-7ZM33 24l6 7h-6v-7Z" fill="var(--sym-p, #8E2B3A)"/>'
        '<circle cx="24" cy="19" r="3.5" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M20 31l4 9 4-9h-8Z" fill="var(--sym-a, #D99B26)"/>'
    ),
    # 13 Jerry Lawson: Retro Game Cartridge & Controller
    "12-jerry-lawson": (
        "Spielmodul & Konsole",
        '<rect x="8" y="13" width="32" height="22" rx="6" fill="var(--sym-s, #1B4D4F)"/>'
        '<path d="M16 20v8M12 24h8" stroke="#FAF7F0" stroke-width="2.6"/>'
        '<circle cx="31" cy="22" r="2.5" fill="var(--sym-a, #D99B26)"/>'
        '<circle cx="35" cy="26" r="2.5" fill="var(--sym-p, #8E2B3A)"/>'
    ),
    # 14 Marie & Albert Brown: Home Video Security System
    "13-marie-und-albert-brown": (
        "Videosicherheitssystem",
        '<rect x="7" y="13" width="24" height="17" rx="3" fill="var(--sym-p, #8E2B3A)"/>'
        '<polygon points="31,18 41,13 41,30 31,25" fill="var(--sym-a, #D99B26)"/>'
        '<circle cx="19" cy="21.5" r="4.5" fill="#FAF7F0"/>'
        '<circle cx="19" cy="21.5" r="2" fill="var(--sym-s, #1B4D4F)" stroke="none"/>'
        '<path d="M14 36h18"/>'
    ),
    # 15 James E. West: Electret Microphone & Soundwaves
    "14-james-e-west": (
        "Elektret-Mikrofon",
        '<rect x="18" y="8" width="12" height="18" rx="6" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M12 21a12 12 0 0 0 24 0" fill="none" stroke-width="2.4"/>'
        '<path d="M24 33v7M17 40h14"/>'
        '<path d="M8 14c-1.5 2-1.5 5 0 7M40 14c1.5 2 1.5 5 0 7" stroke="var(--sym-p, #8E2B3A)"/>'
    ),
    # 16 Dr. Gladys West: GPS Earth & Satellite Orbit
    "15-gladys-west": (
        "GPS-Erde & Satellit",
        '<circle cx="24" cy="25" r="12" fill="var(--sym-s, #1B4D4F)"/>'
        '<ellipse cx="24" cy="25" rx="5.5" ry="12" fill="none" stroke="#FAF7F0" stroke-width="1.6"/>'
        '<path d="M12.5 25h23" stroke="#FAF7F0" stroke-width="1.6"/>'
        '<path d="M8 15c10-6 24-4 32 4" fill="none" stroke="var(--sym-a, #D99B26)" stroke-width="2.4"/>'
        '<circle cx="36" cy="14" r="3.5" fill="var(--sym-p, #8E2B3A)"/>'
    ),
    # 17 Dr. Marian Croak: VoIP Communication Waves
    "16-marian-croak": (
        "VoIP & digitale Kommunikation",
        '<circle cx="14" cy="24" r="5" fill="var(--sym-p, #8E2B3A)"/>'
        '<circle cx="34" cy="15" r="5" fill="var(--sym-a, #D99B26)"/>'
        '<circle cx="34" cy="33" r="5" fill="var(--sym-s, #1B4D4F)"/>'
        '<path d="M18.5 21.8 29.5 17M18.5 26.2 29.5 31" stroke-width="2.4"/>'
    ),
    # 18 Frederick McKinley Jones: Cooling Snowflake & Transport
    "17-frederick-mckinley-jones": (
        "Kältetechnik-Kristall",
        '<circle cx="24" cy="24" r="15" fill="var(--sym-s, #1B4D4F)"/>'
        '<path d="M24 12v24M12 24h24M15.5 15.5l17 17M32.5 15.5l-17 17" stroke="#FAF7F0" stroke-width="2.2"/>'
        '<circle cx="24" cy="24" r="4" fill="var(--sym-a, #D99B26)"/>'
    ),
    # 19 Garrett Morgan: Three-Light Traffic Signal
    "18-garrett-morgan": (
        "Drei-Phasen-Ampel",
        '<rect x="15" y="6" width="18" height="36" rx="5" fill="var(--sym-s, #1B4D4F)"/>'
        '<circle cx="24" cy="14" r="3.8" fill="var(--sym-p, #8E2B3A)"/>'
        '<circle cx="24" cy="24" r="3.8" fill="var(--sym-a, #D99B26)"/>'
        '<circle cx="24" cy="34" r="3.8" fill="#FAF7F0"/>'
    ),
    # 20 Dr. Patricia Bath: Laserphaco Eye & Precision Beam
    "19-patricia-bath": (
        "Laserphaco-Auge",
        '<path d="M6 24c4.5-8 11-11.5 18-11.5S37.5 16 42 24c-4.5 8-11 11.5-18 11.5S10.5 32 6 24Z" fill="#FAF7F0"/>'
        '<circle cx="24" cy="24" r="7" fill="var(--sym-s, #1B4D4F)"/>'
        '<circle cx="24" cy="24" r="3" fill="var(--sym-a, #D99B26)" stroke="none"/>'
        '<path d="M24 7v4M37 11l-2.5 2.5" stroke="var(--sym-p, #8E2B3A)" stroke-width="2.4"/>'
    ),
    # 21 Sister Rosetta Tharpe: Electric Guitar & Music Spark
    "20-sister-rosetta-tharpe": (
        "E-Gitarre",
        '<path d="M29 9l10 10-4 4-10-10 4-4Z" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M27 17 17 27" stroke-width="3.2"/>'
        '<circle cx="15" cy="31" r="8.5" fill="var(--sym-p, #8E2B3A)"/>'
        '<circle cx="15" cy="31" r="2.8" fill="#FAF7F0"/>'
    ),
    # 22 Bayard Rustin: March Megaphone
    "21-bayard-rustin": (
        "Megafon des Marschs",
        '<path d="M10 20h9l16-8v24l-16-8h-9v-8Z" fill="var(--sym-p, #8E2B3A)"/>'
        '<rect x="13" y="28" width="5" height="9" rx="2" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M39 18c2 2 2 10 0 12" stroke="var(--sym-s, #1B4D4F)" stroke-width="2.4"/>'
    ),
    # 23 May Ayim: Poetry Feather Quill & Heart
    "22-may-ayim": (
        "Lyrik-Feder",
        '<path d="M36 9C24 10 14 20 11 37c10-2 22-8 25-28Z" fill="var(--sym-p, #8E2B3A)"/>'
        '<path d="M11 37 30 17" stroke="#FAF7F0" stroke-width="2"/>'
        '<circle cx="34" cy="34" r="5" fill="var(--sym-a, #D99B26)"/>'
    ),
    # 24 Lewis Latimer: Carbon-Filament Lightbulb
    "23-lewis-latimer": (
        "Glühlampe mit Kohlefaden",
        '<path d="M24 7a12 12 0 0 0-7 21.8V33h14v-4.2A12 12 0 0 0 24 7Z" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M20 24c0-5 8-5 8 0" fill="none" stroke="#FAF7F0" stroke-width="2"/>'
        '<rect x="18" y="33" width="12" height="6" rx="2" fill="var(--sym-s, #1B4D4F)"/>'
    ),
    # 25 Mary B. D. Kenner: Innovation Gear & Care Cross
    "24-mary-beatrice-davidson-kenner": (
        "Erfindungs-Zahnrad",
        '<circle cx="24" cy="24" r="13" fill="var(--sym-a, #D99B26)"/>'
        '<circle cx="24" cy="24" r="6" fill="#FAF7F0"/>'
        '<path d="M24 7v4M24 37v4M7 24h4M37 24h4M12 12l3 3M33 33l3 3M36 12l-3 3M15 33l-3 3" stroke-width="2.6"/>'
    ),
    # 26 Mark Dean: PC Processor Microchip
    "25-mark-dean": (
        "PC-Mikroprozessor",
        '<rect x="13" y="13" width="22" height="22" rx="4" fill="var(--sym-s, #1B4D4F)"/>'
        '<rect x="19" y="19" width="10" height="10" rx="2" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M18 7v6M24 7v6M30 7v6M18 35v6M24 35v6M30 35v6M7 18h6M7 24h6M7 30h6M35 18h6M35 24h6M35 30h6"/>'
    ),
    # 27 Carter G. Woodson: 100-Year History Torch & Scroll
    "carter-g-woodson": (
        "Fackel der Geschichte",
        '<path d="M24 7c5 5 6 10 2 14h-4c-4-4-3-9 2-14Z" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M17 21h14l-3 19h-8l-3-19Z" fill="var(--sym-p, #8E2B3A)"/>'
        '<path d="M15 21h18"/>'
    ),
    # 28 Martin Luther King Jr.: Peace Dove & Olive Branch
    "martin-luther-king-jr": (
        "Friedenstaube",
        '<path d="M10 29c4-11 12-16 20-14 3 1 5 3 8 2-2 6-5 11-11 14-6 3-13 2-17-2Z" fill="#FAF7F0"/>'
        '<path d="M17 20c4-4 10-7 16-8-2 5-6 9-11 10" fill="var(--sym-a, #D99B26)"/>'
        '<circle cx="31" cy="19" r="1.4" fill="#1C1F33" stroke="none"/>'
        '<path d="M8 35h32" stroke="var(--sym-p, #8E2B3A)" stroke-width="2.6"/>'
    ),
    # 29 Malcolm X: Iconic Glasses & Star
    "malcolm-x": (
        "Brille & Klarblick",
        '<rect x="6" y="18" width="15" height="12" rx="3" fill="#FAF7F0"/>'
        '<rect x="27" y="18" width="15" height="12" rx="3" fill="#FAF7F0"/>'
        '<path d="M6 19h15M27 19h15" stroke="var(--sym-p, #8E2B3A)" stroke-width="4"/>'
        '<path d="M21 23h6"/>'
    ),
    # 30 Angela Davis: Scales & Open Philosophy Book
    "angela-davis": (
        "Waage der Gerechtigkeit",
        '<path d="M24 9v28M14 37h20M11 15h26" stroke-width="2.4"/>'
        '<path d="M11 15 6 26a5 5 0 0 0 10 0l-5-11Z" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M37 15 32 26a5 5 0 0 0 10 0l-5-11Z" fill="var(--sym-p, #8E2B3A)"/>'
    ),
    # 31 Audre Lorde: Literary Flame
    "audre-lorde": (
        "Flamme des Wortes",
        '<path d="M24 7c8 8 12 15 12 22a12 12 0 0 1-24 0c0-7 4-14 12-22Z" fill="var(--sym-p, #8E2B3A)"/>'
        '<path d="M24 19c4 4 5 8 5 11a5 5 0 0 1-10 0c0-3 1-7 5-11Z" fill="var(--sym-a, #D99B26)"/>'
    ),
    # 32 James Baldwin: Classic Typewriter
    "james-baldwin": (
        "Schreibmaschine",
        '<rect x="14" y="8" width="20" height="13" rx="2" fill="#FAF7F0"/>'
        '<rect x="7" y="21" width="34" height="17" rx="4" fill="var(--sym-s, #1B4D4F)"/>'
        '<path d="M18 13h12M18 17h8"/>'
        '<circle cx="15" cy="30" r="2" fill="var(--sym-a, #D99B26)" stroke="none"/>'
        '<circle cx="21" cy="30" r="2" fill="var(--sym-a, #D99B26)" stroke="none"/>'
        '<circle cx="27" cy="30" r="2" fill="var(--sym-a, #D99B26)" stroke="none"/>'
        '<circle cx="33" cy="30" r="2" fill="var(--sym-a, #D99B26)" stroke="none"/>'
    ),
    # 33 Toni Morrison: Nobel Gold Medallion
    "toni-morrison": (
        "Literatur-Nobelpreis-Medaille",
        '<path d="M16 28 12 41l12-5 12 5-4-13" fill="var(--sym-p, #8E2B3A)"/>'
        '<circle cx="24" cy="20" r="11" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M24 13l2 4.5 5 .7-3.6 3.5.9 5-4.3-2.3-4.3 2.3.9-5L17 18.2l5-.7L24 13Z" fill="#FAF7F0"/>'
    ),
    # 34 Maya Angelou: Rising Bird in Flight
    "maya-angelou": (
        "Freier Vogel",
        '<path d="M8 29c5-9 12-13 17-9 4-6 10-8 15-5-4 5-7 10-12 13-5 4-13 5-20 1Z" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M18 22c3-5 7-9 12-11" stroke="var(--sym-p, #8E2B3A)" stroke-width="2.4"/>'
        '<circle cx="33" cy="18" r="1.6" fill="#1C1F33" stroke="none"/>'
    ),
    # 35 Frederick Douglass: The North Star
    "frederick-douglass": (
        "The North Star",
        '<path d="M24 6l4.5 13.5L42 24l-13.5 4.5L24 42l-4.5-13.5L6 24l13.5-4.5L24 6Z" fill="var(--sym-a, #D99B26)"/>'
        '<circle cx="24" cy="24" r="4.5" fill="var(--sym-p, #8E2B3A)"/>'
    ),
    # 36 Sojourner Truth: Sunburst Shield of Truth
    "sojourner-truth": (
        "Schild der Wahrheit",
        '<path d="M24 7 38 13v11c0 9-6 14-14 17-8-3-14-8-14-17V13L24 7Z" fill="var(--sym-s, #1B4D4F)"/>'
        '<path d="M24 14l2.2 5.2 5.3.6-4 3.6 1.1 5.4L24 26l-4.6 2.8 1.1-5.4-4-3.6 5.3-.6L24 14Z" fill="var(--sym-a, #D99B26)"/>'
    ),
    # 37 Ida B. Wells-Barnett: Scales & Feather Quill (matching Ida B. Wells Canva Poster 05/10!)
    "ida-b-wells": (
        "Waage & Feder der Wahrheit",
        '<path d="M24 10v28M15 38h18M11 16h26" stroke-width="2.3"/>'
        '<path d="M11 16 7 26a4.5 4.5 0 0 0 8 0l-4-10Z" fill="var(--sym-p, #8E2B3A)"/>'
        '<path d="M37 16 33 26a4.5 4.5 0 0 0 8 0l-4-10Z" fill="var(--sym-s, #1B4D4F)"/>'
        '<circle cx="24" cy="10" r="3" fill="var(--sym-a, #D99B26)"/>'
    ),
    # 38 Fannie Lou Hamer: Voting Ballot Box
    "fannie-lou-hamer": (
        "Wahlurne",
        '<rect x="9" y="19" width="30" height="20" rx="3" fill="var(--sym-s, #1B4D4F)"/>'
        '<rect x="16" y="9" width="16" height="13" rx="2" fill="#FAF7F0"/>'
        '<path d="M20 15l3 3 5-5" stroke="var(--sym-p, #8E2B3A)" stroke-width="2.4"/>'
        '<path d="M14 23h20" stroke="var(--sym-a, #D99B26)" stroke-width="2.6"/>'
    ),
    # 39 Shirley Chisholm: Capitol Dome & Star
    "shirley-chisholm": (
        "Kapitol-Kuppel",
        '<path d="M11 36h26M14 36V25h20v11" fill="#FAF7F0"/>'
        '<path d="M15 25a9 9 0 0 1 18 0Z" fill="var(--sym-p, #8E2B3A)"/>'
        '<path d="M24 10v6" stroke-width="2.4"/>'
        '<circle cx="24" cy="10" r="2.5" fill="var(--sym-a, #D99B26)"/>'
    ),
    # 40 John Lewis: Selma Bridge Arch
    "john-lewis": (
        "Brücke von Selma",
        '<path d="M6 34h36" stroke-width="2.6"/>'
        '<path d="M9 34a15 15 0 0 1 30 0" fill="none" stroke="var(--sym-p, #8E2B3A)" stroke-width="3.2"/>'
        '<path d="M16 22v12M24 19v15M32 22v12" stroke-width="2"/>'
        '<circle cx="24" cy="12" r="3.2" fill="var(--sym-a, #D99B26)"/>'
    ),
    # 41 Marsha P. Johnson: Flower Crown Blossom
    "marsha-p-johnson": (
        "Blüte der Befreiung",
        '<circle cx="24" cy="14" r="5.5" fill="var(--sym-p, #8E2B3A)"/>'
        '<circle cx="34" cy="22" r="5.5" fill="var(--sym-a, #D99B26)"/>'
        '<circle cx="30" cy="33" r="5.5" fill="var(--sym-s, #1B4D4F)"/>'
        '<circle cx="18" cy="33" r="5.5" fill="var(--sym-p, #8E2B3A)"/>'
        '<circle cx="14" cy="22" r="5.5" fill="var(--sym-a, #D99B26)"/>'
        '<circle cx="24" cy="24" r="5.5" fill="#FAF7F0"/>'
    ),
    # 42 Katherine Johnson: Orbital Trajectory & Planet
    "katherine-johnson": (
        "Umlaufbahn & Raumfahrtmathematik",
        '<circle cx="24" cy="24" r="8" fill="var(--sym-s, #1B4D4F)"/>'
        '<ellipse cx="24" cy="24" rx="18" ry="7" transform="rotate(-28 24 24)" fill="none" stroke="var(--sym-a, #D99B26)" stroke-width="2.6"/>'
        '<circle cx="37" cy="16" r="3.5" fill="var(--sym-p, #8E2B3A)"/>'
    ),
    # 43 Dr. Mae Jemison: Space Shuttle & Stars
    "mae-jemison": (
        "Raumfähre & Sterne",
        '<path d="M24 7c5 6 7 13 7 22H17c0-9 2-16 7-22Z" fill="#FAF7F0"/>'
        '<path d="M17 23 8 33h9v-10ZM31 23l9 10h-9V23Z" fill="var(--sym-s, #1B4D4F)"/>'
        '<circle cx="24" cy="18" r="3" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M21 29l3 9 3-9h-6Z" fill="var(--sym-p, #8E2B3A)"/>'
    ),
    # 44 George Washington Carver: Botanical Sprout & Leaf
    "george-washington-carver": (
        "Botanik & Nachhaltigkeit",
        '<path d="M24 39V19" stroke-width="2.6"/>'
        '<path d="M24 24c-8 0-14-5-14-12 8 0 14 5 14 12Z" fill="var(--sym-s, #1B4D4F)"/>'
        '<path d="M24 20c8 0 14-5 14-12-8 0-14 5-14 12Z" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M14 39h20"/>'
    ),
    # 45 Dr. Charles R. Drew: Medical Cross & Blood Drop (directly matching drew.png!)
    "charles-r-drew": (
        "Medizinisches Kreuz & Blutspende",
        '<path d="M18 8h12v10h10v12H30v10H18V30H8V18h10V8Z" fill="var(--sym-s, #1B4D4F)"/>'
        '<path d="M24 15c4 5 5.5 8 5.5 10.5a5.5 5.5 0 0 1-11 0C18.5 23 20 20 24 15Z" fill="var(--sym-p, #8E2B3A)"/>'
    ),
    # 46 Dr. Percy Lavon Julian: Organic Chemistry Benzene Ring
    "percy-lavon-julian": (
        "Organische Chemie-Struktur",
        '<polygon points="24,8 37,16 37,32 24,40 11,32 11,16" fill="var(--sym-a, #D99B26)"/>'
        '<circle cx="24" cy="24" r="7" fill="#FAF7F0"/>'
        '<circle cx="24" cy="8" r="2.8" fill="var(--sym-p, #8E2B3A)"/>'
        '<circle cx="37" cy="32" r="2.8" fill="var(--sym-s, #1B4D4F)"/>'
        '<circle cx="11" cy="32" r="2.8" fill="var(--sym-s, #1B4D4F)"/>'
    ),
    # 47 Frantz Fanon: Enlightenment Book & Rising Sun
    "frantz-fanon": (
        "Postkoloniale Theorie",
        '<circle cx="24" cy="18" r="8" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M8 26h32v12H8V26Z" fill="var(--sym-p, #8E2B3A)"/>'
        '<path d="M24 26v12" stroke="#FAF7F0" stroke-width="2"/>'
    ),
    # 48 Thomas Sankara: Upright Star & Tree
    "thomas-sankara": (
        "Stern der Selbstbestimmung",
        '<circle cx="24" cy="24" r="15" fill="var(--sym-s, #1B4D4F)"/>'
        '<path d="M24 11l3.6 8.2 8.9.8-6.7 5.8 2 8.7L24 30l-7.8 4.5 2-8.7-6.7-5.8 8.9-.8L24 11Z" fill="var(--sym-a, #D99B26)"/>'
    ),
    # 49 Patrice Lumumba: Independence Sunburst
    "patrice-lumumba": (
        "Unabhängigkeits-Sonne",
        '<circle cx="24" cy="24" r="9" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M24 6v6M24 36v6M6 24h6M36 24h6M11 11l4.5 4.5M32.5 32.5 37 37M37 11l-4.5 4.5M15.5 32.5 11 37" stroke="var(--sym-p, #8E2B3A)" stroke-width="2.6"/>'
    ),
    # 50 Königin Nzinga: Royal Crown & Diplomatic Shield
    "queen-nzinga": (
        "Königliche Krone & Schild",
        '<path d="M24 9 37 14v11c0 8-5.5 13-13 16-7.5-3-13-8-13-16V14L24 9Z" fill="var(--sym-p, #8E2B3A)"/>'
        '<path d="M16 27h16l1.5-8-4.5 3-5-5-5 5-4.5-3L16 27Z" fill="var(--sym-a, #D99B26)"/>'
    ),
    # 51 Yaa Asantewaa: Ashanti Golden Stool
    "yaa-asantewaa": (
        "Goldener Stuhl der Aschanti",
        '<path d="M9 14c8 4 22 4 30 0l-2 7c-8 3-18 3-26 0l-2-7Z" fill="var(--sym-a, #D99B26)"/>'
        '<rect x="19" y="21" width="10" height="12" fill="var(--sym-p, #8E2B3A)"/>'
        '<rect x="11" y="33" width="26" height="6" rx="2" fill="var(--sym-a, #D99B26)"/>'
    ),
    # 52 Mary Seacole: Healing Cross & Herb Leaf
    "mary-seacole": (
        "Heilkunde & Fürsorge",
        '<circle cx="24" cy="24" r="15" fill="#FAF7F0"/>'
        '<path d="M20 13h8v7h7v8h-7v7h-8v-7h-7v-8h7v-7Z" fill="var(--sym-p, #8E2B3A)"/>'
        '<circle cx="24" cy="24" r="2.2" fill="var(--sym-a, #D99B26)" stroke="none"/>'
    ),
    # 53 Nina Simone: Piano Keys & Eighth Note
    "nina-simone": (
        "Klaviertasten & Musik",
        '<rect x="8" y="13" width="32" height="22" rx="3" fill="#FAF7F0"/>'
        '<rect x="14" y="13" width="5" height="13" fill="#1C1F33"/>'
        '<rect x="22" y="13" width="5" height="13" fill="#1C1F33"/>'
        '<rect x="30" y="13" width="5" height="13" fill="#1C1F33"/>'
        '<circle cx="35" cy="34" r="5" fill="var(--sym-a, #D99B26)"/>'
    ),
    # 54 Miriam Makeba: Vintage Stage Microphone & Sun
    "miriam-makeba": (
        "Bühnenmikrofon & Weltmusik",
        '<circle cx="24" cy="17" r="9" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M16 17h16M24 8v18" stroke="#1C1F33" stroke-width="1.8"/>'
        '<path d="M19 26h10l-2 13h-6l-2-13Z" fill="var(--sym-p, #8E2B3A)"/>'
    ),
    # 55 Anton Wilhelm Amo: University Scroll & Philosophy Star
    "anton-wilhelm-amo": (
        "Philosophie-Schriftrolle",
        '<rect x="11" y="10" width="26" height="28" rx="4" fill="#FAF7F0"/>'
        '<rect x="8" y="10" width="32" height="6" rx="3" fill="var(--sym-a, #D99B26)"/>'
        '<rect x="8" y="32" width="32" height="6" rx="3" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M17 21h14M17 26h10" stroke="var(--sym-s, #1B4D4F)" stroke-width="2.2"/>'
    ),
    # 56 Fasia Jansen: Acoustic Guitar & Peace Note
    "fasia-jansen": (
        "Friedensgitarre",
        '<circle cx="20" cy="30" r="9" fill="var(--sym-a, #D99B26)"/>'
        '<circle cx="20" cy="30" r="3" fill="var(--sym-p, #8E2B3A)"/>'
        '<path d="M26 24 37 12" stroke-width="3.4"/>'
        '<circle cx="38" cy="11" r="3.5" fill="var(--sym-s, #1B4D4F)"/>'
    ),
}

def get_person_symbol_svg(slug: str, cls: str = "poster-sym") -> str:
    label, body = PERSON_SYMBOL_BODIES.get(
        slug,
        (
            "Ausstellungssymbol",
            '<circle cx="24" cy="24" r="14" fill="var(--sym-a, #D99B26)"/>'
            '<path d="M24 12l3 9 9 3-9 3-3 9-3-9-9-3 9-3 3-9Z" fill="#FAF7F0"/>',
        ),
    )
    return _wrap(body, cls=cls, label="")

# Unified Canva-Poster-Style UI Icons (bold Kon-Iro outline + warm Washi fills!)
POSTER_UI_ICONS = {
    "globe": _wrap(
        '<circle cx="24" cy="24" r="15" fill="#1B4D4F"/>'
        '<ellipse cx="24" cy="24" rx="7" ry="15" fill="none" stroke="#FAF7F0" stroke-width="1.8"/>'
        '<path d="M9.5 24h29" stroke="#FAF7F0" stroke-width="1.8"/>'
        '<circle cx="33" cy="15" r="3.2" fill="#D99B26"/>',
        cls="poster-ui-icon",
    ),
    "clock": _wrap(
        '<circle cx="24" cy="24" r="15" fill="#D99B26"/>'
        '<circle cx="24" cy="24" r="10.5" fill="#FAF7F0"/>'
        '<path d="M24 16v8l5.5 3.5" stroke="#8E2B3A" stroke-width="2.6"/>',
        cls="poster-ui-icon",
    ),
    "routes": _wrap(
        '<circle cx="13" cy="14" r="4.5" fill="#8E2B3A"/>'
        '<circle cx="35" cy="24" r="4.5" fill="#D99B26"/>'
        '<circle cx="15" cy="35" r="4.5" fill="#1B4D4F"/>'
        '<path d="M17.5 16 30.5 22M30.5 26 19.5 33" stroke-width="2.4"/>',
        cls="poster-ui-icon",
    ),
    "quiz": _wrap(
        '<rect x="9" y="9" width="30" height="30" rx="7" fill="#D99B26"/>'
        '<path d="M17 24.5 22 29.5 32 18.5" stroke="#FAF7F0" stroke-width="3.2"/>',
        cls="poster-ui-icon",
    ),
    "people": _wrap(
        '<circle cx="24" cy="17" r="7" fill="#8E2B3A"/>'
        '<path d="M11 38a13 13 0 0 1 26 0Z" fill="#D99B26"/>',
        cls="poster-ui-icon",
    ),
    "events": _wrap(
        '<path d="M24 7l4.5 12.5L41 24l-12.5 4.5L24 41l-4.5-12.5L7 24l12.5-4.5L24 7Z" fill="#1B4D4F"/>'
        '<circle cx="24" cy="24" r="4" fill="#D99B26"/>',
        cls="poster-ui-icon",
    ),
    "memorials": _wrap(
        '<path d="M10 38h28M14 38V22a10 10 0 0 1 20 0v16" fill="#FAF7F0"/>'
        '<path d="M24 18c3 3.5 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4.5 4-8Z" fill="#D99B26"/>',
        cls="poster-ui-icon",
    ),
    "share": _wrap(
        '<circle cx="34" cy="12" r="4.5" fill="#D99B26"/>'
        '<circle cx="13" cy="24" r="4.5" fill="#8E2B3A"/>'
        '<circle cx="34" cy="36" r="4.5" fill="#1B4D4F"/>'
        '<path d="m17 21.8 13-7.6M17 26.2l13 7.6" stroke-width="2.4"/>',
        cls="poster-ui-icon",
    ),
    "expand": _wrap(
        '<circle cx="21" cy="21" r="11" fill="#FAF7F0"/>'
        '<path d="m38 38-9-9M21 16v10M16 21h10" stroke="#8E2B3A" stroke-width="2.8"/>',
        cls="poster-ui-icon",
    ),
    "search": _wrap(
        '<circle cx="21" cy="21" r="11" fill="#FAF7F0"/>'
        '<path d="m38 38-9-9" stroke-width="3"/>',
        cls="poster-ui-icon",
    ),
    "play": _wrap(
        '<circle cx="24" cy="24" r="15" fill="#1C1F33"/>'
        '<polygon points="20,16 33,24 20,32" fill="#D99B26" stroke="none"/>',
        cls="poster-ui-icon",
    ),
}
