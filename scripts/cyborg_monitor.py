#!/usr/bin/env python3
"""
CYBORG 24/7 Automated Security & Integrity Monitor
Prüft jede Stunde (via GitHub Actions Cron) sowie on-demand:
  1. HTTPS-Erreichbarkeit, TLS-Zertifikatsgültigkeit (> 14 Tage) & HTTP->HTTPS 301 Redirect
  2. Kryptografische SHA-256-Integrität (Repo + Live Byte-für-Byte gegen security/integrity-manifest.sha256)
  3. Schadcode-, Virus-, Inline-Script-, Google-Fonts-, CSP-, no-referrer- & SHA-384-SRI-Scanner
  4. Repository- & Eindringversuchs-Audit über GitHub API (Collaborators, https_enforced, letzter Commit, Secret Scanning)
  5. Aggregiertes Zugriffs- & Besucher-Traffic-Log über GitHub Traffic API (14-Tage-Aufrufe & Unique Visitors)

Exit-Code 0 = Alle Sicherheitsprüfungen bestanden
Exit-Code 1 = Sicherheitsalarm / Manipulation / kritischer Fehler erkannt
"""

from __future__ import annotations

import argparse
import base64
import hashlib
import json
import os
import re
import socket
import ssl
import subprocess
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

DEFAULT_BASE_URL = "https://peribhm.github.io"
DEFAULT_REPO_SLUG = "PeriBHM/peribhm.github.io"
ALLOWED_COLLABORATORS = {"PeriBHM", "tobiasjana11-bot"}
MIN_CERT_DAYS = 14

LIVE_KEY_FILES = [
    ("index.html", "/index.html"),
    ("404.html", "/404.html"),
    ("datenschutz/index.html", "/datenschutz/index.html"),
    ("assets/style.css", "/assets/style.css"),
    ("assets/app.js", "/assets/app.js"),
    ("assets/cyborg-guard.js", "/assets/cyborg-guard.js"),
    ("assets/cyborg-media.js", "/assets/cyborg-media.js"),
    ("assets/tourapp.js", "/assets/tourapp.js"),
    ("assets/tour-data.js", "/assets/tour-data.js"),
    ("assets/quizapp.js", "/assets/quizapp.js"),
    ("assets/worldmap3d.js", "/assets/worldmap3d.js"),
    ("assets/interactive.js", "/assets/interactive.js"),
]

MALWARE_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("external_script_src", re.compile(r'<script\b[^>]*\bsrc=["\'](?:https?:)?//', re.I)),
    ("inline_script_tag", re.compile(r"<script(?![^>]*\bsrc=)[^>]*>", re.I)),
    ("eval_call", re.compile(r"\beval\s*\(", re.I)),
    ("new_function_call", re.compile(r"\bnew\s+Function\s*\(", re.I)),
    ("document_write_call", re.compile(r"\bdocument\.write\s*\(", re.I)),
    ("iframe_tag", re.compile(r"<iframe\b", re.I)),
    (
        "crypto_miner_signature",
        re.compile(r"(coinhive|coin-hive|cryptonight|webminer|minero\.cc|authedmine|stratum\+tcp)", re.I),
    ),
    ("third_party_google_fonts", re.compile(r"fonts\.(?:googleapis|gstatic)\.com", re.I)),
]


class NoRedirectHandler(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def http_get_raw(url: str, timeout: float = 15.0, follow_redirects: bool = True, headers: dict[str, str] | None = None):
    req_headers = {
        "User-Agent": "CYBORG-Security-Monitor/1.0",
        "Cache-Control": "no-cache",
        "Pragma": "no-cache",
    }
    if headers:
        req_headers.update(headers)
    req = urllib.request.Request(url, headers=req_headers, method="GET")
    opener = urllib.request.build_opener() if follow_redirects else urllib.request.build_opener(NoRedirectHandler())
    try:
        with opener.open(req, timeout=timeout) as resp:
            return resp.status, dict(resp.headers.items()), resp.read()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers.items()), e.read()


