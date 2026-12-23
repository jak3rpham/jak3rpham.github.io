// node scripts/draw-home-sky.mjs   draws the street behind the homepage building into public/images/home-sky
import { mkdirSync, writeFileSync } from "node:fs";
const OUT = "public/images/home-sky";
mkdirSync(OUT, { recursive: true });

let seed = 1;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const pick = a => a[Math.floor(rnd() * a.length)];
let fine = 1;
const n = v => +v.toFixed(fine);
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const x = hex(a), y = hex(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join(""); };

class Art {
  constructor(w, h) { this.w = w; this.h = h; this.z = new Map(); this.defs = ""; this.g = 0; }
  layer(z) { if (!this.z.has(z)) this.z.set(z, new Map()); return this.z.get(z); }
  p(z, fill, d, extra = "") { const k = `fill="${fill}"${extra}`, m = this.layer(z); m.set(k, (m.get(k) || "") + d); }
  r(z, fill, x, y, w, h, extra) { this.p(z, fill, `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`, extra); }
  c(z, fill, x, y, r, extra) { this.p(z, fill, `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 1 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 1 ${n(-2 * r)} 0z`, extra); }
  l(z, stroke, w, d) { this.p(z, "none", d, ` stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`); }
  slats(z, stroke, x, y, w, h, on, gap, across) { this.p(z, "none", across ? `M${n(x + w / 2)} ${n(y)}v${n(h)}` : `M${n(x)} ${n(y + h / 2)}h${n(w)}`, ` stroke="${stroke}" stroke-width="${n(across ? w : h)}" stroke-dasharray="${on} ${gap}"`); }
  grad(y0, y1, stops) { const id = `g${this.g++}`; this.defs += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y0}" y2="${y1}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`; return `url(#${id})`; }
  save(name, dim = 0) {
    const body = [...this.z].sort((a, b) => a[0] - b[0]).map(([, m]) => [...m].map(([k, d]) => `<path ${k} d="${d}"/>`).join("")).join("");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}" viewBox="0 0 ${this.w} ${this.h}"><defs>${this.defs}</defs>${body}</svg>`.replace(/#[0-9a-f]{6}/g, c => mix(c, "#1c2a40", dim));
    writeFileSync(`${OUT}/${name}.svg`, svg);
    console.log(name, (svg.length / 1024).toFixed(1), "KB");
  }
}

const LIT = ["#ffd98a", "#ffcb6b", "#ffe6b0", "#f7b457"];
const LEAF = ["#2f7a56", "#1f6248", "#4b8f58"];

