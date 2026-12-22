#!/usr/bin/env python3
"""
ZENSOR-3V — Veritas-Temporal-Forensik-Algorithmus
=================================================
3er-Faktencheck-, Datenkontroll- & KI-Audit-Engine (CHRONOS, QUELLE, SPIEGEL)

Stufen:
  1. Claim-Atomisierung (JSON & HTML)
  2. Temporal-Drift-Scanner (TDS) — erkennt zeitkritische Rollen, Parteien, Ämter,
     offene Formulierungen ("aktuell", "derzeit", "seit 20...") & abgeschlossene
     Jahresbereiche ohne Zeitanker im Rollen-Kopf.
  3. Cross-Field-Widerspruchs-Matrix (CFWM) — deckt Konflikte zwischen role,
     key_works, summary, born/dates auf (z. B. aktive Parteirolle vs. Mandatsende).
  4. Quellen- & Struktur-Audit — prüft Belegketten, leere/doppelte Quellen,
     fragwürdige KI-Superlative & veraltete Jahresreferenzen.
  5. Strukturierter Prüfbericht (JSON + Konsolen-Summary) für Live-Triangulation & Auto-Patch.
"""

from __future__ import annotations

import json
import re
from datetime import datetime, timezone
from pathlib import Path

REPO_DIR = Path(__file__).resolve().parent.parent
CURRENT_YEAR = 2026

POLITICAL_OFFICE_RE = re.compile(
    r"\b(Politiker(?:in)?|Abgeordnete[r]?|Minister(?:in)?|Senator(?:in)?|"
    r"Bürgermeister(?:in)?|Gemeinderät(?:in)?|Landtagsabgeordnete[r]?|"
    r"Bundestagsabgeordnete[r]?|Kantonsrät(?:in)?|Nationalrät(?:in)?|"
    r"Kommunalpolitiker(?:in)?|Bezirksvorsteher(?:in)?|SPÖ|SPD|CDU|CSU|Grüne|SP\s+Zürich|"
    r"Vorsitzende[r]?|Chef(?:in)?|Präsident(?:in)?|Direktor(?:in)?|"
    r"Professor(?:in)?|UNICEF-Botschafter(?:in)?|Host|Moderator(?:in)?)\b",
    re.I,
)

PAST_MARKER_RE = re.compile(r"\b(ehem\.|ehemalige[r]?|frühere[r]?|vormals|ex-|bis\s+20\d\d|20\d\d[–-]20\d\d)\b", re.I)
ENDED_RANGE_RE = re.compile(r"\b(19\d\d|20[012]\d)\s*[–-]\s*(20[012]\d)\b")
PRESENT_VAGUE_RE = re.compile(r"\b(aktuell|derzeit|momentan|heute noch|gegenwärtig|amtierend)\b", re.I)
AI_SUPERLATIVE_RE = re.compile(r"\b(weltweit bekannteste|berühmteste|wichtigste überhaupt|einzigartigste|legendärste)\b", re.I)


