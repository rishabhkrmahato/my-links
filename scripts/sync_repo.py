#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Rishabh Kumar Mahato (rishabhkrm) | https://github.com/rishabhkrmahato/my-links
"""
Syncs README.md, _routes.json, and routes.json from _redirects.
Run automatically by GitHub Actions on every push to main (or manually anytime).

Notes:
- Any route starting with "/_" (e.g., "/_assets/favicon") is treated as an internal
  route: it is excluded from README.md and public routes.json, while STILL being
  added to _routes.json excludes so it stays 100% static (0 Worker quota).
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

BASE_URL = "https://drrkm.pages.dev"
ROOT = Path(__file__).resolve().parent.parent
REDIRECTS_PATH = ROOT / "_redirects"
README_PATH = ROOT / "README.md"
ROUTES_PATH = ROOT / "_routes.json"
PUBLIC_ROUTES_PATH = ROOT / "routes.json"

START_MARKER = "<!-- LINKS:START -->"
END_MARKER = "<!-- LINKS:END -->"

# Static paths that should NEVER invoke Pages Functions (saves Worker request quota)
BASE_EXCLUDES = [
    "/",
    "/index.html",
    "/404.html",
    "/routes.json",
    "/robots.txt",
    "/favicon.ico",
    "/favicon.svg",
    "/apple-touch-icon.png",
    "/apple-touch-icon-precomposed.png",
    "/mail",
    "/mail/*",
    "/maker",
    "/maker/*",
    "/assets/*",
]

SECTION_RE = re.compile(r"^#\s*---\s*(.+?)\s*---\s*$")
DYNAMIC_BANNER_RE = re.compile(r"^#\s*DYNAMIC\s+RULES", re.IGNORECASE)


def parse_redirects(text: str) -> tuple[list[dict], list[dict], list[dict]]:
    """
    Returns (public_sections, public_routes, internal_routes).
    Routes starting with '/_' go to internal_routes so they stay static in _routes.json
    without appearing in README.md or public routes.json.
    """
    sections: list[dict] = []
    current_section: dict | None = None
    public_routes: list[dict] = []
    internal_routes: list[dict] = []

    def ensure_section(title: str) -> dict:
        for sec in sections:
            if sec["title"] == title:
                return sec
        sec = {"title": title, "items": []}
        sections.append(sec)
        return sec

    for raw_line in text.splitlines():
        line = raw_line.strip()
        if not line:
            continue

        if line.startswith("#"):
            m = SECTION_RE.match(line)
            if m:
                current_section = ensure_section(m.group(1).strip())
            elif DYNAMIC_BANNER_RE.match(line):
                current_section = ensure_section("Dynamic Shortcuts")
            continue

        parts = line.split()
        if len(parts) < 2:
            continue

        path = parts[0]
        target = parts[1]
        status = parts[2] if len(parts) >= 3 else "302"

        if not path.startswith("/"):
            continue

        is_dynamic = ("*" in path) or (":" in path)
        is_internal = path.startswith("/_")

        if is_internal:
            internal_routes.append(
                {
                    "path": path,
                    "target": target,
                    "status": status,
                    "dynamic": is_dynamic,
                    "section": "Internal",
                }
            )
            continue

        if current_section is None:
            current_section = ensure_section("Links")

        item = {
            "path": path,
            "target": target,
            "status": status,
            "dynamic": is_dynamic,
            "section": current_section["title"],
        }
        current_section["items"].append(item)
        public_routes.append(item)

    # Include static helper page /mail if mail/index.html exists and /mail isn't in _redirects
    mail_page = ROOT / "mail" / "index.html"
    if mail_page.exists() and not any(r["path"] == "/mail" for r in public_routes):
        sec = ensure_section("Messaging & Contact")
        mail_item = {
            "path": "/mail",
            "target": "Direct email helper (mail/index.html)",
            "status": "page",
            "dynamic": False,
            "section": sec["title"],
            "isStaticPage": True,
        }
        sec["items"].append(mail_item)
        public_routes.append(mail_item)

    sections = [s for s in sections if s["items"]]
    return sections, public_routes, internal_routes


def group_section_items(items: list[dict]) -> list[dict]:
    """
    Merges aliases within the same section that share the exact same destination URL
    (e.g., /upi and /pay -> https://rishabhkrmahato.github.io/upi.html) into a single
    grouped entry so README.md and index.html stay clean with zero duplicate rows.
    """
    grouped: list[dict] = []
    by_key: dict[tuple[str, bool], dict] = {}

    for item in items:
        key = (item["target"], bool(item["dynamic"]))
        if key in by_key:
            by_key[key]["paths"].append(item["path"])
        else:
            entry = {
                "paths": [item["path"]],
                "target": item["target"],
                "status": item["status"],
                "dynamic": bool(item["dynamic"]),
                "isStaticPage": bool(item.get("isStaticPage")),
            }
            by_key[key] = entry
            grouped.append(entry)

    return grouped


def build_readme_links_md(sections: list[dict]) -> str:
    blocks: list[str] = []
    for sec in sections:
        blocks.append(f"### {sec['title']}\n")
        blocks.append("| Short URL | Destination |")
        blocks.append("| :--- | :--- |")
        for entry in group_section_items(sec["items"]):
            paths = entry["paths"]
            target = entry["target"]
            if entry["dynamic"]:
                short_cell = " · ".join(f"`{BASE_URL}{p}`" for p in paths)
                target_cell = f"`{target}`"
            elif entry["isStaticPage"]:
                short_cell = "<br>".join(
                    f"[{BASE_URL}{p}]({BASE_URL}{p})" for p in paths
                )
                target_cell = "Static email helper page (`mail/index.html`)"
            else:
                short_cell = "<br>".join(
                    f"[{BASE_URL}{p}]({BASE_URL}{p})" for p in paths
                )
                safe_target = target.replace("|", "%7C")
                target_cell = f"<{safe_target}>"
            blocks.append(f"| {short_cell} | {target_cell} |")
        blocks.append("")
    return "\n".join(blocks).strip()


def update_readme(sections: list[dict]) -> None:
    generated = build_readme_links_md(sections)
    if README_PATH.exists():
        content = README_PATH.read_text(encoding="utf-8")
    else:
        content = ""

    if START_MARKER in content and END_MARKER in content:
        updated = re.sub(
            rf"({re.escape(START_MARKER)}).*?({re.escape(END_MARKER)})",
            lambda m: f"{m.group(1)}\n\n{generated}\n\n{m.group(2)}",
            content,
            flags=re.DOTALL,
        )
    else:
        updated = (
            "# my-links (`drrkm.pages.dev`)\n\n"
            "Personal custom URL redirect hub powered by Cloudflare Pages.\n\n"
            "## Permanent Links\n\n"
            f"{START_MARKER}\n\n"
            f"{generated}\n\n"
            f"{END_MARKER}\n"
        )

    README_PATH.write_text(updated.rstrip() + "\n", encoding="utf-8", newline="\n")


def update_routes_json(public_routes: list[dict], internal_routes: list[dict]) -> None:
    """
    Cloudflare Pages _routes.json supports at most 100 total rules (include + exclude).
    We include ["/*"] (1 rule) and exclude up to 99 paths in strict priority order:
    BASE_EXCLUDES -> wildcard /* rules -> internal /_* routes -> individual public routes.
    """
    excludes: list[str] = []
    seen: set[str] = set()
    skipped: list[str] = []

    def add_exclude(rule: str) -> None:
        if not rule.startswith("/"):
            return
        if ":" in rule:
            return
        if "*" in rule and not rule.endswith("/*"):
            return
        if rule in seen:
            return
        seen.add(rule)
        if len(excludes) >= 99:
            skipped.append(rule)
            return
        excludes.append(rule)

    # 1. Base static exclusions
    for base in BASE_EXCLUDES:
        add_exclude(base)

    # 2. Wildcard routes (e.g. /gh/*, /io/*)
    for r in public_routes + internal_routes:
        if r["dynamic"] and r["path"].endswith("/*"):
            add_exclude(r["path"])

    # 3. Internal /_* routes (guaranteed static before public links fill the cap)
    for r in internal_routes:
        add_exclude(r["path"])

    # 4. Remaining individual public routes
    for r in public_routes:
        if not r["dynamic"]:
            add_exclude(r["path"])

    if skipped:
        print(
            f"WARNING: _routes.json reached the 99-exclude cap (100 total rules); "
            f"skipped {len(skipped)} overflow route(s) (still work via context.next()): "
            + ", ".join(skipped),
            file=sys.stderr,
        )
    elif len(excludes) >= 90:
        print(
            f"WARNING: _routes.json has {len(excludes)}/99 excludes ({len(excludes) + 1}/100 total rules); "
            "approaching Cloudflare Pages 100-rule limit.",
            file=sys.stderr,
        )

    payload = {
        "version": 1,
        "include": ["/*"],
        "exclude": excludes,
    }
    ROUTES_PATH.write_text(
        json.dumps(payload, indent=2) + "\n", encoding="utf-8", newline="\n"
    )


def update_public_routes_json(sections: list[dict]) -> None:
    """
    Writes root /routes.json (public directory manifest used by index.html, 404.html,
    and /maker). Internal /_* routes are intentionally omitted.
    """
    grouped_sections = [
        {
            "title": sec["title"],
            "items": group_section_items(sec["items"]),
        }
        for sec in sections
    ]

    flat_routes = [
        {
            "path": r["path"],
            "target": r["target"],
            "section": r["section"],
            "dynamic": bool(r["dynamic"]),
            "isStaticPage": bool(r.get("isStaticPage")),
        }
        for sec in sections
        for r in sec["items"]
    ]

    payload = {
        "baseUrl": BASE_URL,
        "count": len(flat_routes),
        "sections": grouped_sections,
        "routes": flat_routes,
    }
    PUBLIC_ROUTES_PATH.write_text(
        json.dumps(payload, indent=2) + "\n", encoding="utf-8", newline="\n"
    )


def expand_redirects(dest_path: Path) -> None:
    """
    Writes an expanded copy of _redirects to dest_path, emitting a trailing-slash
    (or slash-stripped) twin immediately after each static public rule so both
    /slug and /slug/ resolve at 0 Worker quota while Git _redirects stays single-line.
    """
    text = REDIRECTS_PATH.read_text(encoding="utf-8")
    raw_lines = text.splitlines()

    existing_sources: set[str] = set()
    for raw_line in raw_lines:
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        parts = line.split()
        if len(parts) >= 2 and parts[0].startswith("/"):
            existing_sources.add(parts[0])

    out_lines: list[str] = []
    emitted: set[str] = set()
    added = 0

    for raw_line in raw_lines:
        out_lines.append(raw_line)
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        parts = line.split()
        if len(parts) < 2:
            continue
        path = parts[0]
        target = parts[1]
        status = parts[2] if len(parts) >= 3 else "302"

        if (
            not path.startswith("/")
            or path == "/"
            or ("*" in path or ":" in path)
            or path.startswith("/_")
        ):
            continue

        alt = path.rstrip("/") if path.endswith("/") else path + "/"
        if alt and alt not in existing_sources and alt not in emitted:
            out_lines.append(f"{alt} {target} {status}")
            emitted.add(alt)
            added += 1

    dest_path.parent.mkdir(parents=True, exist_ok=True)
    dest_path.write_text("\n".join(out_lines) + "\n", encoding="utf-8", newline="\n")
    print(f"Expanded {dest_path.as_posix()}: +{added} trailing-slash rules")


def main() -> None:
    if len(sys.argv) >= 2 and sys.argv[1] == "--expand-redirects":
        if len(sys.argv) != 3 or not sys.argv[2].strip():
            raise SystemExit(
                "Usage: python3 scripts/sync_repo.py --expand-redirects <dest_path>"
            )
        if not REDIRECTS_PATH.exists():
            raise SystemExit("_redirects file not found.")
        expand_redirects(Path(sys.argv[2]))
        return
    if len(sys.argv) != 1:
        raise SystemExit(
            "Usage: python3 scripts/sync_repo.py [--expand-redirects <dest_path>]"
        )

    if not REDIRECTS_PATH.exists():
        raise SystemExit("_redirects file not found.")
    redirects_text = REDIRECTS_PATH.read_text(encoding="utf-8")
    sections, public_routes, internal_routes = parse_redirects(redirects_text)
    update_readme(sections)
    update_routes_json(public_routes, internal_routes)
    update_public_routes_json(sections)
    print(
        f"Synced {len(public_routes)} public routes ({len(internal_routes)} internal) "
        f"across {len(sections)} sections."
    )


if __name__ == "__main__":
    main()
