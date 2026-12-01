#!/usr/bin/env python3
"""
Syncs README.md, _routes.json, and maker/static-routes.json from _redirects.
Run automatically by GitHub Actions on every push to main (or manually anytime).
"""

from __future__ import annotations

import json
import re
from pathlib import Path

BASE_URL = "https://drrkm.pages.dev"
ROOT = Path(__file__).resolve().parent.parent
REDIRECTS_PATH = ROOT / "_redirects"
README_PATH = ROOT / "README.md"
ROUTES_PATH = ROOT / "_routes.json"
STATIC_ROUTES_PATH = ROOT / "maker" / "static-routes.json"

START_MARKER = "<!-- LINKS:START -->"
END_MARKER = "<!-- LINKS:END -->"

# Core static paths that should NEVER invoke Pages Functions
BASE_EXCLUDES = [
    "/",
    "/404.html",
    "/robots.txt",
    "/favicon.ico",
    "/favicon.svg",
    "/mail",
    "/mail/*",
    "/maker",
    "/maker/*",
]

SECTION_RE = re.compile(r"^#\s*---\s*(.+?)\s*---\s*$")
DYNAMIC_BANNER_RE = re.compile(r"^#\s*DYNAMIC\s+RULES", re.IGNORECASE)


def parse_redirects(text: str) -> tuple[list[dict], list[dict]]:
    """
    Returns (sections, all_routes).
    sections: [{"title": str, "items": [{"path": str, "target": str, "status": str, "dynamic": bool}]}]
    """
    sections: list[dict] = []
    current_section: dict | None = None
    all_routes: list[dict] = []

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
        all_routes.append(item)

    # Also surface static helper page /mail if mail/index.html exists and /mail isn't in _redirects
    mail_page = ROOT / "mail" / "index.html"
    if mail_page.exists() and not any(r["path"] == "/mail" for r in all_routes):
        sec = ensure_section("Messaging & Contact")
        mail_item = {
            "path": "/mail",
            "target": "Static email helper page (`mail/index.html`)",
            "status": "page",
            "dynamic": False,
            "section": sec["title"],
            "isStaticPage": True,
        }
        sec["items"].append(mail_item)
        all_routes.append(mail_item)

    # Drop empty sections (like commented-out placeholder sections)
    sections = [s for s in sections if s["items"]]
    return sections, all_routes


def build_readme_links_md(sections: list[dict]) -> str:
    blocks: list[str] = []
    for sec in sections:
        blocks.append(f"### {sec['title']}\n")
        blocks.append("| Short URL | Destination |")
        blocks.append("| :--- | :--- |")
        for item in sec["items"]:
            path = item["path"]
            target = item["target"]
            full_url = f"{BASE_URL}{path}"
            if item["dynamic"]:
                short_cell = f"`{full_url}`"
                target_cell = f"`{target}`"
            elif item.get("isStaticPage"):
                short_cell = f"[{full_url}]({full_url})"
                target_cell = target
            else:
                short_cell = f"[{full_url}]({full_url})"
                # Display clean readable target without breaking markdown pipes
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
            "Personal custom URL redirect hub powered by Cloudflare Pages (`_redirects` for permanent links + Workers KV for instant private quick links).\n\n"
            "## Active Permanent Links\n\n"
            f"{START_MARKER}\n\n"
            f"{generated}\n\n"
            f"{END_MARKER}\n"
        )

    README_PATH.write_text(updated.rstrip() + "\n", encoding="utf-8", newline="\n")


def update_routes_json(all_routes: list[dict]) -> None:
    """
    Cloudflare Pages _routes.json supports at most 100 total rules (include + exclude).
    We include ["/*"] (1 rule) and exclude up to 99 static & permanent _redirects paths
    so permanent links stay 100% static (unlimited clicks, 0 Function invocations).
    """
    excludes: list[str] = []
    seen: set[str] = set()

    def add_exclude(rule: str) -> None:
        if len(excludes) >= 99:
            return
        if not rule.startswith("/"):
            return
        # Cloudflare _routes.json only supports a trailing wildcard /* (not :param)
        if ":" in rule:
            return
        if "*" in rule and not rule.endswith("/*"):
            return
        if rule not in seen:
            seen.add(rule)
            excludes.append(rule)

    for base in BASE_EXCLUDES:
        add_exclude(base)

    # Prioritize wildcard rules like /gh/* first, then individual static routes
    for r in all_routes:
        if r["dynamic"] and r["path"].endswith("/*"):
            add_exclude(r["path"])

    for r in all_routes:
        if not r["dynamic"]:
            add_exclude(r["path"])

    payload = {
        "version": 1,
        "include": ["/*"],
        "exclude": excludes,
    }
    ROUTES_PATH.write_text(
        json.dumps(payload, indent=2) + "\n", encoding="utf-8", newline="\n"
    )


def update_static_routes_json(all_routes: list[dict]) -> None:
    STATIC_ROUTES_PATH.parent.mkdir(parents=True, exist_ok=True)
    cleaned = [
        {
            "path": r["path"],
            "target": r["target"],
            "section": r["section"],
            "dynamic": r["dynamic"],
        }
        for r in all_routes
    ]
    payload = {
        "baseUrl": BASE_URL,
        "count": len(cleaned),
        "routes": cleaned,
    }
    STATIC_ROUTES_PATH.write_text(
        json.dumps(payload, indent=2) + "\n", encoding="utf-8", newline="\n"
    )


def main() -> None:
    if not REDIRECTS_PATH.exists():
        raise SystemExit("_redirects file not found.")
    redirects_text = REDIRECTS_PATH.read_text(encoding="utf-8")
    sections, all_routes = parse_redirects(redirects_text)
    update_readme(sections)
    update_routes_json(all_routes)
    update_static_routes_json(all_routes)
    print(f"Synced {len(all_routes)} permanent routes across {len(sections)} sections.")


if __name__ == "__main__":
    main()
