export const rng = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const TAU = Math.PI * 2, KINDS = 12, LINES = 15;
const lean = (kind: number) => -0.95 + ((kind * 5) % KINDS) * 0.035;

/** A finished pencil-shaded bubble: soft lead, streaks along the hand's direction, paper grain. */
function sprite(r: number, kind: number, dpr: number) {
  const size = Math.ceil(r * 2.7 * dpr), c = document.createElement("canvas"); c.width = c.height = size;
  const g = c.getContext("2d", { willReadFrequently: true })!, rand = rng(kind * 97 + 5);
  g.translate(size / 2, size / 2); g.scale(r * dpr, r * dpr); g.rotate(lean(kind)); g.lineCap = "round";
  g.fillStyle = "#33343d"; g.globalAlpha = 0.84; g.beginPath();
  for (let i = 0; i <= 40; i++) { const a = (i / 40) * TAU, q = 0.96 + Math.sin(a * 3 + kind) * 0.02 + Math.sin(a * 5 + kind * 2) * 0.015; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
  g.fill();
  for (const [turn, lines, alpha] of [[0, 21, 0.5], [0.16, 15, 0.32]] as const) {
    g.save(); g.rotate(turn);
    for (let i = 0; i < lines; i++) {
      const y = -0.95 + (1.9 * (i + rand() * 0.5)) / lines, half = Math.sqrt(Math.max(0, 1 - y * y));
      g.strokeStyle = rand() < 0.3 ? "#1f2028" : "#2d2e37"; g.globalAlpha = alpha * (0.6 + rand() * 0.8); g.lineWidth = 0.07 + rand() * 0.07;
      g.beginPath(); g.moveTo(-half * (0.95 + rand() * 0.13), y); g.quadraticCurveTo(0, y + (rand() - 0.5) * 0.09, half * (0.95 + rand() * 0.13), y + (rand() - 0.5) * 0.06); g.stroke();
    }
    g.restore();
  }
  g.globalCompositeOperation = "destination-out"; g.strokeStyle = "#000";
  for (let i = 0; i < 9; i++) { const y = (rand() - 0.5) * 1.7, x = (rand() - 0.5) * 0.7; g.globalAlpha = 0.16 + rand() * 0.2; g.lineWidth = 0.025 + rand() * 0.03; g.beginPath(); g.moveTo(x - 0.5, y); g.lineTo(x + 0.5, y + 0.02); g.stroke(); }
  const d = g.getImageData(0, 0, size, size);
  for (let i = 3; i < d.data.length; i += 4) d.data[i] *= 0.8 + rand() * 0.2;
  g.putImageData(d, 0, 0);
  return c;
}

export type Shade = (x: number, y: number, r: number, seed: number, p: number) => readonly [number, number];

/** Draws a bubble shaded up to p (0 to 1) and returns where the pencil tip is. */
export function pencilOn(ctx: CanvasRenderingContext2D, dpr: number): Shade {
  const made = new Map<string, HTMLCanvasElement>();
  return (x, y, r, seed, p) => {
    const kind = seed % KINDS, k = `${kind} ${r}`, a = lean(kind), w = r * 2.7;
    const s = made.get(k) ?? sprite(r, kind, dpr); made.set(k, s);
    const done = -1.1 + p * 2.2;
    ctx.save(); ctx.translate(x, y);
    if (p < 1) { ctx.beginPath(); ctx.rotate(a); ctx.rect(-r * 1.4, -r * 1.4, r * 2.8, r * (1.4 + done)); ctx.rotate(-a); ctx.clip(); }
    ctx.drawImage(s, -w / 2, -w / 2, w, w); ctx.restore();
    const v = Math.max(-0.95, Math.min(0.95, done)), phase = (p * LINES) % 2, u = (phase < 1 ? phase : 2 - phase) * 2 - 1, h = Math.sqrt(1 - v * v) * u;
    return [x + r * (h * Math.cos(a) - v * Math.sin(a)), y + r * (h * Math.sin(a) + v * Math.cos(a))];
  };
}