def resolve_github_token() -> str | None:
    for env_name in ("CYBORG_AUDIT_TOKEN", "GITHUB_TOKEN", "GH_TOKEN"):
        val = os.environ.get(env_name, "").strip()
        if val:
            return val
    try:
        proc = subprocess.run(
            ["gh", "auth", "token"],
            capture_output=True,
            text=True,
            timeout=5,
            check=False,
        )
        if proc.returncode == 0 and proc.stdout.strip():
            return proc.stdout.strip()
    except Exception:
        pass
    return None


def github_api_get(path: str, token: str | None) -> tuple[int, Any]:
    url = f"https://api.github.com{path}"
    headers = {
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "CYBORG-Security-Monitor/1.0",
    }
    if token:
        headers["Authorization"] = f"Bearer {token}"
    status, _, body = http_get_raw(url, timeout=15.0, follow_redirects=True, headers=headers)
    try:
        data = json.loads(body.decode("utf-8")) if body else None
    except Exception:
        data = body.decode("utf-8", errors="replace")
    return status, data


# ---------------------------------------------------------------------------
# Check 1: HTTPS & TLS
# ---------------------------------------------------------------------------
def check_https_and_tls(base_url: str, skip_live: bool) -> dict[str, Any]:
    if skip_live:
        return {"status": "SKIPPED", "reason": "--skip-live gesetzt"}

    alerts: list[str] = []
    parsed = urlparse(base_url)
    host = parsed.hostname or ""
    path = parsed.path.rstrip("/") + "/"
    https_url = f"https://{host}{path}"
    http_url = f"http://{host}{path}"

    result: dict[str, Any] = {
        "status": "PASS",
        "https_url": https_url,
        "http_url": http_url,
        "alerts": alerts,
    }

    # 1a. HTTPS 200 Check
    try:
        status, headers, _ = http_get_raw(f"{https_url}?cyborg_ping={int(time.time())}", timeout=15.0)
        result["https_status"] = status
        result["server"] = headers.get("Server") or headers.get("server")
        if status != 200:
            alerts.append(f"HTTPS-Hauptseite lieferte HTTP {status} statt 200")
    except Exception as exc:
        result["https_status"] = None
        alerts.append(f"HTTPS-Abruf fehlgeschlagen: {exc}")

    # 1b. TLS-Zertifikat & Restlaufzeit prüfen
    try:
        ctx = ssl.create_default_context()
        with socket.create_connection((host, 443), timeout=10.0) as sock:
            with ctx.wrap_socket(sock, server_hostname=host) as tls_sock:
                cert = tls_sock.getpeercert()
                tls_version = tls_sock.version()
        not_after_str = cert.get("notAfter", "")
        not_after_ts = ssl.cert_time_to_seconds(not_after_str)
        days_remaining = round((not_after_ts - time.time()) / 86400.0, 1)
        result["tls"] = {
            "version": tls_version,
            "not_after": not_after_str,
            "days_remaining": days_remaining,
        }
        if days_remaining <= MIN_CERT_DAYS:
            alerts.append(f"TLS-Zertifikat läuft bald ab ({days_remaining} Tage <= {MIN_CERT_DAYS})")
    except Exception as exc:
        result["tls"] = {"error": str(exc)}
        alerts.append(f"TLS-Zertifikatsprüfung fehlgeschlagen: {exc}")

    # 1c. HTTP -> HTTPS 301 Weiterleitung prüfen
    try:
        code, headers, _ = http_get_raw(http_url, timeout=15.0, follow_redirects=False)
        loc = headers.get("Location") or headers.get("location") or ""
        result["http_redirect"] = {"status": code, "location": loc}
        if code not in (301, 308) or not loc.startswith("https://"):
            alerts.append(f"HTTP->HTTPS-Weiterleitung fehlerhaft: HTTP {code}, Location={loc!r}")
    except Exception as exc:
        result["http_redirect"] = {"error": str(exc)}
        alerts.append(f"HTTP-Redirect-Prüfung fehlgeschlagen: {exc}")

    if alerts:
        result["status"] = "FAIL"
    return result


# ---------------------------------------------------------------------------
# Check 2: Kryptografische SHA-256-Integrität (Repo + Live)
# ---------------------------------------------------------------------------
def load_manifest(repo_dir: Path) -> dict[str, str]:
    manifest_path = repo_dir / "security" / "integrity-manifest.sha256"
    if not manifest_path.exists():
        raise FileNotFoundError(f"Integritätsmanifest fehlt: {manifest_path}")
    entries: dict[str, str] = {}
    for line in manifest_path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line:
            continue
        digest, rel_path = line.split("  ", 1)
        entries[rel_path] = digest
    return entries


