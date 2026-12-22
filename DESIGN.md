# DESIGN.md — PeriBHM Black History Month Ausstellung (Google Stitch Washi Editorial Museum)

> Synthesized via Google Stitch (`projects/8062522024313333410`, `GEMINI_3_8_FLASH`) + Günther Design Studio (`GUENTHER`, `SOPHIE`, `LUKAS`, `ELENA`, `MARCO`) under `/god`.

## Preserved Invariants
- **Japanese Wada-Sanzō Washi Palette:** Torinoko Paper `#FAF7F0`, Gallery White `#FFFFFF`, Warm Linen `#F4EFE4`, Kon-Iro Deep Indigo `#1C1F33`, Enji-Iro Crimson `#8E2B3A`, Tetsu-Nando Deep Teal `#1B4D4F`, Yamabuki Gold `#D99B26`, plus all 56 individual person accent palettes (`--p-primary`, `--p-secondary`, `--p-accent`).
- **Exhibition Concept & Person Symbols:** All 56 person symbols, 56 personalities, 50 historical moments, 30 memorials, 44 contemporary voices (`/jetztzeit/`), 17 podcasts & 7 DACH collectives (`/podcasts/`), 7 themed tours, 3D relief world map, 100-question quiz app, and v5 3-stripe animated menu drawer.
- **Hard Guardrails:** Zero overline kickers above H1, zero read-aloud/audio buttons, zero Marcel mascot, strictly FSK 0, strict CYBORG CSP (`default-src 'self'`), SHA-384 SRI, SHA-256 integrity manifest.

## Stitch Ground-Up Visual Architecture
## Brand & Style

This design system establishes a Japanese Washi Modern editorial museum aesthetic tailored for the **Black History Month Ausstellung (PeriBHM)** in German. The interface is designed for museum visitors, cultural researchers, and community members seeking an immersive, dignified, and contemplative digital exhibition experience.

The emotional response is one of quiet reverence, intellectual curiosity, and tactile warmth. Rather than relying on heavy digital ornamentation, the aesthetic draws from physical gallery spaces and handmade *washi* paper:

- **Minimalism & Editorial Restraint:** Generous museum whitespace allows historical narratives, photography, and German editorial copy to breathe without visual clutter.
- **Tactile Paper-Like Materiality:** Surfaces are layered like fine archival paper, using subtle tonal shifts and crisp architectural hairline borders to define space.
- **Precision & Craft:** Ultra-crisp geometric line icons and structured typographic hierarchies balance the organic warmth of the paper palette with modern, museum-grade clarity.

## Layout & Spacing

The layout follows a **12-column fluid grid** constrained within a generous editorial container (`max-width: 1440px`) to preserve museum-like breathing room on wide displays.

- **Desktop (`>= 1024px`):** 12 columns with `24px` (`1.5rem`) gutters and `32px` (`2rem`) outer margins. Major exhibition sections are separated by `space-xl` (`64px`) or multiples thereof.
- **Tablet (`768px` – `1023px`):** 8 columns with `24px` gutters. Multi-column editorial spreads reflow into 2-column or asymmetric 3/5 splits.
- **Mobile (`< 768px`):** 4 columns with `16px` gutters and `20px` outer margins. Content stacks vertically with `space-lg` (`32px`) between distinct exhibition blocks.

## Elevation & Depth

Depth is achieved through **tonal layering**, **architectural hairline borders**, and **subtle paper-like ambient shadows** rather than heavy drop shadows.

- **Tonal Layers:** Hierarchy begins with the Washi paper canvas (`#FAF7F0`), steps into Warm Linen (`#F4EFE4`) for recessed or grouped content, and rises to Gallery White (`#FFFFFF`) for primary cards and interactive surfaces.
- **Architectural Hairlines:** `1px` solid borders in Kon-Iro (`#1C1F33` at `12%` opacity) define structural grids, table rows, and card edges with crisp precision.
- **Paper-Like Shadows:** Elevated cards and floating elements use a diffused, low-opacity ambient shadow tinted with Kon-Iro (`0 4px 20px rgba(28, 31, 51, 0.05)`), evoking a sheet of heavy archival paper resting slightly above the surface.

