#!/usr/bin/env python3
"""
56 unique Canva-Poster-style SVG symbols (1 per personality) + 15 area emblems
(4 event categories, 4 memorial categories, 7 tours) + unified Poster UI icons.
Visual DNA directly modeled on the Canva exhibition posters:
- Crisp 2.2px Kon-Iro (var(--sym-ink, #1C1F33)) ink outline
- Vibrant Washi-palette fills using CSS custom properties (--sym-p, --sym-s, --sym-a) with warm paper highlights
- Full German accessibility labels (<title> + role="img" aria-label="...")
- Zero external assets, 100% inline SVG, CYBORG CSP compliant.
"""

from __future__ import annotations

import html

INK = "#1C1F33"
PAPER = "#FAF7F0"


def _wrap(
    body: str,
    cls: str = "poster-sym",
    label: str = "",
    decorative: bool = False,
) -> str:
    safe_label = html.escape(label, quote=True)
    if decorative or not label:
        aria = 'aria-hidden="true"'
        title_el = ""
    else:
        aria = f'role="img" aria-label="{safe_label}"'
        title_el = f"<title>{safe_label}</title>"
    return (
        f'<svg class="{cls}" viewBox="0 0 48 48" fill="none" '
        f'stroke="var(--sym-ink, {INK})" stroke-width="2.2" '
        f'stroke-linecap="round" stroke-linejoin="round" {aria}>'
        f"{title_el}{body}</svg>"
    )