function fan(a, z, x, y, s, col) {
  let d = "";
  const k = 6 + Math.floor(rnd() * 3);
  for (let i = 0; i < k; i++) {
    const t = -Math.PI * (.08 + .84 * i / (k - 1)), len = s * (.75 + rnd() * .4), tx = Math.cos(t) * len, ty = Math.sin(t) * len + Math.abs(Math.cos(t)) * s * .3;
    d += `M${n(x)} ${n(y)}q${n(tx * .4 - ty * .1)} ${n(ty * .9 - s * .14)} ${n(tx)} ${n(ty)}q${n(-tx * .5)} ${n(-ty * .32)} ${n(-tx)} ${n(-ty)}z`;
  }
  a.p(z, col, d);
}
function bush(a, z, x, y, s, col) { [[-.5, -.25, .42], [.05, -.55, .5], [.55, -.22, .38], [0, -.1, .45]].forEach(([i, j, r]) => a.c(z, col, x + i * s, y + j * s, r * s * (.85 + rnd() * .3))); }
function vine(a, z, x, y, w, col, dot) {
  let d = `M${n(x)} ${n(y)}`, cx = x;
  while (cx < x + w) { const s = 7 + rnd() * 8; d += `h${n(s)}`; cx += s; }
  d += `v5`;
  while (cx > x + 4) { const s = 8 + rnd() * 6; d += `q${n(-s / 2)} ${n(8 + rnd() * 16)} ${n(-s)} ${n(rnd() * 4 - 2)}`; cx -= s; }
  a.p(z, col, d + "z");
  for (let i = 0; i < w / 6; i++) a.c(z + .1, dot, x + rnd() * w, y + 1 + rnd() * 11, 1.8 + rnd() * 1.4);
}
const pot = (a, z, x, y, s, c = "#a4523a") => a.p(z, c, `M${n(x - s)} ${n(y - s * 1.3)}h${n(2 * s)}l${n(-s * .35)} ${n(s * 1.3)}h${n(-s * 1.3)}z`);
function aircon(a, z, x, y, s = 1, t = 0) {
  const c = mix("#dfe3dd", "#2a3546", t);
  a.r(z, mix(c, "#101822", .45), x + 2, y + 3, 26 * s, 20 * s); a.r(z + .1, c, x, y, 26 * s, 20 * s);
  a.c(z + .2, mix(c, "#26323f", .55), x + 10 * s, y + 10 * s, 7.4 * s); a.c(z + .3, c, x + 10 * s, y + 10 * s, 2.4 * s);
}
function wash(a, z, x, y, w, t) {
  a.l(z, mix("#e9e2cf", "#2a3546", t), 1.2, `M${n(x)} ${n(y)}q${n(w / 2)} 5 ${n(w)} 0`);
  let cx = x + 5;
  const cols = ["#f4efe2", "#cf4a38", "#4d8fae", "#f0b93a", "#e58b92", "#f4efe2"].map(c => mix(c, "#2a3546", t));
  while (cx < x + w - 14) {
    const c = pick(cols), k = rnd(), W = 9 + rnd() * 6, H = 13 + rnd() * 9;
    if (k < .4) a.p(z + .1, c, `M${n(cx)} ${n(y + 2)}h${n(W + 5)}l1 6h-4v${n(H)}h${n(-W + 1)}v${n(-H)}h-4z`);
    else if (k < .65) a.p(z + .1, c, `M${n(cx + 1)} ${n(y + 2)}h${n(W)}l1 ${n(H + 5)}h-5l-2 ${n(-H + 3)}l-2 ${n(H - 3)}h-5z`);
    else a.r(z + .1, c, cx, y + 2, W + 3, H + 3);
    cx += W + 8;
  }
}
function tank(a, z, x, y, s, t = 0) {
  const c = mix("#dfe7ea", "#33465a", t), d = mix("#8d9aa4", "#26364a", t);
  a.l(z, mix("#4a5560", "#1b2738", t), 3 * s, `M${n(x + 8 * s)} ${n(y)}v${n(-20 * s)}M${n(x + 50 * s)} ${n(y)}v${n(-20 * s)}M${n(x + 8 * s)} ${n(y)}l${n(42 * s)} ${n(-18 * s)}M${n(x)} ${n(y - 20 * s)}h${n(58 * s)}`);
  const X = x - 3 * s, Y = y - 50 * s, W = 64 * s, H = 29 * s, R = 9 * s;
  a.p(z + .1, d, `M${n(X + R)} ${n(Y)}h${n(W - 2 * R)}q${n(R)} 0 ${n(R)} ${n(H / 2)}t${n(-R)} ${n(H / 2)}h${n(-W + 2 * R)}q${n(-R)} 0 ${n(-R)} ${n(-H / 2)}t${n(R)} ${n(-H / 2)}z`);
  a.p(z + .2, c, `M${n(X + R)} ${n(Y + 3 * s)}h${n(W - 2 * R)}q${n(R * .7)} 0 ${n(R * .7)} ${n(H * .3)}h${n(-W + .6 * R)}q0 ${n(-H * .3)} ${n(R * .7)} ${n(-H * .3)}z`);
  a.l(z + .3, mix(d, "#1b2738", .35), 1.6 * s, `M${n(X + 18 * s)} ${n(Y + 1)}v${n(H - 2)}M${n(X + 32 * s)} ${n(Y + 1)}v${n(H - 2)}M${n(X + 46 * s)} ${n(Y + 1)}v${n(H - 2)}`);
}
function upright(a, z, x, y, s, t) {
  const c = mix("#c9d3d8", "#33465a", t), d = mix("#87949e", "#26364a", t);
  a.r(z, mix("#4a5560", "#1b2738", t), x - 3 * s, y - 6 * s, 40 * s, 6 * s);
  a.p(z + .1, d, `M${n(x)} ${n(y - 6 * s)}v${n(-44 * s)}q${n(2 * s)} ${n(-9 * s)} ${n(17 * s)} ${n(-10 * s)}q${n(15 * s)} ${n(s)} ${n(17 * s)} ${n(10 * s)}v${n(44 * s)}z`);
  a.p(z + .2, c, `M${n(x + 4 * s)} ${n(y - 6 * s)}v${n(-45 * s)}q${n(2 * s)} ${n(-5 * s)} ${n(11 * s)} ${n(-6 * s)}v${n(51 * s)}z`);
  a.l(z + .3, d, 1.6 * s, `M${n(x)} ${n(y - 20 * s)}h${n(34 * s)}M${n(x)} ${n(y - 34 * s)}h${n(34 * s)}`);
}
function aerial(a, z, x, y, h, c, flip = 1) {
  const f = flip;
  a.l(z, c, 2.4, `M${n(x)} ${n(y)}v${n(-h)}M${n(x - 20 * f)} ${n(y - h + 5)}l${n(46 * f)} -7`);
  let d = "";
  for (let i = 0; i < 6; i++) { const X = x + (-18 + i * 8.4) * f, Y = y - h + 4.6 - i * 1.28, L = 11 - i * 1.3; d += `M${n(X)} ${n(Y - L)}v${n(L * 2)}`; }
  a.l(z, c, 1.7, d);
}
function dish(a, z, x, y, s, c) { a.l(z, c, 2, `M${n(x)} ${n(y)}v${n(-s)}l${n(-s * .5)} ${n(-s * .5)}`); a.p(z + .1, c, `M${n(x - s * 1.1)} ${n(y - s * .9)}L${n(x + s * .2)} ${n(y - s * 2.1)}Q${n(x + s * .6)} ${n(y - s * .6)} ${n(x - s * 1.1)} ${n(y - s * .9)}z`); a.l(z, c, 1.6, `M${n(x - s * .3)} ${n(y - s)}L${n(x - s * .9)} ${n(y - s * 1.9)}`); }
function rail(a, z, x, y, w, h, kind, c) {
  a.r(z, c, x - 3, y - h, w + 6, 4);
  if (kind === "bars") a.slats(z, c, x, y - h + 3, w, h - 3, 2, 5);
  if (kind === "wave") { let d = ""; for (let i = x; i < x + w - 6; i += 14) d += `M${n(i)} ${n(y - h + 5)}q7 ${n(h * .7)} 14 0M${n(i)} ${n(y - 1)}q7 ${n(-h * .7)} 14 0`; a.l(z, c, 2, d); }
  if (kind === "block") {
    a.r(z, c, x - 3, y - h, w + 6, h);
    let d = ""; const k = Math.round(w / 17), g = w / k;
    for (let i = 0; i < k; i++) { const X = x + i * g + g / 2, Y = y - h / 2 + 2; d += `M${n(X)} ${n(Y - h * .3)}l${n(g * .33)} ${n(h * .3)}l${n(-g * .33)} ${n(h * .3)}l${n(-g * .33)} ${n(-h * .3)}z`; }
    a.p(z + .05, mix(c, "#0f1a28", .62), d);
  }
  if (kind === "glass") a.r(z, c, x, y - h + 4, w, h - 4, ` fill-opacity=".45"`);
}
function awning(a, z, x, y, w, h, c1, c2) {
  const k = Math.max(4, Math.round(w / 15)), g = w / k;
  for (let i = 0; i < k; i++) a.p(z, i % 2 ? c1 : c2, `M${n(x + 5 + i * (w - 10) / k)} ${n(y)}h${n((w - 10) / k)}L${n(x + (i + 1) * g)} ${n(y + h)}q${n(-g / 2)} 7 ${n(-g)} 0z`);
}
function opening(a, z, x, y, w, h, o) {
  const { kind, lit, frame, dark, shut } = o, glow = lit || dark;
  a.r(z, frame, x - 4, y - 4, w + 8, h + 4);
  a.r(z + .1, glow, x, y, w, h);
  if (lit) a.r(z + .12, mix(lit, "#c9702f", .35), x, y + h * .72, w, h * .28);
  if (kind === "french") {
    a.r(z + .3, frame, x, y + h * .2, w, 3); a.r(z + .3, frame, x + w / 2 - 1.5, y, 3, h);
    const sw = w * .34, X0 = x - sw - 4, X1 = x + w + 4;
    for (const X of [X0, X1]) { a.r(z + .3, shut, X, y + h * .2, sw, h * .8); a.slats(z + .35, mix(shut, "#0f1a28", .4), X + 3, y + h * .2 + 4, sw - 6, h * .8 - 8, 1.6, 3.4, 1); }
  } else if (kind === "grid") {
    let d = ""; const c = Math.round(w / 15); for (let i = 1; i < c; i++) d += `M${n(x + i * w / c)} ${n(y)}v${n(h)}`; for (let i = 1; i < 3; i++) d += `M${n(x)} ${n(y + i * h / 3)}h${n(w)}`;
    a.l(z + .3, frame, 2.2, d);
  } else if (kind === "curtain") {
    const c = lit ? mix(lit, "#b8503c", .55) : mix(dark, "#8a96a0", .25);
    a.p(z + .2, c, `M${n(x)} ${n(y)}h${n(w * .42)}q${n(-w * .05)} ${n(h * .6)} ${n(-w * .3)} ${n(h)}h${n(-w * .12)}zM${n(x + w)} ${n(y)}h${n(-w * .32)}q${n(w * .02)} ${n(h * .6)} ${n(w * .22)} ${n(h)}h${n(w * .1)}z`);
    a.r(z + .3, frame, x + w / 2 - 1.5, y, 3, h);
  } else if (kind === "arch") {
    a.p(z + .2, frame, `M${n(x)} ${n(y)}v${n(w / 2)}a${n(w / 2)} ${n(w / 2)} 0 0 1 ${n(w)} 0v${n(-w / 2)}z`);
    a.r(z + .3, frame, x + w / 2 - 1.5, y, 3, h); a.r(z + .3, frame, x, y + h * .45, w, 3);
  }
}
function person(a, z, x, y, s, c) { a.c(z, c, x, y - 20 * s, 5 * s); a.p(z, c, `M${n(x - 9 * s)} ${n(y)}q${n(-1 * s)} ${n(-14 * s)} ${n(9 * s)} ${n(-14.5 * s)}q${n(10 * s)} ${n(.5 * s)} ${n(9 * s)} ${n(14.5 * s)}z`); }
function cat(a, z, x, y, s, c) { a.p(z, c, `M${n(x)} ${n(y)}q${n(-2 * s)} ${n(-9 * s)} ${n(4 * s)} ${n(-12 * s)}l0 ${n(-7 * s)}l${n(3 * s)} ${n(2.5 * s)}h${n(3 * s)}l${n(3 * s)} ${n(-2.5 * s)}v${n(8 * s)}q${n(4 * s)} ${n(3 * s)} ${n(2 * s)} ${n(11 * s)}h${n(5 * s)}q${n(4 * s)} ${n(-1 * s)} ${n(2 * s)} ${n(-6 * s)}q${n(5 * s)} ${n(7 * s)} ${n(-2 * s)} ${n(9 * s)}h${n(-18 * s)}z`); }

