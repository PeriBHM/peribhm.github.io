#!/usr/bin/env python3
"""
PeriBHM v5 Upgrade Builder (Self-Contained & Idempotent)
--------------------------------------------------------
1. Generiert die neuen eigenständigen Bereiche /jetztzeit/ (44 Profile, 31 CC-Porträts)
   und /podcasts/ (17 Podcasts + 7 DACH-Vereine/Kollektive) aus data/jetztzeit_v2.json.
2. Aktualisiert alle 152 bestehenden HTML-Seiten sauber in-place mit:
   - 3-Streifen-Menü + animiertem <dialog>-Navigation-Drawer & Bereichs-Icons
   - Einheitlichem Rahmen + dezentem Bereichs-Theme (body[data-section="..."])
   - Aktualisiertem Footer & Journey-Strip inkl. Jetztzeit & Podcasts/Vereine
   - Neu berechneten SHA-384-SRI-Hashes für assets/style.css & assets/app.js
3. Aktualisiert manifest.json und security/integrity-manifest.sha256.
4. Führt die vollständige CYBORG-, Link-, Asset-, Heading- & Integritätsprüfung aus.
"""

from __future__ import annotations

import hashlib
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_bhm_v3 as bhm  # noqa: E402

REPO_DIR = Path(__file__).resolve().parent.parent
bhm.REPO_DIR = REPO_DIR


def classify_page(rel: str) -> tuple[str, str, bool, bool]:
    """Liefert (root_prefix, active_section, narrow, show_detail_actions) für eine HTML-Datei."""
    depth = rel.count("/")
    root_prefix = "../" * depth

    if rel == "index.html":
        return ("", "people", False, False)
    if rel.startswith("p/"):
        return (root_prefix, "people", True, True)
    if rel == "ereignisse/index.html":
        return (root_prefix, "events", False, False)
    if rel.startswith("ereignisse/"):
        return (root_prefix, "events", True, True)
    if rel == "gedenken/index.html":
        return (root_prefix, "memorials", False, False)
    if rel.startswith("gedenken/"):
        return (root_prefix, "memorials", True, True)
    if rel == "jetztzeit/index.html":
        return (root_prefix, "jetztzeit", False, False)
    if rel == "podcasts/index.html":
        return (root_prefix, "podcasts", False, False)
    if rel == "entdecken/index.html":
        return (root_prefix, "explore", False, False)
    if rel == "weltkarte/index.html":
        return (root_prefix, "worldmap3d", False, False)
    if rel == "touren/index.html":
        return (root_prefix, "tours", False, False)
    if rel.startswith("touren/"):
        return (root_prefix, "tours", False, False)
    if rel == "quiz/index.html":
        return (root_prefix, "quiz", False, False)
    if rel == "datenschutz/index.html":
        return (root_prefix, "privacy", True, False)
    return (root_prefix, "people", False, False)


def set_body_data_section(html: str, section: str) -> str:
    def _repl(match: re.Match) -> str:
        attrs = match.group(1)
        if re.search(r'\bdata-section="[^"]*"', attrs):
            attrs = re.sub(r'\bdata-section="[^"]*"', f'data-section="{section}"', attrs)
            return f"<body{attrs}>"
        return f'<body{attrs} data-section="{section}">'

    return re.sub(r"<body([^>]*)>", _repl, html, count=1)


def update_sri_hashes(html: str, sri: dict[str, str]) -> str:
    asset_map = {
        "assets/style.css": sri["style"],
        "assets/cyborg-guard.js": sri["guard"],
        "assets/app.js": sri["app"],
        "assets/interactive.js": sri["interactive"],
        "assets/worldmap3d.js": sri["worldmap3d"],
        "assets/quizapp.js": sri["quizapp"],
        "assets/tour-data.js": sri["tourdata"],
        "assets/tourapp.js": sri["tourapp"],
        "assets/cyborg-media.js": sri["cyborg_media"],
    }
    for asset_path, digest in asset_map.items():
        pattern = re.compile(
            rf'((?:href|src)="(?:\.\./)*{re.escape(asset_path)}"\s+integrity=")sha384-[^"]+(")'
        )
        html = pattern.sub(rf"\g<1>{digest}\g<2>", html)
    return html