# 56 unique, iconic Canva-poster-style symbols — 1 per personality slug
PERSON_SYMBOL_BODIES: dict[str, tuple[str, str]] = {
    # 01 Rosa Parks: Montgomery City Bus (matching Rosa Parks Canva Poster 06/10)
    "rosa-parks": (
        "Montgomery-Bus",
        '<rect x="5" y="12" width="38" height="21" rx="5" fill="var(--sym-s, #1B4D4F)"/>'
        '<rect x="17" y="9" width="14" height="4" rx="1.5" fill="var(--sym-p, #8E2B3A)"/>'
        '<rect x="5" y="23" width="38" height="6" fill="var(--sym-a, #D99B26)"/>'
        '<rect x="9" y="15.5" width="8" height="6" rx="1.5" fill="#FAF7F0"/>'
        '<rect x="20" y="15.5" width="8" height="6" rx="1.5" fill="#FAF7F0"/>'
        '<rect x="31" y="15.5" width="8" height="6" rx="1.5" fill="#FAF7F0"/>'
        '<circle cx="40" cy="26" r="1.4" fill="#FAF7F0" stroke="none"/>'
        '<circle cx="14" cy="34" r="4.8" fill="var(--sym-p, #8E2B3A)"/>'
        '<circle cx="14" cy="34" r="2.2" fill="#FAF7F0" stroke="none"/>'
        '<circle cx="34" cy="34" r="4.8" fill="var(--sym-p, #8E2B3A)"/>'
        '<circle cx="34" cy="34" r="2.2" fill="#FAF7F0" stroke="none"/>',
    ),
    # 02 Mansa Musa: Golden Crown & Mali Gold Coin (DAHeLUUFRY0)
    "01-mansa-musa": (
        "Krone von Mali",
        '<path d="M8 33h30l3-17-9 6.5L24 12l-8 10.5L7 16l1 17Z" fill="var(--sym-a, #D99B26)"/>'
        '<rect x="8" y="33" width="30" height="5" rx="2" fill="var(--sym-p, #8E2B3A)"/>'
        '<circle cx="23" cy="25" r="2.8" fill="#FAF7F0"/>'
        '<circle cx="13.5" cy="27" r="2" fill="var(--sym-s, #1B4D4F)"/>'
        '<circle cx="32.5" cy="27" r="2" fill="var(--sym-s, #1B4D4F)"/>'
        '<circle cx="37.5" cy="37.5" r="4.5" fill="var(--sym-a, #D99B26)"/>'
        '<circle cx="37.5" cy="37.5" r="1.6" fill="var(--sym-p, #8E2B3A)" stroke="none"/>',
    ),
    # 03 Toussaint Louverture: Bicorne Hat & Freedom Cockade
    "02-toussaint-louverture": (
        "Freiheitshut & Kokarde",
        '<path d="M6 31c4-11 11-18 18-18s14 7 18 18c-8 3-28 3-36 0Z" fill="var(--sym-s, #1B4D4F)"/>'
        '<path d="M8 31c8 4 24 4 32 0l-2 5c-8 3-20 3-28 0l-2-5Z" fill="var(--sym-a, #D99B26)"/>'
        '<circle cx="24" cy="22" r="4.5" fill="var(--sym-p, #8E2B3A)"/>'
        '<circle cx="24" cy="22" r="1.8" fill="#FAF7F0" stroke="none"/>',
    ),
    # 04 Harriet Tubman: Underground Railroad Lantern & North Star
    "03-harriet-tubman": (
        "Laterne & Nordstern",
        '<path d="M18 13h12l2 5H16l2-5Z" fill="var(--sym-s, #1B4D4F)"/>'
        '<rect x="15" y="18" width="18" height="16" rx="3" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M24 21v10M20 26h8" stroke="#FAF7F0" stroke-width="2"/>'
        '<rect x="13" y="34" width="22" height="5" rx="2" fill="var(--sym-p, #8E2B3A)"/>'
        '<path d="M20 13a4 4 0 0 1 8 0" fill="none"/>'
        '<path d="M10 8l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2L10 8Z" fill="var(--sym-a, #D99B26)" stroke-width="1.6"/>',
    ),
    # 05 W. E. B. Du Bois: Open Scholarly Book & Quill
    "04-web-du-bois": (
        "Buch & Feder",
        '<path d="M7 15c6-2 12-1 17 3 5-4 11-5 17-3v21c-6-2-12-1-17 3-5-4-11-5-17-3V15Z" fill="var(--sym-p, #8E2B3A)"/>'
        '<path d="M24 18v21" stroke="var(--sym-s, #1B4D4F)" stroke-width="3"/>'
        '<path d="M24 18v21" stroke="#FAF7F0" stroke-width="1.6"/>'
        '<path d="M12 22h7M12 27h7M29 22h7M29 27h7" stroke="#FAF7F0" stroke-width="2"/>'
        '<path d="M39 8c-5 1-8 5-9 11 4-1 8-5 9-11Z" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M30 19l6-8" stroke="var(--sym-s, #1B4D4F)" stroke-width="2"/>',
    ),
    # 06 Nelson Mandela: Rising Freedom Sun
    "05-nelson-mandela": (
        "Sonne der Freiheit",
        '<path d="M8 34h32" stroke-width="2.6"/>'
        '<path d="M13 34a11 11 0 0 1 22 0Z" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M24 9v6M11 15l4 4M37 15l-4 4M7 26h5M36 26h5" stroke="var(--sym-p, #8E2B3A)" stroke-width="2.5"/>'
        '<rect x="10" y="34" width="28" height="5" rx="2" fill="var(--sym-s, #1B4D4F)"/>',
    ),
    # 07 Nanny of the Maroons: Abeng Horn & Blue Mountains
    "06-nanny-of-the-maroons": (
        "Blue Mountains & Abeng",
        '<path d="M6 37 17 17l7 10 6-8 12 18H6Z" fill="var(--sym-s, #1B4D4F)"/>'
        '<path d="M17 17l4 6.5-4 2-4-2L17 17Z" fill="#FAF7F0" stroke="none"/>'
        '<path d="M24 27l6-8 6 9.5-5 1.5-7-3Z" fill="var(--sym-p, #8E2B3A)"/>'
        '<path d="M30 14c3-5 8-6 11-4-2 5-6 7-10 7" fill="var(--sym-a, #D99B26)"/>',
    ),
    # 08 Claudia Jones: Newspaper & Carnival Star
    "07-claudia-jones": (
        "Zeitung & Karnevalsstern",
        '<rect x="8" y="10" width="26" height="28" rx="3" fill="#FAF7F0"/>'
        '<rect x="12" y="14" width="18" height="6" rx="1.5" fill="var(--sym-p, #8E2B3A)"/>'
        '<path d="M12 24h18M12 29h12M12 34h10" stroke="var(--sym-s, #1B4D4F)" stroke-width="2.1"/>'
        '<path d="M35 19l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5Z" fill="var(--sym-a, #D99B26)"/>',
    ),
    # 09 Alice Ball: Chemistry Flask & Healing Leaf
    "08-alice-ball": (
        "Chemiekolben & Heilblatt",
        '<path d="M19 9h10v7l9 16a5 5 0 0 1-4.3 7.5H14.3A5 5 0 0 1 10 32l9-16V9Z" fill="#FAF7F0"/>'
        '<path d="M13 28h22l3 4a5 5 0 0 1-4.3 7.5H14.3A5 5 0 0 1 10 32l3-4Z" fill="var(--sym-s, #1B4D4F)"/>'
        '<path d="M29 14c5-3 9-2 10 2-4 3-8 2-10-2Z" fill="var(--sym-p, #8E2B3A)"/>'
        '<circle cx="22" cy="33" r="2.2" fill="var(--sym-a, #D99B26)" stroke="none"/>'
        '<circle cx="28" cy="35" r="1.6" fill="#FAF7F0" stroke="none"/>'
        '<path d="M17 9h14"/>',
    ),
    # 10 Wangari Maathai: Green Belt Tree
    "09-wangari-maathai": (
        "Baum des Green Belt Movement",
        '<circle cx="24" cy="18" r="10" fill="var(--sym-s, #1B4D4F)"/>'
        '<circle cx="16" cy="22" r="6" fill="var(--sym-s, #1B4D4F)"/>'
        '<circle cx="32" cy="22" r="6" fill="var(--sym-s, #1B4D4F)"/>'
        '<rect x="21" y="25" width="6" height="14" rx="1.5" fill="var(--sym-p, #8E2B3A)"/>'
        '<path d="M12 39h24" stroke-width="2.4"/>'
        '<circle cx="24" cy="16" r="2.8" fill="var(--sym-a, #D99B26)"/>',
    ),
    # 11 Angelo Soliman: Globe, Violin & Book (Canva DAHeLcrKesg)
    "10-angelo-soliman": (
        "Globus, Geige & Buch der Aufklärung",
        '<rect x="7" y="31" width="22" height="8" rx="2" fill="var(--sym-p, #3A2E5C)"/>'
        '<path d="M10 35h16" stroke="#FAF7F0" stroke-width="2"/>'
        '<circle cx="18" cy="19" r="9.5" fill="var(--sym-s, #7D3535)"/>'
        '<path d="M11 19h14M18 9.5v19" stroke="#FAF7F0" stroke-width="2"/>'
        '<path d="M35 10v16" stroke-width="2.6"/>'
        '<ellipse cx="35" cy="31" rx="6" ry="7.5" fill="var(--sym-a, #DFB04C)"/>'
        '<circle cx="35" cy="31" r="1.8" fill="var(--sym-ink, #1C1F33)" stroke="none"/>',
    ),
    # 12 Lonnie Johnson: Pressure Jet & Energy Invention (distinct from Mae Jemison shuttle)
    "11-lonnie-johnson": (
        "Druckstrahl & Energieerfindung",
        '<rect x="7" y="18" width="22" height="14" rx="4" fill="var(--sym-p, #165773)"/>'
        '<path d="M11 32l-3 8h6l2-8" fill="var(--sym-s, #9E3E1F)"/>'
        '<rect x="29" y="21" width="6" height="8" rx="1.5" fill="var(--sym-a, #EBB738)"/>'
        '<path d="M38 19c4 0 5 3 5 6s-1 6-5 6" fill="none" stroke="var(--sym-ink, #1C1F33)" stroke-width="2.4"/>'
        '<path d="M18 20v10M13 25h10" stroke="#FAF7F0" stroke-width="2"/>',
    ),
    # 13 Jerry Lawson: ROM Cartridge & Retro Joystick (Canva DAHeLa40aQ8)
    "12-jerry-lawson": (
        "ROM-Spielmodul & Joystick",
        '<rect x="6" y="25" width="16" height="12" rx="3" fill="var(--sym-a, #E7C048)"/>'
        '<path d="M14 25V13" stroke-width="2.6"/>'
        '<circle cx="14" cy="11" r="3.6" fill="var(--sym-s, #9B3438)"/>'
        '<rect x="25" y="10" width="17" height="27" rx="3" fill="var(--sym-p, #234185)"/>'
        '<rect x="28" y="15" width="11" height="12" rx="1.5" fill="#FAF7F0"/>'
        '<path d="M29 21h9" stroke="var(--sym-s, #9B3438)" stroke-width="2.4"/>'
        '<path d="M28 33h11" stroke="var(--sym-a, #E7C048)" stroke-width="2.2"/>',
    ),
    # 14 Marie & Albert Brown: Home Video Security System
    "13-marie-und-albert-brown": (
        "Videosicherheitssystem",
        '<rect x="7" y="13" width="24" height="17" rx="3" fill="var(--sym-p, #8E2B3A)"/>'
        '<polygon points="31,18 41,13 41,30 31,25" fill="var(--sym-a, #D99B26)"/>'
        '<circle cx="19" cy="21.5" r="4.5" fill="#FAF7F0"/>'
        '<circle cx="19" cy="21.5" r="2" fill="var(--sym-s, #1B4D4F)" stroke="none"/>'
        '<path d="M14 36h18"/>',
    ),
    # 15 James E. West: Electret Microphone & Soundwaves
    "14-james-e-west": (
        "Elektret-Mikrofon",
        '<rect x="18" y="8" width="12" height="18" rx="6" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M12 21a12 12 0 0 0 24 0" fill="none" stroke="var(--sym-s, #1B4D4F)" stroke-width="2.6"/>'
        '<path d="M24 33v7" stroke-width="2.4"/>'
        '<rect x="16" y="38" width="16" height="4" rx="2" fill="var(--sym-s, #1B4D4F)"/>'
        '<path d="M8 14c-1.5 2-1.5 5 0 7M40 14c1.5 2 1.5 5 0 7" stroke="var(--sym-p, #8E2B3A)"/>',
    ),
    # 16 Dr. Gladys West: GPS Earth & Satellite Orbit (WCAG 1.4.11 Ink Halo + 2px Meridians)
    "15-gladys-west": (
        "GPS-Erde & Satellit",
        '<circle cx="24" cy="25" r="12" fill="var(--sym-s, #225D52)"/>'
        '<ellipse cx="24" cy="25" rx="5.5" ry="12" fill="none" stroke="#FAF7F0" stroke-width="2"/>'
        '<path d="M12.5 25h23" stroke="#FAF7F0" stroke-width="2"/>'
        '<path d="M8 15c10-6 24-4 32 4" fill="none" stroke="var(--sym-ink, #1C1F33)" stroke-width="5"/>'
        '<path d="M8 15c10-6 24-4 32 4" fill="none" stroke="var(--sym-a, #E5B543)" stroke-width="2.6"/>'
        '<circle cx="36" cy="14" r="4" fill="var(--sym-p, #194B7A)"/>',
    ),
    # 17 Dr. Marian Croak: VoIP Communication Waves
    "16-marian-croak": (
        "VoIP & digitale Kommunikation",
        '<circle cx="14" cy="24" r="5" fill="var(--sym-p, #8E2B3A)"/>'
        '<circle cx="34" cy="15" r="5" fill="var(--sym-a, #D99B26)"/>'
        '<circle cx="34" cy="33" r="5" fill="var(--sym-s, #1B4D4F)"/>'
        '<path d="M18.5 21.8 29.5 17M18.5 26.2 29.5 31" stroke-width="2.4"/>',
    ),
    # 18 Frederick McKinley Jones: Cooling Crystal & Transport
    "17-frederick-mckinley-jones": (
        "Kältetechnik-Kristall",
        '<circle cx="24" cy="24" r="15.5" fill="var(--sym-s, #1B4D4F)"/>'
        '<circle cx="24" cy="24" r="11.5" fill="none" stroke="var(--sym-p, #19586E)" stroke-width="2.4"/>'
        '<path d="M24 12v24M12 24h24M15.5 15.5l17 17M32.5 15.5l-17 17" stroke="#FAF7F0" stroke-width="2.2"/>'
        '<circle cx="24" cy="24" r="4.2" fill="var(--sym-a, #D99B26)"/>',
    ),
    # 19 Garrett Morgan: Three-Light Traffic Signal (dark housing for colorblind/contrast clarity)
    "18-garrett-morgan": (
        "Drei-Phasen-Ampel",
        '<rect x="15" y="6" width="18" height="36" rx="5" fill="#2B3447"/>'
        '<circle cx="24" cy="14" r="3.9" fill="var(--sym-p, #9C2F23)"/>'
        '<circle cx="24" cy="24" r="3.9" fill="var(--sym-a, #E6BD42)"/>'
        '<circle cx="24" cy="34" r="3.9" fill="var(--sym-s, #3DA36D)"/>',
    ),
    # 20 Dr. Patricia Bath: Laserphaco Eye & Precision Beam
    "19-patricia-bath": (
        "Laserphaco-Auge",
        '<path d="M6 24c4.5-8 11-11.5 18-11.5S37.5 16 42 24c-4.5 8-11 11.5-18 11.5S10.5 32 6 24Z" fill="#FAF7F0"/>'
        '<circle cx="24" cy="24" r="7" fill="var(--sym-s, #1B4D4F)"/>'
        '<circle cx="24" cy="24" r="3" fill="var(--sym-a, #D99B26)" stroke="none"/>'
        '<path d="M24 7v4M37 11l-2.5 2.5" stroke="var(--sym-p, #8E2B3A)" stroke-width="2.4"/>',
    ),
    # 21 Sister Rosetta Tharpe: Vintage Electric Guitar & Music Note (Canva DAHeLd4xEbg)
    "20-sister-rosetta-tharpe": (
        "E-Gitarre",
        '<path d="M12 22c-3 3-4 8-1 12 3 4 8 6 12 3 2-1.5 3-3 5-5l-4-4c-2 2-3.5 3-5 1.5l4-4-4-4c-3-1-5-1-7 1.5Z" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M24 23 35 12" stroke-width="3"/>'
        '<path d="M33 9l6 6-2.5 2.5-6-6L33 9Z" fill="var(--sym-p, #8E2B3A)"/>'
        '<circle cx="15" cy="31" r="3" fill="var(--sym-s, #1B4D4F)"/>'
        '<path d="M37 28v-8l5-1.5v7" stroke-width="2"/>'
        '<circle cx="35.5" cy="28.5" r="2.2" fill="var(--sym-p, #8E2B3A)"/>',
    ),
    # 22 Bayard Rustin: March Megaphone
    "21-bayard-rustin": (
        "Megafon des Marsches",
        '<path d="M10 20h9l16-8v24l-16-8h-9v-8Z" fill="var(--sym-p, #8E2B3A)"/>'
        '<rect x="13" y="28" width="5" height="9" rx="2" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M39 18c2 2 2 10 0 12" stroke="var(--sym-s, #1B4D4F)" stroke-width="2.4"/>',
    ),
    # 23 May Ayim: Poetry Book, Feather Quill & Songbird (Canva DAHeLcMoILg)
    "22-may-ayim": (
        "Poesiebuch, Feder & Vogel",
        '<path d="M7 26c5-2 11-1 17 3 6-4 12-5 17-3v13c-6-2-12-1-17 2-5-3-11-4-17-2V26Z" fill="var(--sym-s, #21475E)"/>'
        '<path d="M24 29v12" stroke="#FAF7F0" stroke-width="2"/>'
        '<path d="M36 9c-7 1-11 7-12 18 6-1 11-6 12-18Z" fill="var(--sym-p, #4A2B5B)"/>'
        '<circle cx="15" cy="16" r="5" fill="var(--sym-a, #E5A952)"/>'
        '<path d="M10 17l-4 1 3 2" fill="var(--sym-p, #4A2B5B)"/>'
        '<circle cx="13.5" cy="15" r="1.2" fill="var(--sym-ink, #1C1F33)" stroke="none"/>',
    ),
    # 24 Lewis Latimer: Carbon-Filament Lightbulb
    "23-lewis-latimer": (
        "Glühlampe mit Kohlefaden",
        '<path d="M24 9a11 11 0 0 0-6.5 19.9V33h13v-4.1A11 11 0 0 0 24 9Z" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M20 24c0-5 8-5 8 0" fill="none" stroke="#FAF7F0" stroke-width="2"/>'
        '<path d="M24 4v2.5M9 12l2 2M39 12l-2 2" stroke="var(--sym-p, #8E2B3A)" stroke-width="2.2"/>'
        '<rect x="18" y="33" width="12" height="4" rx="1.5" fill="var(--sym-s, #1B4D4F)"/>'
        '<rect x="19.5" y="37" width="9" height="4" rx="1.5" fill="var(--sym-p, #8E2B3A)"/>',
    ),
    # 25 Mary B. D. Kenner: Innovation Gear & Care Cross
    "24-mary-beatrice-davidson-kenner": (
        "Zahnrad & Fürsorge",
        '<circle cx="24" cy="24" r="13" fill="var(--sym-a, #D99B26)"/>'
        '<circle cx="24" cy="24" r="7" fill="#FAF7F0" stroke="var(--sym-s, #1B4D4F)" stroke-width="2.4"/>'
        '<path d="M24 20.5v7M20.5 24h7" stroke="var(--sym-p, #8E2B3A)" stroke-width="2.6"/>'
        '<path d="M24 7v4M24 37v4M7 24h4M37 24h4M12 12l3 3M33 33l3 3M36 12l-3 3M15 33l-3 3" stroke="var(--sym-p, #8E2B3A)" stroke-width="2.6"/>',
    ),
    # 26 Mark Dean: PC Processor Microchip
    "25-mark-dean": (
        "PC-Mikroprozessor",
        '<rect x="13" y="13" width="22" height="22" rx="4" fill="var(--sym-s, #1B4D4F)"/>'
        '<rect x="18.5" y="18.5" width="11" height="11" rx="2" fill="var(--sym-a, #D99B26)" stroke="var(--sym-p, #8E2B3A)" stroke-width="2.2"/>'
        '<path d="M18 7v6M24 7v6M30 7v6M18 35v6M24 35v6M30 35v6M7 18h6M7 24h6M7 30h6M35 18h6M35 24h6M35 30h6" stroke-width="2.2"/>',
    ),
    # 27 Carter G. Woodson: History Torch & Handle Band
    "carter-g-woodson": (
        "Fackel der Geschichte",
        '<path d="M24 7c5 5 6 10 2 14h-4c-4-4-3-9 2-14Z" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M17 21h14l-3 19h-8l-3-19Z" fill="var(--sym-p, #8E2B3A)"/>'
        '<rect x="16" y="21" width="16" height="4.5" rx="1.5" fill="var(--sym-s, #1B4D4F)"/>'
        '<rect x="19" y="36" width="10" height="4" rx="1.5" fill="var(--sym-s, #1B4D4F)"/>',
    ),
    # 28 Martin Luther King Jr.: Peace Dove & Olive Branch
    "martin-luther-king-jr": (
        "Friedenstaube",
        '<path d="M10 29c4-11 12-16 20-14 3 1 5 3 8 2-2 6-5 11-11 14-6 3-13 2-17-2Z" fill="#FAF7F0"/>'
        '<path d="M17 20c4-4 10-7 16-8-2 5-6 9-11 10" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M36 16c3-1 5 1 6 4" fill="none" stroke="var(--sym-s, #1B4D4F)" stroke-width="2.2"/>'
        '<circle cx="40.5" cy="18.5" r="1.8" fill="var(--sym-s, #1B4D4F)" stroke="none"/>'
        '<circle cx="31" cy="19" r="1.5" fill="var(--sym-ink, #1C1F33)" stroke="none"/>'
        '<path d="M8 35h32" stroke="var(--sym-p, #8E2B3A)" stroke-width="2.6"/>',
    ),
    # 29 Malcolm X: Iconic Browline Glasses & Star
    "malcolm-x": (
        "Brille & Klarblick",
        '<rect x="6" y="19" width="15" height="12" rx="3" fill="#FAF7F0"/>'
        '<rect x="27" y="19" width="15" height="12" rx="3" fill="#FAF7F0"/>'
        '<path d="M6 19.5h15v3H6zM27 19.5h15v3H27z" fill="var(--sym-p, #8E2B3A)" stroke="var(--sym-ink, #1C1F33)" stroke-width="1.8"/>'
        '<path d="M10 27.5l3-3M31 27.5l3-3" stroke="var(--sym-s, #1B4D4F)" stroke-width="2"/>'
        '<path d="M21 23h6" stroke-width="2.4"/>'
        '<path d="M24 8l1.6 3.6 3.6 1.2-3.6 1.2L24 17.6l-1.6-3.6-3.6-1.2 3.6-1.2L24 8Z" fill="var(--sym-a, #D99B26)" stroke-width="1.6"/>',
    ),
    # 30 Angela Davis: Scales of Justice
    "angela-davis": (
        "Waage der Gerechtigkeit",
        '<path d="M24 9v27M13 37h22M11 15h26" stroke-width="2.4"/>'
        '<path d="M11 15 6 26a5 5 0 0 0 10 0l-5-11Z" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M37 15 32 26a5 5 0 0 0 10 0l-5-11Z" fill="var(--sym-s, #1B4D4F)"/>'
        '<rect x="19" y="34.5" width="10" height="4.5" rx="2" fill="var(--sym-p, #8E2B3A)"/>',
    ),
    # 31 Audre Lorde: Literary Flame in Dish
    "audre-lorde": (
        "Flamme des Wortes",
        '<path d="M24 7c7.5 7.5 11 14 11 20a11 11 0 0 1-22 0c0-6 3.5-12.5 11-20Z" fill="var(--sym-p, #8E2B3A)"/>'
        '<path d="M24 18c3.5 3.8 4.8 7 4.8 10a4.8 4.8 0 0 1-9.6 0c0-3 1.3-6.2 4.8-10Z" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M11 36h26c-1 4-6 6-13 6s-12-2-13-6Z" fill="var(--sym-s, #1B4D4F)"/>',
    ),
    # 32 James Baldwin: Classic Typewriter
    "james-baldwin": (
        "Schreibmaschine",
        '<rect x="14" y="8" width="20" height="13" rx="2" fill="#FAF7F0"/>'
        '<rect x="8" y="19" width="32" height="4.5" rx="2" fill="var(--sym-p, #8E2B3A)"/>'
        '<rect x="7" y="23" width="34" height="16" rx="4" fill="var(--sym-s, #1B4D4F)"/>'
        '<path d="M18 12.5h12M18 16h8" stroke-width="2"/>'
        '<circle cx="15" cy="31" r="2" fill="var(--sym-a, #D99B26)" stroke="none"/>'
        '<circle cx="21" cy="31" r="2" fill="var(--sym-a, #D99B26)" stroke="none"/>'
        '<circle cx="27" cy="31" r="2" fill="var(--sym-a, #D99B26)" stroke="none"/>'
        '<circle cx="33" cy="31" r="2" fill="var(--sym-a, #D99B26)" stroke="none"/>',
    ),
    # 33 Toni Morrison: Nobel Gold Medallion
    "toni-morrison": (
        "Literatur-Nobelpreis-Medaille",
        '<path d="M17 28 12 41l12-5V28h-7Z" fill="var(--sym-p, #8E2B3A)"/>'
        '<path d="M31 28 36 41l-12-5V28h7Z" fill="var(--sym-s, #1B4D4F)"/>'
        '<circle cx="24" cy="20" r="11" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M24 13l2 4.5 5 .7-3.6 3.5.9 5-4.3-2.3-4.3 2.3.9-5L17 18.2l5-.7L24 13Z" fill="#FAF7F0"/>',
    ),
    # 34 Maya Angelou: Rising Bird in Flight
    "maya-angelou": (
        "Freier Vogel",
        '<path d="M8 29c5-9 12-13 17-9 4-6 10-8 15-5-4 5-7 10-12 13-5 4-13 5-20 1Z" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M18 22c3-5 7-9 12-11" stroke="var(--sym-p, #8E2B3A)" stroke-width="2.4"/>'
        '<path d="M8 29l4 6 6-3" fill="var(--sym-s, #1B4D4F)"/>'
        '<circle cx="33" cy="18" r="1.6" fill="var(--sym-ink, #1C1F33)" stroke="none"/>',
    ),
    # 35 Frederick Douglass: The North Star (8-ray)
    "frederick-douglass": (
        "The North Star",
        '<path d="M12 12l7.5 10L24 24l-2-4.5L12 12Z" fill="var(--sym-s, #1B4D4F)"/>'
        '<path d="M36 12l-10 7.5L24 24l4.5-2L36 12Z" fill="var(--sym-s, #1B4D4F)"/>'
        '<path d="M36 36l-7.5-10L24 24l2 4.5L36 36Z" fill="var(--sym-s, #1B4D4F)"/>'
        '<path d="M12 36l10-7.5L24 24l-4.5 2L12 36Z" fill="var(--sym-s, #1B4D4F)"/>'
        '<path d="M24 6l4.5 13.5L42 24l-13.5 4.5L24 42l-4.5-13.5L6 24l13.5-4.5L24 6Z" fill="var(--sym-a, #D99B26)"/>'
        '<circle cx="24" cy="24" r="4.5" fill="var(--sym-p, #8E2B3A)"/>',
    ),
    # 36 Sojourner Truth: Sunburst Shield of Truth
    "sojourner-truth": (
        "Schild der Wahrheit",
        '<path d="M24 7 38 13v11c0 9-6 14-14 17-8-3-14-8-14-17V13L24 7Z" fill="var(--sym-s, #1B4D4F)" stroke="var(--sym-p, #8E2B3A)" stroke-width="2.6"/>'
        '<path d="M24 14l2.2 5.2 5.3.6-4 3.6 1.1 5.4L24 26l-4.6 2.8 1.1-5.4-4-3.6 5.3-.6L24 14Z" fill="var(--sym-a, #D99B26)"/>',
    ),
    # 37 Ida B. Wells-Barnett: Press & Feather Quill (Canva DAHeB9joFoo — distinct from Angela Davis)
    "ida-b-wells": (
        "Presse & Feder der Wahrheit",
        '<rect x="7" y="12" width="24" height="27" rx="3" fill="#FAF7F0"/>'
        '<rect x="11" y="16" width="16" height="6" rx="1" fill="var(--sym-p, #8E2B3A)"/>'
        '<path d="M11 26h16M11 31h12M11 35h9" stroke="var(--sym-s, #1B4D4F)" stroke-width="2"/>'
        '<path d="M40 9c-9 2-15 10-17 24 8-2 15-9 17-24Z" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M23 33l12-16" stroke="#FAF7F0" stroke-width="2"/>',
    ),
    # 38 Fannie Lou Hamer: Voting Ballot Box
    "fannie-lou-hamer": (
        "Wahlurne",
        '<rect x="9" y="19" width="30" height="20" rx="3" fill="var(--sym-s, #1B4D4F)"/>'
        '<rect x="16" y="9" width="16" height="13" rx="2" fill="#FAF7F0"/>'
        '<path d="M20 15l3 3 5-5" stroke="var(--sym-p, #8E2B3A)" stroke-width="2.4"/>'
        '<rect x="13" y="21.5" width="22" height="3.2" rx="1.2" fill="var(--sym-ink, #1C1F33)" stroke="var(--sym-a, #D99B26)" stroke-width="1.4"/>',
    ),
    # 39 Shirley Chisholm: Capitol Dome & Pillars
    "shirley-chisholm": (
        "Kapitol-Kuppel",
        '<path d="M11 36h26M14 36V25h20v11" fill="#FAF7F0"/>'
        '<path d="M15 25a9 9 0 0 1 18 0Z" fill="var(--sym-p, #8E2B3A)"/>'
        '<path d="M18 25v11M24 25v11M30 25v11" stroke="var(--sym-s, #1B4D4F)" stroke-width="2.2"/>'
        '<path d="M11 36h26" stroke="var(--sym-s, #1B4D4F)" stroke-width="3"/>'
        '<path d="M24 10v6" stroke-width="2.4"/>'
        '<circle cx="24" cy="10" r="2.6" fill="var(--sym-a, #D99B26)"/>',
    ),
    # 40 John Lewis: Selma Bridge Arch
    "john-lewis": (
        "Brücke von Selma",
        '<path d="M6 34h36" stroke="var(--sym-s, #1B4D4F)" stroke-width="3.2"/>'
        '<path d="M9 34a15 15 0 0 1 30 0" fill="none" stroke="var(--sym-p, #8E2B3A)" stroke-width="3.2"/>'
        '<path d="M16 22v12M24 19v15M32 22v12" stroke="var(--sym-s, #1B4D4F)" stroke-width="2.2"/>'
        '<circle cx="24" cy="12" r="3.4" fill="var(--sym-a, #D99B26)"/>',
    ),
    # 41 Marsha P. Johnson: Flower Crown Blossom
    "marsha-p-johnson": (
        "Blüte der Befreiung",
        '<circle cx="24" cy="14" r="5.5" fill="var(--sym-p, #8E2B3A)"/>'
        '<circle cx="34" cy="22" r="5.5" fill="var(--sym-a, #D99B26)"/>'
        '<circle cx="30" cy="33" r="5.5" fill="var(--sym-s, #1B4D4F)"/>'
        '<circle cx="18" cy="33" r="5.5" fill="var(--sym-p, #8E2B3A)"/>'
        '<circle cx="14" cy="22" r="5.5" fill="var(--sym-a, #D99B26)"/>'
        '<circle cx="24" cy="24" r="5.5" fill="#FAF7F0"/>',
    ),
    # 42 Katherine Johnson: Orbital Trajectory & Planet (WCAG 1.4.11 Ink Halo)
    "katherine-johnson": (
        "Umlaufbahn & Raumfahrtmathematik",
        '<circle cx="24" cy="24" r="8.5" fill="var(--sym-s, #1B4D4F)"/>'
        '<ellipse cx="24" cy="24" rx="18" ry="7" transform="rotate(-28 24 24)" fill="none" stroke="var(--sym-ink, #1C1F33)" stroke-width="5"/>'
        '<ellipse cx="24" cy="24" rx="18" ry="7" transform="rotate(-28 24 24)" fill="none" stroke="var(--sym-a, #D99B26)" stroke-width="2.6"/>'
        '<circle cx="37" cy="16" r="4" fill="var(--sym-p, #8E2B3A)"/>',
    ),
    # 43 Dr. Mae Jemison: Space Shuttle & Stars
    "mae-jemison": (
        "Raumfähre & Sterne",
        '<path d="M24 7c5 6 7 13 7 22H17c0-9 2-16 7-22Z" fill="#FAF7F0"/>'
        '<path d="M17 23 8 33h9v-10ZM31 23l9 10h-9V23Z" fill="var(--sym-s, #1B4D4F)"/>'
        '<circle cx="24" cy="18" r="3" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M21 29l3 9 3-9h-6Z" fill="var(--sym-p, #8E2B3A)"/>',
    ),
    # 44 George Washington Carver: Botanical Sprout & Leaf
    "george-washington-carver": (
        "Botanik & Nachhaltigkeit",
        '<path d="M24 36V19" stroke-width="2.6"/>'
        '<path d="M24 24c-8 0-14-5-14-12 8 0 14 5 14 12Z" fill="var(--sym-s, #1B4D4F)"/>'
        '<path d="M24 20c8 0 14-5 14-12-8 0-14 5-14 12Z" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M14 35h20l-3 6H17l-3-6Z" fill="var(--sym-p, #8E2B3A)"/>',
    ),
    # 45 Dr. Charles R. Drew: Blood Donation Cross & Plasma (WCAG contrast fix 7.5:1+, DAHeB7PEsKs)
    "charles-r-drew": (
        "Blutspende-Kreuz & Plasma",
        '<path d="M18 7h12v11h11v12H30v11H18V30H7V18h11V7Z" fill="#FAF7F0"/>'
        '<path d="M20 9h8v11h11v8H28v11h-8V28H9v-8h11V9Z" stroke="var(--sym-s, #1E3A68)" stroke-width="2.2" fill="none"/>'
        '<path d="M24 14c4.5 5.4 6 8.5 6 11a6 6 0 0 1-12 0c0-2.5 1.5-5.6 6-11Z" fill="var(--sym-p, #8E2B3A)"/>'
        '<circle cx="22" cy="24" r="1.5" fill="var(--sym-a, #E5B543)" stroke="none"/>',
    ),
    # 46 Dr. Percy Lavon Julian: Organic Chemistry Benzene Ring
    "percy-lavon-julian": (
        "Organisch-chemische Struktur",
        '<polygon points="24,8 37,16 37,32 24,40 11,32 11,16" fill="var(--sym-a, #D99B26)"/>'
        '<circle cx="24" cy="24" r="7" fill="#FAF7F0"/>'
        '<circle cx="24" cy="8" r="2.8" fill="var(--sym-p, #8E2B3A)"/>'
        '<circle cx="37" cy="32" r="2.8" fill="var(--sym-s, #1B4D4F)"/>'
        '<circle cx="11" cy="32" r="2.8" fill="var(--sym-s, #1B4D4F)"/>',
    ),
    # 47 Frantz Fanon: Postcolonial Theory Book & Rising Sun
    "frantz-fanon": (
        "Postkoloniale Theorie",
        '<circle cx="24" cy="18" r="8" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M8 26h16v12H8V26Z" fill="var(--sym-p, #8E2B3A)"/>'
        '<path d="M24 26h16v12H24V26Z" fill="var(--sym-s, #1B4D4F)"/>'
        '<path d="M24 26v12" stroke="#FAF7F0" stroke-width="2"/>',
    ),
    # 48 Thomas Sankara: Star of Self-Determination
    "thomas-sankara": (
        "Stern der Selbstbestimmung",
        '<circle cx="24" cy="24" r="15" fill="var(--sym-s, #1B4D4F)" stroke="var(--sym-p, #8E2B3A)" stroke-width="2.6"/>'
        '<path d="M24 11l3.6 8.2 8.9.8-6.7 5.8 2 8.7L24 30l-7.8 4.5 2-8.7-6.7-5.8 8.9-.8L24 11Z" fill="var(--sym-a, #D99B26)"/>',
    ),
    # 49 Patrice Lumumba: Independence Sunburst
    "patrice-lumumba": (
        "Unabhängigkeits-Sonne",
        '<circle cx="24" cy="24" r="9" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M24 6v6M24 36v6M6 24h6M36 24h6" stroke="var(--sym-p, #8E2B3A)" stroke-width="2.8"/>'
        '<path d="M11 11l4.5 4.5M32.5 32.5 37 37M37 11l-4.5 4.5M15.5 32.5 11 37" stroke="var(--sym-s, #1B4D4F)" stroke-width="2.6"/>',
    ),
    # 50 Königin Nzinga: Royal Crown & Diplomatic Shield
    "queen-nzinga": (
        "Königliche Krone & Schild",
        '<path d="M24 9 37 14v11c0 8-5.5 13-13 16-7.5-3-13-8-13-16V14L24 9Z" fill="var(--sym-p, #8E2B3A)" stroke="var(--sym-s, #1B4D4F)" stroke-width="2.6"/>'
        '<path d="M16 27h16l1.5-8-4.5 3-5-5-5 5-4.5-3L16 27Z" fill="var(--sym-a, #D99B26)"/>'
        '<circle cx="24" cy="33" r="2.1" fill="var(--sym-s, #1B4D4F)" stroke="#FAF7F0" stroke-width="1.3"/>',
    ),
    # 51 Yaa Asantewaa: Ashanti Golden Stool
    "yaa-asantewaa": (
        "Goldener Stuhl der Aschanti",
        '<path d="M9 14c8 4 22 4 30 0l-2 7c-8 3-18 3-26 0l-2-7Z" fill="var(--sym-a, #D99B26)"/>'
        '<rect x="19" y="21" width="10" height="12" fill="var(--sym-p, #8E2B3A)"/>'
        '<rect x="11" y="33" width="26" height="6" rx="2" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M15 36h18" stroke="var(--sym-s, #1B4D4F)" stroke-width="2.2"/>',
    ),
    # 52 Mary Seacole: Healing Cross & Herb Leaf
    "mary-seacole": (
        "Heilkunde & Fürsorge",
        '<circle cx="24" cy="24" r="15" fill="#FAF7F0" stroke="var(--sym-s, #1B4D4F)" stroke-width="2.5"/>'
        '<path d="M20 13h8v7h7v8h-7v7h-8v-7h-7v-8h7v-7Z" fill="var(--sym-p, #8E2B3A)"/>'
        '<circle cx="24" cy="24" r="2.4" fill="var(--sym-a, #D99B26)" stroke="none"/>',
    ),
    # 53 Nina Simone: Piano Keys & Eighth Note
    "nina-simone": (
        "Klaviertasten & Musik",
        '<rect x="8" y="13" width="32" height="22" rx="3" fill="#FAF7F0"/>'
        '<rect x="8" y="13" width="32" height="4" rx="2" fill="var(--sym-s, #1B4D4F)"/>'
        '<rect x="14" y="13" width="5" height="13" fill="var(--sym-ink, #1C1F33)"/>'
        '<rect x="22" y="13" width="5" height="13" fill="var(--sym-ink, #1C1F33)"/>'
        '<rect x="30" y="13" width="5" height="13" fill="var(--sym-ink, #1C1F33)"/>'
        '<circle cx="34" cy="34" r="4.8" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M38.5 34V22l4 2.5" fill="none" stroke="var(--sym-p, #8E2B3A)" stroke-width="2.6"/>',
    ),
    # 54 Miriam Makeba: Vintage Stage Microphone & Sun
    "miriam-makeba": (
        "Bühnenmikrofon & Weltmusik",
        '<circle cx="24" cy="17" r="9" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M16 17h16M24 8v18" stroke="var(--sym-ink, #1C1F33)" stroke-width="2"/>'
        '<path d="M19 26h10l-2 13h-6l-2-13Z" fill="var(--sym-p, #8E2B3A)"/>'
        '<rect x="18" y="37" width="12" height="4" rx="1.5" fill="var(--sym-s, #1B4D4F)"/>',
    ),
    # 55 Anton Wilhelm Amo: University Scroll & Wax Seal
    "anton-wilhelm-amo": (
        "Philosophie-Schriftrolle",
        '<rect x="11" y="10" width="26" height="28" rx="4" fill="#FAF7F0"/>'
        '<rect x="8" y="10" width="32" height="6" rx="3" fill="var(--sym-a, #D99B26)"/>'
        '<rect x="8" y="32" width="32" height="6" rx="3" fill="var(--sym-a, #D99B26)"/>'
        '<path d="M16 21h14M16 26h9" stroke="var(--sym-s, #1B4D4F)" stroke-width="2.2"/>'
        '<circle cx="31" cy="27" r="4" fill="var(--sym-p, #8E2B3A)"/>',
    ),
    # 56 Fasia Jansen: Acoustic Peace Guitar
    "fasia-jansen": (
        "Friedensgitarre",
        '<circle cx="17" cy="31" r="9" fill="var(--sym-a, #D99B26)"/>'
        '<circle cx="24" cy="24" r="5.5" fill="var(--sym-a, #D99B26)"/>'
        '<circle cx="17" cy="31" r="3" fill="var(--sym-p, #8E2B3A)"/>'
        '<path d="M27.5 20.5 37 11" stroke-width="2.6"/>'
        '<rect x="35" y="7" width="6" height="6" rx="1.5" transform="rotate(45 38 10)" fill="var(--sym-s, #1B4D4F)"/>',
    ),
}