/* A tube house: x, w, top parapet height above the street, floors listed from the top down. */
function tube(a, z, x, w, floors, o) {
  const H = a.h, fh = o.fh, top = H - floors.length * fh, t = y => Math.max(0, Math.min(1, 1 - (y - top) / (H - top)));
  const wall = a.grad(top, H, [[0, mix(o.wall, "#2f4357", .34)], [.55, mix(o.wall, "#2f4357", .16)], [1, mix(o.wall, "#e0a050", .16)]]);
  a.r(z, wall, x, top, w, H - top);
  a.r(z + .9, "#0b1523", x + w - 13, top, 13, H - top, ` fill-opacity=".3"`);
  a.r(z + .02, "#fff3d6", x, top, 4, H - top, ` fill-opacity=".13"`);
  floors.forEach((f, i) => {
    const y = top + i * fh, k = .28 * t(y), trim = mix(o.trim, "#2f4357", k), frame = mix(o.frame || o.trim, "#2f4357", k), lit = f.lit ? LIT[f.lit - 1] : 0;
    a.r(z + .1, trim, x - 3, y, w + 6, 8); a.r(z + .11, "#0b1523", x, y + 8, w, 9, ` fill-opacity=".28"`);
    const ow = w * (f.ow || .42), ox = x + w * (f.ox ?? .5) - ow / 2, oy = y + fh * .25, oh = fh * .75 - (f.rail ? 0 : 26);
    if (f.kind === "roller") {
      a.r(z + .12, frame, x + 7, y + 24, w - 14, fh - 24); a.r(z + .13, mix("#9aa6ad", "#26364a", .35), x + 11, y + 28, w - 22, fh - 28);
      a.slats(z + .14, "#55636e", x + 11, y + 34, w - 22, H - y - 36, 1.6, 5.4, 1);
    } else if (f.kind === "shop") {
      a.r(z + .12, frame, x + 6, y + 30, w - 12, fh - 30); a.r(z + .13, "#ffd27a", x + 10, y + 34, w - 20, fh - 34); a.r(z + .135, "#f2a552", x + 10, H - 30, w - 20, 30);
      let d = ""; for (let q = 0; q < 3; q++) for (let j = 0; j < (w - 34) / 11; j++) { const hh = 7 + rnd() * 8; d += `M${n(x + 17 + j * 11)} ${n(y + 66 + q * 23)}v${n(-hh)}h7v${n(hh)}z`; } a.p(z + .14, "#a8482f", d);
      a.r(z + .14, "#8b5a2b", x + 14, y + 66, w - 28, 2.5); a.r(z + .14, "#8b5a2b", x + 14, y + 89, w - 28, 2.5); a.r(z + .14, "#8b5a2b", x + 14, y + 112, w - 28, 2.5);
      awning(a, z + .5, x - 4, y + 16, w + 8, 26, f.c1 || "#c23b2c", "#f1e6cc");
    } else opening(a, z + .2, ox, oy, ow, oh, { kind: f.kind, lit, frame, dark: mix("#22354a", "#7f9aa8", .12 + rnd() * .1), shut: mix(o.shut || "#1d6a55", "#2f4357", k) });
    if (f.person && lit) person(a, z + .33, ox + ow * .68, y + fh - 2, 1.6, "#5b2f25");
    if (f.awn) awning(a, z + .5, x + 6, y + 14, w - 12, 20, mix(f.awn, "#2f4357", k), mix("#f1e6cc", "#2f4357", k));
    if (f.ac) aircon(a, z + .45, x + w * f.ac - 13, y + fh * .3, .86, .28 + k * .4);
    if (f.wash) wash(a, z + .55, x + 8, y + fh * .42, w - 16, .24 + k * .3);
    if (f.lamp) { a.l(z + .5, "#26323f", 1.6, `M${n(x + w * f.lamp)} ${n(y + 8)}v18`); a.p(z + .51, "#cf4a38", `M${n(x + w * f.lamp - 8)} ${n(y + 34)}q0 -9 8 -9t8 9t-8 9t-8 -9z`); a.r(z + .52, "#ffd98a", x + w * f.lamp - 3, y + 24, 6, 2.4); }
    if (f.rail) {
      const rh = f.rh || 34;
      (f.plants || []).forEach(([px, s, kind]) => { const c = mix(pick(LEAF), "#2f4357", k * .7), X = x + w * px; if (kind === "vine") return; pot(a, z + .56, X, y + fh - 2, 5.5); (kind === "bush" ? bush : fan)(a, z + .57, X, y + fh - 10, s, c); });
      rail(a, z + .6, x + 2, y + fh, w - 4, rh, f.rail, mix(o.rail || o.trim, "#2f4357", k * .8));
      (f.plants || []).forEach(([px, s, kind]) => { if (kind === "vine") vine(a, z + .65, x + w * px, y + fh - rh - 3, s, mix("#2f7a56", "#2f4357", k * .7), mix(f.bloom || "#e0567a", "#2f4357", k * .5)); });
    }
    if (f.cat) cat(a, z + .66, x + w * f.cat, y + fh - (f.rh || 34), 1, "#17222f");
  });
  return top;
}

const L = (o = {}) => o;

