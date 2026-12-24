# python scripts/bong-layers.py   cuts the /bong-vespera scene layers out of the campaign art (needs opencv-python, numpy, pillow)
import cv2
import numpy as np
from pathlib import Path
from PIL import Image

ART = Path("public/images/vng-demo")
OUT = ART / "valley"
OUT.mkdir(exist_ok=True)
read = lambda p: np.array(Image.open(ART / p).convert("RGB"))


def cut(img, rect, fg, bg=()):
    s = cv2.resize(img, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)
    h, w = s.shape[:2]
    m = np.full((h, w), cv2.GC_BGD, np.uint8)
    x0, y0, x1, y1 = (int(v * k) for v, k in zip(rect, (w, h, w, h)))
    m[y0:y1, x0:x1] = cv2.GC_PR_BGD
    for polys, v in ((fg, cv2.GC_FGD), (bg, cv2.GC_BGD)):
        for p in polys:
            cv2.fillPoly(m, [np.array([(int(x * w), int(y * h)) for x, y in p])], v)
    cv2.grabCut(s, m, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    a = np.isin(m, (1, 3)).astype(np.uint8) * 255
    return cv2.GaussianBlur(cv2.resize(a, (img.shape[1], img.shape[0]), interpolation=cv2.INTER_CUBIC), (0, 0), 1.2)


def behind(img, a, grow, rows=False):
    """The picture with the cut-out part painted over from its surroundings."""
    s = cv2.resize(img, (416, 624), interpolation=cv2.INTER_AREA)
    m = cv2.dilate(cv2.resize(a, (416, 624)), np.ones((grow, grow))) > 8
    if rows:
        fill = s.astype(np.float32)
        for y in np.flatnonzero(m.any(1)):
            x = np.flatnonzero(m[y])
            l, r = max(x[0] - 6, 0), min(x[-1] + 6, 415)
            k = np.linspace(0, 1, r - l + 1)[:, None]
            fill[y, l:r + 1] = fill[y, l] * (1 - k) + fill[y, r] * k
        fill = cv2.GaussianBlur(fill, (0, 0), 5)
    else:
        fill = cv2.inpaint(s, m.astype(np.uint8) * 255, 6, cv2.INPAINT_TELEA)
    fill = cv2.resize(fill, (img.shape[1], img.shape[0]), interpolation=cv2.INTER_CUBIC).astype(float)
    fill += np.random.default_rng(3).normal(0, 2.2, img.shape[:2])[..., None]
    k = cv2.GaussianBlur(cv2.resize(m.astype(np.float32), (img.shape[1], img.shape[0])), (0, 0), 6)[..., None]
    return np.clip(img * (1 - k) + fill * k, 0, 255).astype(np.uint8)


def save(name, img, a=None, box=None, w=None, small=1000, q=80):
    im = Image.fromarray(img if a is None else np.dstack([img, a]))
    W, H = im.size
    if box:
        im = im.crop([round(v * k) for v, k in zip(box, (W, H, W, H))])
    if w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(OUT / f"{name}.webp", quality=q, alpha_quality=80, method=4)
    if small:
        r = small / 1664 if not w else small / w
        im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS).save(OUT / f"{name}-s.webp", quality=q - 4, alpha_quality=80, method=4)


gate, enter = read("stills/kf1-the-gate-at-dawn.webp"), read("stills/kf2-the-wanderer-enters.webp")
path, face = read("stills/kf3-path-of-guardians.webp"), read("stills/kf4-the-kneeling-moment.webp")
ruin, poster = read("stills/kf5-after-the-recognition.webp"), read("final/ad-mockup-final.webp")

door = cut(gate, (.375, .515, .655, .83), [[(.40, .56), (.63, .56), (.64, .80), (.39, .80)]])
save("gate", gate, 255 - door)
save("door", gate, box=(.36, .5, .67, .84))

brim = [(.5141 + .0405 * np.cos(k), .7107 + .0132 * np.sin(k)) for k in np.linspace(0, 2 * np.pi, 40)]
man = cut(enter, (.39, .625, .62, .955), [
    [(.485, .70), (.55, .70), (.53, .72), (.54, .75), (.55, .80), (.53, .88), (.47, .91), (.42, .89), (.46, .83), (.46, .76)],
    brim, [(.50, .715), (.535, .715), (.535, .74), (.49, .74)], [(.599, .64), (.603, .64), (.556, .935), (.551, .935)]],
    [[(.455, .7225), (.47, .7225), (.473, .728), (.455, .731)], [(.548, .7245), (.557, .7245), (.557, .73), (.546, .729)], [(.592, .755), (.63, .755), (.63, .955), (.566, .955)],
     [(.4755, .7225), (.483, .7248), (.471, .7295)]])
