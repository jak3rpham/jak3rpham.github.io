"""Cut the homepage sign fonts down to the letters on the signs.

Change a sign's name in the page, change it here too, then run:
    python scripts/sign-fonts.py        (needs: pip install fonttools brotli)
"""
import os
from fontTools import subset

SIGNS = {
    "bagel-fat-one-400-latin-559d": "Keypals",
    "old-standard-tt-400-latin": "Messtar",
    "mali-700-latin": "Nhà Mình",
    "archivo-100-900-wdth-latin": "Vitalité VITALITÉ terra",
    "fraunces-100-900-latin": "IELTS Studio",
    "grenze-gotisch-100-900-latin": "Bóng Vespera",
}
FONTS = os.path.join(os.path.dirname(__file__), "..", "public", "fonts")

for name, text in SIGNS.items():
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    opts.notdef_outline = True
    font = subset.load_font(f"{FONTS}/{name}.woff2", opts)
    cut = subset.Subsetter(opts)
    cut.populate(text=text + " ")
    cut.subset(font)
    subset.save_font(font, f"{FONTS}/sign-{name}.woff2", opts)
    print(name, os.path.getsize(f"{FONTS}/{name}.woff2"), "->", os.path.getsize(f"{FONTS}/sign-{name}.woff2"))