function nearLeft() {
  seed = 77;
  const a = new Art(760, 1500), E = 760, ink = "#17263a";
  let top = tube(a, 5, E - 122, 126, [
    L({ kind: "french", lit: 3, rail: "bars", plants: [[.1, 26], [.88, 20, "bush"]] }),
    L({ kind: "grid", ow: .5, ox: .36, ac: .82, rail: "bars", wash: 1 }),
    L({ kind: "curtain", lit: 1, ow: .5, rail: "block", plants: [[.55, 48, "vine"]], cat: .12 }),
    L({ kind: "french", rail: "bars", plants: [[.12, 24], [.32, 15, "bush"]], ac: .86 }),
    L({ kind: "grid", lit: 2, ow: .62, rail: "bars", person: 1, awn: "#1d6a55" }),
    L({ kind: "french", lit: 4, rail: "block", plants: [[.86, 28]] }),
    L({ kind: "curtain", lit: 3, ow: .52, ox: .4, ac: .85, rail: "bars", lamp: .2 }),
    L({ kind: "shop", c1: "#1d6a55" }),
  ], { fh: 146, wall: "#4f8f8a", trim: "#e8dcc0", rail: "#e8dcc0", shut: "#b5532f" });
  a.r(4.6, "#2c5058", E - 70, top - 62, 66, 64); a.r(4.7, "#c9bfa6", E - 76, top - 68, 78, 8); a.r(4.7, "#ffd98a", E - 52, top - 44, 18, 44);
  tank(a, 4.6, E - 62, top - 66, .82, .2); aerial(a, 4.5, E - 18, top - 66, 84, "#8fa3b0", -1);
  fan(a, 5.2, E - 108, top - 4, 34, "#2f7a56"); pot(a, 5.25, E - 108, top + 1, 8); bush(a, 5.2, E - 86, top, 16, "#4b8f58");
  rail(a, 5.3, E - 121, top + 2, 122, 22, "bars", "#c9bfa6");

  top = tube(a, 4, E - 268, 144, [
    L({ kind: "grid", ow: .66, lit: 1, rail: "bars", plants: [[.12, 24], [.9, 26]] }),
    L({ kind: "french", rail: "wave", ac: .85, plants: [[.14, 18, "bush"]] }),
    L({ kind: "french", lit: 3, rail: "wave", lamp: .82, plants: [[.08, 60, "vine"]], bloom: "#f0a53a" }),
    L({ kind: "curtain", lit: 4, ow: .6, rail: "wave", person: 1 }),
    L({ kind: "grid", ow: .5, ox: .34, rail: "wave", wash: 1, ac: .84 }),
    L({ kind: "roller" }),
  ], { fh: 140, wall: "#b98a45", trim: "#f0e2bd", rail: "#1f5a4c", shut: "#2a6f60" });
  a.p(4.6, "#6d3a30", `M${E - 280} ${top + 4}l10 -40h132l12 40z`);
  { let d = ""; for (let i = 0; i < 12; i++) d += `M${n(E - 268 + i * 11.4)} ${top - 34}L${n(E - 276 + i * 13)} ${top + 3}`; a.l(4.7, "#8a4c3c", 2.4, d); }
  aerial(a, 3.9, E - 232, top - 34, 72, "#8fa3b0"); dish(a, 3.9, E - 166, top - 34, 18, "#a9b6bd");

  top = tube(a, 3, E - 392, 122, [
    L({ kind: "curtain", ow: .62, lit: 2, rail: "glass" }), L({ kind: "grid", ow: .7, rail: "glass", plants: [[.14, 22]] }), L({ kind: "grid", ow: .7, lit: 3, rail: "glass" }),
    L({ kind: "curtain", ow: .62, rail: "glass", ac: .86 }), L({ kind: "curtain", ow: .62, lit: 1, rail: "glass", person: 1 }), L({ kind: "grid", ow: .7, lit: 4, rail: "glass", plants: [[.86, 24]] }),
    L({ kind: "grid", ow: .7, rail: "glass" }), L({ kind: "curtain", ow: .62, lit: 3, rail: "glass" }), L({ kind: "shop", c1: "#b98a45" }),
  ], { fh: 136, wall: "#7d4a4c", trim: "#cdb9a4", frame: "#3b2b33", rail: "#8fb3bd", shut: "#3b2b33" });
  upright(a, 2.8, E - 376, top, 1, .15); upright(a, 2.9, E - 334, top, .8, .15); aerial(a, 2.7, E - 288, top, 96, "#8fa3b0");

  const cx = E - 580, cw = 184, ch = 560, cy = a.h - ch;
  a.r(4, a.grad(cy, a.h, [[0, "#8a7a5c"], [1, "#c79a58"]]), cx, cy, cw, ch);
  a.p(4.1, "#7c3b2c", `M${cx - 16} ${cy + 6}l34 -66h${cw - 36}l34 66z`);
  { let d = ""; for (let j = 0; j < 5; j++) d += `M${n(cx + 14 - j * 6)} ${n(cy - 48 + j * 12)}h${n(cw - 28 + j * 12)}`; a.l(4.2, "#5a2a22", 2.4, d); }
  for (let f = 0; f < 3; f++) {
    const y = cy + 18 + f * 146; a.r(4.3, "#e8d9b4", cx - 5, y + 128, cw + 10, 8);
    for (let q = 0; q < 3; q++) opening(a, 4.3, cx + 22 + q * 54, y + 20, 32, 100, { kind: "arch", lit: [1, 0, 3, 0, 4, 2, 3, 1, 0][f * 3 + q] ? LIT[(f + q) % 4] : 0, frame: "#e8d9b4", dark: "#2a4054", shut: "#1d6a55" });
    if (f < 2) { rail(a, 4.7, cx + 4, y + 128, cw - 8, 30, "wave", "#1f5a4c"); vine(a, 4.8, cx + 20 + f * 60, y + 95, 74, "#2f7a56", "#e0567a"); }
  }
  a.r(4.2, "#6b4a30", cx + 8, a.h - 98, cw - 16, 98); a.r(4.3, "#ffcf7d", cx + 16, a.h - 90, cw - 32, 90); a.r(4.35, "#a8482f", cx + 26, a.h - 44, cw - 90, 44);
  awning(a, 4.9, cx - 6, a.h - 120, cw + 12, 30, "#c23b2c", "#f1e6cc");
  person(a, 4.4, cx + cw - 48, a.h, 1.9, "#5b2f25");

  top = tube(a, 3, 0, 182, [
    L({ kind: "grid", ow: .3, ox: .28, lit: 3, rail: "bars", wash: 1 }), L({ kind: "french", ow: .3, rail: "bars", plants: [[.1, 24], [.9, 18, "bush"]] }), L({ kind: "curtain", ow: .5, lit: 2, rail: "block" }),
    L({ kind: "french", ow: .3, lit: 1, rail: "bars", ac: .88 }), L({ kind: "grid", ow: .6, rail: "block", plants: [[.3, 70, "vine"]] }), L({ kind: "french", ow: .3, lit: 4, rail: "bars" }), L({ kind: "roller" }),
  ], { fh: 142, wall: "#56708a", trim: "#d9d3c2", rail: "#d9d3c2", shut: "#7d4a4c" });
  tank(a, 2.9, 30, top, 1.1, .2); aerial(a, 2.8, 140, top, 80, "#8fa3b0", -1);
  a.r(9, ink, 0, a.h - 3, 760, 3, ` fill-opacity=".5"`);
  a.save("near-left", .24);
}

function nearRight() {
  seed = 191;
  const a = new Art(760, 1700);
  let top = tube(a, 5, -4, 130, [
    L({ kind: "curtain", ow: .54, lit: 4, rail: "wave", plants: [[.88, 26]] }),
    L({ kind: "french", rail: "wave", ow: .38, lamp: .86, lit: 1 }),
    L({ kind: "grid", ow: .5, ox: .6, ac: .2, rail: "wave", plants: [[.5, 62, "vine"]] }),
    L({ kind: "curtain", ow: .54, lit: 3, rail: "wave", person: 1, awn: "#c23b2c" }),
    L({ kind: "french", rail: "wave", ow: .38, plants: [[.9, 22], [.1, 14, "bush"]] }),
    L({ kind: "shop", c1: "#c23b2c" }),
  ], { fh: 144, wall: "#a85f4a", trim: "#f0dfc0", rail: "#1f5a4c", shut: "#1d6a55" });
  { a.r(4.8, "#5d3a36", 14, top - 58, 84, 60); a.p(4.9, "#8fa0a8", `M4 ${top - 56}l12 -16h88l10 16z`); let d = ""; for (let i = 0; i < 9; i++) d += `M${20 + i * 10} ${top - 70}l-2 13`; a.l(4.95, "#66757f", 2, d); a.r(4.85, "#ffcb6b", 62, top - 42, 22, 42); }
  wash(a, 5.2, 4, top - 30, 54, .25); fan(a, 5.2, 114, top - 6, 32, "#1f6248"); pot(a, 5.25, 114, top + 1, 8); aerial(a, 4.7, 84, top - 70, 78, "#8fa3b0");
  rail(a, 5.3, -2, top + 2, 126, 20, "bars", "#d8c8aa");

  top = tube(a, 4, 126, 116, [
    L({ kind: "grid", ow: .62, lit: 2, rail: "bars", plants: [[.12, 24]] }), L({ kind: "french", rail: "bars", ow: .36, ac: .86 }), L({ kind: "curtain", ow: .58, lit: 1, rail: "block" }),
    L({ kind: "grid", ow: .62, rail: "bars", wash: 1 }), L({ kind: "french", ow: .36, lit: 3, rail: "bars", plants: [[.88, 26]] }), L({ kind: "curtain", ow: .58, rail: "block", cat: .6 }),
    L({ kind: "grid", ow: .62, lit: 4, rail: "bars", person: 1 }), L({ kind: "french", ow: .36, rail: "bars", plants: [[.06, 50, "vine"]] }), L({ kind: "curtain", ow: .58, lit: 1, rail: "bars", ac: .86 }), L({ kind: "roller" }),
  ], { fh: 138, wall: "#6c7f68", trim: "#dcd6bd", rail: "#dcd6bd", shut: "#8a4632" });
  tank(a, 3.8, 134, top, 1, .15); aerial(a, 3.7, 220, top, 92, "#8fa3b0", -1);

  top = tube(a, 3, 242, 176, [
    L({ kind: "french", ow: .3, lit: 1, rail: "block", plants: [[.1, 22], [.55, 74, "vine"]] }), L({ kind: "grid", ow: .3, ox: .3, ac: .8, rail: "block", lit: 3 }), L({ kind: "curtain", ow: .5, lit: 2, rail: "block", person: 1 }), L({ kind: "shop", c1: "#2f6f94" }),
  ], { fh: 150, wall: "#c2a05c", trim: "#f0e6cc", rail: "#a5532f", shut: "#2f6f94" });
  a.p(2.9, "#7c3b2c", `M232 ${top + 4}l28 -52h140l28 52z`); { let d = ""; for (let j = 0; j < 4; j++) d += `M${n(256 - j * 6)} ${n(top - 38 + j * 12)}h${n(148 + j * 12)}`; a.l(2.95, "#5a2a22", 2.2, d); }

  top = tube(a, 2, 418, 128, [
    L({ kind: "grid", ow: .66, rail: "glass", lit: 3 }), L({ kind: "curtain", ow: .56, rail: "glass" }), L({ kind: "grid", ow: .66, lit: 1, rail: "glass", plants: [[.12, 24]] }), L({ kind: "grid", ow: .66, rail: "glass", ac: .88 }),
    L({ kind: "curtain", ow: .56, lit: 4, rail: "glass" }), L({ kind: "grid", ow: .66, lit: 2, rail: "glass" }), L({ kind: "curtain", ow: .56, rail: "glass" }), L({ kind: "roller" }),
  ], { fh: 142, wall: "#4a6680", trim: "#c6cdc8", frame: "#26364a", rail: "#8fb3bd", shut: "#26364a" });
  upright(a, 1.8, 430, top, 1.05, .15); upright(a, 1.9, 474, top, .85, .15); dish(a, 1.9, 530, top, 20, "#a9b6bd");

  top = tube(a, 3, 546, 214, [
    L({ kind: "french", ow: .22, ox: .3, lit: 3, rail: "wave", plants: [[.1, 24], [.92, 24]] }), L({ kind: "grid", ow: .55, rail: "wave", wash: 1 }), L({ kind: "curtain", ow: .5, lit: 1, rail: "wave", person: 1 }), L({ kind: "french", ow: .22, rail: "wave", ac: .84 }), L({ kind: "shop", c1: "#c23b2c" }),
  ], { fh: 146, wall: "#8f5a5e", trim: "#e6d8c4", rail: "#1f5a4c", shut: "#b98a45" });
  tank(a, 2.9, 590, top, 1.1, .15);
  a.save("near-right", .24);
}