## Components

All components combine tactile modern interactivity with architectural restraint, paired with **ultra-crisp geometric line icons** (`1.5px` stroke weight, Kon-Iro `#1C1F33` or inherited text color).

- **Buttons:** Tactile modern buttons with `0.25rem` radius and `label-lg` typography.
  - *Primary:* Solid Enji-Iro (`#8E2B3A`) fill with Gallery White (`#FFFFFF`) text and a subtle press-down transition.
  - *Secondary:* Transparent fill with a `1px` Kon-Iro (`#1C1F33`) hairline border, transitioning to Warm Linen (`#F4EFE4`) on hover.
  - *Tertiary / Ghost:* Text-only in Tetsu-Nando (`#1B4D4F`) with a crisp underline on hover.
- **Cards:** Gallery White (`#FFFFFF`) surfaces with `0.5rem` radius, `1px` Kon-Iro (`12%` opacity) hairline border, and subtle paper-like elevation.
- **Chips & Tags:** Compact `0.25rem` radius pills in Warm Linen (`#F4EFE4`) with Kon-Iro text for categories, or Yamabuki (`#D99B26` at `15%` opacity) with dark Kon-Iro text for curatorial highlights and exhibition dates.
- **Lists & Exhibition Timelines:** Clean vertical stacks separated by `1px` Kon-Iro hairline dividers, using generous `space-md` vertical padding and `Noto Serif` titles paired with `DM Sans` metadata.
- **Input Fields:** Gallery White (`#FFFFFF`) backgrounds with `1px` Kon-Iro (`20%` opacity) borders, `0.25rem` radius, and a crisp Tetsu-Nando (`#1B4D4F`) focus ring.
- **Checkboxes & Radio Buttons:** `1.5px` geometric outlines in Kon-Iro (`#1C1F33`), filling with Enji-Iro (`#8E2B3A`) when selected.

## Typography System (Zero-External-Font CSP-Safe Stack)
- **Editorial Display / Headings:** `"Iowan Old Style", "Palatino Linotype", "Book Antiqua", Palatino, Georgia, "Noto Serif", serif` — crisp optical negative tracking (`-0.025em`) for monumental museum headings, portrait titles, and pull-quotes.
- **UI / Body / Labels:** `"DM Sans", "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif` — clean geometric legibility, `tabular-nums` on all KPI counters and dates.

## Geometry, Borders & Elevation (`ROUND_FOUR`)
- **Buttons, Inputs, Chips:** `4px` (`0.25rem`) crisp architectural corners (replacing legacy full-pill borders).
- **Gallery Cards, Hero Panels, Story Blocks:** `8px` (`0.5rem`) corners with `1px solid rgba(28, 31, 51, 0.12)` hairlines and subtle paper-like ambient shadow `0 4px 20px rgba(28, 31, 51, 0.05)`.
- **KPI Bento Cards:** `8px` white cards with `3px` colored top accent rule, `36×36px` Warm Linen icon badge, delicate `→` affordance, and large serif tabular metric.
- **Person Detail Story Cards:** Calm Gallery White architectural surfaces with `1px` Kon-Iro hairline, subtle tinted `36×36px` geometric icon tile (`LEBEN`, `AUSSERGEWÖHNLICHE LEISTUNG`, `WUSSTEST DU?`), and generous museum reading rhythm.
- **Bespoke 1.5px Geometric SVG Icon System:** Unified inline SVG icons (`stroke-width: 1.5`, `stroke-linecap: round`, `stroke-linejoin: round`) for header crest, menu, share, globe, clock, routes, quiz, calendar, scales, life/book, award/star, lightbulb, expand/fullscreen, and chevron affordances.