def check_integrity(repo_dir: Path, base_url: str, skip_live: bool, live_retry_seconds: int) -> dict[str, Any]:
    alerts: list[str] = []
    try:
        manifest = load_manifest(repo_dir)
    except Exception as exc:
        return {"status": "FAIL", "alerts": [str(exc)]}

    # 2a. Lokale Repo-Integrität (alle Dateien im Manifest + keine unautorisierten Web-Dateien)
    missing_files: list[str] = []
    mismatched_local: list[str] = []
    for rel_path, expected_sha in manifest.items():
        fp = repo_dir / rel_path
        if not fp.exists():
            missing_files.append(rel_path)
            continue
        actual_sha = hashlib.sha256(fp.read_bytes()).hexdigest()
        if actual_sha != expected_sha:
            mismatched_local.append(rel_path)

    # Unregistrierte Web-Dateien erkennen
    served_on_disk: set[str] = set()
    for html_path in repo_dir.rglob("*.html"):
        if ".git" in html_path.parts:
            continue
        served_on_disk.add(html_path.relative_to(repo_dir).as_posix())
    for folder_name in ("assets", "qr", "data"):
        folder = repo_dir / folder_name
        if folder.exists():
            for p in folder.rglob("*"):
                if p.is_file():
                    served_on_disk.add(p.relative_to(repo_dir).as_posix())
    for root_file in ("manifest.json", "site.webmanifest", "sitemap.xml", "robots.txt"):
        if (repo_dir / root_file).exists():
            served_on_disk.add(root_file)

    unlisted_files = sorted(served_on_disk - set(manifest.keys()))

    if missing_files:
        alerts.append(f"Fehlende Dateien aus Integritätsmanifest: {missing_files[:10]}")
    if mismatched_local:
        alerts.append(f"Lokale SHA-256-Abweichungen (Manipulation?): {mismatched_local[:10]}")
    if unlisted_files:
        alerts.append(f"Unregistrierte Web-Dateien im Repo gefunden: {unlisted_files[:10]}")

    # 2b. Live Byte-für-Byte SHA-256-Prüfung gegen GitHub Pages
    live_results: list[dict[str, Any]] = []
    live_mismatches: list[str] = []
    if not skip_live:
        base_clean = base_url.rstrip("/")
        deadline = time.time() + max(0, live_retry_seconds)
        attempt = 0
        while True:
            attempt += 1
            live_results = []
            live_mismatches = []
            ts = int(time.time())
            for rel_path, url_suffix in LIVE_KEY_FILES:
                expected_sha = manifest.get(rel_path)
                url = f"{base_clean}{url_suffix}?cyborg_sha={ts}"
                try:
                    status, _, raw = http_get_raw(url, timeout=15.0)
                    live_sha = hashlib.sha256(raw).hexdigest()
                    matched = status == 200 and live_sha == expected_sha
                    live_results.append({
                        "file": rel_path,
                        "http_status": status,
                        "expected_sha256": expected_sha,
                        "live_sha256": live_sha,
                        "match": matched,
                        "bytes": len(raw),
                    })
                    if not matched:
                        live_mismatches.append(f"{rel_path} (HTTP {status})")
                except Exception as exc:
                    live_results.append({
                        "file": rel_path,
                        "error": str(exc),
                        "match": False,
                    })
                    live_mismatches.append(f"{rel_path} ({exc})")

            if not live_mismatches or time.time() >= deadline:
                break
            time.sleep(min(10, max(1, deadline - time.time())))

        if live_mismatches:
            alerts.append(f"Live SHA-256 stimmt nicht mit Manifest überein: {live_mismatches}")

    return {
        "status": "FAIL" if alerts else "PASS",
        "manifest_files_count": len(manifest),
        "local_verified": len(manifest) - len(missing_files) - len(mismatched_local),
        "missing_files": missing_files,
        "mismatched_local": mismatched_local,
        "unlisted_files": unlisted_files,
        "live_files_checked": live_results,
        "alerts": alerts,
    }