/* Old walk-up blocks: caged balconies stacked in a grid, each flat kept its own way. */
function slab(a, z, x, w, h, o) {
  const H = a.h, top = H - h, cw = w / o.cols, rows = Math.floor(h / o.rh);
  const at = y => o.stops.reduce((c, [q, col], i) => { const p = o.stops[i - 1]; const f = (y - top) / h; return i && f > p[0] ? mix(p[1], col, Math.min(1, (f - p[0]) / (q - p[0]))) : c; }, o.stops[0][1]);
  a.r(z, a.grad(top, H, o.stops), x, top, w, h);
  a.r(z + .9, "#0b1523", x + w - 16, top, 16, h, ` fill-opacity=".2"`);
  const dep = (y, c, t) => mix(c, at(y), t);
  for (let j = 0; j < rows; j++) for (let i = 0; i < o.cols; i++) {
    const X = x + i * cw + 6, Y = top + 14 + j * o.rh, W = cw - 12, HH = o.rh - 14, q = Math.floor(Y / 300) * 300 + 150, base = at(q);
    if (Y > H - (o.hide || 0)) continue;
    const lo = mix(base, "#0d1626", .42), hi = mix(base, "#ffe9c4", .3), lit = rnd() < o.lit * (.35 + .65 * (Y - top) / h), k = rnd();
    a.r(z + .1, lo, X, Y, W, HH);
    if (lit) a.r(z + .15, mix(pick(LIT), base, .18), X + 4, Y + 4, W - 8, HH - 4);
    else if (k < .3) a.r(z + .15, mix(lo, "#8fb3c0", .22), X + W * .25, Y + 6, W * .5, HH - 6);
    if (k < .28) { a.slats(z + .3, hi, X + 5, Y, W - 6, HH, 1.4, 5.6); a.r(z + .3, hi, X, Y + HH * .5, W, 1.4); }
    else if (k < .5) { a.r(z + .3, mix(base, "#ffe9c4", .13), X, Y + HH * .56, W, HH * .44); if (rnd() < .6) bush(a, z + .4, X + W * (.2 + rnd() * .6), Y + HH * .56, 8 + rnd() * 5, dep(q, "#2f7a56", .4)); }
    else if (k < .64) { a.r(z + .3, mix(base, pick(["#2f7a66", "#4d8fae", "#c4574a", "#e0b04a"]), .4), X, Y, W, HH * .62); a.slats(z + .35, lo, X + 4, Y, W - 4, HH * .62, 1, 5); }
    else if (k < .8) wash(a, z + .3, X + 1, Y + 6, W - 2, .5);
    else a.r(z + .3, hi, X, Y + HH * .6, W, 2.6);
    if (rnd() < .2) aircon(a, z + .5, X + W - 17, Y + HH - 17, .62, .55);
    if (j % 1 === 0 && i === 0) a.r(z + .05, mix(base, "#ffe9c4", .2), x, Y - 8, w, 4);
  }
  return top;
}
function office(a, z, x, w, h, o) {
  const H = a.h, top = H - h; a.r(z, a.grad(top, H, o.stops), x, top, w, h); a.r(z + .9, "#0b1523", x + w - 14, top, 14, h, ` fill-opacity=".22"`);
  const rh = o.rh || 34, cw = o.cw || 22;
  for (let y = top + 22, j = 0; y < H - (o.hide || 0); y += rh, j++) {
    a.r(z + .1, o.band, x + 8, y, w - 16, rh * .56, ` fill-opacity=".5"`);
    for (let X = x + 8; X < x + w - 16; X += cw) if (rnd() < o.lit * (.3 + .7 * (y - top) / h)) a.r(z + .2, pick(LIT), X, y, cw - 3, rh * .56, ` fill-opacity=".8"`);
  }
  let d = ""; for (let X = x + 8 + cw; X < x + w - 10; X += cw) d += `M${n(X - 1.5)} ${top + 22}V${H}`; a.l(z + .3, o.mull, 2, d);
  return top;
}

