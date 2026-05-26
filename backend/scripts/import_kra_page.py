import re
import sys
from html import unescape
from pathlib import Path
from urllib.parse import urlparse

import requests


def slugify(text: str) -> str:
    text = text.strip().lower()
    text = re.sub(r"[^a-z0-9]+", "-", text)
    text = text.strip("-")
    return text or "kra-doc"


def html_to_text(html: str) -> str:
    # remove scripts/styles
    html = re.sub(r"<script[^>]*>.*?</script>", " ", html, flags=re.S | re.I)
    html = re.sub(r"<style[^>]*>.*?</style>", " ", html, flags=re.S | re.I)

    # replace some block tags with newlines
    html = re.sub(r"</(p|div|li|h1|h2|h3|h4|tr|br)>", "\n", html, flags=re.I)

    # strip remaining tags
    html = re.sub(r"<[^>]+>", " ", html)

    text = unescape(html)
    text = re.sub(r"[ \t\r\f\v]+", " ", text)
    text = re.sub(r"\n\s*\n+", "\n\n", text)
    return text.strip()


def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: python scripts/import_kra_page.py <kra_url> [output_name]")
        return 2

    url = sys.argv[1].strip()
    parsed = urlparse(url)
    if parsed.scheme not in {"http", "https"}:
        print("URL must start with http:// or https://")
        return 2

    # Keep the prototype scoped to official KRA pages
    if parsed.netloc not in {"www.kra.go.ke", "kra.go.ke"}:
        print("Only kra.go.ke URLs are allowed for this importer.")
        return 2

    out_name = sys.argv[2].strip() if len(sys.argv) >= 3 else slugify(parsed.path or parsed.netloc)

    r = requests.get(url, timeout=30)
    r.raise_for_status()

    text = html_to_text(r.text)

    kb_dir = Path(__file__).resolve().parents[1] / "knowledge"
    kb_dir.mkdir(parents=True, exist_ok=True)

    out_path = kb_dir / f"{out_name}.txt"
    out_path.write_text(text, encoding="utf-8")

    print(f"Saved: {out_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
