import type { Pair, View } from "./scenes";

const TAN = Math.tan((4.5 * Math.PI) / 180);

/** Turns a point in a room into percent on its picture, plus how wide one unit is there. */
export function project(v: View, x: number, y: number, z: number) {
  const tilt = (v.po * Math.PI) / 180, distance = v.H / 2 / TAN, up = y - v.y;
  const half = (distance - up * Math.cos(tilt) - z * Math.sin(tilt)) * TAN, wide = half * (v.w / v.h);
  return { left: 50 + (x / wide) * 50, top: 50 - ((up * Math.sin(tilt) - z * Math.cos(tilt)) / half) * 50, unit: 50 / wide };
}

/** The x and y that sit under a point of the picture at depth z. */
export function unproject(v: View, left: number, top: number, z: number) {
  const a = project(v, 0, 0, z), b = project(v, 0, 1, z), y = (top - a.top) / (b.top - a.top);
  return { x: (left - 50) / project(v, 0, y, z).unit, y };
}

export function rect(v: View, x: number, y: number, z: number, w: number, h: number): [number, number, number, number] {
  const a = project(v, x - w / 2, y + h / 2, z), b = project(v, x + w / 2, y - h / 2, z);
  return [a.left, a.top, b.left - a.left, b.top - a.top];
}

/** Positions for wide and narrow pictures as CSS variables; House.module.css picks one. */
export function place(p: Pair<readonly number[]>) {
  const css: Record<string, string> = {};
  "xywh".split("").forEach((k, i) => { css[`--${k}`] = `${p.desk[i].toFixed(2)}%`; css[`--p${k}`] = `${p.phone[i].toFixed(2)}%`; });
  return css as React.CSSProperties;
}