function midLeft() {
  seed = 4242;
  const a = new Art(760, 3700), E = 760;
  let top = slab(a, 2, E - 296, 262, 3380, { cols: 5, rh: 74, lit: .5, hide: 800, stops: [[0, "#c27c58"], [.28, "#9a5f52"], [.52, "#5a4d58"], [1, "#2a394c"]] });
  a.r(1.9, "#a9674e", E - 210, top - 70, 92, 72); a.r(1.95, "#cf8b63", E - 218, top - 78, 108, 9);
  upright(a, 1.7, E - 282, top, 1.05, .12); upright(a, 1.75, E - 244, top, .82, .12); tank(a, 1.8, E - 102, top, 1, .1);
  aerial(a, 1.6, E - 176, top - 76, 88, "#7b4a40"); aerial(a, 1.6, E - 54, top, 74, "#7b4a40", -1); aerial(a, 1.6, E - 130, top - 76, 52, "#7b4a40", -1);
  fan(a, 2.95, E - 46, top + 2, 24, "#5b6b45"); bush(a, 2.95, E - 226, top + 2, 12, "#5b6b45");

  top = slab(a, 3, E - 148, 150, 2300, { cols: 3, rh: 82, lit: .66, hide: 1100, stops: [[0, "#7c5a58"], [.35, "#4f5568"], [1, "#2b3f55"]] });
  a.p(2.9, "#5b4450", `M${E - 158} ${top + 4}l8 -34h160v34z`); { let d = ""; for (let i = 0; i < 13; i++) d += `M${E - 148 + i * 12} ${top - 28}l-3 30`; a.l(2.95, "#7c5f66", 2, d); }
  tank(a, 2.7, E - 84, top - 30, .95, .2); aerial(a, 2.6, E - 112, top - 30, 86, "#8b7480"); dish(a, 2.7, E - 6, top - 30, 18, "#8b7480");

  top = office(a, 1, E - 470, 190, 2500, { lit: .55, hide: 500, band: "#24344a", mull: "#6f5f6c", stops: [[0, "#8a6460"], [.4, "#4f5568"], [1, "#26374b"]] });
  a.r(.9, "#6f5257", E - 430, top - 46, 96, 48); a.l(.8, "#6f5257", 5, `M${E - 382} ${top - 40}v-120`); a.l(.8, "#6f5257", 2.4, `M${E - 400} ${top - 44}L${E - 382} ${top - 130}L${E - 364} ${top - 44}M${E - 392} ${top - 84}h20`); a.c(.85, "#ff7a4d", E - 382, top - 162, 4);
  top = slab(a, 1.2, 0, 300, 2050, { cols: 5, rh: 76, lit: .55, hide: 500, stops: [[0, "#5d5766"], [1, "#26374b"]] });
  upright(a, 1.1, 60, top, 1, .4); tank(a, 1.1, 190, top, 1, .4); aerial(a, 1.05, 150, top, 90, "#6d7486");
  a.save("mid-left", .06);
}
function midRight() {
  seed = 909;
  const a = new Art(760, 2700);
  let top = slab(a, 3, 24, 190, 1960, { cols: 4, rh: 78, lit: .7, hide: 820, stops: [[0, "#66606c"], [.4, "#45566a"], [1, "#2b4058"]] });
  a.r(2.8, "#514f5d", 40, top - 56, 74, 58); a.r(2.85, "#857a80", 34, top - 63, 86, 8); tank(a, 2.7, 46, top - 62, .9, .25); upright(a, 2.75, 134, top, .95, .25); upright(a, 2.76, 170, top, .8, .25);
  aerial(a, 2.6, 104, top - 62, 80, "#8a8790"); fan(a, 3.95, 190, top + 2, 24, "#3d5f52");
  top = office(a, 2, 206, 168, 2380, { lit: .5, hide: 560, band: "#24344a", mull: "#6d6673", stops: [[0, "#7d625f"], [.4, "#4c5568"], [1, "#26374b"]] });
  a.r(1.9, "#66565c", 234, top - 40, 110, 42); a.r(1.85, "#66565c", 262, top - 74, 54, 36); a.l(1.8, "#66565c", 4, `M289 ${top - 70}v-86`); a.c(1.85, "#ff7a4d", 289, top - 158, 4);
  top = slab(a, 1.5, 374, 210, 1720, { cols: 4, rh: 74, lit: .6, hide: 540, stops: [[0, "#4d5668"], [1, "#26374b"]] });
  tank(a, 1.4, 400, top, 1, .4); aerial(a, 1.35, 540, top, 92, "#6d7486", -1);
  top = office(a, 1, 560, 200, 2100, { lit: .5, hide: 600, band: "#1f2f44", mull: "#56607a", stops: [[0, "#565a6b"], [1, "#24354a"]] });
  a.save("mid-right", .1);
}

/* The skyline runs from the roof down to the street, so it is drawn against 100% of the page height. */
const FAR = [[0, "#79bbd4"], [13, "#a3cfd8"], [32, "#e2c39c"], [48, "#d18e66"], [60, "#8d5d53"], [74, "#33475b"], [100, "#1c2c3f"]];
const paint = (id, m, t) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="100%">${FAR.map(([o, c]) => `<stop offset="${o}%" stop-color="${mix(c, m, t)}"/>`).join("")}</linearGradient>`;
const DEFS = paint("f", "#ffffff", 0) + paint("d", "#1d3a55", .13) + paint("h", "#ffffff", .2) + paint("b", "#ffffff", .3);
const DEEP = 14000;
const box = (f, x, y, w) => `<path fill="url(#${f})" d="M${x} ${y}h${w}V${DEEP}h${-w}z"/>`;
function floors(id, w, h, lit) {
  return `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"><path fill="#17324a" fill-opacity="${lit}" d="M0 4h${w - 2.5}v${n(h * .45)}H0z"/></pattern>`;
}
const PAT = floors("w1", 9, 15, .075) + floors("w2", 14, 22, .07) + floors("w3", 500, 13, .07);
const veil = (p, x, y, w) => `<path fill="url(#${p})" d="M${x} ${y}h${w}V${DEEP}h${-w}z"/>`;
function lights(x, w, k) { let d = ""; for (let i = 0; i < k; i++) { const u = rnd(); d += `M${n(x + 5 + Math.floor(rnd() * ((w - 12) / 9)) * 9)} ${n(-120 - Math.floor(u * u * 170) * 15)}h6v5h-6z`; } return `<svg y="100%" overflow="visible"><path fill="#ffd98a" fill-opacity=".62" d="${d}"/></svg>`; }

function landmark(x, y, s) {
  const bars = [[-46, 150, 13, "f"], [-34, 112, 14, "h"], [-21, 62, 13, "f"], [-9, 22, 11, "h"], [1, 0, 12, "f"], [12, 40, 12, "d"], [23, 88, 12, "f"], [34, 132, 13, "d"]];
  return `<g transform="translate(${x} ${y}) scale(${s})"><path fill="url(#f)" d="M4 2L6.5 -78L9 2z"/>${bars.map(([X, Y, W, f]) => `<path fill="url(#${f})" d="M${X} ${Y + 7}l${W} -7V900h${-W}z"/>`).join("")}<path fill="url(#w1)" d="M-46 160h93v740h-93z"/></g>`;
}
function bitexco(x, y) {
  const body = `M${x - 6} ${y}C${x - 34} ${y + 60} ${x - 52} ${y + 190} ${x - 54} ${y + 420}V${DEEP}H${x + 50}V${y + 420}C${x + 50} ${y + 220} ${x + 34} ${y + 76} ${x + 12} ${y + 6}Q${x + 3} ${y - 9} ${x - 6} ${y}z`;
  return `<path fill="url(#f)" d="M${x - 1} ${y + 4}l3 -62l3 62z"/><path fill="url(#f)" d="${body}"/><path fill="url(#h)" d="M${x - 6} ${y}C${x - 34} ${y + 60} ${x - 52} ${y + 190} ${x - 54} ${y + 420}V${DEEP}h20V${y + 420}C${x - 32} ${y + 220} ${x - 20} ${y + 90} ${x + 2} ${y - 4}z"/><path fill="url(#d)" d="M${x + 12} ${y + 6}C${x + 34} ${y + 76} ${x + 50} ${y + 220} ${x + 50} ${y + 420}V${DEEP}h-17V${y + 420}C${x + 32} ${y + 230} ${x + 24} ${y + 90} ${x + 8} ${y}z"/>`
    + `<clipPath id="bx"><path d="${body}"/></clipPath><path clip-path="url(#bx)" fill="url(#w3)" d="M${x - 60} ${y + 20}h120V${DEEP}h-120z"/>`
    + `<path fill="url(#d)" d="M${x + 26} ${y + 150}l50 -7q9 6 -4 11l-42 12z"/><path fill="url(#b)" d="M${x + 22} ${y + 146}q28 -11 56 -4q6 5 -6 7q-26 4 -50 4z"/>`;
}
const crane = (x, y, f = 1) => `<g transform="translate(${x} ${y}) scale(${f} 1)" fill="none" stroke="url(#d)" stroke-width="3" stroke-linejoin="round"><path d="M0 0V-86M7 0V-86M-28 -78H112M3 -108L-26 -78M3 -108L84 -78M3 -108V-78M88 -78v34"/><path stroke-width="1.6" d="M0 -8l7 -14l-7 -14l7 -14l-7 -14l7 -14M12 -78l7 -7l7 7l7 -7l7 7l7 -7l7 7l7 -7l7 7l7 -7l7 7"/><path fill="url(#d)" stroke="none" d="M-30 -78h16v13h-16z"/></g>`;
const far = (name, x, body) => { const svg = `<svg xmlns="http://www.w3.org/2000/svg"><defs>${DEFS}${PAT}</defs><svg x="${x}" overflow="visible">${body}</svg></svg>`; writeFileSync(`${OUT}/${name}.svg`, svg); console.log(name, (svg.length / 1024).toFixed(1), "KB"); };