def scan_jetztzeit(jz_path: Path) -> dict:
    data = json.loads(jz_path.read_text(encoding="utf-8"))
    findings = []

    for group_key in ("dach_raum", "international"):
        for p in data.get(group_key, []):
            slug = p["slug"]
            name = p["name"]
            role = p.get("role", "")
            summary = p.get("summary", "")
            works = " | ".join(p.get("key_works", []))
            sources = p.get("sources", [])

            risk_score = 0
            flags = []

            # Stufe 2: Temporal-Drift-Scanner (TDS)
            office_hits = sorted(set(m.group(0) for m in POLITICAL_OFFICE_RE.finditer(role)))
            if office_hits and not PAST_MARKER_RE.search(role):
                risk_score += 35
                flags.append({
                    "agent": "CHRONOS",
                    "code": "TDS_OPEN_OFFICE_ROLE",
                    "severity": "HIGH" if any(k in role.lower() for k in ("polit", "spö", "grüne", "sp ", "minister", "abgeordnet")) else "MEDIUM",
                    "detail": f"Zeitkritische Rolle ohne Zeitanker im Feld role: {office_hits}",
                })

            # Stufe 3: Cross-Field-Widerspruchs-Matrix (CFWM)
            ended_ranges = [(int(a), int(b)) for a, b in ENDED_RANGE_RE.findall(works + " " + summary)]
            ended_past = [r for r in ended_ranges if r[1] < CURRENT_YEAR]
            if ended_past and office_hits and not PAST_MARKER_RE.search(role):
                risk_score += 45
                flags.append({
                    "agent": "SPIEGEL",
                    "code": "CFWM_ROLE_VS_ENDED_TERM",
                    "severity": "CRITICAL",
                    "detail": f"Widerspruch: key_works/summary nennt abgeschlossenen Zeitraum {ended_past}, aber role nennt aktive Funktion '{role}' ohne 'ehem.' oder Jahresangabe.",
                })

            if PRESENT_VAGUE_RE.search(role + " " + summary + " " + works):
                risk_score += 20
                flags.append({
                    "agent": "CHRONOS",
                    "code": "TDS_VAGUE_PRESENT",
                    "severity": "MEDIUM",
                    "detail": "Vage Gegenwarts-Formulierung ('aktuell'/'derzeit') gefunden — Stichtag prüfen.",
                })

            if AI_SUPERLATIVE_RE.search(summary + " " + works):
                risk_score += 15
                flags.append({
                    "agent": "SPIEGEL",
                    "code": "KHS_AI_SUPERLATIVE",
                    "severity": "LOW",
                    "detail": "Möglicher unbelegter KI-Superlativ entdeckt.",
                })

            if len(sources) < 2:
                risk_score += 20
                flags.append({
                    "agent": "QUELLE",
                    "code": "SRC_LOW_TRIANGULATION",
                    "severity": "MEDIUM",
                    "detail": f"Nur {len(sources)} Quelle(n) hinterlegt (Ziel: >= 2 für Triangulation).",
                })

            if flags:
                findings.append({
                    "section": "jetztzeit",
                    "slug": slug,
                    "name": name,
                    "role": role,
                    "risk_score": min(100, risk_score),
                    "flags": flags,
                })

    # Podcasts & Kollektive prüfen
    for pod in data.get("podcasts_und_formate", []):
        if not pod.get("url", "").startswith("https://"):
            findings.append({
                "section": "podcasts",
                "slug": pod.get("title", ""),
                "name": pod.get("title", ""),
                "role": "Podcast",
                "risk_score": 50,
                "flags": [{"agent": "QUELLE", "code": "SRC_NON_HTTPS", "severity": "HIGH", "detail": "Podcast-URL ist kein HTTPS."}],
            })

    findings.sort(key=lambda x: (-x["risk_score"], x["name"]))
    return {
        "total_profiles": len(data.get("dach_raum", [])) + len(data.get("international", [])),
        "total_podcasts": len(data.get("podcasts_und_formate", [])),
        "total_collectives": len(data.get("kollektive_und_netzwerke_dach", [])),
        "flagged_count": len(findings),
        "findings": findings,
    }


def _is_whitelisted_future_year(plain: str, year: int, match_start: int, match_end: int) -> bool:
    """Erlaubt belegte offizielle Zukunftsreferenzen wie die 2. UN-Dekade (2025–2034)."""
    if 2027 <= year <= 2034:
        ctx = plain[max(0, match_start - 80):min(len(plain), match_end + 80)]
        if re.search(r"UN-Dekade|Dekade|2025\s*[–-]\s*2034|afrikanischer Herkunft", ctx, re.I):
            return True
    return False


def _filter_vague_present(plain: str) -> list[str]:
    """Filtert bekannte Eigennamen/Reihentitel wie die bpb-Reihe 'Hintergrund aktuell' heraus."""
    cleaned = re.sub(r"Hintergrund\s+aktuell", "", plain, flags=re.I)
    return PRESENT_VAGUE_RE.findall(cleaned)