# 4 Embleme für Ereignis-Kategorien (50 Historische Momente)
EVENT_CATEGORY_EMBLEMS: dict[str, tuple[str, str]] = {
    "widerstand": (
        "Widerstand & Befreiung",
        '<path d="M18 19l-5 5a5 5 0 0 0 7 7l3-3M30 29l5-5a5 5 0 0 0-7-7l-3 3" stroke-width="3"/>'
        '<path d="M24 7v6M11 12l4 4M37 12l-4 4" stroke="var(--sym-a, #E6B83C)" stroke-width="2.6"/>'
        '<circle cx="24" cy="24" r="4.5" fill="var(--sym-p, #8F2D36)"/>',
    ),
    "buergerrechte": (
        "Bürgerrechte & Gesetzgebung",
        '<rect x="10" y="9" width="28" height="30" rx="4" fill="#FAF7F0"/>'
        '<path d="M16 17h16M16 23h16M16 29h10" stroke="var(--sym-p, #1E466E)" stroke-width="2.2"/>'
        '<circle cx="33" cy="31" r="6" fill="var(--sym-a, #E5B742)"/>'
        '<path d="M30.5 31l1.8 1.8 3.6-3.6" stroke="var(--sym-ink, #1C1F33)" stroke-width="2"/>',
    ),
    "kultur": (
        "Kultur, Wissen & Identität",
        '<path d="M7 14c6-2 12-1 17 3 5-4 11-5 17-3v21c-6-2-12-1-17 3-5-4-11-5-17-3V14Z" fill="var(--sym-p, #5B2C6F)"/>'
        '<path d="M24 17v21" stroke="#FAF7F0" stroke-width="2"/>'
        '<path d="M24 8l2 4 4 1-3 3 .7 4L24 18l-3.7 2 .7-4-3-3 4-1 2-4Z" fill="var(--sym-a, #E8B23B)"/>',
    ),
    "solidaritaet": (
        "Globale Solidarität",
        '<circle cx="24" cy="24" r="15" fill="var(--sym-p, #1E563B)"/>'
        '<ellipse cx="24" cy="24" rx="7" ry="15" fill="none" stroke="#FAF7F0" stroke-width="2"/>'
        '<path d="M9 24h30" stroke="#FAF7F0" stroke-width="2"/>'
        '<circle cx="24" cy="24" r="4.5" fill="var(--sym-a, #E8AE33)"/>',
    ),
}