seed = 31;
far("far-left", "100%",
  box("h", -232, 520, 60) + box("d", -172, 520, 16) + veil("w1", -228, 540, 68) + lights(-228, 68, 60)
  + crane(-306, 236) + box("f", -328, 236, 66) + box("d", -262, 236, 14) + veil("w2", -324, 256, 62) + lights(-324, 60, 50)
  + `<path fill="url(#f)" d="M-420 420l46 -40V${DEEP}h-46z"/>` + box("d", -374, 470, 30) + veil("w1", -414, 440, 60)
  + box("h", -560, 300, 84) + box("d", -476, 300, 20) + veil("w2", -554, 320, 90) + box("f", -700, 560, 110) + veil("w1", -694, 580, 100)
  + box("f", -880, 380, 90) + veil("w1", -874, 400, 80) + box("h", -1040, 640, 120) + veil("w2", -1034, 660, 110) + box("f", -1300, 460, 130) + veil("w1", -1294, 480, 118));
seed = 57;
far("far-right", "0",
  bitexco(258, 150) + lights(214, 84, 70)
  + box("f", 70, 1230, 44) + box("d", 114, 1230, 12) + `<path fill="url(#f)" d="M70 1231l22 -34l22 34z"/><path fill="none" stroke="url(#f)" stroke-width="2.6" d="M92 1200v-46"/>` + veil("w1", 74, 1250, 48) + lights(74, 48, 40)
  + box("h", 332, 470, 58) + box("d", 390, 470, 14) + veil("w2", 338, 490, 60) + box("f", 430, 330, 86) + box("d", 516, 330, 18) + veil("w1", 436, 350, 92) + `<path fill="url(#f)" d="M452 331v-40h30v-26h18v66z"/>`
  + box("h", 580, 600, 110) + veil("w1", 586, 620, 100) + box("f", 740, 400, 84) + veil("w2", 746, 420, 72) + box("h", 900, 560, 120) + veil("w1", 906, 580, 108) + box("f", 1100, 420, 140) + veil("w2", 1106, 440, 128));
{
  const DAY = `<linearGradient id="f"><stop stop-color="#86c2d8"/></linearGradient><linearGradient id="d"><stop stop-color="#74b1ca"/></linearGradient><linearGradient id="h"><stop stop-color="#9ccfe0"/></linearGradient>` + PAT;
  const put = (name, attr, body) => { const svg = `<svg xmlns="http://www.w3.org/2000/svg" ${attr}><defs>${DAY}</defs>${body}</svg>`; writeFileSync(`${OUT}/${name}.svg`, svg); console.log(name, (svg.length / 1024).toFixed(1), "KB"); };
  put("landmark", 'width="110" height="420" viewBox="0 0 110 420"', landmark(54, 82, 1));
  seed = 12;
  let b = "", x = 16;
  const hs = [54, 74, 40, 62, 30, 84, 50, 38, 70, 28, 58, 80, 44];
  for (let i = 0; x < 1160; i++) {
    const w = 46 + Math.floor(rnd() * 58), y = 110 - hs[i % hs.length], f = i % 3 === 1 ? "h" : "f";
    b += `<path fill="url(#${f})" d="M${x} 110V${y}h${w}v110z"/><path fill="url(#d)" d="M${x + w - 9} 110V${y}h9v110z"/><path fill="url(#w1)" d="M${x + 5} 110V${y + 8}h${w - 17}v110z"/>`;
    if (i % 4 === 0) b += `<path fill="none" stroke="url(#d)" stroke-width="2" d="M${x + 16} ${y}v-20M${x + 22} ${y}v-12"/>`;
    if (i % 5 === 2) b += `<path fill="url(#d)" d="M${x + 12} ${y}v-9h${w - 34}v9z"/>`;
    x += w + (i % 3 ? 0 : 14);
  }
  put("roofline", 'width="1240" height="110" viewBox="0 0 1240 110"', b);
}

