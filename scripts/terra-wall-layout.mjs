// node scripts/terra-wall-layout.mjs   packs components/terra-wall/pieces.json: x y w on the wide wall, px py pw on phones
import { readFileSync, writeFileSync } from "node:fs";
const file = "components/terra-wall/pieces.json";
const { tools, pieces } = JSON.parse(readFileSync(file, "utf8"));
let seed = 7; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const M0 = 2670, MW = 380, H = 1500, FLOOR = 1375, WALL = M0 + MW * 22 + 920;
const T0 = 1700, FIXED = { publisher: [T0, 150, 470], report: [T0 + 14, 545, 456], form: [T0, 964, 470], customers: [T0 + 488, 150, 390], pagepub: [T0 + 480, 730, 456], ads: [T0 + 492, 1070, 450] };
const Y = [162.2, 155.7, 148.4, 136.3, 131.7, 140.4, 144.5, 135.5, 63.5, 35, 108.7, 104.5, 57.5, 32.3, 100.1, 12, 128.2];
const line = Y.map((v, i) => [M0 + (i + 3.5) * MW, FLOOR - 25 - (168 - v) * 7.3]);
const texts = [[0, 0, 960, H], [980, 30, 1680, 110], [M0 + 5.45 * MW, 30, 900, 250], [M0 + 5.02 * MW, 330, 1000, 500], [M0 + 19.02 * MW, 30, 480, 330], [M0 + 22 * MW, 30, 900, 110]];