# 4 Embleme für Gedenk-Kategorien (30 Mahnmale & Gedenken — inspiriert von Canva DAHeB74YcF8)
MEMORIAL_CATEGORY_EMBLEMS: dict[str, tuple[str, str]] = {
    "versklavung": (
        "Offenes Buch & Olivenzweig",
        '<path d="M7 17c6-2 12-1 17 3 5-4 11-5 17-3v19c-6-2-12-1-17 3-5-4-11-5-17-3V17Z" fill="#FAF7F0"/>'
        '<path d="M24 20v19" stroke="var(--sym-p, #3A204B)" stroke-width="2"/>'
        '<path d="M13 28c6-10 14-14 23-16" fill="none" stroke="var(--sym-s, #2C4461)" stroke-width="2.2"/>'
        '<circle cx="24" cy="18" r="2.6" fill="var(--sym-a, #D4A43C)"/>'
        '<circle cx="30" cy="14" r="2.4" fill="var(--sym-a, #D4A43C)"/>',
    ),
    "kolonialismus": (
        "Archiv-Kompass der Erinnerung",
        '<circle cx="24" cy="24" r="15" fill="#FAF7F0"/>'
        '<polygon points="24,11 28,24 24,37 20,24" fill="var(--sym-p, #4A2530)"/>'
        '<polygon points="11,24 24,20 37,24 24,28" fill="var(--sym-a, #D9A84E)"/>'
        '<circle cx="24" cy="24" r="3" fill="#FAF7F0"/>',
    ),
    "rassismus": (
        "Ewiges Licht des Gedenkens",
        '<path d="M11 39h26M14 39V23a10 10 0 0 1 20 0v16" fill="var(--sym-p, #2C2E4F)"/>'
        '<path d="M24 14c4 4.5 5 7.5 5 10a5 5 0 0 1-10 0c0-2.5 1-5.5 5-10Z" fill="var(--sym-a, #E0B24C)"/>',
    ),
    "aufarbeitung": (
        "Brücke des Erinnerns",
        '<path d="M6 34h36" stroke-width="2.6"/>'
        '<path d="M9 34a15 15 0 0 1 30 0" fill="none" stroke="var(--sym-p, #1F424A)" stroke-width="3.2"/>'
        '<path d="M16 23v11M24 19v15M32 23v11" stroke="#FAF7F0" stroke-width="2"/>'
        '<circle cx="24" cy="12" r="3.6" fill="var(--sym-a, #E2B548)"/>',
    ),
}