# ---------------------------------------------------------------------------
# Check 3: Schadcode-, Virus- & CSP/SRI-Scanner
# ---------------------------------------------------------------------------
def compute_sri_sha384(path: Path) -> str:
    digest = hashlib.sha384(path.read_bytes()).digest()
    return "sha384-" + base64.b64encode(digest).decode("ascii")


def _parse_csp_directives(html_text: str) -> dict[str, list[str]] | None:
    """Parst das content-Attribut des CSP-Meta-Tags in eine Direktiven-Token-Map."""
    m = re.search(
        r'<meta\b[^>]*http-equiv=["\']Content-Security-Policy["\'][^>]*\bcontent=(["\'])(.*?)\1',
        html_text,
        re.I | re.S,
    )
    if not m:
        m = re.search(
            r'<meta\b[^>]*\bcontent=(["\'])(.*?)\1[^>]*http-equiv=["\']Content-Security-Policy["\']',
            html_text,
            re.I | re.S,
        )
    if not m:
        return None
    directives: dict[str, list[str]] = {}
    for raw_part in m.group(2).split(";"):
        tokens = raw_part.strip().split()
        if tokens:
            directives[tokens[0].lower()] = [t.lower() for t in tokens[1:]]
    return directives


def _resolve_local_ref(repo_dir: Path, html_path: Path, ref: str) -> Path:
    """Löst relative und root-relative (/...) Asset-Referenzen ohne Query/Hash sauber auf."""
    clean = ref.split("?", 1)[0].split("#", 1)[0]
    if clean.startswith("/"):
        return (repo_dir / clean.lstrip("/")).resolve()
    return (html_path.parent / clean).resolve()


def check_malware_and_headers(repo_dir: Path) -> dict[str, Any]:
    alerts: list[str] = []
    malware_hits: list[dict[str, str]] = []
    header_issues: list[dict[str, str]] = []

    scanned_files = 0
    html_files_checked = 0

    link_css_re = re.compile(r'<link\b[^>]*rel="stylesheet"[^>]*>', re.I)
    script_src_re = re.compile(r'<script\b[^>]*\bsrc="([^"]+)"[^>]*>', re.I)
    href_attr_re = re.compile(r'\bhref="([^"]+)"', re.I)
    integrity_attr_re = re.compile(r'\bintegrity="(sha384-[A-Za-z0-9+/=]+)"')

    for path in sorted(repo_dir.rglob("*")):
        if not path.is_file() or ".git" in path.parts:
            continue
        suffix = path.suffix.lower()
        if suffix not in (".html", ".js", ".css"):
            continue
        scanned_files += 1
        rel = path.relative_to(repo_dir).as_posix()
        text = path.read_text(encoding="utf-8", errors="replace")

        for pattern_name, regex in MALWARE_PATTERNS:
            if regex.search(text):
                malware_hits.append({"file": rel, "pattern": pattern_name})

        if suffix == ".html":
            html_files_checked += 1
            directives = _parse_csp_directives(text)
            if directives is None:
                header_issues.append({"file": rel, "issue": "missing_csp"})
            else:
                script_src = directives.get("script-src", [])
                object_src = directives.get("object-src", [])
                base_uri = directives.get("base-uri", [])
                form_action = directives.get("form-action", [])
                if (
                    script_src != ["'self'"]
                    or "'unsafe-inline'" in script_src
                    or "'unsafe-eval'" in script_src
                    or object_src != ["'none'"]
                    or base_uri != ["'none'"]
                    or form_action != ["'none'"]
                ):
                    header_issues.append({"file": rel, "issue": "weak_csp"})

            if '<meta name="referrer" content="no-referrer">' not in text:
                header_issues.append({"file": rel, "issue": "missing_no_referrer"})

            # Stylesheet-SRI verifizieren
            css_tags = link_css_re.findall(text)
            if not css_tags:
                header_issues.append({"file": rel, "issue": "missing_stylesheet_link"})
            for tag in css_tags:
                href_m = href_attr_re.search(tag)
                sri_m = integrity_attr_re.search(tag)
                if not sri_m or 'crossorigin="anonymous"' not in tag:
                    header_issues.append({"file": rel, "issue": "stylesheet_missing_sri"})
                elif href_m:
                    target_asset = _resolve_local_ref(repo_dir, path, href_m.group(1))
                    if not target_asset.exists():
                        header_issues.append({"file": rel, "issue": f"missing_css_asset:{href_m.group(1)}"})
                    elif compute_sri_sha384(target_asset) != sri_m.group(1):
                        header_issues.append({"file": rel, "issue": f"css_sri_mismatch:{href_m.group(1)}"})

            # Script-SRI verifizieren
            script_tags = list(script_src_re.finditer(text))
            if not script_tags:
                header_issues.append({"file": rel, "issue": "missing_script_tags"})
            for sm in script_tags:
                tag = sm.group(0)
                src = sm.group(1)
                sri_m = integrity_attr_re.search(tag)
                if not sri_m or 'crossorigin="anonymous"' not in tag:
                    header_issues.append({"file": rel, "issue": f"script_missing_sri:{src}"})
                else:
                    target_asset = _resolve_local_ref(repo_dir, path, src)
                    if not target_asset.exists():
                        header_issues.append({"file": rel, "issue": f"missing_js_asset:{src}"})
                    elif compute_sri_sha384(target_asset) != sri_m.group(1):
                        header_issues.append({"file": rel, "issue": f"js_sri_mismatch:{src}"})

    if malware_hits:
        alerts.append(f"Schadcode-/Muster-Treffer erkannt ({len(malware_hits)}): {malware_hits[:10]}")
    if header_issues:
        alerts.append(f"CSP-/Referrer-/SRI-Verletzungen ({len(header_issues)}): {header_issues[:10]}")

    return {
        "status": "FAIL" if alerts else "PASS",
        "scanned_files": scanned_files,
        "html_files_checked": html_files_checked,
        "malware_hits": malware_hits,
        "header_issues": header_issues,
        "alerts": alerts,
    }


