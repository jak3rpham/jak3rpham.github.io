"use client";
import { useEffect, useRef, useState } from "react";
import { door } from "@/components/frame/Frame";
import { pencilOn, type Shade } from "./graphite";
import { clean, ielts, nameCells, type Cell } from "./letters";
import s from "./Exam.module.css";

const APP = "https://ielts-test-kohl.vercel.app/", CODE = "https://github.com/jak3rpham/Ielts-Test";
const HOLD = -40;
type Job = { key: string; c: number; r: number; rub: boolean; start: number; dur: number; led: boolean };
type Sheet = { write: (word: string | null) => void; rubAll: () => void };

function pencilSheet(canvas: HTMLCanvasElement, pencil: HTMLElement, card: HTMLElement, onBlank: (blank: boolean) => void): Sheet & { stop: () => void } {
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!, off = new AbortController(), on = { signal: off.signal };
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const shaded = new Map<string, "word" | "hand">();
  let shade: Shade = () => [0, 0], jobs: Job[] = [], W = 0, H = 0, cell = 0, cols = 0, raf = 0, word: string | null = "", holding = false;
  const key = (c: number, r: number) => `${c},${r}`, seed = (c: number, r: number) => c * 7 + r * 13;
  const mid = (c: number, r: number) => [(c + 0.5) * cell, (r + 0.5) * cell] as const;

  const put = (x: number, y: number, angle: number, flip = false) => { pencil.style.transform = `translate3d(${x}px,${y}px,0) rotate(${angle}deg)`; pencil.toggleAttribute("data-flip", flip); };
  const rest = () => {
    pencil.dataset.move = "rest";
    if (cols > 30) put(19.4 * cell, 16.4 * cell, -9); else put(3.2 * cell, 14.6 * cell, -7);
  };
  const lay = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || (w === W && h === H)) return;
    const before = cols; W = w; H = h; cols = w >= 900 ? 36 : 19; cell = w / cols;
    const dpr = Math.min(w > 900 ? 1.5 : 2, devicePixelRatio || 1); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); shade = pencilOn(ctx, dpr);
    pencil.style.setProperty("--len", `${cols > 30 ? cell * 9.5 : cell * 11}px`);
    if (!before) return;
    if (before !== cols) shaded.clear();
    else for (const [k, by] of shaded) if (by === "word") shaded.delete(k);
    jobs = [];
    for (const [c, r] of cellsFor(word)) shaded.set(key(c, r), "word");
    for (const k of shaded.keys()) { const [c, r] = k.split(",").map(Number); const [x, y] = mid(c, r); shade(x, y, cell * 0.38, seed(c, r), 1); }
    if (!holding) rest();
  };
  const cellsFor = (w: string | null) => (w === null ? [] : w === "" ? ielts(cols) : nameCells(w, cols));

  const frame = (now: number) => {
    raf = 0;
    let lead_: readonly [number, number] | null = null;
    jobs = jobs.filter(j => {
      if (now < j.start) return true;
      const [x, y] = mid(j.c, j.r), p = Math.min(1, (now - j.start) / j.dur);
      if (j.rub) {
        ctx.save(); ctx.globalCompositeOperation = "destination-out"; ctx.globalAlpha = 0.35; ctx.fillRect(x - cell / 2, y - cell / 2, cell, cell); ctx.restore();
        if (p === 1) { ctx.clearRect(x - cell / 2, y - cell / 2, cell, cell); ctx.save(); ctx.globalAlpha = 0.1; shade(x, y, cell * 0.38, seed(j.c, j.r), 1); ctx.restore(); }
      } else {
        ctx.clearRect(x - cell / 2, y - cell / 2, cell, cell);
        const tip = shade(x, y, cell * 0.38, seed(j.c, j.r), p);
        if (j.led) lead_ = tip;
      }
      return p < 1;
    });
    if (lead_ && !holding) { pencil.dataset.move = "write"; put(lead_[0], lead_[1], HOLD); }
    if (jobs.length) raf = requestAnimationFrame(frame);
    else if (!holding && pencil.dataset.move === "write") rest();
  };
  const run = () => { if (!raf) raf = requestAnimationFrame(frame); };

  const mark = (c: number, r: number, rub: boolean, by: "word" | "hand", delay: number, dur: number) => {
    const k = key(c, r);
    if (rub === !shaded.has(k)) return;
    if (rub) shaded.delete(k); else shaded.set(k, by);
    const same = jobs.find(j => j.key === k); if (same) jobs = jobs.filter(j => j !== same);
    if (calm.matches) { delay = 0; dur = 1; }
    jobs.push({ key: k, c, r, rub, start: performance.now() + delay, dur, led: by === "word" && !rub });
    run();
  };
  const write = (next: string | null) => {
    word = next;
    const cells = cellsFor(next), want = new Set(cells.map(([c, r]) => key(c, r))), rows = Math.max(8, ...cells.map(([, r]) => r + 1));
    for (const k of [...shaded.keys()]) { const [c, r] = k.split(",").map(Number); if (!want.has(k) && (shaded.get(k) === "word" || (next !== null && r <= rows))) mark(c, r, true, "word", 0, 130); }
    const todo = cells.filter(([c, r]) => !shaded.has(key(c, r))), step = Math.min(34, 2900 / (todo.length || 1));
    todo.forEach(([c, r], i) => mark(c, r, false, "word", i * step, 130));
    onBlank(!shaded.size);
  };
  const rubAll = () => {
    word = null;
    for (const k of [...shaded.keys()]) { const [c, r] = k.split(",").map(Number); mark(c, r, true, "word", c * (260 / cols), 150); }
    onBlank(true);
  };

  let last: Cell | null = null, rubbing = false, waiting: Cell | null = null;
  const spot = (e: PointerEvent): Cell => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const touch = ([x, y]: Cell) => {
    const c = Math.floor(x / cell), r = Math.floor(y / cell), [mx, my] = mid(c, r);
    if (c < 0 || c >= cols || r < 0 || (r + 1) * cell > H + 1 || Math.hypot(x - mx, y - my) > cell * 0.46) return;
    const a = card.getBoundingClientRect(), b = canvas.getBoundingClientRect();
    if (mx > a.left - b.left && mx < a.right - b.left && my > a.top - b.top && my < a.bottom - b.top) return;
    mark(c, r, rubbing, "hand", 0, rubbing ? 110 : 190);
  };
  const begin = (p: Cell) => {
    const k = key(Math.floor(p[0] / cell), Math.floor(p[1] / cell));
    rubbing = shaded.has(k); last = p; touch(p);
  };
  const drag = (p: Cell) => {
    if (!last) return;
    const [x0, y0] = last, d = Math.hypot(p[0] - x0, p[1] - y0), n = Math.ceil(d / (cell * 0.3));
    for (let i = 1; i <= n; i++) touch([x0 + ((p[0] - x0) * i) / n, y0 + ((p[1] - y0) * i) / n]);
    if (!rubbing && d) { ctx.save(); ctx.globalAlpha = 0.32; ctx.strokeStyle = "#33343d"; ctx.lineWidth = 1.4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(...p); ctx.stroke(); ctx.restore(); }
    last = p;
  };
  const hold = (p: Cell) => { if (calm.matches) return; holding = true; pencil.dataset.move = "hand"; put(p[0], p[1], HOLD, rubbing && !!last); };
  const letGo = () => { last = waiting = null; rubbing = false; onBlank(!shaded.size); };

  canvas.addEventListener("pointerdown", e => {
    if (!e.isPrimary || e.button) return;
    const p = spot(e);
    if (e.pointerType === "touch") { waiting = p; return; }
    canvas.setPointerCapture(e.pointerId); begin(p); hold(p);
  }, on);
  canvas.addEventListener("pointermove", e => {
    if (!e.isPrimary) return;
    const p = spot(e);
    if (waiting && Math.hypot(p[0] - waiting[0], p[1] - waiting[1]) > 6) { begin(waiting); waiting = null; }
    if (last) for (const m of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) drag(spot(m));
    if (e.pointerType !== "touch" || last) hold(p);
  }, on);
  canvas.addEventListener("pointerup", e => {
    if (!e.isPrimary) return;
    const p = spot(e);
    if (waiting) { begin(waiting); hold(p); }
    letGo();
    if (e.pointerType === "touch") { holding = false; setTimeout(() => { if (!holding && !jobs.some(j => j.led)) rest(); }, 700); } else hold(p);
  }, on);
  canvas.addEventListener("pointercancel", () => { letGo(); holding = false; rest(); }, on);
  canvas.addEventListener("pointerleave", e => { if (e.pointerType !== "touch" && !last) { holding = false; rest(); } }, on);

  lay(); rest();
  const watch = new ResizeObserver(lay); watch.observe(canvas);
  return { write, rubAll, stop: () => { off.abort(); watch.disconnect(); cancelAnimationFrame(raf); } };
}