# 7 Touren-Embleme (für render_tours_page & interaktive Touren)
TOUR_EMBLEMS: dict[str, tuple[str, str]] = {
    "tour-alltagserfindungen": (
        "Alltagserfindungen",
        '<circle cx="24" cy="24" r="12" fill="var(--sym-p, #1E5650)"/>'
        '<path d="M24 7v5M24 36v5M7 24h5M36 24h5M12 12l4 4M32 32l4 4M36 12l-4 4M16 32l-4 4" stroke-width="2.5"/>'
        '<circle cx="24" cy="24" r="5" fill="var(--sym-a, #E5B543)"/>',
    ),
    "tour-starke-frauen": (
        "Starke Frauen",
        '<path d="M24 8l4 10 11 1-8.5 7 2.5 11L24 31l-9 6 2.5-11L9 19l11-1 4-10Z" fill="var(--sym-a, #E5A93B)"/>'
        '<circle cx="24" cy="24" r="4.5" fill="var(--sym-p, #8F2D36)"/>',
    ),
    "tour-dach-geschichte": (
        "Wien & DACH",
        '<path d="M14 39V22l5-13 5 13v17Z" fill="var(--sym-p, #1E3A68)"/>'
        '<path d="M26 39V25h12v14M25 25h14M28 29v10M32 29v10M36 29v10" fill="var(--sym-a, #E5A93B)"/>',
    ),
    "tour-globale-freiheit": (
        "Globale Freiheit",
        '<circle cx="24" cy="24" r="15" fill="var(--sym-p, #7A5210)"/>'
        '<path d="M24 11l3 9 9 4-9 4-3 9-3-9-9-4 9-4 3-9Z" fill="var(--sym-a, #E8B23B)"/>',
    ),
    "tour-weg-zur-gleichberechtigung": (
        "Gleichberechtigung USA",
        '<path d="M7 35h34" stroke-width="2.6"/>'
        '<path d="M10 35a14 14 0 0 1 28 0" fill="none" stroke="var(--sym-p, #4E2F63)" stroke-width="3.2"/>'
        '<circle cx="24" cy="13" r="4" fill="var(--sym-a, #E9A7B5)"/>',
    ),
    "tour-stimmen-klaenge-worte": (
        "Musik & Literatur",
        '<circle cx="17" cy="31" r="7" fill="var(--sym-a, #F0936C)"/>'
        '<path d="M24 31V11l14-3v18" stroke-width="2.6"/>'
        '<circle cx="33" cy="27" r="5" fill="var(--sym-p, #2D2833)"/>',
    ),
    "tour-forschen-heilen-erfinden": (
        "Forschen & Heilen",
        '<path d="M19 9h10v7l9 16a5 5 0 0 1-4.3 7.5H14.3A5 5 0 0 1 10 32l9-16V9Z" fill="#FAF7F0"/>'
        '<path d="M13 28h22l3 4a5 5 0 0 1-4.3 7.5H14.3A5 5 0 0 1 10 32l3-4Z" fill="var(--sym-p, #1A5872)"/>'
        '<circle cx="24" cy="33" r="2.8" fill="var(--sym-a, #A9CB80)" stroke="none"/>',
    ),
}

