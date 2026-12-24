export type Shot = { u: number; x: number; y: number; z: number };

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ramp = (u: number, a: number, b: number) => { const t = clamp((u - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Where the camera is at `u`. Zoom is interpolated by ratio, so walking speed feels even. */
export function shotAt(shots: Shot[], u: number): Shot {
  const i = shots.findIndex(k => k.u > u);
  if (i === 0) return shots[0];
  if (i < 0) return shots[shots.length - 1];
  const a = shots[i - 1], b = shots[i], t = (u - a.u) / (b.u - a.u), e = t * t * (3 - 2 * t);
  return { u, x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, z: a.z * (b.z / a.z) ** t };
}

/** Moves a 2:3 picture that covers a w by h view so the shot is centred and no edge shows. `depth` above 1 comes closer faster. */
export function place(shot: Shot, w: number, h: number, depth = 1) {
  const pw = Math.max(w, h * 2 / 3), ph = pw * 1.5;
  const hx = w / 2 / (pw * shot.z), hy = h / 2 / (ph * shot.z);
  const x = clamp(shot.x, hx, 1 - hx), y = clamp(shot.y, hy, 1 - hy), scale = 1 + (shot.z - 1) * depth;
  return { x: w / 2 - x * pw * scale, y: h / 2 - y * ph * scale, scale };
}

/** Zoom at which the gate's opening (share of picture width and height) fills the view. */
export const through = (w: number, h: number) => { const pw = Math.max(w, h * 2 / 3); return 1.12 * Math.max(w / (.255 * pw), h / (.27 * pw * 1.5)); };