function solve({ W, H, cell, items, blocks, string, steps }) {
  const cw = Math.ceil(W / cell), ch = Math.ceil(H / cell), n = new Uint8Array(cw * ch), wire = new Uint8Array(cw * ch), wall = new Uint8Array(cw * ch);
  for (const [x, y, w, h] of blocks) for (let j = Math.floor(y / cell); j < Math.min(ch, (y + h) / cell); j++) for (let i = Math.floor(x / cell); i < Math.min(cw, (x + w) / cell); i++) wall[j * cw + i] = 1;
  string?.slice(1).forEach(([x, y], k) => { const [a, b] = string[k]; for (let t = 0; t <= 1; t += .01) for (let d = -1; d <= 1; d++) { const i = Math.floor((a + (x - a) * t) / cell), j = Math.floor((b + (y - b) * t) / cell) + d; if (i >= 0 && i < cw && j >= 0 && j < ch) wire[j * cw + i] = 1; } });
  const each = (r, f) => { const x1 = Math.min(cw, Math.round((r.x + r.w) / cell)), y1 = Math.min(ch, Math.round((r.y + r.h) / cell)); for (let j = Math.max(0, Math.round(r.y / cell)); j < y1; j++) for (let i = Math.max(0, Math.round(r.x / cell)); i < x1; i++) f(j * cw + i); };
  const add = r => { let c = 0; each(r, k => { const m = n[k]++; c += (m === 0 ? -1 : m === 1 ? 1.3 : 4) + (wall[k] ? 9 : 0) + (wire[k] ? .7 : 0); }); return c; };
  const drop = r => { let c = 0; each(r, k => { const m = --n[k]; c -= (m === 0 ? -1 : m === 1 ? 1.3 : 4) + (wall[k] ? 9 : 0) + (wire[k] ? .7 : 0); }); return c; };
  const rects = items.map(p => { const w = Math.min(Math.sqrt(p.area * p.ar), p.maxW, p.maxH * p.ar); return { x: p.lo + rnd() * Math.max(1, p.hi - p.lo - w), y: p.top + rnd() * Math.max(1, p.bot - p.top - w / p.ar), w, h: w / p.ar }; });
  const own = (r, i) => { const p = items[i]; let c = 0; const mid = r.x + r.w / 2, out = Math.max(0, p.lo + 30 - mid, mid - p.hi + 30); c += out * out * .05;
    c += 40 * Math.max(0, p.edgeL - r.x, r.x + r.w - p.edgeR, p.top - r.y, r.y + r.h - p.bot);
    const s = r.w * r.h / p.area; c += 90 * Math.log(s) ** 2 * (p.big ? 2 : 1);
    for (let j = 0; j < rects.length; j++) if (j !== i) { const q = rects[j], ox = Math.min(r.x + r.w, q.x + q.w) - Math.max(r.x, q.x), oy = Math.min(r.y + r.h, q.y + q.h) - Math.max(r.y, q.y); if (ox > 0 && oy > 0) { const f = ox * oy / Math.min(r.w * r.h, q.w * q.h); const free = p.text || items[j].text ? 0 : .07; c += 60 * f + (f > free ? 1500 * (f - free) : 0); } }
    return c; };
  rects.forEach(add);
  for (let k = 0; k < steps; k++) {
    const T = 60 * (1 - k / steps) ** 2 + .05, i = Math.floor(rnd() * rects.length), a = rects[i], p = items[i], big = 1 - k / steps;
    const s = rnd() < .45 ? 1 + (rnd() - .5) * .3 * (big + .15) : 1, w = Math.min(a.w * s, p.maxW, p.maxH * p.ar);
    let x = a.x + (rnd() - .5) * 420 * (big ** 2 + .04), y = a.y + (rnd() - .5) * 700 * (big ** 2 + .04);
    if (rnd() < .04) { y = p.top + rnd() * Math.max(1, p.bot - p.top - w / p.ar); }
    const b = { x, y, w, h: w / p.ar };
    const before = own(a, i); let d = drop(a); d += add(b) + own(b, i) - before;
    if (d < 0 || rnd() < Math.exp(-d / T)) rects[i] = b; else { drop(b); add(a); }
  }
  let bare = 0, all = 0; for (let k = 0; k < n.length; k++) if (!wall[k]) { all++; if (!n[k]) bare++; }
  return { rects, bare: bare / all };
}
const everything = [...pieces, ...tools];
const loose = everything.filter(p => !FIXED[p.id]);
const wide = loose.map(p => {
  const video = p.m === -2, last = p.m === 22;
  const lo = video ? 970 : last ? M0 + 22 * MW : M0 + p.m * MW, hi = video ? 1690 : last ? WALL - 20 : lo + MW;
  const mates = everything.filter(q => q.m === p.m).reduce((a, q) => a + q.size ** 1.5, 0), room = (hi - lo) * 1350 * .93;
  return { ar: p.ar, area: Math.min(210000, Math.max(38000, room * p.size ** 1.5 / mates)), lo, hi, edgeL: 965, edgeR: video ? 1698 : WALL - 20, top: video || last ? 150 : 22, bot: FLOOR, maxW: 640, maxH: p.kind === "page" ? 1330 : 700, big: p.size > 1.3, text: p.kind === "tool" };
});
const a = solve({ W: WALL, H, cell: 25, items: wide, blocks: [...texts, ...everything.filter(p => FIXED[p.id]).map(p => { const [x, y, w] = FIXED[p.id]; return [x, y, w, w / p.ar]; })], string: line, steps: 7e5 });
loose.forEach((p, i) => { const r = a.rects[i]; Object.assign(p, { x: Math.round(r.x), y: Math.round(r.y), wide: Math.round(r.w) }); });
for (const p of everything) if (FIXED[p.id]) [p.x, p.y, p.wide] = FIXED[p.id];
console.log("wide bare", a.bare.toFixed(3));
const tall = {}; let worst = 0;
for (let m = -2; m <= 22; m++) {
  const set = everything.filter(p => p.m === m); if (!set.length) continue;
  const base = set.map(p => 125000 * p.size ** 1.3 * (p.kind === "reel" ? 1.15 : 1)), more = Math.max(1, 600000 / base.reduce((x, y) => x + y)), area = base.map((b, i) => Math.min(set.length < 3 ? 620000 : 330000, b * more, 930 ** 2 / set[i].ar)), h = Math.max(...set.map((p, i) => Math.min(960 / p.ar, Math.sqrt(area[i] / p.ar) * .95)), area.reduce((x, y) => x + y) / 930);
  const r = solve({ W: 1000, H: h, cell: 25, items: set.map((p, i) => ({ ar: p.ar, area: area[i], lo: 0, hi: 1000, edgeL: 24, edgeR: 976, top: 0, bot: h, maxW: 940, maxH: h, text: p.kind === "tool" })), blocks: [], steps: 7e4 });
  const top = Math.min(...r.rects.map(q => q.y)), bot = Math.max(...r.rects.map(q => q.y + q.h));
  tall[m] = Math.round(bot - top); worst = Math.max(worst, r.bare);
  set.forEach((p, i) => { const q = r.rects[i]; Object.assign(p, { px: Math.round(q.x), py: Math.round(q.y - top), pw: Math.round(q.w) }); });
}
console.log("tall", Object.values(tall).reduce((x, y) => x + y), "worst bare", worst.toFixed(2));
const row = o => "    " + JSON.stringify(o);
writeFileSync(file, `{\n  "wall": ${WALL}, "first": ${M0}, "month": ${MW}, "line": ${JSON.stringify(line.map(p => p.map(Math.round)))},\n  "tall": ${JSON.stringify(tall)},\n  "tools": [\n${tools.map(row).join(",\n")}\n  ],\n  "pieces": [\n${pieces.map(row).join(",\n")}\n  ]\n}\n`);
