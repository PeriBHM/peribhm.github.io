#!/usr/bin/env python3
"""Generate the 30 missing person QR poster tiles into qr/erweitert/<slug>.png.

Preserves the 26 original qr/*.png and 5 qr/spezial/*.png files untouched.
Matches the 640x770 RGBA Canva-Poster tile geometry of qr/rosa-parks.png using
the elevated Washi/Torinoko (#FAF7F0) & Kon-Iro (#1C1F33) tokens and each
person's palette primary/accent colors.
"""
from __future__ import annotations

import os
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont
import qrcode

REPO_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REPO_DIR / "scripts"))

import build_bhm_v3 as bhm  # noqa: E402

BASE_URL = "https://peribhm.github.io"
CANVAS_W = 640
CANVAS_H = 770
SUPERSAMPLE = 4

TORINOKO = (250, 247, 240, 255)  # #FAF7F0
KON_IRO = (28, 31, 51, 255)      # #1C1F33

CARD_BOX = (6, 6, 633, 763)
CARD_RADIUS = 32
BORDER_WIDTH = 12

BAR_BOX = (130, 614, 510, 624)
BAR_RADIUS = 5

PILL_BOX = (72, 646, 568, 726)
PILL_RADIUS = 40
PILL_TEXT = "MEHR INFOS"

FONT_CANDIDATES = (
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
)


def hex_to_rgba(hex_color: str, alpha: int = 255) -> tuple[int, int, int, int]:
    h = hex_color.strip().lstrip("#")
    if len(h) == 3:
        h = "".join(ch * 2 for ch in h)
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), alpha)


def load_bold_font(size: int) -> ImageFont.FreeTypeFont:
    for path in FONT_CANDIDATES:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    raise FileNotFoundError(f"No bold TTF font found in {FONT_CANDIDATES}")


def is_finder_eye(r: int, c: int, n: int) -> bool:
    """Return True if (r, c) lies in the inner 3x3 square of one of the 3 finder patterns."""
    # Top-left: rows 2..4, cols 2..4
    if 2 <= r <= 4 and 2 <= c <= 4:
        return True
    # Top-right: rows 2..4, cols (n-5)..(n-3)
    if 2 <= r <= 4 and (n - 5) <= c <= (n - 3):
        return True
    # Bottom-left: rows (n-5)..(n-3), cols 2..4
    if (n - 5) <= r <= (n - 3) and 2 <= c <= 4:
        return True
    return False


