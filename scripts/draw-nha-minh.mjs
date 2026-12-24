// node scripts/draw-nha-minh.mjs   draws the rooms, people and things on /nha-minh into public/images/nha-minh/home
import { mkdirSync, writeFileSync } from "node:fs";
const OUT = "public/images/nha-minh/home";
mkdirSync(OUT, { recursive: true });

let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const n = v => +v.toFixed(1);
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const x = hex(a), y = hex(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
const times = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join("");
const R = (x, y, w, h, f, r = 0, e = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${r ? ` rx="${r}"` : ""} fill="${f}"${e}/>`;
const C = (x, y, r, f, e = "") => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}"${e}/>`;
const E = (x, y, a, b, f, e = "") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f}"${e}/>`;
const P = (d, f, e = "") => `<path d="${d}" fill="${f}"${e}/>`;
const L = (d, s, w = 3, e = "") => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${e}/>`;
const G = (x, y, s, body, r = 0) => `<g transform="translate(${n(x)} ${n(y)})${r ? ` rotate(${r})` : ""}${s === 1 ? "" : ` scale(${s})`}">${body}</g>`;
const dim = (o, body) => `<g opacity="${o}">${body}</g>`;
const SHADE = ' fill-opacity=".16"';
function save(name, w, h, body) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
  writeFileSync(`${OUT}/${name}.svg`, svg);
  console.log(name.padEnd(16), (svg.length / 1024).toFixed(1), "KB");
}

const WOOD = "#6b3a24", WOOD_LO = "#4d2a1c", WOOD_HI = "#8f5436", CREAM = "#f4e8cc", INK = "#1b2136", RED = "#c43f1d", PLATE = "#174a9c", LAMP = "#ffdf9e";
const LEAF = ["#2f7a56", "#1f6248", "#4b8f58"], SKIN = "#dca37a", SKIN_LO = "#c4865f", STEEL = "#c9d0dc";

/* room shell: a wall with real holes for the windows, so the sky behind the drawing shows through */
function shell(w, h, floor, wall, holes = [], dado) {
  const hole = holes.map(([x, y, a, b]) => `M${x} ${y}v${b}h${a}v${-b}z`).join("");
  return P(`M0 0h${w}v${floor}h${-w}z${hole}`, wall, ' fill-rule="evenodd"')
    + (dado ? holes.some(([, y, , b]) => y + b > floor - dado[0]) ? P(`M0 ${floor - dado[0]}h${w}v${dado[0]}h${-w}z${hole}`, dado[1], ' fill-rule="evenodd"') : R(0, floor - dado[0], w, dado[0], dado[1]) + R(0, floor - dado[0] - 5, w, 6, dado[2]) : "")
    + R(0, 0, w, 16, INK, 0, ' fill-opacity=".14"');
}
function cement(w, h, y, a = "#d9c39a", b = "#a8543c", c = "#4f7f78") {
  let o = R(0, y, w, h - y, a);
  const rows = Math.ceil((h - y) / 40);
  for (let r = 0; r < rows; r++) for (let i = -1; i < w / 80 + 1; i++) {
    const x = i * 80 + (r % 2) * 40, Y = y + r * 40;
    o += P(`M${x + 40} ${Y}l40 20l-40 20l-40 -20z`, r % 2 ? b : c) + P(`M${x + 40} ${Y + 8}l22 12l-22 12l-22 -12z`, a);
  }
  return `<svg x="0" y="${y}" width="${w}" height="${h - y}" viewBox="0 ${y} ${w} ${h - y}">${o}</svg>` + R(0, y, w, 9, INK, 0, SHADE);
}
function planks(w, h, y, a = "#b98457") {
  let o = R(0, y, w, h - y, a), d = "";
  for (let r = 0, Y = y; Y < h; r++, Y += 26 + r * 6) { d += `M0 ${Y}h${w}`; for (let x = (r * 137) % 210; x < w; x += 230) d += `M${x} ${Y}v${26 + r * 6}`; }
  return o + L(d, mix(a, "#4d2a1c", .35), 2) + R(0, y, w, 9, INK, 0, SHADE);
}
function city(x, y, w, h, c = "#33436a") {
  let o = "", X = x; const base = y + h;
  while (X < x + w) { const a = Math.min(24 + rnd() * 36, x + w - X), b = h * (.24 + rnd() * .44); o += R(X, base - b, a, b, c, 0, ` fill-opacity="${n(.34 + rnd() * .3)}"`); if (rnd() > .6 && a > 20) o += R(X + a / 2 - 1, base - b - 16, 2, 16, c, 0, ' fill-opacity=".6"'); X += a; }
  return o;
}
function cityLights(x, y, w, h) { let o = ""; for (let i = 0; i < 34; i++) o += R(x + 5 + rnd() * (w - 12), y + h * (.5 + rnd() * .45), 4, 5, LAMP, 0, ` fill-opacity="${n(.55 + rnd() * .45)}"`); return o; }
function village(x, y, w, h) {
  const b = y + h;
  return P(`M${x} ${b}v${-h * .3}q${w * .25} ${-h * .16} ${w * .5} ${-h * .04}t${w * .5} ${-h * .02}v${h * .36}z`, "#3f7f5c", ' fill-opacity=".8"')
    + P(`M${x + w * .55} ${b}v${-h * .24}l${w * .2} ${-h * .13}l${w * .2} ${h * .13}v${h * .24}z`, "#a8543c") + R(x + w * .6, b - h * .2, w * .3, h * .2, "#e8d2a2")
    + palm(x + w * .24, b, h * .5);
}
function palm(x, y, s) {
  let o = L(`M${x} ${y}q${s * .08} ${-s * .5} ${-s * .03} ${-s}`, "#7a5a3c", s * .05);
  [-170, -145, -110, -70, -35, -8].forEach((a, i) => { const t = a * Math.PI / 180, r = s * .5, X = x - s * .03, Y = y - s, ex = X + Math.cos(t) * r, ey = Y + Math.sin(t) * r * .7 + s * .12; o += P(`M${n(X)} ${n(Y)}Q${n((X + ex) / 2)} ${n(Math.min(Y, ey) - s * .16)} ${n(ex)} ${n(ey)}Q${n((X + ex) / 2)} ${n(Math.min(Y, ey) - s * .02)} ${n(X)} ${n(Y)}z`, LEAF[i % 3]); });
  return o;
}
function shutters(x, y, w, h, c = "#1f6a5a", open = .36) {
  const s = w * open; let o = R(x - 9, y - 9, w + 18, 9, WOOD) + R(x - 9, y, 9, h, WOOD) + R(x + w, y, 9, h, WOOD) + R(x - 16, y + h, w + 32, 13, WOOD_LO);
  for (const X of [x - 9 - s, x + w + 9]) { o += R(X, y - 5, s, h + 8, c) + R(X + 6, y + 3, s - 12, h - 8, mix(c, "#0f1a28", .3)); o += times(Math.floor((h - 14) / 11), i => R(X + 8, y + 7 + i * 11, s - 16, 6, c)); }
  return o;
}
function bars(x, y, w, h, c = STEEL, k = 6) { return times(k - 1, i => R(x + (i + 1) * w / k - 1.5, y, 3, h, c)) + R(x, y + h * .5, w, 3, c); }
function slider(x, y, w, h, c = "#e9edf4") { return R(x - 8, y - 8, w + 16, 8, c) + R(x - 8, y, 8, h, c) + R(x + w, y, 8, h, c) + R(x - 8, y + h, w + 16, 8, c) + R(x + w / 2 - 4, y, 8, h, c); }
const curtain = (x, y, w, h, c) => P(`M${x} ${y}h${w}q${-w * .1} ${h * .5} ${-w * .3} ${h}h${-w * .7}z`, c) + L(`M${x + w * .28} ${y}q${-w * .02} ${h * .5} ${-w * .1} ${h}M${x + w * .6} ${y}q${-w * .06} ${h * .5} ${-w * .24} ${h}`, mix(c, "#1b2136", .2), 3);

/* things */
const pot = (x, y, s, c = "#a4523a") => P(`M${x - s} ${y - s * 1.4}h${s * 2}l${-s * .3} ${s * 1.4}h${-s * 1.4}z`, c) + R(x - s * 1.12, y - s * 1.6, s * 2.24, s * .38, mix(c, "#ffffff", .15), 2);
function fern(x, y, s, k = 8) { return times(k, i => { const t = -Math.PI * (.06 + .88 * i / (k - 1)), l = s * (.8 + rnd() * .3), a = Math.cos(t) * l, b = Math.sin(t) * l + Math.abs(Math.cos(t)) * s * .3; return P(`M${n(x)} ${n(y)}q${n(a * .4 - b * .12)} ${n(b * .9 - s * .14)} ${n(a)} ${n(b)}q${n(-a * .5)} ${n(-b * .3)} ${n(-a)} ${n(-b)}z`, LEAF[i % 3]); }); }
const plant = (x, y, s, c) => fern(x, y - s * .5, s) + pot(x, y, s * .34, c);
function monstera(x, y, s) {
  let o = ""; [[-.5, -1.1, -30], [.45, -1.25, 24], [0, -1.6, -4], [-.7, -.65, -58], [.72, -.72, 60]].forEach(([a, b, r], i) => { o += L(`M${x} ${y - s * .4}Q${x + a * s * .3} ${y + b * s * .7} ${x + a * s} ${y + b * s}`, LEAF[1], s * .04) + G(x + a * s, y + b * s, s / 60, P("M0 14C-26 8-28-18-14-30C-6-37 6-37 14-30C28-18 26 8 0 14z", LEAF[i % 3]) + L("M0 12V-26M0-2L-18-10M0-2L18-10M0-14L-13-22M0-14L13-22", mix(LEAF[i % 3], "#0f1a28", .3), 2.4), r); });
  return o + pot(x, y, s * .36, "#e8dcc0");
}
function kumquat(x, y, s) { let o = L(`M${x} ${y - s * .4}V${y - s}`, WOOD, s * .07); [[0, -1.5, .5], [-.38, -1.12, .42], [.38, -1.12, .42], [0, -.95, .46]].forEach(([a, b, r], i) => { o += C(x + a * s, y + b * s, r * s, LEAF[i % 3]); }); for (let i = 0; i < 17; i++) { const t = i * 2.4, r = Math.sqrt(i / 17) * s * .66; o += C(x + Math.cos(t) * r, y - s * 1.2 + Math.sin(t) * r * .92, s * .06, "#f39a2b"); } return o + pot(x, y, s * .34, PLATE); }
function bougain(x, y, w, h, c = "#e0567a") { let o = ""; for (let i = 0; i < w * h / 520; i++) { const a = rnd(), b = rnd() * rnd(); o += C(x + a * w, y + b * h * (.55 + .45 * Math.sin(a * 9 + 1)), 8 + rnd() * 9, LEAF[i % 3]); } for (let i = 0; i < w * h / 640; i++) { const a = rnd(), b = rnd() * rnd(); o += C(x + a * w, y + b * h * (.5 + .4 * Math.sin(a * 9 + 1)), 4 + rnd() * 4, i % 3 ? c : mix(c, "#ffffff", .3)); } return o; }
const lampion = (x, y, l, c = "#c23b2c") => L(`M${x} ${y}v${l}`, INK, 2) + E(x, y + l + 24, 23, 24, c) + E(x, y + l + 24, 10, 24, mix(c, "#ffffff", .16)) + R(x - 9, y + l - 3, 18, 6, "#e2a33a") + R(x - 9, y + l + 45, 18, 6, "#e2a33a") + L(`M${x} ${y + l + 51}v16`, "#e2a33a", 3);
function altar(x, y, w) {
  const m = x + w / 2;
  return R(m - w * .32, y - 112, w * .64, 100, "#a3261b") + R(m - w * .32 + 6, y - 106, w * .64 - 12, 88, "#c9402c") + C(m, y - 66, 27, "#e2a33a") + C(m, y - 66, 20, "#c9402c") + C(m, y - 66, 9, "#e2a33a")
    + R(x, y, w, 12, WOOD_HI) + R(x + 6, y + 12, w - 12, 13, WOOD) + P(`M${x + 12} ${y + 25}h24l-24 26zM${x + w - 12} ${y + 25}h-24l24 26z`, WOOD_LO)
    + R(m - 15, y - 24, 30, 24, "#e9edf4", 4) + R(m - 15, y - 17, 30, 5, PLATE) + L(`M${m - 6} ${y - 24}l-3 -30M${m} ${y - 24}v-34M${m + 6} ${y - 24}l3 -30`, "#8d4c39", 2) + C(m - 9, y - 54, 2.4, "#ff7a45") + C(m, y - 58, 2.4, "#ff7a45") + C(m + 9, y - 54, 2.4, "#ff7a45")
    + candle(x + 24, y) + candle(x + w - 24, y) + fruit(m - w * .27, y) + vase(m + w * .27, y);
}
const candle = (x, y) => R(x - 7, y - 7, 14, 7, "#e2a33a") + R(x - 3, y - 20, 6, 14, "#e2a33a") + E(x, y - 28, 6, 9, "#ff6b4b") + E(x, y - 26, 3, 5, LAMP);
const fruit = (x, y) => P(`M${x - 20} ${y - 13}h40l-9 13h-22z`, "#e9edf4") + C(x - 10, y - 19, 9, "#f39a2b") + C(x + 10, y - 19, 9, "#f0c23a") + C(x, y - 31, 9, "#8fb84a");
const vase = (x, y) => P(`M${x - 6} ${y - 30}h12l-2 8q8 5 5 15l-3 7h-12l-3 -7q-3 -10 5 -15z`, "#dfe7f2") + [[-10, -46], [0, -54], [11, -45]].map(([a, b]) => L(`M${x} ${y - 30}L${x + a} ${y + b}`, LEAF[0], 2) + C(x + a, y + b, 7, "#f2c230") + C(x + a, y + b, 3, "#c9792b")).join("");
const bloc = (x, y, s = 1) => G(x, y, s, R(-42, -54, 84, 122, "#c23b2c", 3) + E(0, -34, 28, 11, "#e2a33a") + L("M-22-34q22-13 44 0", "#c23b2c", 3) + R(-31, -14, 62, 74, "#fffaf0") + R(-31, -14, 62, 12, "#f0ddc0") + `<text x="0" y="42" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="42" fill="#1f7a4d">24</text>` + L("M-20 51h40", "#c23b2c", 3) + C(0, -54, 4, INK));
const thermos = (x, y, s = 1) => G(x, y, s, R(-19, -78, 38, 78, "#c23b2c", 6) + R(-19, -58, 38, 8, "#e9edf4") + R(-19, -20, 38, 6, "#e9edf4") + times(3, i => C(-9 + i * 9, -35 - (i % 2) * 6, 5, "#f7b4b0")) + R(-13, -92, 26, 16, STEEL, 4) + L("M19-66q20 14 0 42", STEEL, 5));
const teapot = (x, y, s = 1) => G(x, y, s, E(0, -15, 24, 16, "#e9edf4") + P("M-20-20q-16-4-17-17l7 1q2 9 12 10z", "#e9edf4") + L("M22-22q16 1 9 15q-4 6-11 4", "#e9edf4", 5) + E(0, -29, 11, 5, PLATE) + C(0, -34, 3.5, PLATE) + L("M-10-14q10 8 20 0M-14-9q14 8 28 0", PLATE, 2.4));
const cup = (x, y, c = PLATE) => P(`M${x - 11} ${y - 15}h22l-4 15h-14z`, "#e9edf4") + R(x - 10, y - 12, 20, 3, c);
const glass = (x, y, s = 1) => G(x, y, s, P("M-11-34h22l-3 34h-16z", "#dff0f6", ' fill-opacity=".85"') + P("M-10-24h20l-2 24h-16z", "#9ccfe0"));
const pillbox = (x, y, s = 1, open = -1) => G(x, y, s, R(-58, -22, 116, 22, "#e9edf4", 5) + ["#ff8a5c", "#f2c230", "#7fb7cf", "#5b6aa6"].map((c, i) => R(-54 + i * 27.5, i === open ? -44 : -30, 25, i === open ? 24 : 12, c, 3) + C(-41.5 + i * 27.5, -11, 4.5, "#ffffff") + C(-41.5 + i * 27.5, -11, 2, STEEL)).join(""));
const fanStand = (x, y, h, blade = true) => E(x, y - 4, 42, 10, "#2f6f9f") + R(x - 5, y - h, 10, h - 8, STEEL) + R(x - 13, y - h * .42, 26, 26, "#2f6f9f", 4) + C(x, y - h, 56, "#dfe9f2", ' fill-opacity=".34"') + (blade ? [0, 120, 240].map(r => G(x, y - h, 1, E(0, -26, 16, 25, "#7fb7cf", ' fill-opacity=".9"'), r)).join("") : "") + C(x, y - h, 56, "none", ` stroke="${STEEL}" stroke-width="4"`) + C(x, y - h, 40, "none", ` stroke="${STEEL}" stroke-width="2"`) + [0, 45, 90, 135].map(r => G(x, y - h, 1, R(-1, -56, 2, 112, STEEL), r)).join("") + C(x, y - h, 11, "#2f6f9f");
const slippers = (x, y, c = "#e8c98a", d = "#b98a45") => [0, 38].map((a, i) => G(x + a, y, 1, E(0, 0, 15, 27, c) + P("M-14-5q14-20 28 0l-3 7q-11-12-22 0z", d) + times(3, j => C(-6 + j * 6, -9, 1.6, c)), i ? 9 : -7)).join("");
const shoes = (x, y, c = "#e9edf4", d = "#c43f1d") => [0, 40].map(a => P(`M${x + a - 18} ${y}v-17q9 5 16 -2q8 9 17 10q6 2 5 9z`, c) + R(x + a - 18, y - 3, 38, 5, d, 2) + L(`M${x + a - 1} ${y - 14}l5 4`, d, 2)).join("");
const book = (x, y, w, h, c) => R(x, y - h, w, h, c) + R(x, y - h + 7, w, 4, "#ffffff", 0, ' fill-opacity=".45"');
function books(x, y, w, hh = 44) { const c = ["#c43f1d", "#e2a33a", "#2f7a56", "#e9edf4", "#5b6aa6", "#e0567a", "#1f6a5a"]; let X = x, o = "", i = 0; while (X < x + w - 8) { const a = 9 + rnd() * 9; o += book(X, y, a, hh * (.72 + rnd() * .3), c[i++ % 7]); X += a + 1; } return o; }
const shelf = (x, y, w, c = WOOD_HI) => R(x, y, w, 10, c) + R(x, y + 10, w, 5, INK, 0, ' fill-opacity=".22"');
const frameArt = (x, y, w, h, body, c = WOOD) => R(x + 4, y + 6, w, h, INK, 0, SHADE) + R(x, y, w, h, c) + `<svg x="${x + 8}" y="${y + 8}" width="${w - 16}" height="${h - 16}" viewBox="0 0 ${w - 16} ${h - 16}">${R(0, 0, w, h, CREAM)}${body}</svg>`;
const med = (x, y, w, h, c, t = "#e9edf4") => R(x, y - h, w, h, t) + R(x, y - h, w, h * .32, c) + R(x + 6, y - h * .5, w * .5, 4, c) + R(x + 6, y - h * .34, w * .34, 4, STEEL);
const bottle = (x, y, s, c = "#c9792b") => G(x, y, s, R(-13, -44, 26, 44, c, 5) + R(-9, -56, 18, 13, "#e9edf4", 2) + R(-13, -32, 26, 18, "#fffaf0") + R(-8, -27, 16, 3, c) + R(-8, -21, 10, 3, STEEL));
function cat(x, y, s, c = "#e9edf4", d = "#e29a4a") { return G(x, y, s, L("M44-8q34 0 26-32", d, 11) + P("M-48 0q-6-40 32-42h28q38 4 34 42z", c) + P("M8-42q34-2 36 22q-20 2-36-22zM-20-42q16 18 34 0z", d) + C(-36, -40, 21, c) + P("M-54-50l1-19l15 9zM-20-52l-1-18l-13 8z", d) + L("M-45-40q3 4 7 0M-33-40q3 4 7 0", INK, 2.4) + P("M-38-34h5l-2.5 3z", "#e0567a")); }
function wash(x, y, w, items) { let o = L(`M${x} ${y}q${w / 2} 16 ${w} 0`, "#e9edf4", 3), X = x + 16; items.forEach(([k, c]) => { const Y = y + 8 - Math.abs((X - x) / w - .5) * 10; if (k === "tee") { o += P(`M${X} ${Y}h52l14 20l-13 8l-6 -8v42h-42v-42l-6 8l-13 -8z`, c); X += 80; } if (k === "pants") { o += P(`M${X} ${Y}h42l4 70h-18l-7 -44l-7 44h-18z`, c); X += 60; } if (k === "towel") { o += R(X, Y, 40, 58, c) + R(X, Y + 40, 40, 6, "#ffffff", 0, ' fill-opacity=".6"'); X += 54; } if (k === "bo") { o += P(`M${X} ${Y}h50l16 26l-14 7l-6 -10v38h-42v-38l-6 10l-14 -7z`, c) + times(9, i => C(X + 6 + (i * 17) % 40, Y + 10 + (i * 23) % 44, 3, i % 2 ? "#f2c230" : "#ffffff")); X += 80; } }); return o; }
const aircon = (x, y, w = 128) => R(x, y, w, 40, "#eef1f6", 7) + R(x + 8, y + 28, w - 16, 5, STEEL, 2) + C(x + w - 14, y + 14, 3, "#4bbf7b");
const birdcage = (x, y) => L(`M${x} ${y}v34`, INK, 2) + L(`M${x - 38} ${y + 124}V${y + 78}q0 -44 38 -44t38 44v46zM${x - 19} ${y + 124}V${y + 50}M${x} ${y + 124}V${y + 34}M${x + 19} ${y + 124}V${y + 50}M${x - 38} ${y + 84}h76`, "#c99a5a", 3) + R(x - 42, y + 120, 84, 9, WOOD_HI, 3) + E(x + 2, y + 100, 13, 9, "#f2c230") + C(x - 9, y + 92, 7, "#f2c230") + P(`M${x - 15} ${y + 91}l-7 2l7 2z`, RED) + C(x - 11, y + 91, 1.6, INK);

/* people */
const face = (o = {}) => { const { glasses, brow = "#e9e6e0", lip = "#a4523a", lash } = o; return (brow ? L("M-20-9q6-5 12-1M8-10q6-4 12 1", brow, 3.4) : "") + L("M-19 2q5-6 10 0M9 2q5-6 10 0", INK, 3) + (lash ? L("M-20 1l-3-2M20 1l3-2", INK, 2.4) : "") + L("M1 2q5 8-2 10", SKIN_LO, 2.6) + P("M-11 18q11 12 22 0z", "#fff7ec") + L("M-13 18q13 14 26 0", lip, 2.6) + E(-22, 13, 6, 4, "#e8836a", ' fill-opacity=".45"') + E(22, 13, 6, 4, "#e8836a", ' fill-opacity=".45"') + (glasses ? L("M-25 0a10 9 0 1 0 20 0a10 9 0 1 0-20 0M5 0a10 9 0 1 0 20 0a10 9 0 1 0-20 0M-5-1q5-4 10 0", "#4a4450", 2.4) : ""); };
const dadHead = E(-32, 4, 7, 10, SKIN_LO) + E(32, 4, 7, 10, SKIN_LO) + P("M-31-10Q-33 34 0 39Q33 34 31-10Q26-38 0-38Q-26-38-31-10z", SKIN) + P("M-33-2q-7-34 19-44q24-9 41 8q10 14 6 36q-5-4-6-15q-12-1-22-9q-13 12-31 9q-1 10-7 15z", "#d9d8d6") + L("M-18-37q14-8 28-2", "#ffffff", 3) + face({ glasses: 1 });
const mumHead = P("M-37 14q-16-60 37-60t37 60q-3 14-12 14h-50q-9 0-12-14z", "#4a4450") + [[-34, -14], [-26, -34], [-8, -45], [12, -45], [28, -33], [36, -12], [35, 10], [-35, 10]].map(([x, y]) => C(x, y, 13, "#4a4450")).join("") + P("M-28-8Q-30 34 0 38Q30 34 28-8Q24-30 0-30Q-24-30-28-8z", SKIN) + P("M-29-4q2-28 29-30q27 2 29 30q-14-6-20-19q-14 17-38 19z", "#4a4450") + L("M-22-32q10-9 24-9", "#8a8590", 3) + face({ brow: "#4a4450", lip: "#b5383c", lash: 1 }) + C(-29, 17, 3, "#2f9a6c") + C(29, 17, 3, "#2f9a6c");
const SHIRT = "#8fbccd", SHIRT_LO = "#6d9db0", TROUSER = "#454a66";
/* Dad sits facing us. (0,0) is the floor between his feet. */
const dadBody = P("M-62-128q-4 40 0 62l8 52h30l2-62h44l2 62h30l8-52q4-22 0-62z", TROUSER) + L("M0-104v40", mix(TROUSER, INK, .4), 3) + R(-52, -18, 28, 10, SKIN_LO) + R(24, -18, 28, 10, SKIN_LO) + E(-39, -5, 21, 10, "#e8c98a") + E(39, -5, 21, 10, "#e8c98a") + L("M-52-8q13-10 26 0M26-8q13-10 26 0", "#b98a45", 6)
  + R(-12, -236, 24, 30, SKIN_LO) + P("M-60-196q4-16 34-20q26 14 52 0q30 4 34 20l-4 84q-56 14-112 0z", SHIRT) + P("M-26-216l26 24l26-24l-8-6l-18 14l-18-14z", CREAM) + L("M0-192v74", SHIRT_LO, 3) + C(3, -170, 2.4, CREAM) + C(3, -146, 2.4, CREAM) + R(20, -174, 26, 28, SHIRT_LO, 3);
const armchair = P("M-92-214q0-14 14-14h156q14 0 14 14v110h-184z", WOOD) + R(-78, -214, 156, 100, WOOD_HI) + times(6, i => R(-70 + i * 25, -210, 8, 96, WOOD)) + R(-92, -96, 184, 28, WOOD_HI) + R(-92, -70, 184, 14, WOOD) + R(-90, -60, 16, 60, WOOD_LO) + R(74, -60, 16, 60, WOOD_LO);
const armrests = R(-108, -140, 34, 15, WOOD_HI, 6) + R(74, -140, 34, 15, WOOD_HI, 6) + R(-100, -126, 16, 126, WOOD) + R(84, -126, 16, 126, WOOD);
const arm = (a, b, c, side) => L(`M${a}L${b}L${c}`, SKIN, 21) + L(`M${a}L${side}`, SHIRT, 31) + C(+c.split(" ")[0], +c.split(" ")[1], 13, SKIN);
const arms = {
  rest: arm("-52 -190", "-74 -142", "-40 -114", "-63 -166") + arm("52 -190", "74 -142", "40 -114", "63 -166"),
  drink: arm("-52 -190", "-74 -142", "-40 -114", "-63 -166") + arm("52 -190", "84 -150", "52 -210", "68 -170") + G(44, -204, .95, "<g transform=\"rotate(-14)\">" + glass(0, 0) + "</g>") + L("M42-216q10-6 20 0M42-208q11-5 20 1", SKIN_LO, 3),
  wave: arm("-52 -190", "-74 -142", "-40 -114", "-63 -166") + arm("52 -190", "98 -196", "106 -254", "76 -193") + L("M96-262l-6-15M103-266l-1-17M111-266l5-15M118-258l12-8", SKIN, 8),
  cuff: arm("-52 -190", "-74 -142", "-40 -114", "-63 -166") + arm("52 -190", "80 -146", "104 -128", "66 -168") + L("M60-176L72-157", "#33436a", 35) + L("M55-170l24-13M62-158l22-13", "#5b6aa6", 4) + L("M80-150q34 34 60 32", "#33436a", 4),
};
/* Daughter from behind at her desk. (0,0) is the floor under the chair. */
const KNIT = "#e2a33a";
const dBack = (up) => (up ? L("M-52-196L-98-226L-104-284", KNIT, 32) + C(-104, -300, 14, SKIN) + L("M-113-310l-5-14M-104-313v-16M-95-310l6-14", SKIN, 7) : L("M-54-190L-78-142L-40-128", KNIT, 32)) + L("M54-190L82-146L112-150", KNIT, 32) + C(124, -152, 13, SKIN)
  + P("M-62-188q6-24 40-28h44q34 4 40 28l4 100h-132z", KNIT) + L("M-40-104h80M-42-96h84", mix(KNIT, "#8d4c39", .35), 4) + R(-12, -238, 24, 30, SKIN_LO)
  + E(-34, -262, 6, 10, SKIN_LO) + E(36, -262, 6, 10, SKIN) + P("M-36-262q-2-46 37-46q39 0 37 46q-1 34-22 42h-30q-21-8-22-42z", "#2a2230") + P("M-10-300q-22 40-8 96q8 26 22 30q14-6 18-30q10-60-10-96z", "#3a3040") + R(-13, -286, 26, 10, RED, 4) + L("M-4-268q-8 40 2 80M10-268q8 40-2 80", "#544a5c", 3);
const deskChair = R(-60, -168, 120, 104, "#33436a", 20) + R(-48, -156, 96, 80, "#43527a", 14) + R(-68, -62, 136, 22, "#33436a", 10) + R(-6, -42, 12, 26, STEEL) + L("M-44-6L0-18L44-6M0-18V-4", "#2a2f45", 9) + C(-46, -3, 6, INK) + C(46, -3, 6, INK) + C(0, 0, 6, INK);
/* Mum stands with a watering can. (0,0) is the floor. */
const BO = "#b04a6a";
const mumStand = P("M-46-150l-8 134h42l12-104l12 104h42l-8-134z", BO) + E(-34, -6, 22, 9, "#5b6aa6") + E(34, -6, 22, 9, "#5b6aa6") + R(-46, -24, 26, 12, SKIN_LO) + R(20, -24, 26, 12, SKIN_LO) + R(-11, -312, 22, 26, SKIN_LO)
  + P("M-54-268q8-20 34-24q20 12 40 0q26 4 34 24l4 130q-58 14-116 0z", BO) + times(26, i => { const x = -44 + (i * 37) % 92, y = -272 + (i * 53) % 236; return Math.abs(x) < 6 && y > -120 ? "" : C(x, y, 5, i % 2 ? "#f7d5a2" : "#ffffff", ' fill-opacity=".9"') + C(x, y, 2, "#e2a33a"); }) + L("M0-280v140", mix(BO, INK, .3), 2.4)
  + G(0, -336, 1, mumHead) + L("M-48-256L-76-202L-52-164", SKIN, 19) + L("M-48-256L-66-220", BO, 30) + C(-52, -164, 12, SKIN) + L("M48-256L78-214L112-206", SKIN, 19) + L("M48-256L68-228", BO, 30)
  + P("M104-206h50l-5 44h-40z", "#2f9a6c") + L("M110-206q20-30 38 0", "#2f9a6c", 6) + L("M150-176l36-24", "#2f9a6c", 8) + P("M180-212l14 16l8-14z", "#2f9a6c") + C(112, -206, 11, SKIN) + L("M194-196q14 16 14 40M198-200q24 14 26 42M202-206q34 14 38 44", "#9ccfe0", 2.6, ' stroke-dasharray="7 9"');

/* rooms */
{ // The parents' living room, 760 x 740
  const w = 760, h = 740, f = 598, win = [46, 104, 150, 226];
  save("parents", w, h, village(win[0], win[1], win[2], win[3]) + shell(w, h, f, "#edcf92", [win], [196, "#5f9a86", "#e9dcb8"]) + R(0, f - 14, w, 14, "#3f7565") + cement(w, h, f)
    + bars(...win, "#7a4a30", 5) + shutters(...win, "#1f6a5a", .24)
    + altar(276, 172, 184) + bloc(300, 296) + frameArt(496, 60, 210, 134, P("M0 118V74l40-34l32 26l44-46l78 62v40z", "#7fae9a") + C(150, 28, 13, RED) + P("M34 100q20-16 40 0t40 0t40 0t40 0v20H34z", "#9ccfe0") + P("M60 92h46l-8 12h-30zM80 92V66l20 22z", WOOD))
    + C(122, 56, 41, WOOD_LO) + C(122, 56, 34, "#fffaf0") + times(12, i => { const t = i * Math.PI / 6; return C(122 + Math.cos(t) * 28, 56 + Math.sin(t) * 28, i % 3 ? 1.6 : 3, INK); })
    + E(250, 690, 210, 26, "#a3261b", ' fill-opacity=".55"') + fanStand(64, 676, 236, false) + G(236, 690, 1.12, armchair + dadBody) + G(236, 420, 1.12, dadHead)
    + R(372, 566, 150, 14, WOOD_HI, 4) + R(384, 580, 126, 12, WOOD) + R(388, 592, 13, 104, WOOD_LO) + R(494, 592, 13, 104, WOOD_LO) + R(396, 650, 104, 8, WOOD) + thermos(484, 566, .9)
    + slippers(560, 700, "#e0567a", "#a83a5a"));
  for (const [k, a] of Object.entries(arms)) save(`dad-${k}`, w, h, G(236, 690, 1.12, armrests + a) + (k === "cuff" ? R(368, 520, 74, 46, "#e9edf4", 7) + R(376, 527, 40, 28, "#9fc3b0", 3) + C(429, 535, 5, RED) + C(429, 549, 4, STEEL) : pillbox(424, 566, .72, k === "drink" ? 0 : -1)));
}
{ // The daughter's flat, 940 x 740
  const w = 940, h = 740, f = 612, win = [52, 78, 250, 270];
  save("flat", w, h, city(...win) + shell(w, h, f, "#c6d3e6", [win]) + R(0, f - 12, w, 12, "#eef1f6") + planks(w, h, f) + slider(...win) + R(34, 56, 292, 9, WOOD, 4) + curtain(34, 62, 62, 308, "#e88f74") + G(326, 62, 1, `<g transform="scale(-1 1)">${curtain(0, 0, 56, 308, "#e88f74")}</g>`)
    + aircon(392, 40) + shelf(560, 112, 318) + books(574, 112, 112, 52) + plant(728, 112, 32, PLATE) + frameArt(778, 36, 84, 74, P("M0 60V40l20-18l18 16l12-10l20 18v20z", "#7fae9a") + C(46, 15, 6, "#f2c230"), "#eef1f6")
    + E(420, 700, 330, 26, "#5b6aa6", ' fill-opacity=".45"') + R(330, 532, 580, 16, WOOD_HI, 4) + R(330, 548, 580, 8, WOOD) + R(348, 556, 16, 142, WOOD_LO) + R(878, 556, 16, 142, WOOD_LO) + R(740, 556, 138, 92, WOOD) + R(748, 564, 122, 34, WOOD_HI) + R(748, 604, 122, 36, WOOD_HI) + C(809, 581, 5, LAMP) + C(809, 622, 5, LAMP)
    + R(596, 500, 48, 34, "#2a2f45") + R(560, 526, 120, 8, "#2a2f45", 4) + monstera(62, 694, 66)
    + L("M848 532V438L800 400", INK, 6) + R(822, 524, 52, 9, INK, 4) + P("M776 412l34-32l20 22l-36 34z", RED) + cup(748, 532, RED) + med(690, 532, 34, 28, PLATE)
    + G(250, 704, 1.06, deskChair) + shoes(820, 714) + cat(560, 716, .84));
  save("daughter", w, h, G(250, 704, 1.06, dBack(0) + R(-58, -150, 116, 82, "#33436a", 18) + R(-46, -139, 92, 60, "#43527a", 13)));
  save("daughter-wave", w, h, G(250, 704, 1.06, dBack(1) + R(-58, -150, 116, 82, "#33436a", 18) + R(-46, -139, 92, 60, "#43527a", 13)));
  save("flat-lights", w, h, cityLights(...win) + P("M786 424L640 532H910L826 398z", LAMP, ' fill-opacity=".34"') + C(800, 412, 12, LAMP) + E(774, 536, 150, 14, LAMP, ' fill-opacity=".4"'));
}
save("fan", 120, 120, [0, 120, 240].map(r => G(60, 60, 1, E(0, -26, 17, 26, "#7fb7cf", ' fill-opacity=".92"'), r)).join("") + C(60, 60, 11, "#2f6f9f"));

const pan = (x, y, r, c = "#33364a") => L(`M${x} ${y}v26`, c, 7) + C(x, y + 26 + r, r, c) + C(x, y + 26 + r, r * .78, mix(c, "#ffffff", .14));
const garlic = (x, y) => L(`M${x} ${y}v76`, "#c9a86a", 4) + times(7, i => E(x + (i % 2 ? 9 : -9), y + 18 + i * 10, 10, 9, "#fff4e2") + L(`M${x + (i % 2 ? 9 : -9)} ${y + 11 + i * 10}v8`, "#d9b7a0", 2));
const chilli = (x, y) => L(`M${x} ${y}v60`, "#7a8f4a", 3) + times(9, i => L(`M${x} ${y + 12 + i * 6}q${i % 2 ? 14 : -14} 4 ${i % 2 ? 17 : -17} 20`, "#c9301c", 6));
const steam = (x, y) => L(`M${x} ${y}q-14-16 0-32t0-32M${x + 26} ${y - 4}q-14-16 0-32t0-32`, "#ffffff", 5, ' stroke-opacity=".6"');
const jar = (x, y, w, h, c) => R(x, y - h, w, h, "#dfeef2", 6, ' fill-opacity=".9"') + R(x + 3, y - h * .66, w - 6, h * .66 - 3, c, 4) + R(x - 2, y - h - 8, w + 4, 11, RED, 3);
const cooker = (x, y) => R(x - 46, y - 62, 92, 62, "#e9edf4", 14) + P(`M${x - 44} ${y - 58}q44-30 88 0z`, STEEL) + R(x - 9, y - 80, 18, 9, INK, 4) + R(x - 20, y - 34, 40, 22, "#c43f1d", 5) + C(x, y - 23, 5, LAMP);
const stove = (x, y) => R(x - 92, y - 20, 184, 20, "#33364a", 4) + C(x - 60, y - 10, 6, RED) + C(x + 60, y - 10, 6, RED) + L(`M${x - 74} ${y - 26}h52M${x + 22} ${y - 26}h52`, "#1b2136", 6);
const stockpot = (x, y, c = "#7fb7cf") => R(x - 40, y - 56, 80, 56, c, 8) + R(x - 46, y - 62, 92, 10, mix(c, "#ffffff", .3), 4) + R(x - 56, y - 44, 14, 8, INK, 3) + R(x + 42, y - 44, 14, 8, INK, 3) + C(x, y - 67, 6, INK);
const wok = (x, y) => P(`M${x - 48} ${y - 26}h96q-8 26-30 26h-36q-22 0-30-26z`, "#33364a") + R(x + 44, y - 28, 44, 8, WOOD_HI, 4);
const bowl = (x, y, s = 1) => G(x, y, s, P("M-40-30h80q-4 26-26 30h-28q-22-4-26-30z", "#e9edf4") + L("M-34-20h68", PLATE, 4) + E(0, -30, 40, 9, "#e8b56a") + L("M-24-31q10-6 18 0t18-1", "#fff4e2", 4) + C(16, -33, 5, "#4b8f58") + C(-4, -35, 4, "#c9301c") + L("M20-36L62-66M26-34L68-62", WOOD, 4));
const tiles = (x, y, w, h, a, b, s = 38) => { let o = R(x, y, w, h, a), d = ""; for (let X = x; X <= x + w; X += s) d += `M${X} ${y}v${h}`; for (let Y = y; Y <= y + h; Y += s) d += `M${x} ${Y}h${w}`; return o + L(d, b, 2.4); };
const cupboard = (x, y, w, h, k, c = WOOD_HI) => R(x, y, w, h, mix(c, INK, .3)) + times(k, i => R(x + 6 + i * w / k, y + 8, w / k - 10, h - 16, c, 3) + R(x + 16 + i * w / k, y + 20, w / k - 30, h - 40, mix(c, "#ffffff", .1), 2) + C(x + (i % 2 ? 18 : w / k - 14) + i * w / k, y + h * .42, 4.5, LAMP));
const lampHang = (x, l, c = RED) => R(x - 1.5, 0, 3, l, INK) + P(`M${x - 40} ${l + 34}q2-34 40-36q38 2 40 36z`, c) + E(x, l + 36, 16, 9, LAMP);
const glow = (x, l, h, w) => P(`M${x - 36} ${l}L${x - w} ${h}H${x + w}L${x + 36} ${l}z`, LAMP, ' fill-opacity=".2"');
function motorbike(x, y, s, c = "#1f6a5a") {
  const wheel = X => C(X, -44, 44, "#22263a") + C(X, -44, 32, STEEL) + C(X, -44, 27, "#3a4058") + times(8, i => { const t = i * Math.PI / 4; return L(`M${X} -44l${n(Math.cos(t) * 30)} ${n(Math.sin(t) * 30)}`, STEEL, 2.4); }) + C(X, -44, 9, STEEL);
  return G(x, y, s, E(0, 0, 176, 11, INK, SHADE) + wheel(-112) + wheel(116) + L("M116-44L82-150", STEEL, 10) + L("M-112-44L-30-52", STEEL, 9) + R(-140, -28, 96, 13, STEEL, 6) + E(-22, -50, 38, 25, "#6b7188") + C(-22, -50, 14, STEEL)
    + P("M-160-92q26-34 78-28q46 2 60 34q30 6 58-4q18-22 24-62l26-4q4 62-22 88q-34 28-86 14q-24 0-34-10q-8-24-48-24q-40-2-56-4z", c) + P("M46-88q18-16 24-54l12-2q0 50-20 72z", "#e9edf4") + P("M68-94q50-26 92 6l-8 14q-34-22-78-6z", c)
    + P("M-140-122q6-20 44-20h58q24 2 26 18l-6 8h-116z", "#4d2a1c") + L("M78-150l-10-26l-26-6M68-176h16", "#22263a", 7) + C(92, -156, 14, "#e9edf4") + C(96, -156, 9, LAMP) + L("M56-184l-6-28", "#22263a", 3) + E(48, -222, 15, 10, STEEL) + R(-172, -108, 14, 12, RED, 3));
}
const stool = (x, y, c, s = 1) => G(x, y, s, P("M-26-44h52l8 44h-12l-5-24h-34l-5 24h-12z", c) + R(-30, -52, 60, 11, mix(c, "#ffffff", .18), 4));
const helmet = (x, y, c) => P(`M${x - 26} ${y}q0-32 28-32q26 0 27 32z`, c) + R(x - 30, y - 5, 40, 7, INK, 3);

{ // Parents' kitchen, 760 x 820
  const w = 760, h = 820, c = 560;
  save("kitchen", w, h, shell(w, h, 740, "#edcf92") + tiles(0, 330, w, c - 330, "#dfeae4", "#b9d2c8") + R(0, 322, w, 10, "#5f9a86") + cement(w, h, 740)
    + lampHang(112, 74, "#1f6a5a") + shelf(24, 216, 330) + jar(44, 216, 42, 58, "#c9792b") + jar(96, 216, 42, 48, "#8a5a2c") + jar(148, 216, 42, 64, "#f2c230") + bottle(222, 216, 1.1, "#4d2a1c") + bottle(258, 216, .96, "#c23b2c") + stockpot(316, 216, "#e88f74").replace("", "")
    + R(24, 268, 330, 8, STEEL, 4) + pan(64, 276, 30) + pan(138, 276, 24, "#8d4c39") + pan(206, 276, 27) + garlic(268, 276) + chilli(322, 276)
    + R(0, c, w, 18, "#efe4cf") + R(0, c + 18, w, 6, INK, 0, SHADE) + cupboard(0, c + 22, 380, 158, 3, "#4f8d79") + cupboard(380, c + 22, 380, 158, 3, "#4f8d79")
    + stove(122, c) + stockpot(74, c - 28) + wok(166, c - 28) + steam(60, c - 108) + cooker(290, c) + bowl(372, c + 4, .9) + cat(168, 806, .86, "#4a4450", "#e9edf4"));
}
{ // Medicine cabinet corner, 760 x 800
  const w = 760, h = 800, f = 690, x = 40, W = 330;
  const row = (y, body) => R(x + 14, y, W - 28, 9, WOOD) + body;
  save("cabinet", w, h, shell(w, h, f, "#a9c7b4", [], [150, "#5f9a86", "#e9dcb8"]) + cement(w, h, f, "#dcc8a2", "#4f7f78", "#a8543c")
    + R(x, 66, W, 380, WOOD, 6) + R(x + 14, 80, W - 28, 352, "#f4e2bd") + P(`M${x - 22} 58h${W + 44}l-14 18h${-W - 16}z`, WOOD_LO)
    + row(196, med(x + 26, 196, 58, 46, "#174a9c") + med(x + 92, 196, 50, 62, "#2f9a6c") + med(x + 148, 196, 66, 40, "#c43f1d") + bottle(x + 244, 196, 1.2) + bottle(x + 284, 196, 1, "#5b6aa6"))
    + row(312, bottle(x + 44, 312, 1.3, "#2f7a56") + bottle(x + 84, 312, 1.1) + med(x + 112, 312, 72, 52, "#e2a33a") + med(x + 192, 312, 52, 36, "#e0567a") + R(x + 256, 268, 44, 44, "#e9edf4", 5) + R(x + 272, 276, 12, 28, RED) + R(x + 264, 284, 28, 12, RED))
    + med(x + 26, 432, 80, 42, "#5b6aa6") + med(x + 114, 432, 54, 70, "#c9792b") + R(x + 184, 384, 112, 48, "#f4e8cc", 4) + L(`M${x + 194} 398h70M${x + 194} 410h84M${x + 194} 422h50`, "#8d4c39", 3)
    + R(x + W - 4, 62, 74, 388, WOOD, 3) + R(x + W + 8, 76, 50, 360, "#cfe3ea", 0, ' fill-opacity=".8"') + L(`M${x + W + 16} 180l30-60M${x + W + 16} 214l36-70`, "#ffffff", 5, ' stroke-opacity=".7"') + C(x + W + 62, 262, 5, LAMP)
    + R(22, 566, 420, 18, WOOD_HI, 4) + R(34, 584, 396, 16, WOOD) + R(44, 600, 18, 150, WOOD_LO) + R(402, 600, 18, 150, WOOD_LO) + R(54, 680, 356, 10, WOOD)
    + pillbox(140, 566, 1.5, 1) + glass(262, 566, 1.4) + thermos(330, 566, 1.05) + R(376, 536, 46, 30, "#9fc3b0", 5) + plant(118, 680, 38, "#e9edf4") + times(3, i => R(236 + i * 6, 640 + i * 14 - 2, 130 - i * 12, 13, [PLATE, "#e2a33a", RED][i], 2)));
}
{ // Veranda, 760 x 820
  const w = 760, h = 820, f = 690;
  save("veranda", w, h, village(0, 250, w, 330) + palm(470, 580, 330) + R(0, 560, w, 140, "#5c9a5f") + bougain(420, 14, 330, 150)
    + R(0, 0, w, 62, "#8c4027") + times(24, i => E(16 + i * 32, 62, 15, 11, "#6b2d1b")) + R(0, 0, 34, f, "#edcf92") + R(26, 0, 9, f, "#d9b56e") + R(0, f - 92, 34, 92, "#5f9a86")
    + wash(40, 104, 400, [["bo", "#7c5aa6"], ["tee", "#f4efe2"], ["towel", "#4d8fae"], ["pants", "#454a66"], ["towel", "#e88f74"]]) + birdcage(430, 62)
    + R(34, 560, w, 12, "#e9dcb8") + times(19, i => P(`M${46 + i * 40} 572h16q8 30-2 60q8 26 2 58h-16q-6-32 2-58q-10-30-2-60z`, "#e9dcb8")) + R(34, 684, w, 14, "#d9b56e") + cement(w, h, f + 6)
    + kumquat(352, 772, 92) + plant(446, 762, 70) + monstera(60, 790, 54) + G(178, 782, 1.18, mumStand) + plant(446, 802, 40, "#e2a33a"));
}
{ // The front gate, 760 x 640
  const w = 760, h = 820, f = 740;
  save("gate", w, h, R(0, 0, w, f, "#b4694f") + times(19, r => times(10, i => R(i * 84 + (r % 2) * 42 - 40, r * 40 + 4, 78, 34, r * i % 5 ? "#b4694f" : "#a85f47", 2)) + R(0, r * 40, w, 3, "#8d4c39")) + R(0, f, w, h - f, "#8f949c") + R(0, f, w, 14, "#b9bdc4") + L(`M0 ${f + 46}h${w}`, "#7c818a", 3)
    + R(0, 0, w, 22, "#6b2d1b") + bougain(-10, 10, 780, 130) + lampion(700, 20, 60) + lampion(60, 20, 40)
    + motorbike(226, 796, 1.12) + helmet(170, 634, "#c43f1d") + kumquat(570, 792, 104) + plant(470, 790, 44, PLATE) + stool(686, 802, "#c43f1d", 1.1));
}
{ // The desk where the prescription is scanned, 940 x 800
  const w = 940, h = 800, y = 520;
  const pill = (X, Y, a, b, r) => G(X, Y, 1, R(-17, -7, 17, 14, a, 7) + R(0, -7, 17, 14, b, 7) + R(-6, -7, 12, 14, a) + R(0, -7, 8, 14, b), r);
  save("desk", w, h, shell(w, h, y, "#c6d3e6") + shelf(44, 86, 240) + books(56, 86, 150, 50) + plant(246, 86, 26, "#e8dcc0") + aircon(760, 34, 140) + lampHang(480, 20, PLATE)
    + R(0, y, w, h - y, "#a4683f") + R(0, y, w, 10, "#c28a5c") + L(`M0 ${y + 70}h${w}M0 ${y + 150}h${w}M0 ${y + 226}h${w}`, "#8f5436", 3)
    + G(330, y + 146, 1, R(-150, -112, 300, 224, INK, 3, ' fill-opacity=".2"') + R(-158, -120, 300, 224, "#fffaf0", 3) + R(-158, -120, 300, 30, "#dfe7f2") + `<text x="-140" y="-99" font-family="Arial,sans-serif" font-weight="700" font-size="17" fill="${PLATE}">ĐƠN THUỐC</text>` + L("M-138-66h112M-138-44h230M-138-22h180M-138 0h236M-138 22h150M-138 44h210", "#7d88a0", 5) + L("M44 82q10-26 20-8t20-10q8-2 6 12l24-10", PLATE, 4) + C(-104, 76, 20, "none", ` stroke="${RED}" stroke-width="4"`) + L("M-114 76h20", RED, 4), -5)
    + G(700, y + 140, 1, R(-64, -116, 128, 236, INK, 18, ' fill-opacity=".22"') + R(-70, -122, 128, 236, INK, 18) + R(-62, -106, 112, 204, "#33436a", 6) + R(-46, -78, 80, 104, "#fffaf0", 3) + R(-46, -78, 80, 14, "#dfe7f2") + L("M-38-50h46M-38-36h62M-38-22h50M-38-8h60M-38 6h36", "#7d88a0", 4) + L("M-56-66v-26h26M46-66v-26h-26M-56 14v26h26M46 14v26h-26", LAMP, 5) + C(-6, 74, 15, "#ffffff") + C(-6, 74, 11, RED), 9)
    + med(60, y + 96, 88, 60, "#2f9a6c") + med(40, y + 196, 100, 64, PLATE) + pill(120, y + 236, "#ff6b4b", "#dfe3ec", 24) + pill(520, y + 238, "#ffffff", "#ffffff", -12) + pill(560, y + 214, "#ff6b4b", "#dfe3ec", 60) + cup(860, y + 70, RED).replace("<path", "<path") + L(`M830 ${y + 228}l72-96`, RED, 11) + L(`M826 ${y + 234}l6-8`, INK, 7));
}
{ // Hallway with the family portraits, 940 x 760
  const w = 940, h = 760, f = 640;
  const bust = (X, coat, neck, head, r) => G(X, 112, 1, P("M-92 126q4-62 66-66h52q62 4 66 66z", coat) + R(-18, 34, 36, 44, SKIN_LO) + P("M-28 60l28 26l28-26v-6h-56z", neck) + G(0, 0, 1.5, head, r));
  const familyPhoto = R(232, 52, 488, 272, INK, 0, SHADE) + R(226, 42, 488, 272, WOOD) + R(238, 54, 464, 248, "#fffaf0") + `<svg x="252" y="68" width="436" height="220" viewBox="0 0 436 220">${R(0, 0, 436, 220, "#a8d5e2") + C(366, 48, 22, "#ffe39b") + P("M0 150l80-60l70 50l90-80l110 84l86-40v120H0z", "#7fae9a") + palm(214, 214, 176) + bust(128, SHIRT, CREAM, dadHead, 5) + bust(300, BO, SKIN, mumHead, -5)}</svg>`;
  save("hall", w, h, shell(w, h, f, "#d9dfea") + R(0, f - 14, w, 14, "#ffffff") + planks(w, h, f) + familyPhoto + lampHang(110, 60, "#e2a33a") + L("M470 14L300 44M470 14L640 44", INK, 3) + C(470, 14, 6, INK)
    + R(36, 566, 300, 12, WOOD_HI, 3) + R(36, 622, 300, 10, WOOD_HI) + R(40, 566, 12, 112, WOOD) + R(320, 566, 12, 112, WOOD) + shoes(84, 622) + shoes(180, 622, "#33436a", "#e2a33a") + shoes(262, 566, "#e0567a", "#ffffff") + shoes(96, 566, "#4d2a1c", "#22263a") + slippers(400, 700) + monstera(852, 716, 92) + helmet(212, 566, "#2f9a6c") + R(470, 668, 250, 52, "#c43f1d", 6) + R(480, 676, 230, 36, "#e2a33a", 4) + `<text x="595" y="702" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="22" fill="#6b3a24">XIN CHÀO</text>`);
}
{ // The flat's kitchen with the table, 940 x 880
  const w = 940, h = 880, t = 660;
  save("table", w, h, shell(w, h, 740, "#bfd0e4") + tiles(0, 0, w, 210, "#e6edf5", "#c6d3e6", 42) + shelf(40, 100, 380, "#eef1f6") + jar(62, 100, 44, 56, "#f2c230") + jar(116, 100, 44, 46, "#c9792b") + cup(196, 100) + cup(228, 100, RED) + cup(260, 100) + plant(312, 100, 34) + bottle(372, 100, 1.1, "#2f7a56") + lampHang(470, 40, RED) + shelf(560, 100, 330, "#eef1f6") + stockpot(632, 100, "#e88f74") + jar(706, 100, 42, 52, "#8a5a2c") + books(764, 100, 104, 46)
    + planks(w, h, 740) + R(20, t, 900, 26, WOOD_HI, 6) + R(40, t + 26, 860, 20, WOOD) + R(70, t + 46, 26, 174, WOOD_LO) + R(844, t + 46, 26, 174, WOOD_LO) + stool(250, 868, PLATE, 1.5) + stool(690, 868, RED, 1.5) + cat(470, 860, 1));
}
const pomelo = E(60, 66, 50, 47, "#e8c04a") + E(50, 54, 30, 27, "#f2d266") + E(88, 74, 32, 33, "#f6e2a8") + E(88, 74, 27, 28, "#ef7a6a") + times(8, i => { const a = i * Math.PI / 4; return L(`M88 74L${n(88 + Math.cos(a) * 25)} ${n(74 + Math.sin(a) * 26)}`, "#f9d6c0", 2.6); }) + P("M52 20q10-16 28-14q-4 16-22 18z", LEAF[0]);
save("grapefruit", 130, 116, pomelo);
save("orange", 130, 116, C(44, 74, 38, "#f08a24") + C(36, 64, 22, "#f8a544") + C(92, 78, 34, "#ea7a1c") + C(92, 78, 29, "#fbd49a") + times(8, i => { const a = i * Math.PI / 4 + .2; return P(`M92 78L${n(92 + Math.cos(a - .3) * 26)} ${n(78 + Math.sin(a - .3) * 26)}L${n(92 + Math.cos(a + .3) * 26)} ${n(78 + Math.sin(a + .3) * 26)}z`, "#f79a35"); }) + P("M44 38q8-18 26-16q-6 16-24 18z", LEAF[1]));
save("tangerine", 130, 116, E(38, 82, 34, 28, "#f39a2b") + E(94, 82, 32, 28, "#ee8a1e") + E(66, 54, 33, 28, "#f7ab3e") + L("M66 30v-8", LEAF[1], 4) + P("M66 26q12-16 28-10q-8 14-28 10z", LEAF[0]) + E(32, 74, 16, 11, "#ffc169"));
save("water", 130, 116, G(66, 112, 2.7, glass(0, 0)) + L("M52 34l4 60", "#ffffff", 5, ' stroke-opacity=".8"'));
{ // Balcony at night, 940 x 820
  const w = 940, h = 820, f = 690;
  save("balcony", w, h, city(0, 150, w, 480, "#141b36") + cityLights(0, 200, w, 430) + cityLights(0, 200, w, 430) + P("M836 66a38 38 0 1 0 22 60a34 34 0 0 1-22-60z", "#ffeec2") + R(0, 0, w, 34, "#344164") + R(0, 0, 46, f, "#43527a") + R(46, 0, 10, f, "#344164")
    + wash(56, 76, 330, [["tee", "#e2a33a"], ["pants", "#5b6aa6"], ["tee", "#e88f74"], ["towel", "#f4efe2"]]) + times(9, i => L(`M${420 + i * 58} ${40 + Math.sin(i) * 6}q29 26 58 0`, INK, 2) + C(449 + i * 58, 58 + Math.sin(i) * 4, 7, LAMP))
    + G(230, 704, 1.12, P("M-46-180l-6 176h40l12-130l12 130h40l-6-176z", "#33436a") + L("M-52-300L-86-250L-70-206", KNIT, 32) + C(-68, -200, 13, SKIN) + P("M-62-300q6-24 40-28h44q34 4 40 28l-2 136q-60 12-120 0z", KNIT) + L("M-54-190h108", mix(KNIT, "#8d4c39", .35), 5) + R(-12, -350, 24, 30, SKIN_LO) + E(37, -376, 6, 10, SKIN) + P("M-36-374q-2-46 37-46q39 0 37 46q-1 34-22 42h-30q-21-8-22-42z", "#2a2230") + P("M-10-412q-22 40-8 96q8 26 22 30q14-6 18-30q10-60-10-96z", "#3a3040") + R(-13, -398, 26, 10, RED, 4) + L("M54-300L94-318L56-364", KNIT, 30) + G(48, -372, 1, R(-9, -32, 18, 62, INK, 5) + C(8, 2, 13, SKIN), 12))
    + R(56, 520, w, 12, STEEL) + times(38, i => R(66 + i * 24, 532, 4, 160, STEEL)) + R(56, 688, w, 10, STEEL) + R(0, f + 6, w, h - f, "#5b6288") + L(`M0 ${f + 60}h${w}M150 ${f + 6}l-60 130M380 ${f + 6}l-20 130M620 ${f + 6}l20 130M830 ${f + 6}l60 130`, "#4a5074", 3)
    + bougain(420, 494, 180, 60, "#f0a53a") + monstera(118, 800, 58) + plant(850, 794, 60, RED) + plant(748, 800, 42, "#e8dcc0") + stool(360, 806, "#2f9a6c", 1.1) + cat(560, 806, .9, "#e9edf4", "#33364a"));
}
{ // Rooftops over the two homes
  let w = 760, h = 250, t = "";
  for (let r = 0; r < 6; r++) t += times(25, i => E(8 + i * 32 + (r % 2) * 16 - r * 2, 142 + r * 20, 17, 14, (i + r) % 4 ? "#a34a2e" : "#8c4027") + E(8 + i * 32 + (r % 2) * 16 - r * 2, 137 + r * 20, 17, 11, (i * r) % 5 ? "#b85a39" : "#c46a45"));
  save("roof-parents", w, h, palm(690, 170, 160) + `<clipPath id="r"><path d="M0 130H650L760 250H0z"/></clipPath><g clip-path="url(#r)">${R(0, 120, w, 140, "#6b2d1b")}${t}</g>` + R(0, 122, 654, 15, "#d9b56e", 5) + P("M650 122q30-2 44-26q2 26-16 44z", "#d9b56e") + L("M120 122V24M80 34h84M88 24v22M104 26v18M122 28v14M140 30v11M156 32v8", "#8fa3b0", 4) + cat(300, 124, .74, "#33364a", "#e9edf4") + [[430, 116], [462, 118]].map(([x, y]) => G(x, y, 1, E(0, -8, 13, 9, "#dfe3ec") + C(11, -17, 6, "#dfe3ec") + P("M16-18l7 2l-7 2z", "#e2a33a") + P("M-10-10l-16-4l12 10z", STEEL) + L("M-2 0v6M3 0v6", RED, 2))).join(""));
  w = 940;
  save("roof-flat", w, h, R(0, 206, w, 44, "#5a6b98") + R(0, 196, w, 14, "#7d8db8") + times(47, i => R(6 + i * 20, 150, 4, 48, STEEL)) + R(0, 144, w, 8, STEEL)
    + G(120, 196, 1, L("M-46 0v-34M46 0v-34M-46-34L46 0M46-34L-46 0", "#4a5560", 6) + R(-62, -92, 124, 58, "#8d9aa4", 26) + R(-54, -88, 104, 24, "#dfe7ea", 12) + L("M-30-92v58M0-92v58M30-92v58", "#66757f", 3)) + wash(270, 66, 330, [["towel", "#f4efe2"], ["tee", "#c43f1d"], ["bo", "#7c5aa6"], ["pants", "#5b6aa6"]]) + R(266, 58, 6, 140, "#4a5560") + R(598, 58, 6, 140, "#4a5560")
    + plant(676, 196, 52) + kumquat(764, 196, 62) + plant(846, 196, 40, PLATE) + L("M902 196V60M880 84a26 26 0 0 0 44-26z", STEEL, 6));
}
{ // The street where the film is shown, 1600 x 420
  const w = 1600, h = 420, b = 330;
  const head = (x, y, s, c, hair, up) => G(x, y, s, P("M-58 0q2-66 40-72h36q38 6 40 72z", c) + (up ? L("M44-44L74-92", c, 24) + C(76, -100, 11, SKIN) : "") + R(-10, -92, 20, 26, SKIN_LO) + C(-30, -112, 7, SKIN_LO) + C(30, -112, 7, SKIN_LO) + hair);
  const grey = P("M-31-108q-4-42 31-42t31 42q-2 30-18 34h-26q-16-4-18-34z", "#d9d8d6"), dark = P("M-36-108q-2-46 36-46t36 46q0 46-14 58h-44q-14-12-14-58z", "#2a2230"), curl = [[-24, -104], [24, -104], [-20, -130], [20, -130], [0, -142], [0, -112], [-14, -88], [14, -88]].map(([x, y]) => C(x, y, 18, "#4a4450")).join("");
  save("street", w, h, R(0, b, w, h - b, "#2a3150") + R(0, b, w, 16, "#4a5478") + times(20, i => R(i * 80, b, 76, 14, i % 2 ? "#56608a" : "#4e5880")) + L(`M0 ${b + 62}h${w}`, "#3a4266", 4, ' stroke-dasharray="70 50"')
    + motorbike(200, 372, .92, "#c43f1d") + motorbike(1420, 372, .92) + G(1130, 344, 1, P("M-70-116h140l10 24h-160z", "#e2a33a") + R(-64, -92, 128, 80, "#33436a") + R(-54, -84, 108, 34, LAMP) + times(4, i => R(-46 + i * 26, -72, 16, 22, [RED, "#2f9a6c", "#e88f74", "#f4efe2"][i], 3)) + C(-40, 0, 16, INK) + C(40, 0, 16, INK)) 
    + stool(560, 402, RED, 1.2) + stool(700, 402, PLATE, 1.2) + stool(840, 402, "#2f9a6c", 1.2) + stool(980, 402, "#e2a33a", 1.2) + head(560, 372, 1.15, SHIRT, grey) + head(700, 372, 1.1, BO, curl) + head(840, 372, 1.1, KNIT, dark + R(-12, -136, 24, 9, RED, 4)) + cat(980, 344, .9));
}
{ // The street with the hospital, behind the billboard, 1600 x 760
  const w = 1600, h = 760, b = 690;
  const tree = (x, s) => R(x - 9 * s, b - 190 * s, 18 * s, 190 * s, "#4d3a34") + [[0, -260, 84], [-62, -210, 62], [62, -206, 64], [0, -190, 60]].map(([a, c, r], i) => C(x + a * s, b + c * s, r * s, mix(LEAF[i % 3], "#1b2136", .3))).join("");
  const house = (x, W, H, c, o = "") => R(x, b - H, W, H, c) + R(x - 6, b - H - 10, W + 12, 12, mix(c, "#ffffff", .2)) + times(Math.floor((H - 60) / 74), r => times(Math.floor(W / 62), i => R(x + 16 + i * 62, b - H + 34 + r * 74, 34, 42, (i * 3 + r * 5) % 4 ? LAMP : mix(c, INK, .5)))) + o;
  save("clinic", w, h, city(0, 120, w, 570, "#1b2136") + house(24, 330, 560, "#6d7fae", R(150, b - 640, 78, 78, "#fffaf0", 6) + R(180, b - 630, 18, 58, RED) + R(160, b - 610, 58, 18, RED) + R(44, b - 118, 290, 46, "#fffaf0", 4) + `<text x="189" y="${b - 85}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="29" fill="${RED}">BỆNH VIỆN</text>` + R(140, b - 66, 98, 66, LAMP) + R(187, b - 66, 4, 66, "#43527a")) + house(1330, 250, 430, "#8d5a55") + tree(420, 1) + tree(1270, 1.1) + tree(1560, .8)
    + R(0, b, w, h - b, "#4a5478") + R(0, b, w, 12, "#6b769f") + times(20, i => R(i * 80, b + 12, 76, 20, i % 2 ? "#56608a" : "#4e5880")) + motorbike(1430, 740, .8, "#2f6f9f") + plant(470, 726, 44, "#a4523a") + plant(1180, 726, 44, "#a4523a") + cat(560, 736, .8));
}
{ // Wires and washing in the alley between the two homes, 120 x 760, repeats downwards
  save("alley", 120, 760, L("M0 40C40 84 84 78 120 24M0 54C40 100 84 94 120 40M0 66C44 124 88 104 120 52", INK, 3) + lampion(62, 86, 26) + L("M0 330C44 366 80 362 120 340M0 342C40 384 84 380 120 356", INK, 3) + P("M34 354h22v34h-22zM64 358h26l-3 30h-20z", "#e88f74") + R(92, 470, 28, 58, STEEL, 3) + C(106, 499, 11, "#7d8db8") + L("M106 528V620", STEEL, 4) + L("M0 610C40 646 84 640 120 596", INK, 3) + E(38, 624, 9, 6, "#dfe3ec") + C(46, 617, 4.5, "#dfe3ec") + P("M50 616l6 2l-6 1z", "#e2a33a"));
  save("floor", 80, 80, cement(80, 80, 0).replace(/<rect[^>]*fill-opacity[^>]*>$/, ""));
}