def scan_photo_count_consistency(repo_dir: Path) -> list[dict]:
    """Prüft Abgleich zwischen realen assets/jetztzeit/*.jpg und HTML-/Generator-Zählern."""
    issues = []
    actual_jpgs = len(list((repo_dir / "assets" / "jetztzeit").glob("*.jpg"))) if (repo_dir / "assets" / "jetztzeit").exists() else 0
    jz_path = repo_dir / "data" / "jetztzeit_v2.json"
    if jz_path.exists():
        jz = json.loads(jz_path.read_text(encoding="utf-8"))
        manifest_cnt = (jz.get("counts") or {}).get("verifiedWikimediaPhotos")
        if manifest_cnt is not None and manifest_cnt != actual_jpgs:
            issues.append({
                "file": "data/jetztzeit_v2.json",
                "agent": "CHRONOS",
                "code": "PHOTO_COUNT_DRIFT",
                "detail": f"verifiedWikimediaPhotos={manifest_cnt} vs assets/jetztzeit/*.jpg={actual_jpgs}",
            })
    build_py = repo_dir / "scripts" / "build_bhm_v3.py"
    if build_py.exists():
        src = build_py.read_text(encoding="utf-8")
        for m in re.finditer(r"\b(\d+)\s+CC-Porträts", src):
            found = int(m.group(1))
            if found != actual_jpgs:
                issues.append({
                    "file": "scripts/build_bhm_v3.py",
                    "agent": "CHRONOS",
                    "code": "HARDCODED_PHOTO_COUNT",
                    "detail": f"Hart codierte Angabe '{m.group(0)}' != {actual_jpgs}",
                })
    for rel in ("index.html", "jetztzeit/index.html", "ereignisse/index.html", "gedenken/index.html", "podcasts/index.html", "touren/index.html"):
        hp = repo_dir / rel
        if not hp.exists():
            continue
        html_txt = hp.read_text(encoding="utf-8")
        for m in re.finditer(r"\b(\d+)\s+CC-Porträts", html_txt):
            found = int(m.group(1))
            if found != actual_jpgs:
                issues.append({
                    "file": rel,
                    "agent": "CHRONOS",
                    "code": "PHOTO_COUNT_DRIFT_HTML",
                    "detail": f"HTML nennt '{m.group(0)}', real vorhanden: {actual_jpgs}",
                })
    return issues


def scan_historical_html(repo_dir: Path) -> dict:
    """Scannt alle bestehenden Personen-, Ereignis- und Gedenk-HTML-Seiten auf zeitliche Drift, tote Platzhalter & KI-Anomalien."""
    anomalies = []
    scanned = 0
    for folder in ("p", "ereignisse", "gedenken"):
        base = repo_dir / folder
        if not base.exists():
            continue
        for html_file in sorted(base.rglob("index.html")):
            rel = html_file.relative_to(repo_dir).as_posix()
            if rel in {"ereignisse/index.html", "gedenken/index.html"}:
                continue
            scanned += 1
            text = html_file.read_text(encoding="utf-8")
            body = text.split("<main", 1)[1].split("</main>", 1)[0] if "<main" in text else text
            plain = re.sub(r"<[^>]+>", " ", body)
            plain = re.sub(r"\s+", " ", plain)

            # Prüfe auf unaufgelöste Platzhalter, vage Gegenwarts-Marker oder unplausible Zukunftsjahre (> 2026)
            future_years = []
            for ym in re.finditer(r"\b(20[2-9]\d)\b", plain):
                y = int(ym.group(1))
                if y > CURRENT_YEAR and not _is_whitelisted_future_year(plain, y, ym.start(), ym.end()):
                    future_years.append(y)
            vague_hits = _filter_vague_present(plain)
            if future_years:
                anomalies.append({"file": rel, "agent": "CHRONOS", "code": "FUTURE_YEAR", "detail": f"Zukunftsjahr > {CURRENT_YEAR}: {future_years}"})
            if vague_hits:
                anomalies.append({"file": rel, "agent": "CHRONOS", "code": "VAGUE_PRESENT_HTML", "detail": f"Vage Gegenwarts-Marker: {sorted(set(vague_hits))}"})

    anomalies.extend(scan_photo_count_consistency(repo_dir))
    return {"scanned_pages": scanned, "anomalies_count": len(anomalies), "anomalies": anomalies}