def build_qr_tile(url: str, primary_hex: str, accent_hex: str) -> Image.Image:
    primary = hex_to_rgba(primary_hex)
    accent = hex_to_rgba(accent_hex)

    # Draw smooth anti-aliased rounded frame, accent bar, and bottom pill via supersampling.
    ss_w, ss_h = CANVAS_W * SUPERSAMPLE, CANVAS_H * SUPERSAMPLE
    base_ss = Image.new("RGBA", (ss_w, ss_h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(base_ss)

    s = SUPERSAMPLE
    draw.rounded_rectangle(
        (CARD_BOX[0] * s, CARD_BOX[1] * s, CARD_BOX[2] * s, CARD_BOX[3] * s),
        radius=CARD_RADIUS * s,
        fill=TORINOKO,
        outline=primary,
        width=BORDER_WIDTH * s,
    )
    draw.rounded_rectangle(
        (BAR_BOX[0] * s, BAR_BOX[1] * s, BAR_BOX[2] * s, BAR_BOX[3] * s),
        radius=BAR_RADIUS * s,
        fill=accent,
    )
    draw.rounded_rectangle(
        (PILL_BOX[0] * s, PILL_BOX[1] * s, PILL_BOX[2] * s, PILL_BOX[3] * s),
        radius=PILL_RADIUS * s,
        fill=primary,
    )

    font = load_bold_font(38 * s)
    cx = ((PILL_BOX[0] + PILL_BOX[2]) * s) // 2
    cy = ((PILL_BOX[1] + PILL_BOX[3]) * s) // 2
    draw.text((cx, cy), PILL_TEXT, font=font, fill=TORINOKO, anchor="mm")

    tile = base_ss.resize((CANVAS_W, CANVAS_H), Image.Resampling.LANCZOS)

    # Render crisp pixel-aligned QR matrix (no anti-aliasing) with high ECC.
    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=1,
        border=0,
    )
    qr.add_data(url)
    qr.make(fit=True)
    matrix = qr.get_matrix()
    n = len(matrix)

    # Keep >= 4-module ISO 18004 quiet zone inside the inner border (x=18..621, y=18..613).
    max_qr_px = 492
    mod_px = max_qr_px // n
    qr_px = mod_px * n
    # Verify quiet zone on all four sides against inner border / divider bar.
    x0 = (CANVAS_W - qr_px) // 2
    y0 = 314 - (qr_px // 2)
    qz_left = x0 - (CARD_BOX[0] + BORDER_WIDTH)
    qz_top = y0 - (CARD_BOX[1] + BORDER_WIDTH)
    qz_bottom = BAR_BOX[1] - (y0 + qr_px)
    min_qz = min(qz_left, qz_top, qz_bottom)
    if min_qz < 4 * mod_px:
        mod_px = max(1, mod_px - 1)
        qr_px = mod_px * n
        x0 = (CANVAS_W - qr_px) // 2
        y0 = 314 - (qr_px // 2)
        qz_left = x0 - (CARD_BOX[0] + BORDER_WIDTH)
        qz_top = y0 - (CARD_BOX[1] + BORDER_WIDTH)
        qz_bottom = BAR_BOX[1] - (y0 + qr_px)
        min_qz = min(qz_left, qz_top, qz_bottom)
        if min_qz < 4 * mod_px:
            raise ValueError(f"Quiet zone too small for {url}: {min_qz}px < {4 * mod_px}px")

    qr_draw = ImageDraw.Draw(tile)
    for r, row in enumerate(matrix):
        ry0 = y0 + r * mod_px
        ry1 = ry0 + mod_px - 1
        for c, val in enumerate(row):
            if not val:
                continue
            cx0 = x0 + c * mod_px
            cx1 = cx0 + mod_px - 1
            color = primary if is_finder_eye(r, c, n) else KON_IRO
            qr_draw.rectangle((cx0, ry0, cx1, ry1), fill=color)

    return tile


def main() -> int:
    qr_dir = REPO_DIR / "qr"
    ext_dir = qr_dir / "erweitert"
    spec_dir = qr_dir / "spezial"

    orig_files = sorted(p for p in qr_dir.glob("*.png") if p.is_file())
    spec_files = sorted(p for p in spec_dir.glob("*.png") if p.is_file())
    if len(orig_files) != 26:
        raise RuntimeError(f"Expected 26 original qr/*.png files, found {len(orig_files)}")
    if len(spec_files) != 5:
        raise RuntimeError(f"Expected 5 qr/spezial/*.png files, found {len(spec_files)}")

    orig_slugs = {p.stem for p in orig_files}
    people, *_ = bhm.load_all_data()
    if len(people) != 56:
        raise RuntimeError(f"Expected 56 people from load_all_data(), found {len(people)}")

    missing = [p for p in people if p["slug"] not in orig_slugs]
    if len(missing) != 30:
        raise RuntimeError(f"Expected 30 missing QR slugs, found {len(missing)}")

    ext_dir.mkdir(parents=True, exist_ok=True)
    generated = []
    for p in missing:
        slug = p["slug"]
        pal = p.get("palette") or bhm.CATEGORY_PALETTES[p["cat_id"]]
        url = f"{BASE_URL}/p/{slug}/"
        img = build_qr_tile(url, pal["primary"], pal["accent"])
        assert img.size == (CANVAS_W, CANVAS_H) and img.mode == "RGBA"
        out_path = ext_dir / f"{slug}.png"
        img.save(out_path, format="PNG", optimize=True)
        generated.append((slug, out_path.stat().st_size, pal["primary"], pal["accent"]))

    total_bytes = sum(x[1] for x in generated)
    print(f"Generated {len(generated)} QR PNGs in qr/erweitert/ (total {total_bytes / 1024:.1f} KiB)")
    print(f"Preserved untouched: {len(orig_files)} qr/*.png, {len(spec_files)} qr/spezial/*.png")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