def upgrade_existing_html(
    path: Path,
    sri: dict[str, str],
    n_people: int,
    n_events: int,
    n_memorials: int,
    n_jz: int,
    n_pod_total: int,
) -> None:
    rel = path.relative_to(REPO_DIR).as_posix()
    root_prefix, section, narrow, show_detail = classify_page(rel)
    html = path.read_text(encoding="utf-8")

    # 1. data-section auf <body> setzen
    html = set_body_data_section(html, section)

    # 2. Header (+ ggf. vorheriges <dialog class="nav-drawer">) ersetzen
    new_header = bhm.render_header(
        root_prefix,
        section,
        n_people,
        n_events,
        narrow=narrow,
        show_detail_actions=show_detail,
        memorials_count=n_memorials,
        jetztzeit_count=n_jz,
        podcasts_total_count=n_pod_total,
    )
    header_re = re.compile(
        r'  <header class="site-header">.*?</header>(?:\s*<dialog class="nav-drawer"[^>]*>.*?</dialog>)?',
        re.S,
    )
    html, h_count = header_re.subn(new_header, html, count=1)
    if h_count == 0 and "<header class=\"site-header\">" in html:
        raise RuntimeError(f"Konnte Header nicht ersetzen in {rel}")

    # 3. Footer ersetzen (falls vorhanden)
    if '<footer class="site-footer">' in html:
        new_footer = bhm.render_footer(
            root_prefix,
            n_people,
            n_events,
            narrow=narrow,
            memorials_count=n_memorials,
            jetztzeit_count=n_jz,
            podcasts_total_count=n_pod_total,
        )
        footer_re = re.compile(r'  <footer class="site-footer">.*?</footer>', re.S)
        html, _ = footer_re.subn(new_footer, html, count=1)

    # 4. Journey-Strip ersetzen (falls vorhanden)
    if '<nav class="journey-strip"' in html:
        new_strip = bhm.render_journey_strip(
            root_prefix,
            section,
            n_people,
            n_events,
            memorials_count=n_memorials,
            jetztzeit_count=n_jz,
            podcasts_total_count=n_pod_total,
        )
        strip_re = re.compile(r'    <nav class="journey-strip"[^>]*>.*?</nav>', re.S)
        html, _ = strip_re.subn(new_strip, html, count=1)

    # 5. SRI-Hashes aktualisieren
    html = update_sri_hashes(html, sri)

    path.write_text(html, encoding="utf-8")


def verify_all(sri: dict[str, str], html_files: list[Path]) -> None:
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
        rel = hf.relative_to(REPO_DIR).as_posix()

        for target in href_re.findall(content):
            if target.startswith(("http://", "https://", "#", "mailto:")):
                continue
            clean_target = target.split("?", 1)[0].split("#", 1)[0]
            resolved = (REPO_DIR / clean_target.lstrip("/")).resolve() if clean_target.startswith("/") else (hf.parent / clean_target).resolve()
            if resolved.is_dir():
                resolved = resolved / "index.html"
            if not resolved.exists():
                broken_links.append((rel, target))

        for src in src_re.findall(content):
            if src.startswith(("http://", "https://", "data:")):
                continue
            clean_src = src.split("?", 1)[0].split("#", 1)[0]
            resolved = (REPO_DIR / clean_src.lstrip("/")).resolve() if clean_src.startswith("/") else (hf.parent / clean_src).resolve()
            if not resolved.exists():
                missing_assets.append((rel, src))

        for m in forbidden_re.findall(content):
            forbidden_hits.append((rel, m))

        if 'http-equiv="Content-Security-Policy"' not in content:
            security_issues.append((rel, "missing CSP"))
        if '<meta name="referrer" content="no-referrer">' not in content:
            security_issues.append((rel, "missing referrer=no-referrer"))
        if f'integrity="{sri["style"]}"' not in content:
            security_issues.append((rel, "missing or outdated style SRI"))
        if f'integrity="{sri["app"]}"' not in content:
            security_issues.append((rel, "missing or outdated app SRI"))
        if f'integrity="{sri["guard"]}"' not in content:
            security_issues.append((rel, "missing or outdated guard SRI"))
        if inline_script_re.search(content):
            security_issues.append((rel, "inline <script> detected"))
        if "fonts.googleapis.com" in content or "fonts.gstatic.com" in content:
            security_issues.append((rel, "third-party Google Fonts detected"))
        if 'data-section="' not in content:
            security_issues.append((rel, "missing body data-section"))
        if '<header class="site-header">' in content and 'id="nav-drawer"' not in content:
            security_issues.append((rel, "missing nav-drawer"))

        body = content.split("<body", 1)[1] if "<body" in content else content
        for m in md_italic_re.findall(body):
            markdown_leaks.append((rel, m))

        levels = [int(x) for x in heading_re.findall(body)]
        for prev_l, cur_l in zip(levels, levels[1:]):
            if cur_l > prev_l + 1:
                heading_skips.append((rel, f"h{prev_l}->h{cur_l}"))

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

    for req in ("jetztzeit/index.html", "podcasts/index.html", "data/jetztzeit_v2.json", "assets/style.css", "assets/app.js"):
        if req not in manifest_paths:
            security_issues.append((req, "missing from integrity manifest"))

    qr_files = list((REPO_DIR / "qr").glob("*.png"))
    qr_ext_files = list((REPO_DIR / "qr" / "erweitert").glob("*.png"))
    qr_spec_files = list((REPO_DIR / "qr" / "spezial").glob("*.png"))
    portrait_files = list((REPO_DIR / "assets" / "portraits").glob("*.jpg"))
    jz_photos = list((REPO_DIR / "assets" / "jetztzeit").glob("*.jpg"))
    jz_data = bhm.load_jetztzeit_data()
    expected_jz_photos = sum(
        1 for prof in (jz_data.get("dach_raum", []) + jz_data.get("international", []))
        if prof.get("photo", {}).get("status") == "VERIFIED_WIKIMEDIA_DOWNLOADED"
    )
    assert len(qr_files) == 26, f"Erwartet 26 QR-PNGs, gefunden {len(qr_files)}"
    assert len(qr_ext_files) == 30, f"Erwartet 30 erweiterte QR-PNGs, gefunden {len(qr_ext_files)}"
    assert len(qr_spec_files) == 5, f"Erwartet 5 Spezial-QR-PNGs, gefunden {len(qr_spec_files)}"
    assert len(portrait_files) == 56, f"Erwartet 56 Portraits, gefunden {len(portrait_files)}"
    assert len(jz_photos) == expected_jz_photos, f"Erwartet {expected_jz_photos} Jetztzeit-Porträts, gefunden {len(jz_photos)}"

    print(f"VERIFIED {len(html_files)} HTML pages (+ {len(manifest_lines)} files in SHA-256 manifest):")
    print(f"  Broken internal links : {len(broken_links)}")
    print(f"  Missing local assets  : {len(missing_assets)}")
    print(f"  Forbidden string hits : {len(forbidden_hits)}")
    print(f"  Markdown italic leaks : {len(markdown_leaks)}")
    print(f"  Heading level skips   : {len(heading_skips)}")
    print(f"  CYBORG security issues: {len(security_issues)}")
    print(f"  QR PNGs intact        : {len(qr_files)}/26 + {len(qr_ext_files)}/30 erweitert + {len(qr_spec_files)}/5 spezial")
    print(f"  Portrait JPGs intact  : {len(portrait_files)}/56")
    print(f"  Jetztzeit JPGs intact : {len(jz_photos)}/{expected_jz_photos}")

    if broken_links:
        raise RuntimeError(f"Broken links: {broken_links[:10]}")
    if missing_assets:
        raise RuntimeError(f"Missing assets: {missing_assets[:10]}")
    if forbidden_hits:
        raise RuntimeError(f"Forbidden hits: {forbidden_hits[:10]}")
    if markdown_leaks:
        raise RuntimeError(f"Markdown leaks: {markdown_leaks[:10]}")
    if heading_skips:
        raise RuntimeError(f"Heading skips: {heading_skips[:10]}")
    if security_issues:
        raise RuntimeError(f"CYBORG security issues: {security_issues[:10]}")


