#!/usr/bin/env python3
# -*- coding: utf-8 -*-
r"""Embed the Computer Modern (LaTeX) fonts in every page, so each HTML file stays self-contained.

    python tools/embed-fonts.py                         # rewrite the block between /*FONTS-START*/ and /*FONTS-END*/
    python tools/embed-fonts.py --src <folder of cmun*.otf>

The fonts are Computer Modern Unicode (CMU, SIL Open Font License 1.1), taken from a TeX Live installation
(texmf-dist/fonts/opentype/public/cm-unicode). Each one is cut down to the Latin characters the pages use and
written into the page as base64 WOFF2. Needs: pip install fonttools brotli.
"""
import base64
import io
import pathlib
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
PAGES = [ROOT / "index.html", *sorted(ROOT.glob("*/index.html"))]
DEFAULT_SRC = [pathlib.Path(p) for p in (
    r"D:\texlive\2026\texmf-dist\fonts\opentype\public\cm-unicode",
    "/usr/share/texmf/fonts/opentype/public/cm-unicode",
    "/usr/local/texlive/2026/texmf-dist/fonts/opentype/public/cm-unicode",
)]
# family, weight, style, file
FACES = [
    ("CMU Serif", 400, "normal", "cmunrm.otf"),
    ("CMU Serif", 400, "italic", "cmunti.otf"),
    ("CMU Serif", 700, "normal", "cmunbx.otf"),
    ("CMU Sans", 400, "normal", "cmunss.otf"),
    ("CMU Sans", 700, "normal", "cmunsx.otf"),
    ("CMU Mono", 400, "normal", "cmuntt.otf"),
]
# Basic Latin, Latin-1, and the dashes, quotes, minus, dots and arrow the pages use
UNICODES = [*range(0x20, 0x7F), *range(0xA0, 0x100), 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D,
            0x2026, 0x2212, 0x2192, 0x2032]
START, END = "/*FONTS-START*/", "/*FONTS-END*/"


def woff2_subset(path):
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["kern", "liga"]
    opts.name_IDs = [1, 2]
    opts.notdef_outline = True
    font = TTFont(path)
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=UNICODES)
    sub.subset(font)
    font.flavor = "woff2"
    buf = io.BytesIO()
    font.save(buf)
    return buf.getvalue()


def main(argv):
    src = pathlib.Path(argv[argv.index("--src") + 1]) if "--src" in argv else next((p for p in DEFAULT_SRC if p.exists()), None)
    if src is None:
        raise SystemExit("cm-unicode fonts not found; pass --src <folder>")
    rules, total = [], 0
    for family, weight, style, name in FACES:
        data = woff2_subset(src / name)
        total += len(data)
        rules.append("@font-face{font-family:\"%s\";font-weight:%d;font-style:%s;font-display:block;"
                     "src:url(data:font/woff2;base64,%s) format(\"woff2\")}"
                     % (family, weight, style, base64.b64encode(data).decode("ascii")))
    block = (START + "\n/* Computer Modern Unicode (SIL OFL 1.1), Latin subset; written by tools/embed-fonts.py */\n"
             + "\n".join(rules) + "\n" + END)
    for page in PAGES:
        t = page.read_text(encoding="utf-8")
        if START not in t:
            print("skip (no font block):", page.relative_to(ROOT))
            continue
        a, b = t.index(START), t.index(END) + len(END)
        page.write_text(t[:a] + block + t[b:], encoding="utf-8", newline="\n")
        print("fonts embedded:", page.relative_to(ROOT))
    print("%d faces, %.0f KB of WOFF2 per page" % (len(FACES), total / 1024))


if __name__ == "__main__":
    main(sys.argv[1:])
