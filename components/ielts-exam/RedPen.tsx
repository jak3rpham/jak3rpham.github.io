"use client";
import { useEffect, useId, useState, type RefObject } from "react";
import { rng } from "./graphite";
import s from "./Exam.module.css";

type P = [number, number];
type Box = { x: number; y: number; w: number; h: number };
export type Mark = { on: string; draw: "underline" | "strike" | "ring" | "tick" | "cross" | "link"; at: number; to?: string };
type Stroke = { id: number; line: string; ink: string; at: number; dur: number };

const smooth = (pts: P[], n = 14): P[] => pts.slice(0, -1).flatMap((b, i) => {
  const a = pts[i - 1] ?? b, c = pts[i + 1], d = pts[i + 2] ?? c;
  return Array.from({ length: n }, (_, k): P => { const t = k / n, f = (q: 0 | 1) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); return [f(0), f(1)]; });
}).concat([pts[pts.length - 1]]);

const path = (pts: P[]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");

/** A pen line whose width changes with pressure: an outline, plus the centre line that uncovers it. */
function stroke(pts: P[], seed: number, w = 3.6): Omit<Stroke, "at" | "id"> {
  const r = rng(seed), wave = r() * 6, a: P[] = [], b: P[] = [];
  let len = 0;
  pts.forEach(([x, y], i) => {
    const [px, py] = pts[Math.max(0, i - 1)], [nx, ny] = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(nx - px, ny - py) || 1, t = i / (pts.length - 1);
    len += Math.hypot(x - px, y - py);
    const half = (w / 2) * (0.82 + 0.26 * Math.sin(wave + t * 7)) * Math.min(1, 0.45 + t * 9, 0.3 + (1 - t) * 7), ox = (-(ny - py) / d) * half, oy = ((nx - px) / d) * half;
    a.push([x + ox, y + oy]); b.unshift([x - ox, y - oy]);
  });
  return { line: path(pts), ink: `${path(a.concat(b))}Z`, dur: Math.min(620, 130 + len * 0.75) };
}

const hash = (t: string) => [...t].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7) >>> 0;

function strokes(m: Mark, boxes: Box[]): Stroke[] {
  if (!boxes.length) return [];
  const seed = hash(m.draw + m.on + (m.to ?? ""));
  const r = rng(seed), j = (n: number) => (r() - 0.5) * n;
  let at = m.at, made = 0;
  const add = (pts: P[], w?: number) => { const k = { ...stroke(pts, seed + at, w), at, id: seed + made++ }; at += k.dur + 60; return k; };
  if (m.draw === "underline") return boxes.map(b => { const y = b.y + b.h + 1; return add(smooth([[b.x - 3, y + j(3)], [b.x + b.w * 0.3, y + 1.5 + j(2)], [b.x + b.w * 0.7, y + j(3)], [b.x + b.w + 5, y - 1.5 + j(3)]])); });
  if (m.draw === "strike") return boxes.map(b => { const y = b.y + b.h * 0.56; return add(smooth([[b.x - 3, y + 2 + j(3)], [b.x + b.w * 0.5, y + j(3)], [b.x + b.w + 4, y - 2 + j(3)]]), 3.2); });
  if (m.draw === "link") {
    const [[x0, y0], [x1, y1]] = boxes.map((q): P => [q.x + q.w / 2, q.y + q.h / 2]);
    return [add(smooth([[x0, y0], [x0 + (x1 - x0) * 0.35, y0 + (y1 - y0) * 0.32 + 5], [x0 + (x1 - x0) * 0.7, y0 + (y1 - y0) * 0.72 + 4], [x1, y1]]), 4)];
  }
  const b = boxes[0], cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  if (m.draw === "ring") {
    const rx = b.w / 2 + 15, ry = b.h / 2 + 9, pts: P[] = [];
    for (let i = 0; i <= 15; i++) { const t = -2.15 - (i / 15) * 6.9, g = 0.95 + (i / 15) * 0.1; pts.push([cx + Math.cos(t) * rx * g + j(3), cy + Math.sin(t) * ry * g + j(2.5)]); }
    return [add(smooth(pts, 8), 4)];
  }
  if (m.draw === "tick") return [add(smooth([[cx - 30, cy - 2], [cx - 19, cy + 10], [cx - 11, cy + 25], [cx + 7, cy - 10], [cx + 38, cy - 46]], 10), 5.4)];
  return [add(smooth([[cx - 33, cy - 29], [cx + 1, cy + 2], [cx + 31, cy + 30]]), 5.6), add(smooth([[cx + 32, cy - 33], [cx - 2, cy + 1], [cx - 30, cy + 31]]), 5.6)];
}

/** Lines of text a phrase covers, so each gets its own underline. */
function boxesOf(el: Element, o: DOMRect): Box[] {
  const out: Box[] = [], range = document.createRange(); range.selectNodeContents(el);
  for (const q of el instanceof HTMLElement && el.dataset.pen === "box" ? [el.getBoundingClientRect()] : range.getClientRects()) {
    const same = out.find(b => Math.abs(b.y - (q.top - o.top)) < 6);
    if (same) { same.w = Math.max(same.x + same.w, q.right - o.left) - same.x; continue; }
    if (q.width > 1) out.push({ x: q.left - o.left, y: q.top - o.top, w: q.width, h: q.height });
  }
  return out;
}

export function RedPen({ paper, marks }: { paper: RefObject<HTMLElement | null>; marks: Mark[] }) {
  const id = useId(), [drawn, setDrawn] = useState<Stroke[]>([]);
  useEffect(() => {
    const el = paper.current!;
    const measure = () => { const o = el.getBoundingClientRect(); setDrawn(marks.flatMap(m => { const t = el.querySelector(m.on), to = m.to && el.querySelector(m.to); return t ? strokes(m, [...boxesOf(t, o), ...(to ? boxesOf(to, o) : [])]) : []; })); };
    measure(); document.fonts.ready.then(measure);
    const watch = new ResizeObserver(measure); watch.observe(el);
    return () => watch.disconnect();
  }, [paper, marks]);
  return <svg className={s.redpen} aria-hidden="true">{drawn.map(k => <g key={k.id} style={{ "--at": `${k.at}ms`, "--dur": `${k.dur}ms` } as React.CSSProperties}>
    <mask id={`${id}${k.id}`} maskUnits="userSpaceOnUse" x="-25%" y="-25%" width="150%" height="150%"><path d={k.line} pathLength="1" /></mask>
    <path d={k.ink} mask={`url(#${id}${k.id})`} />
  </g>)}</svg>;
}