def main() -> None:
    jz_data = bhm.load_jetztzeit_data()
    n_people, n_events, n_memorials = 56, 50, 30
    n_jz = len(jz_data.get("dach_raum", [])) + len(jz_data.get("international", []))
    n_podcasts = len(jz_data.get("podcasts_und_formate", []))
    n_collectives = len(jz_data.get("kollektive_und_netzwerke_dach", []))
    n_pod_total = n_podcasts + n_collectives

    sri = bhm.get_asset_sri()

    # 1. Neue Bereiche schreiben
    (REPO_DIR / "jetztzeit").mkdir(parents=True, exist_ok=True)
    (REPO_DIR / "jetztzeit" / "index.html").write_text(
        bhm.render_jetztzeit_page(jz_data, n_people, n_events, n_memorials),
        encoding="utf-8",
    )

    (REPO_DIR / "podcasts").mkdir(parents=True, exist_ok=True)
    (REPO_DIR / "podcasts" / "index.html").write_text(
        bhm.render_podcasts_page(jz_data, n_people, n_events, n_memorials),
        encoding="utf-8",
    )

    # 2. Alle bestehenden HTML-Seiten upgraden
    all_html = sorted(
        p for p in REPO_DIR.rglob("*.html")
        if ".git" not in p.parts and p.name != "qr-uebersicht.html"
    )
    for hf in all_html:
        rel = hf.relative_to(REPO_DIR).as_posix()
        if rel in {"jetztzeit/index.html", "podcasts/index.html"}:
            continue
        upgrade_existing_html(hf, sri, n_people, n_events, n_memorials, n_jz, n_pod_total)

    # 3. qr-uebersicht.html SRI-Hashes aktualisieren
    bhm.harden_qr_overview(sri)

    # 4. manifest.json aktualisieren
    manifest_path = REPO_DIR / "manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    manifest["generated_at"] = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    manifest.setdefault("pages", {})
    manifest["pages"]["jetztzeit_url"] = f"{bhm.BASE_URL}/jetztzeit/"
    manifest["pages"]["podcasts_url"] = f"{bhm.BASE_URL}/podcasts/"
    manifest.setdefault("security", {})["sri_sha384"] = sri
    manifest.setdefault("counts", {})
    manifest["counts"]["jetztzeit_profiles"] = n_jz
    manifest["counts"]["podcasts"] = n_podcasts
    manifest["counts"]["dach_collectives"] = n_collectives
    manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    # 5. SHA-256 Integritätsmanifest neu schreiben
    bhm.write_integrity_manifest()

    # 6. Vollständige Verifikation
    verify_all(sri, all_html)


if __name__ == "__main__":
    main()