_DEFAULT_SYMBOL = (
    "Ausstellungssymbol",
    '<circle cx="24" cy="24" r="14" fill="var(--sym-a, #D99B26)"/>'
    '<path d="M24 12l3 9 9 3-9 3-3 9-3-9-9-3 9-3 3-9Z" fill="#FAF7F0"/>',
)


def get_person_symbol_meta(slug: str) -> tuple[str, str]:
    """Gibt (deutsches Kurz-Label, SVG-Body) für eine Persönlichkeit zurück."""
    return PERSON_SYMBOL_BODIES.get(slug, _DEFAULT_SYMBOL)


def get_person_symbol_svg(slug: str, cls: str = "poster-sym", decorative: bool = False) -> str:
    label, body = get_person_symbol_meta(slug)
    return _wrap(body, cls=cls, label=label, decorative=decorative)


def get_event_emblem_meta(cat_id: str) -> tuple[str, str]:
    return EVENT_CATEGORY_EMBLEMS.get(cat_id, _DEFAULT_SYMBOL)


def get_event_emblem_svg(cat_id: str, cls: str = "poster-emblem", decorative: bool = False) -> str:
    label, body = get_event_emblem_meta(cat_id)
    return _wrap(body, cls=cls, label=label, decorative=decorative)


def get_memorial_emblem_meta(cat_id: str) -> tuple[str, str]:
    return MEMORIAL_CATEGORY_EMBLEMS.get(cat_id, _DEFAULT_SYMBOL)