function Pencil() {
  return <svg viewBox="0 0 400 34" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 17 46 3v28z" fill="#ecc797" /><path d="M0 17 16 12.200v9.600z" fill="#2b2c33" />
    <path d="M46 3q-7 4 0 9.300-7 4.700 0 9.400-7 5.300 0 9.300h262V3z" fill="#f4b41f" /><path d="M43 3h265v9.300H46q-7-5 0-9.300z" fill="#ffd05a" /><path d="M46 21.700h262V31H46q-7-4 0-9.300z" fill="#d18f0c" />
    <rect x="308" y="2" width="42" height="30" fill="#c9ced6" /><path d="M308 2h42v8h-42z" fill="#eef1f5" /><path d="M317 2v30M326 2v30M335 2v30" stroke="#8d949f" strokeWidth="2.500" />
    <path d="M350 2h40q10 0 10 10v10q0 10-10 10h-40z" fill="#ea7f86" /><path d="M350 2h40q8 0 9.500 8H350z" fill="#f7a6aa" />
  </svg>;
}

export function Sheet() {
  const canvas = useRef<HTMLCanvasElement>(null), pencil = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null), sheet = useRef<Sheet>(null);
  const [name, setName] = useState(""), [blank, setBlank] = useState(false);
  useEffect(() => {
    const p = pencilSheet(canvas.current!, pencil.current!, card.current!, setBlank);
    sheet.current = p; pencil.current!.dataset.ready = "";
    const t = setTimeout(() => p.write(""), matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 350);
    return () => { clearTimeout(t); p.stop(); };
  }, []);
  const type = (v: string) => { setName(v); sheet.current?.write(clean(v)); };
  const word = clean(name);
  return <section id="hero" className={s.sheet} style={door("ielts")}>
    <canvas ref={canvas} className={s.lead} aria-hidden="true" />
    <div ref={pencil} className={s.pencil} aria-hidden="true"><Pencil /></div>
    <div ref={card} className={s.card}>
      <h1>IELTS Studio</h1>
      <p>An IELTS practice site I built to study with and to teach from.</p>
      <div className={s.links}><a className={s.btn} href={APP} target="_blank" rel="noreferrer">Open the site</a><a className={s.text} href={CODE} target="_blank" rel="noreferrer">Source code</a></div>
      <div className={s.name}>
        <label htmlFor="name">Shade the bubbles, or type your name</label>
        <input id="name" value={name} onChange={e => type(e.target.value)} maxLength={12} autoComplete="off" autoCapitalize="words" spellCheck={false} enterKeyHint="done" onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); }} />
        <button type="button" onClick={() => { setName(""); if (blank) sheet.current?.write(""); else sheet.current?.rubAll(); }}>{blank ? "Write IELTS" : "Rub it all out"}</button>
        <p className={s.sr} role="status">{blank ? "The answer sheet is blank." : word ? `${word} is shaded on the answer sheet.` : ""}</p>
      </div>
    </div>
  </section>;
}
