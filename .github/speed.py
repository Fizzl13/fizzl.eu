#!/usr/bin/env python3
"""Makes a site folder quick to load, just before the deploy uploads it (never committed):

Every script and style a page asks for gets a copy with its content's hash in the name (style.css -> style.1f0c9b2a7d.css)
and a compressed copy next to that one (style.1f0c9b2a7d.css.gz; Strato only compresses pages). The page asks for that
name instead. So a browser may keep the file for a year (.htaccess): a changed file has another name, and a file with a
hash in its name is never written again. The files under their own name stay as they were, for whoever asks for those.
The ?v= numbers in the repository are only for reading: forgetting to raise one can't leave visitors with an old script.

    python3 .github/speed.py _hashed _site

The copies go to _hashed/_site/, because the deploy uploads them first and only adds new ones. The same script as in
fizzl-subsites (.github/scripts/speed.py), where data-three and data-bloom name a script that another script loads.
"""
import gzip
import hashlib
import pathlib
import re
import sys

TAG = re.compile(r"<(?:script|link)\b[^>]*>")
# Addresses on other sites don't match a file here.
REF = re.compile(r'(\s(?:src|href|data-three|data-bloom)=")([^"?#:]+)\.(js|css)(?:\?v=[^"&#]*)?(")')


def speed(root: pathlib.Path, out: pathlib.Path) -> tuple[int, int, int]:
    made: dict[pathlib.Path, tuple[int, int]] = {}
    top = root.resolve()

    def hashed(page: pathlib.Path, m: re.Match) -> str:
        before, path, kind, after = m.groups()
        name = f"{path}.{kind}"
        file = (root / name.lstrip("/") if name.startswith("/") else page.parent / name).resolve()
        if not file.is_file() or top not in file.parents:
            return m.group(0)
        raw = file.read_bytes()
        tail = f".{hashlib.sha256(raw).hexdigest()[:10]}.{kind}"
        copy = out / file.relative_to(top).with_suffix("").with_name(file.stem + tail)
        if copy not in made:
            copy.parent.mkdir(parents=True, exist_ok=True)
            copy.write_bytes(raw)
            small = gzip.compress(raw, 9, mtime=0)
            copy.with_name(copy.name + ".gz").write_bytes(small)
            made[copy] = (len(raw), len(small))
        return f"{before}{path}{tail}{after}"

    for page in sorted(root.rglob("*.html")):
        text = page.read_text(encoding="utf-8")
        new = TAG.sub(lambda tag: REF.sub(lambda m: hashed(page, m), tag.group(0)), text)
        if new != text:
            page.write_text(new, encoding="utf-8")
    return len(made), sum(a for a, _ in made.values()), sum(b for _, b in made.values())


if __name__ == "__main__":
    copies = pathlib.Path(sys.argv[1])
    for name in sys.argv[2:]:
        n, before, after = speed(pathlib.Path(name), copies / name)
        print(f"{name}: {n} scripts and styles, {before // 1024} kB -> {after // 1024} kB")
        if not n:
            sys.exit(f"{name}: no page asks for a script or style of its own; that can't be right")