# ---------------------------------------------------------------------------
# Check 4: Repository- & Eindringversuchs-Audit über GitHub API
# ---------------------------------------------------------------------------
def check_github_repo_audit(repo_slug: str, token: str | None) -> dict[str, Any]:
    alerts: list[str] = []
    notes: list[str] = []
    result: dict[str, Any] = {
        "status": "PASS",
        "repo": repo_slug,
        "token_present": bool(token),
        "alerts": alerts,
        "notes": notes,
    }

    if not token:
        result["status"] = "SKIPPED"
        notes.append("Kein GITHUB_TOKEN/GH_TOKEN verfügbar – GitHub-API-Audit übersprungen.")
        return result

    # 4a. Repo-Metadaten & Secret Scanning
    st_repo, repo_data = github_api_get(f"/repos/{repo_slug}", token)
    if st_repo == 200 and isinstance(repo_data, dict):
        sec = repo_data.get("security_and_analysis") or {}
        result["default_branch"] = repo_data.get("default_branch")
        result["secret_scanning"] = (sec.get("secret_scanning") or {}).get("status")
        result["push_protection"] = (sec.get("secret_scanning_push_protection") or {}).get("status")
    else:
        notes.append(f"Repo-Metadaten HTTP {st_repo}")

    # 4b. Letzter Commit auf main
    st_commit, commit_data = github_api_get(f"/repos/{repo_slug}/commits/main", token)
    if st_commit == 200 and isinstance(commit_data, dict):
        author_login = (commit_data.get("author") or {}).get("login")
        committer_login = (commit_data.get("committer") or {}).get("login")
        commit_info = commit_data.get("commit") or {}
        result["latest_commit"] = {
            "sha": (commit_data.get("sha") or "")[:12],
            "author_login": author_login,
            "committer_login": committer_login,
            "date": (commit_info.get("author") or {}).get("date"),
            "message": (commit_info.get("message") or "").splitlines()[0][:120],
        }
        if author_login and author_login not in ALLOWED_COLLABORATORS:
            alerts.append(f"Unbekannter Commit-Autor auf main: {author_login}")
    else:
        notes.append(f"Commit-Abruf HTTP {st_commit}")

    # 4c. GitHub Pages https_enforced prüfen
    st_pages, pages_data = github_api_get(f"/repos/{repo_slug}/pages", token)
    if st_pages == 200 and isinstance(pages_data, dict):
        https_enforced = bool(pages_data.get("https_enforced"))
        result["pages"] = {
            "status": pages_data.get("status"),
            "https_enforced": https_enforced,
            "html_url": pages_data.get("html_url"),
        }
        if not https_enforced:
            alerts.append("GitHub Pages https_enforced ist NICHT aktiv!")
    elif st_pages in (401, 403):
        result["pages"] = {"status": "unavailable_token_scope", "http_status": st_pages}
        notes.append("GitHub Pages API benötigt erweiterten Token-Scope (Live HTTPS/301 über Check 1 verifiziert).")
    else:
        notes.append(f"Pages-API HTTP {st_pages}")

    # 4d. Collaborators prüfen (nur PeriBHM und tobiasjana11-bot erlaubt)
    st_collab, collab_data = github_api_get(f"/repos/{repo_slug}/collaborators", token)
    if st_collab == 200 and isinstance(collab_data, list):
        logins = sorted({c.get("login", "") for c in collab_data if isinstance(c, dict)})
        unexpected = sorted(set(logins) - ALLOWED_COLLABORATORS)
        result["collaborators"] = logins
        if unexpected:
            alerts.append(f"UNAUTORISIERTE COLLABORATORS ENTDECKT: {unexpected}")
    elif st_collab in (401, 403):
        result["collaborators"] = "unavailable_token_scope"
        notes.append("Collaborators-API benötigt push/admin Token-Scope (Standard-Actions-Token hat read-only).")
    else:
        notes.append(f"Collaborators-API HTTP {st_collab}")

    if alerts:
        result["status"] = "FAIL"
    return result