# The staff is straight: fit its line, then drop the slivers of fog the cut left on either side of it
grey, ys = cv2.GaussianBlur(cv2.cvtColor(enter, cv2.COLOR_RGB2GRAY), (0, 0), 2), np.r_[1640:1840:4, 1960:2200:4]
guess = lambda y: np.round(996 - .12 * (y - 1672)).astype(int)
line = np.polyfit(ys, [guess(y) - 14 + grey[y, guess(y) - 14:guess(y) + 15].argmin() for y in ys], 1)
yy, xx = np.mgrid[:2496, :1664]
off = xx - np.polyval(line, yy)
hand = (yy > 1890) & (yy < 1985)
coat = np.interp(yy[:, 0], (1975, 2050, 2072, 2122, 2187, 2330), (928, 927, 931, 924, 907, 895))[:, None]
staff = np.clip(6.5 - abs(off), 0, 1) * 255
beside = ((off > 0) & ~hand) | ((off <= 0) & (xx > coat) & (yy >= 1975))
man = np.where(beside & (yy >= 1586) & (yy < 2380), staff, man)
print("staff", line)
fade = np.interp(np.arange(2496) / 2496, (.885, .935), (1, 0))[:, None]
save("wanderer", enter, (man * fade).astype(np.uint8), box=(.38, .62, .63, .95), q=86)
save("enter", behind(enter, man, 13, rows=True))

near = cut(path, (0, .44, 1, 1), [
    [(.05, .5), (.12, .46), (.17, .5), (.18, .62), (.22, .66), (.24, .70), (.22, .80), (.2, .86), (.03, .86), (.03, .62)],
    [(.87, .69), (.98, .62), (.999, .62), (.999, .84), (.88, .82)]],
    [[(.36, .44), (.8, .44), (.8, .7), (.84, .78), (.8, .88), (.8, 1), (.3, 1), (.27, .8), (.36, .7)], [(.2, .44), (.8, .44), (.8, .62), (.26, .62)],
     [(.175, .47), (.2, .47), (.2, .6), (.18, .6)]])
near = cv2.GaussianBlur(near, (0, 0), 2)
save("guard-left", path, near, box=(0, .44, .34, 1), q=82)
save("guard-right", path, near, box=(.78, .56, 1, 1), q=82)
save("path", behind(path, near, 9))

save("face", face)

g = cv2.cvtColor(ruin, cv2.COLOR_RGB2GRAY)
hat = np.array([(int(x * 1664), int(y * 2496)) for x, y in ((.24, .55), (.31, .485), (.385, .53), (.36, .55))])
plain = g.copy()
cv2.fillPoly(plain, [hat], 120)
fog = cv2.dilate(cv2.resize(plain, (416, 624), interpolation=cv2.INTER_AREA), np.ones((61, 61)))
fog = cv2.resize(cv2.GaussianBlur(fog.astype(np.float32), (0, 0), 25), (1664, 2496))
t = np.clip((fog - g - 24) / 45, 0, 1)
a = (t * t * (3 - 2 * t) * 255).astype(np.uint8)
cv2.fillPoly(a, [hat], 255)
a[int(.7 * 2496):] = 255
save("ruin", ruin)
save("ruin-front", ruin, a)

save("poster", poster, q=82)

leaf = cut(face, (.55, .795, .77, .945), [[(.66, .84), (.69, .84), (.70, .88), (.66, .91), (.62, .89)]])
save("leaf", face, leaf, box=(.55, .8, .77, .94), w=180, small=None, q=88)

rng = np.random.default_rng(7)
mist = np.zeros((512, 1536))
for o, k in ((3, 1), (6, .55), (12, .3), (24, .16)):
    n = rng.random((o, o * 3))
    n = np.pad(n, 2, mode="wrap")
    b = cv2.resize(n, None, fx=512 / o, fy=512 / o, interpolation=cv2.INTER_CUBIC)
    p = int(2 * 512 / o)
    mist += k * b[p:p + 512, p:p + 1536]
mist = np.clip((mist - np.percentile(mist, 35)) / (mist.max() - np.percentile(mist, 35)), 0, 1)
mist *= np.sin(np.linspace(0, np.pi, 512))[:, None] ** 1.2
mist = cv2.resize(mist, (768, 256), interpolation=cv2.INTER_AREA)
save("mist", np.full((256, 768, 3), (200, 224, 214), np.uint8), (mist * 255).astype(np.uint8), small=None, q=60)

canvas = read("workflow/weave-canvas-full.webp")
for name, x, y, x1, y1 in (("try-flux-tagline", 1204, 1430, 1434, 1688), ("try-gpt-tagline", 906, 1430, 1146, 1688), ("try-overlay", 915, 558, 1145, 904), ("try-art", 921, 113, 1151, 460)):
    im = Image.fromarray(canvas).crop([round(v * 1.6) for v in (x, y, x1, y1)])
    im.save(OUT / f"{name}.webp", quality=88, method=6)
    print(name, im.size)

# Weathered wall: the brick stretch beside the second gate, mirrored into a repeating strip
brick = enter[int(.468 * 2496):int(.70 * 2496), 0:int(.235 * 1664)].astype(np.float32)
light = cv2.GaussianBlur(brick, (0, 0), 60)
brick = np.clip((brick - light) * 1.35 + light.mean((0, 1)), 0, 255).astype(np.uint8)
wall = np.hstack([brick, brick[:, ::-1]])
wall = np.vstack([wall, wall[::-1]])
Image.fromarray(wall).save(OUT / "wall.webp", quality=78, method=6)
print("wall", wall.shape)