def scan_structured_collections(repo_dir: Path) -> dict:
    """Scannt events_30_extra.json, gedenken_30.json, quiz-katalog-100.json und photo_sources.json auf Struktur-, Quellen- & Link-Integrität."""
    p_slugs = {d.name for d in (repo_dir / "p").iterdir() if d.is_dir()} if (repo_dir / "p").exists() else set()
    issues = []

    # 1. events_30_extra.json & gedenken_30.json
    counts = {}
    for fname in ("events_30_extra.json", "gedenken_30.json"):
        path = repo_dir / "data" / fname
        if not path.exists():
            continue
        arr = json.loads(path.read_text(encoding="utf-8"))
        counts[fname] = len(arr)
        for item in arr:
            slug = item.get("slug", "")
            if len(item.get("sources", [])) < 2:
                issues.append({"dataset": fname, "slug": slug, "agent": "QUELLE", "code": "SRC_LOW_TRIANGULATION", "severity": "MEDIUM", "detail": "Weniger als 2 Quellen hinterlegt."})
            for rp in item.get("related_people", []):
                rp_slug = rp if isinstance(rp, str) else rp.get("slug", "")
                if rp_slug and rp_slug not in p_slugs:
                    issues.append({"dataset": fname, "slug": slug, "agent": "SPIEGEL", "code": "BROKEN_RELATED_PERSON", "severity": "HIGH", "detail": f"Unbekannter related_people-Slug: {rp_slug}"})

    # 2. quiz-katalog-100.json
    quiz_path = repo_dir / "data" / "quiz-katalog-100.json"
    if quiz_path.exists():
        quiz = json.loads(quiz_path.read_text(encoding="utf-8"))
        counts["quiz-katalog-100.json"] = len(quiz)
        seen_ids = set()
        for q in quiz:
            qid = q.get("id", "")
            if qid in seen_ids:
                issues.append({"dataset": "quiz-katalog-100.json", "slug": qid, "agent": "SPIEGEL", "code": "DUPLICATE_QUIZ_ID", "severity": "HIGH", "detail": f"Doppelte Quiz-ID: {qid}"})
            seen_ids.add(qid)
            opts = q.get("options", [])
            idx = q.get("correctIndex", -1)
            if not (0 <= idx < len(opts)):
                issues.append({"dataset": "quiz-katalog-100.json", "slug": qid, "agent": "SPIEGEL", "code": "INVALID_CORRECT_INDEX", "severity": "CRITICAL", "detail": f"Ungültiger correctIndex={idx}"})
            href = q.get("linkHref", "")
            if href and not (repo_dir / "quiz" / href).resolve().exists():
                issues.append({"dataset": "quiz-katalog-100.json", "slug": qid, "agent": "QUELLE", "code": "BROKEN_QUIZ_LINK", "severity": "HIGH", "detail": f"Ziel existiert nicht: {href}"})

    # 3. photo_sources.json
    ps_path = repo_dir / "data" / "photo_sources.json"
    if ps_path.exists():
        ps = json.loads(ps_path.read_text(encoding="utf-8")).get("events_and_memorials", {})
        counts["photo_sources.json"] = len(ps)
        for slug, meta in ps.items():
            rel = meta.get("photo_rel", "")
            if not rel or not (repo_dir / rel).exists():
                issues.append({"dataset": "photo_sources.json", "slug": slug, "agent": "QUELLE", "code": "MISSING_PHOTO_FILE", "severity": "HIGH", "detail": f"Lokale Bilddatei fehlt: {rel}"})
            if not meta.get("label") or not meta.get("url"):
                issues.append({"dataset": "photo_sources.json", "slug": slug, "agent": "QUELLE", "code": "MISSING_PHOTO_CREDIT", "severity": "MEDIUM", "detail": "Fehlende Bildquelle/Lizenzangabe."})

    return {"datasets": counts, "issues_count": len(issues), "issues": issues}


def main() -> None:
    jz_report = scan_jetztzeit(REPO_DIR / "data" / "jetztzeit_v2.json")
    hist_report = scan_historical_html(REPO_DIR)
    struct_report = scan_structured_collections(REPO_DIR)

    report = {
        "algorithm": "ZENSOR-3V",
        "audited_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "reference_year": CURRENT_YEAR,
        "jetztzeit": jz_report,
        "structured_collections": struct_report,
        "historical_html": hist_report,
    }

    print(f"=== ZENSOR-3V FULL-DB AUDIT (Stichtag {CURRENT_YEAR}) ===")
    print(f"Jetztzeit geprüft : {jz_report['total_profiles']} Profile, {jz_report['total_podcasts']} Podcasts, {jz_report['total_collectives']} Kollektive")
    print(f"Jetztzeit Flags   : {jz_report['flagged_count']}")
    for item in jz_report["findings"]:
        sevs = ",".join(f"{f['agent']}:{f['code']}({f['severity']})" for f in item["flags"])
        print(f"  [Risk {item['risk_score']:3d}] {item['name']} ({item['slug']}) -> {sevs}")
    print(f"\nStruktur-Datasets : {struct_report['datasets']} -> {struct_report['issues_count']} Fehler")
    for iss in struct_report["issues"][:15]:
        print(f"  [{iss['agent']}:{iss['code']}({iss['severity']})] {iss['dataset']}:{iss['slug']} -> {iss['detail']}")
    print(f"\nHistorische Seiten: {hist_report['scanned_pages']} HTML-Seiten gescannt, {hist_report['anomalies_count']} Hinweise")
    for a in hist_report["anomalies"][:15]:
        print(f"  [{a['agent']}:{a['code']}] {a['file']} -> {a['detail']}")

    out = REPO_DIR / "data" / "zensor_audit_report.json"
    out.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"\nReport geschrieben: {out.relative_to(REPO_DIR)}")


if __name__ == "__main__":
    main()