function kerbLeft() {
  seed = 5;
  const a = new Art(760, 640), E = 760, G = 632;
  const pole = E - 82;
  a.p(3, "#8e9198", `M${pole - 9} ${G}L${pole - 6} 60h12l3 ${G - 60}z`); a.p(3.1, "#5d636e", `M${pole + 2} ${G}V60h4l3 ${G - 60}z`);
  { let d = ""; for (let y = 90; y < G - 60; y += 34) d += `M${pole - 3} ${y}h4v16h-4z`; a.p(3.2, "#3f4652", d); }
  a.r(3.3, "#4a525e", pole - 34, 84, 68, 7); a.r(3.3, "#4a525e", pole - 28, 120, 56, 6);
  [-30, -12, 14, 30].forEach(i => { a.r(3.4, "#d9d3c2", pole + i - 3, 72, 6, 12); });
  a.r(3.4, "#7c8794", pole + 8, 150, 26, 42); a.r(3.45, "#a9b3bc", pole + 8, 150, 8, 42); a.r(3.5, "#4a525e", pole + 6, 146, 30, 5);
  let d = ""; [[74, 26, 58], [74, 40, 40], [122, 22, 30], [128, 34, 18]].forEach(([y, s, e]) => { d += `M${pole} ${y}Q${pole - 330} ${y + 90 + s} 0 ${y + e - 30}M${pole} ${y}Q${pole + 45} ${y + s} ${E} ${y + e * .4}`; }); a.l(2.9, "#141d2b", 2.2, d);
  d = ""; for (let i = 0; i < 7; i++) d += `M${pole} ${196 + i * 5}Q${pole - 300} ${300 + i * 9} 0 ${214 + i * 8}M${pole} ${196 + i * 5}Q${pole + 42} ${222 + i * 5} ${E} ${206 + i * 5}`; a.l(3.6, "#141d2b", 3, d);
  a.l(3.7, "#141d2b", 3, `M${pole - 8} 236a17 22 0 1 0 1 0M${pole - 4} 240a13 18 0 1 0 1 0M${pole + 12} 232a12 17 0 1 0 1 0`);
  a.p(4, "#e8c04a", `M${pole - 9} 430h18l1 34h-20z`); a.p(4.1, "#c23b2c", `M${pole - 9.6} 452h19.6l.4 12h-20z`);
  const lampX = pole - 62; a.l(3.05, "#5d636e", 5, `M${pole} 268q-20 -30 -58 -22`); a.p(3.1, "#ffe6b0", `M${lampX - 12} 250h26l-5 9h-16z`); a.p(1, "#ffd98a", `M${lampX - 9} 259h20l52 ${G - 262}h-124z`, ` fill-opacity=".1"`);

  bike(a, 5, E - 60, G + 1, .78, "#2f8f8a");

  const cx = E - 306;
  a.r(4, "#8f1f1a", cx, G - 82, 118, 56); a.r(4.1, "#c23b2c", cx, G - 82, 102, 56); a.r(4.2, "#f1e6cc", cx + 6, G - 74, 90, 5); a.r(4.2, "#f1e6cc", cx + 6, G - 40, 90, 4);
  a.r(4.1, "#ffd27a", cx + 6, G - 132, 104, 50, ` fill-opacity=".75"`); a.l(4.2, "#8f1f1a", 4, `M${cx + 3} ${G - 82}v-62M${cx + 115} ${G - 82}v-62M${cx + 60} ${G - 82}v-50`);
  awning(a, 4.4, cx - 12, G - 166, 142, 24, "#1d6a55", "#f1e6cc"); a.r(4.35, "#144c3d", cx - 7, G - 170, 132, 6);
  { let q = ""; for (let i = 0; i < 4; i++) q += `M${cx + 14 + i * 12} ${G - 84}q-1 -16 4 -18q5 2 4 18z`; a.p(4.3, "#a8482f", q); }
  a.p(4.3, "#9aa6ad", `M${cx + 68} ${G - 84}v-20h36v20z`); a.l(4.35, "#dfe7ea", 3, `M${cx + 66} ${G - 105}h40`);
  a.p(4.5, "#fff3d6", `M${cx + 76} ${G - 110}q-10 -14 2 -26t0 -24q16 12 8 26t-2 24z`, ` fill-opacity=".28"`);
  a.c(4, "#20262d", cx + 24, G - 16, 16); a.c(4.1, "#6b757d", cx + 24, G - 16, 10); a.c(4, "#20262d", cx + 94, G - 16, 16); a.c(4.1, "#6b757d", cx + 94, G - 16, 10);
  [[cx - 46, "#c23b2c"], [cx - 78, "#2f6f94"], [cx + 142, "#c23b2c"]].forEach(([x, c]) => { a.p(4.6, c, `M${x} ${G - 24}h24l3 24h-5l-2 -14h-16l-2 14h-5z`); a.r(4.7, mix(c, "#ffffff", .25), x - 1, G - 27, 26, 4); });

  tree(a, 2, E - 560, G, 1.1); tree(a, 2, 40, G, .9);
  a.save("kerb-left", .14);
}
function bike(a, z, x, y, s, c) {
  const P = (X, Y) => `${n(x + X * s)} ${n(y + Y * s)}`, d2 = mix(c, "#0f1a28", .35);
  for (const X of [-34, 34]) { a.c(z, "#12181f", x + X * s, y - 15 * s, 15 * s); a.c(z + .1, "#7f8a94", x + X * s, y - 15 * s, 9.5 * s); a.c(z + .15, "#12181f", x + X * s, y - 15 * s, 7.6 * s); a.c(z + .2, "#aab3ba", x + X * s, y - 15 * s, 2.6 * s); }
  a.l(z + .3, "#aab3ba", 3.4 * s, `M${P(34, -15)}L${P(24, -52)}`);
  a.p(z + .4, "#efe6cf", `M${P(30, -56)}L${P(17, -52)}Q${P(12, -26)} ${P(-4, -22)}L${P(-2, -13)}Q${P(18, -14)} ${P(26, -36)}z`);
  a.p(z + .5, c, `M${P(-52, -31)}Q${P(-44, -45)} ${P(-20, -42)}L${P(-4, -34)}L${P(-4, -20)}L${P(-20, -20)}Q${P(-24, -34)} ${P(-40, -32)}z`);
  a.p(z + .45, "#59636d", `M${P(-14, -22)}h${n(20 * s)}l${n(-3 * s)} ${n(12 * s)}h${n(-16 * s)}z`);
  a.p(z + .6, "#20262d", `M${P(-48, -45)}Q${P(-30, -54)} ${P(-8, -47)}L${P(-7, -42)}Q${P(-26, -44)} ${P(-47, -40)}z`);
  a.l(z + .5, "#aab3ba", 3.6 * s, `M${P(-2, -11)}L${P(-46, -9)}`); a.l(z + .6, "#20262d", 3 * s, `M${P(25, -56)}L${P(15, -64)}`); a.l(z + .6, "#aab3ba", 1.8 * s, `M${P(20, -60)}L${P(17, -72)}`); a.c(z + .65, "#aab3ba", x + 16 * s, y - 74 * s, 4 * s); a.c(z + .7, c, x + 29 * s, y - 55 * s, 6.6 * s); a.c(z + .75, "#fff0c0", x + 32 * s, y - 55 * s, 4.4 * s);
  a.p(z + .55, d2, `M${P(46, -27)}Q${P(36, -36)} ${P(22, -28)}L${P(24, -24)}Q${P(36, -30)} ${P(44, -22)}z`);
  a.l(z + .05, "#59636d", 3 * s, `M${P(-8, -12)}l${n(-5 * s)} ${n(12 * s)}`);
}
function tree(a, z, x, y, s) {
  a.p(z, "#4b3a35", `M${n(x - 11 * s)} ${n(y)}q${n(8 * s)} ${n(-130 * s)} ${n(2 * s)} ${n(-250 * s)}h${n(14 * s)}q${n(-4 * s)} ${n(120 * s)} ${n(8 * s)} ${n(250 * s)}z`);
  a.l(z, "#4b3a35", 7 * s, `M${n(x)} ${n(y - 210 * s)}q${n(-20 * s)} ${n(-50 * s)} ${n(-62 * s)} ${n(-66 * s)}M${n(x)} ${n(y - 190 * s)}q${n(24 * s)} ${n(-50 * s)} ${n(58 * s)} ${n(-60 * s)}`);
  const clump = (X, Y, w, c, k) => { let d = `M${n(x + (X - w / 2) * s)} ${n(y + Y * s)}`; const m = Math.round(w / 24); for (let i = 0; i < m; i++) { const q = w / m; d += `q${n(q * s * .1)} ${n(-(k + rnd() * 12) * Math.sin(Math.PI * (i + .5) / m) * s)} ${n(q * s)} ${n((i < m / 2 ? -1 : 1) * 7 * s)}`; } a.p(z + .1, c, d + `q${n(4 * s)} ${n(14 * s)} ${n(-14 * s)} ${n(15 * s)}h${n((28 - w) * s)}q${n(-18 * s)} ${n(-1 * s)} ${n(-14 * s)} ${n(-15 * s)}z`); };
  [[-60, -262, 120, "#1a4a42"], [58, -252, 126, "#1a4a42"], [0, -312, 190, "#1f5a4c"], [-34, -350, 130, "#2a6c55"], [40, -372, 112, "#1f5a4c"], [2, -404, 84, "#2f7a56"]].forEach(([X, Y, w, c]) => clump(X, Y, w, c, 26));
}
function kerbRight() {
  seed = 8;
  const a = new Art(760, 640), G = 632;
  tree(a, 2, 78, G, .82); bike(a, 5, 50, G + 1, .74, "#c4432a");
  bike(a, 5, 150, G + 1, .78, "#e0b04a"); bike(a, 5.8, 206, G + 1, .78, "#5d7f9a");
  const pole = 270; a.p(3, "#8e9198", `M${pole - 9} ${G}L${pole - 6} 60h12l3 ${G - 60}z`); a.p(3.1, "#5d636e", `M${pole + 2} ${G}V60h4l3 ${G - 60}z`); a.r(3.3, "#4a525e", pole - 34, 84, 68, 7); [-30, -12, 14, 30].forEach(i => a.r(3.4, "#d9d3c2", pole + i - 3, 72, 6, 12));
  let d = ""; [[74, 40], [80, 62], [128, 50]].forEach(([y, s]) => { d += `M0 ${y - 10}Q${pole * .55} ${y + s} ${pole} ${y}Q${pole + 260} ${y + s + 40} 760 ${y - 6}`; }); a.l(2.9, "#141d2b", 2.2, d);
  d = ""; for (let i = 0; i < 6; i++) d += `M0 ${206 + i * 5}Q${pole * .5} ${262 + i * 8} ${pole} ${198 + i * 5}Q${pole + 250} ${310 + i * 9} 760 ${206 + i * 7}`; a.l(3.6, "#141d2b", 3, d); a.l(3.7, "#141d2b", 3, `M${pole - 6} 236a16 21 0 1 0 1 0M${pole + 10} 232a12 17 0 1 0 1 0`);
  tree(a, 2, 440, G, 1.12); tree(a, 2, 700, G, .95);
  a.save("kerb-right", .14);
}
{ const a = new Art(100, 62); bike(a, 1, 50, 61, .8, "#2f8f8a"); a.save("cub"); }
nearLeft(); nearRight(); kerbLeft(); kerbRight();
fine = 0; midLeft(); midRight();