# ---------------------------------------------------------------------------
# Check 5: Aggregiertes Zugriffs- & Besucher-Traffic-Log
# ---------------------------------------------------------------------------
def check_github_traffic(repo_slug: str, token: str | None) -> dict[str, Any]:
    if not token:
        return {"status": "SKIPPED", "reason": "Kein Token gesetzt"}

    st_views, data = github_api_get(f"/repos/{repo_slug}/traffic/views", token)
    if st_views == 200 and isinstance(data, dict):
        return {
            "status": "PASS",
            "window_days": 14,
            "views_total": data.get("count", 0),
            "unique_visitors": data.get("uniques", 0),
            "daily_points": len(data.get("views") or []),
            "recent_days": (data.get("views") or [])[-7:],
        }
    if st_views in (401, 403):
        return {
            "status": "UNAVAILABLE_TOKEN_SCOPE",
            "http_status": st_views,
            "note": "Traffic-API benötigt Push-/Administration-Scope (Standard-GITHUB_TOKEN ist read-only; kein Fehler).",
        }
    return {
        "status": "UNAVAILABLE",
        "http_status": st_views,
        "note": f"Traffic-API lieferte HTTP {st_views}.",
    }


def render_markdown_summary(report: dict[str, Any]) -> str:
    overall = report["overall_status"]
    badge = "✅ PASS" if overall == "PASS" else "🚨 SECURITY ALERT (FAIL)"
    checks = report["checks"]
    tls = checks["https_tls"].get("tls") or {}
    integ = checks["integrity"]
    scan = checks["malware_headers"]
    repo = checks["repo_audit"]
    traffic = checks["traffic"]

    lines = [
        f"# CYBORG 24/7 Security Audit — {badge}",
        "",
        f"- **Zeitpunkt (UTC):** `{report['timestamp_utc']}`",
        f"- **Ziel-URL:** {report['base_url']}",
        f"- **Repository:** `{report['repo_slug']}`",
        f"- **Alarme insgesamt:** `{len(report['all_alerts'])}`",
        "",
        "| Check | Status | Details |",
        "| --- | --- | --- |",
        f"| 1. HTTPS & TLS | `{checks['https_tls']['status']}` | HTTP `{checks['https_tls'].get('https_status')}`, TLS `{tls.get('version', 'n/a')}` ({tls.get('days_remaining', 'n/a')} Tage gültig), Redirect `{((checks['https_tls'].get('http_redirect') or {}).get('status', 'n/a'))}` |",
        f"| 2. SHA-256 Integrität | `{integ['status']}` | Repo `{integ.get('local_verified', 0)}/{integ.get('manifest_files_count', 0)}` OK, Live `{sum(1 for x in integ.get('live_files_checked', []) if x.get('match'))}/{len(integ.get('live_files_checked', []))}` Byte-identisch |",
        f"| 3. Schadcode & CSP/SRI | `{scan['status']}` | `{scan.get('scanned_files', 0)}` Dateien gescannt (`{scan.get('html_files_checked', 0)}` HTML), Malware `{len(scan.get('malware_hits', []))}`, Header/SRI-Fehler `{len(scan.get('header_issues', []))}` |",
        f"| 4. Repo- & Intrusion-Audit | `{repo['status']}` | Secret Scanning `{repo.get('secret_scanning', 'n/a')}`, Collaborators `{repo.get('collaborators', 'n/a')}`, Commit `{(repo.get('latest_commit') or {}).get('sha', 'n/a')}` |",
        f"| 5. Besucher-Traffic (14 Tage) | `{traffic['status']}` | Views `{traffic.get('views_total', 'n/a')}`, Unique Visitors `{traffic.get('unique_visitors', 'n/a')}` |",
        "",
    ]

    if report["all_alerts"]:
        lines.append("## 🚨 Erkannte Sicherheitsalarme")
        lines.append("")
        for a in report["all_alerts"]:
            lines.append(f"- {a}")
        lines.append("")

    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description="CYBORG 24/7 Website Security & Integrity Monitor")
    parser.add_argument(
        "--repo-dir",
        type=Path,
        default=Path(__file__).resolve().parent.parent,
        help="Pfad zum Repository-Wurzelverzeichnis",
    )
    parser.add_argument("--base-url", default=DEFAULT_BASE_URL, help="Live-URL der GitHub-Pages-Seite")
    parser.add_argument("--repo-slug", default=DEFAULT_REPO_SLUG, help="GitHub owner/repo")
    parser.add_argument(
        "--json-out",
        type=Path,
        default=None,
        help="Ausgabepfad für JSON-Report (Default: security/latest-audit-report.json)",
    )
    parser.add_argument("--summary-md", type=Path, default=None, help="Optionaler Markdown-Summary-Pfad")
    parser.add_argument("--skip-live", action="store_true", help="Live-HTTP/TLS-Checks überspringen")
    parser.add_argument(
        "--live-retry-seconds",
        type=int,
        default=0,
        help="Maximale Wartezeit in Sekunden bei Live-SHA-256-Propagierung nach einem Push",
    )
    args = parser.parse_args()

    repo_dir: Path = args.repo_dir.resolve()
    json_out: Path = args.json_out if args.json_out else (repo_dir / "security" / "latest-audit-report.json")
    token = resolve_github_token()

    c1 = check_https_and_tls(args.base_url, args.skip_live)
    c2 = check_integrity(repo_dir, args.base_url, args.skip_live, args.live_retry_seconds)
    c3 = check_malware_and_headers(repo_dir)
    c4 = check_github_repo_audit(args.repo_slug, token)
    c5 = check_github_traffic(args.repo_slug, token)

    all_alerts: list[str] = []
    for key, chk in (("https_tls", c1), ("integrity", c2), ("malware_headers", c3), ("repo_audit", c4)):
        for alert in chk.get("alerts") or []:
            all_alerts.append(f"[{key}] {alert}")

    overall_status = "FAIL" if all_alerts else "PASS"

    report: dict[str, Any] = {
        "schema": "cyborg-audit-report-v1",
        "agent": "cyborg-cybersec-guardian",
        "timestamp_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "base_url": args.base_url,
        "repo_slug": args.repo_slug,
        "overall_status": overall_status,
        "all_alerts": all_alerts,
        "checks": {
            "https_tls": c1,
            "integrity": c2,
            "malware_headers": c3,
            "repo_audit": c4,
            "traffic": c5,
        },
    }

    json_out.parent.mkdir(parents=True, exist_ok=True)
    json_out.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    summary_md = render_markdown_summary(report)
    if args.summary_md:
        args.summary_md.parent.mkdir(parents=True, exist_ok=True)
        with args.summary_md.open("a", encoding="utf-8") as fh:
            fh.write(summary_md + "\n")

    print(summary_md)
    print(f"JSON-Report geschrieben: {json_out}")
    return 0 if overall_status == "PASS" else 1


if __name__ == "__main__":
    sys.exit(main())
