"""Print-style halftone versions of site images for the noir option.
Run from the repo root: python scripts/lab-halftone.py"""
import os
import numpy as np
from PIL import Image, ImageFilter, ImageOps

SRC, OUT = "public/images", "public/images/lab/noir"
JOBS = [  # name, source, crop (l,t,r,b as fractions), width, dot pitch, gamma
    ("portrait", "hero-portrait.webp", (0, 0, 1, .92), 1000, 8, .8),
    ("vitalite", "vitalite/hero.webp", (0, 0, 1, 1), 1600, 9, .85),
    ("armillary", "messtar/armillary.webp", (0, 0, 1, 1), 685, 6, .8),
    ("keypals", "keypals/hero-poster.webp", (0, 0, 1, 1), 1400, 8, 1.15),
    ("cat", "keypals/coat-tuxedo.webp", (0, 0, 1, 1), 864, 8, 1.1),
    ("nhaminh", "nha-minh/12-hai-man-hinh.png", (0, 0, 1, 1), 1400, 6, 1.5),
    ("terra", "terra-outsourcing-preview.webp", (0, 0, 1, .494), 1100, 6, 1.0),
    ("press", "visuals/publishing-machine.webp", (0, 0, 1, 1), 1200, 8, .75),
    ("ielts", "ielts-preview.webp", (0, 0, 1, 1), 1100, 6, 1.3),
    ("uphub", "uphub.webp", (0, 0, 1, 1), 1100, 6, 1.0),
    ("aru-s02", "aru-otoko/stills/s02-crowd.webp", (0, 0, 1, 1), 900, 7, .6),
    ("aru-s03", "aru-otoko/stills/s03-crossing.webp", (0, 0, 1, 1), 900, 7, .55),
    ("aru-s05", "aru-otoko/stills/s05-rooftop.webp", (0, 0, 1, 1), 900, 7, .55),
    ("badminton", "badminton-preview.webp", (0, 0, 1, .92), 1100, 6, 1.3),
]


def halftone(im, pitch):
    s = 2
    g = np.asarray(im.resize((im.width * s, im.height * s), Image.LANCZOS), float) / 255
    h, w = g.shape
    y, x = np.mgrid[0:h, 0:w]
    p, a = pitch * s, np.pi / 4
    u, v = (x * np.cos(a) + y * np.sin(a)) / p, (-x * np.sin(a) + y * np.cos(a)) / p
    screen = (np.cos(2 * np.pi * u) + np.cos(2 * np.pi * v)) / 4 + .5
    tone = np.clip((g - .5) * 1.25 + .5, 0, 1)
    ink = np.clip((tone - (screen * .84 + .08)) * 9 + .5, 0, 1)
    return Image.fromarray((ink * 255).astype("uint8")).resize(im.size, Image.LANCZOS)


os.makedirs(OUT, exist_ok=True)
for name, src, c, width, pitch, gamma in JOBS:
    im = Image.open(f"{SRC}/{src}").convert("RGBA")
    ground = Image.new("RGBA", im.size, "white")
    ground.alpha_composite(im)
    im = ground.convert("L")
    im = im.crop((int(c[0] * im.width), int(c[1] * im.height), int(c[2] * im.width), int(c[3] * im.height)))
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im = ImageOps.autocontrast(im, cutoff=1)
    im = im.point([round(255 * (i / 255) ** gamma) for i in range(256)])
    im = im.filter(ImageFilter.UnsharpMask(3, 160, 2))
    out = halftone(im, pitch)
    out.save(f"{OUT}/{name}.webp", quality=52, method=6)
    print(name, out.size, os.path.getsize(f"{OUT}/{name}.webp") // 1024, "KB")