def get_memorial_emblem_svg(cat_id: str, cls: str = "poster-emblem", decorative: bool = False) -> str:
    label, body = get_memorial_emblem_meta(cat_id)
    return _wrap(body, cls=cls, label=label, decorative=decorative)


def get_tour_emblem_meta(tour_id: str) -> tuple[str, str]:
    return TOUR_EMBLEMS.get(tour_id, _DEFAULT_SYMBOL)


def get_tour_emblem_svg(tour_id: str, cls: str = "poster-emblem", decorative: bool = False) -> str:
    label, body = get_tour_emblem_meta(tour_id)
    return _wrap(body, cls=cls, label=label, decorative=decorative)


# Unified Canva-Poster-Style UI Icons (bold Kon-Iro outline + warm Washi fills)
POSTER_UI_ICONS: dict[str, str] = {
    "globe": _wrap(
        '<circle cx="24" cy="24" r="15" fill="#1B4D4F"/>'
        '<ellipse cx="24" cy="24" rx="7" ry="15" fill="none" stroke="#FAF7F0" stroke-width="2"/>'
        '<path d="M9.5 24h29" stroke="#FAF7F0" stroke-width="2"/>'
        '<circle cx="33" cy="15" r="3.2" fill="#D99B26"/>',
        cls="poster-ui-icon",
        decorative=True,
    ),
    "clock": _wrap(
        '<circle cx="24" cy="24" r="15" fill="#D99B26"/>'
        '<circle cx="24" cy="24" r="10.5" fill="#FAF7F0"/>'
        '<path d="M24 16v8l5.5 3.5" stroke="#8E2B3A" stroke-width="2.6"/>',
        cls="poster-ui-icon",
        decorative=True,
    ),
    "routes": _wrap(
        '<circle cx="13" cy="14" r="4.5" fill="#8E2B3A"/>'
        '<circle cx="35" cy="24" r="4.5" fill="#D99B26"/>'
        '<circle cx="15" cy="35" r="4.5" fill="#1B4D4F"/>'
        '<path d="M17.5 16 30.5 22M30.5 26 19.5 33" stroke-width="2.4"/>',
        cls="poster-ui-icon",
        decorative=True,
    ),
    "quiz": _wrap(
        '<rect x="9" y="9" width="30" height="30" rx="7" fill="#D99B26"/>'
        '<path d="M17 24.5 22 29.5 32 18.5" stroke="#FAF7F0" stroke-width="3.2"/>',
        cls="poster-ui-icon",
        decorative=True,
    ),
    "people": _wrap(
        '<circle cx="24" cy="17" r="7" fill="#8E2B3A"/>'
        '<path d="M11 38a13 13 0 0 1 26 0Z" fill="#D99B26"/>',
        cls="poster-ui-icon",
        decorative=True,
    ),
    "events": _wrap(
        '<path d="M24 7l4.5 12.5L41 24l-12.5 4.5L24 41l-4.5-12.5L7 24l12.5-4.5L24 7Z" fill="#1B4D4F"/>'
        '<circle cx="24" cy="24" r="4" fill="#D99B26"/>',
        cls="poster-ui-icon",
        decorative=True,
    ),
    "memorials": _wrap(
        '<path d="M10 38h28M14 38V22a10 10 0 0 1 20 0v16" fill="#FAF7F0"/>'
        '<path d="M24 18c3 3.5 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4.5 4-8Z" fill="#D99B26"/>',
        cls="poster-ui-icon",
        decorative=True,
    ),
    "podcasts": _wrap(
        '<rect x="18" y="8" width="12" height="19" rx="6" fill="#7A2444"/>'
        '<path d="M12 22a12 12 0 0 0 24 0" fill="none" stroke-width="2.5"/>'
        '<path d="M24 34v6M17 40h14" stroke-width="2.5"/>'
        '<circle cx="24" cy="17" r="2.2" fill="#D99B26" stroke="none"/>',
        cls="poster-ui-icon",
        decorative=True,
    ),
    "share": _wrap(
        '<circle cx="34" cy="12" r="4.5" fill="#D99B26"/>'
        '<circle cx="13" cy="24" r="4.5" fill="#8E2B3A"/>'
        '<circle cx="34" cy="36" r="4.5" fill="#1B4D4F"/>'
        '<path d="m17 21.8 13-7.6M17 26.2l13 7.6" stroke-width="2.4"/>',
        cls="poster-ui-icon",
        decorative=True,
    ),
    "expand": _wrap(
        '<circle cx="21" cy="21" r="11" fill="#FAF7F0"/>'
        '<path d="m38 38-9-9M21 16v10M16 21h10" stroke="#8E2B3A" stroke-width="2.8"/>',
        cls="poster-ui-icon",
        decorative=True,
    ),
    "search": _wrap(
        '<circle cx="21" cy="21" r="11" fill="#FAF7F0"/>'
        '<path d="m38 38-9-9" stroke-width="3"/>',
        cls="poster-ui-icon",
        decorative=True,
    ),
    "play": _wrap(
        '<circle cx="24" cy="24" r="15" fill="#1C1F33"/>'
        '<polygon points="20,16 33,24 20,32" fill="#D99B26" stroke="none"/>',
        cls="poster-ui-icon",
        decorative=True,
    ),
    "dice": _wrap(
        '<rect x="9" y="9" width="30" height="30" rx="7" fill="#FAF7F0"/>'
        '<circle cx="17.5" cy="17.5" r="2.6" fill="#8E2B3A" stroke="none"/>'
        '<circle cx="30.5" cy="17.5" r="2.6" fill="#1C1F33" stroke="none"/>'
        '<circle cx="24" cy="24" r="2.6" fill="#D99B26" stroke="none"/>'
        '<circle cx="17.5" cy="30.5" r="2.6" fill="#1C1F33" stroke="none"/>'
        '<circle cx="30.5" cy="30.5" r="2.6" fill="#1B4D4F" stroke="none"/>',
        cls="poster-ui-icon",
        decorative=True,
    ),
    "sound_off": _wrap(
        '<path d="M10 19h8l9-8v26l-9-8h-8V19Z" fill="#FAF7F0"/>'
        '<path d="M32 19l9 10M41 19l-9 10" stroke="#8E2B3A" stroke-width="2.8"/>',
        cls="poster-ui-icon",
        decorative=True,
    ),
    "sound_on": _wrap(
        '<path d="M10 19h8l9-8v26l-9-8h-8V19Z" fill="#D99B26"/>'
        '<path d="M33 18c3 3.5 3 8.5 0 12M38 13c5.5 6 5.5 16 0 22" stroke="#1B4D4F" stroke-width="2.5"/>',
        cls="poster-ui-icon",
        decorative=True,
    ),
    "print": _wrap(
        '<rect x="14" y="8" width="20" height="10" rx="2" fill="#FAF7F0"/>'
        '<rect x="8" y="18" width="32" height="14" rx="4" fill="#1B4D4F"/>'
        '<rect x="14" y="28" width="20" height="12" rx="2" fill="#FAF7F0"/>'
        '<circle cx="33" cy="24" r="2" fill="#D99B26" stroke="none"/>',
        cls="poster-ui-icon",
        decorative=True,
    ),
}
