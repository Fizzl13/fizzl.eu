#!/usr/bin/env python3
"""Makes a site folder quick to load, just before the deploy uploads it (never committed):

1. Every page's own scripts and styles get the file's hash as version (style.css?v=33 -> style.css?v=1f0c9b2a7d), so
   the browser may keep them for a year (.htaccess) and still gets a changed file at once. The numbers in the
   repository are only for reading; forgetting to raise one can't leave visitors with an old script.
2. A compressed copy next to each script and style (style.css.gz): Strato only compresses pages.

    python3 .github/speed.py _site
"""
import gzip
import hashlib
import pathlib
import re
import sys

TEXT = {".js", ".css", ".svg"}
# <script src="…"> and <link href="…">, with or without a version. Addresses on other sites don't match a file here.
REF = re.compile(r'(<(?:script|link)\b[^>]*?\b(?:src|href)=")([^"?#:]+\.(?:js|css))(?:\?v=[^"&#]*)?(")')


def stamp(root: pathlib.Path) -> int:
    done = 0
    for page in sorted(root.rglob("*.html")):
        text = page.read_text(encoding="utf-8")

        def version(m: re.Match) -> str:
            nonlocal done
            path = m.group(2)
            file = (root / path.lstrip("/") if path.startswith("/") else page.parent / path).resolve()
            if not file.is_file():
                return m.group(0)
            done += 1
            return f"{m.group(1)}{path}?v={hashlib.sha256(file.read_bytes()).hexdigest()[:10]}{m.group(3)}"

        new = REF.sub(version, text)
        if new != text:
            page.write_text(new, encoding="utf-8")
    return done


def squeeze(root: pathlib.Path) -> tuple[int, int, int]:
    n = before = after = 0
    for file in sorted(root.rglob("*")):
        if not file.is_file() or file.suffix not in TEXT:
            continue
        raw = file.read_bytes()
        small = gzip.compress(raw, 9, mtime=0)
        if len(raw) < 1000 or len(small) > len(raw) * 0.9:
            continue
        file.with_name(file.name + ".gz").write_bytes(small)
        n, before, after = n + 1, before + len(raw), after + len(small)
    return n, before, after


if __name__ == "__main__":
    for name in sys.argv[1:]:
        root = pathlib.Path(name)
        refs = stamp(root)
        n, before, after = squeeze(root)
        print(f"{name}: {refs} versions set, {n} files compressed, {before // 1024} kB -> {after // 1024} kB")
