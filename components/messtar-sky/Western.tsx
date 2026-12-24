"use client";
import { useEffect, useRef } from "react";
import { DAY, planetAt, signOf, SIGNS } from "./sky";
import { calm, useSeen } from "./use";
import s from "./Scenes.module.css";

const BODIES = [
  { id: "moon", img: "full-moon", name: "Moon", r: 79, w: 46, iw: 256, ih: 259 },
  { id: "mercury", img: "mercury", name: "Mercury", r: 123, w: 38, iw: 100, ih: 100 },
  { id: "venus", img: "venus", name: "Venus", r: 167, w: 48, iw: 144, ih: 144 },
  { id: "sun", img: "sun", name: "Sun", r: 240, w: 98, iw: 425, ih: 428 },
  { id: "mars", img: "mars", name: "Mars", r: 309, w: 40, iw: 102, ih: 102 },
  { id: "jupiter", img: "jupiter", name: "Jupiter", r: 360, w: 62, iw: 171, ih: 171 },
  { id: "saturn", img: "saturn", name: "Saturn", r: 410, w: 74, iw: 264, ih: 137 },
];
const ORDER = [3, 0, 1, 2, 4, 5, 6];
const FIRST = Date.UTC(2026, 11, 24, 12), MIN = Date.UTC(1900, 0, 1), MAX = Date.UTC(2050, 0, 1), YEAR = 365.2422 * DAY;
const where = (lon: number, r: number) => `rotate(${(-180 - lon).toFixed(2)}deg) translateX(calc(${r}*var(--k))) rotate(${(180 + lon).toFixed(2)}deg)`;
const dateText = (ms: number, timeZone?: string) => new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone });
const xy = (deg: number, r: number) => { const a = ((180 + deg) * Math.PI) / 180; return `${(r * Math.cos(a)).toFixed(1)} ${(-r * Math.sin(a)).toFixed(1)}`; };

export function Western() {
  const root = useRef<HTMLElement>(null), wheel = useRef<HTMLDivElement>(null), date = useRef<HTMLParagraphElement>(null);
  const bodies = useRef<(HTMLImageElement | null)[]>([]), signs = useRef<(HTMLElement | null)[]>([]);
  const time = useRef(FIRST);

  const draw = (ms: number) => {
    time.current = Math.min(MAX, Math.max(MIN, ms));
    const t = time.current;
    BODIES.forEach((b, i) => {
      const lon = planetAt(b.id, t), sign = signOf(lon);
      bodies.current[i]!.style.transform = where(lon, b.r);
      if (signs.current[i]!.textContent !== sign) signs.current[i]!.textContent = sign;
    });
    const text = dateText(t);
    if (date.current!.textContent === text) return;
    date.current!.textContent = text;
    wheel.current!.setAttribute("aria-valuenow", String(Math.round((t - MIN) / DAY)));
    wheel.current!.setAttribute("aria-valuetext", `${text}, Sun in ${signOf(planetAt("sun", t))}`);
  };

  const run = useRef(0);
  useSeen(root, .55, () => {
    const now = Date.now();
    if (calm()) return draw(now);
    let start = 0;
    const tick = (at: number) => {
      start ||= at;
      const p = Math.min(1, (at - start) / 2200);
      draw(now - 200 * DAY * (1 - p) ** 3);
      if (p < 1) run.current = requestAnimationFrame(tick);
    };
    run.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(run.current);
  });

  useEffect(() => {
    const el = wheel.current!;
    let held = -1, from = 0, want = 0, raf = 0;
    const at = (e: PointerEvent) => { const r = el.getBoundingClientRect(); return (Math.atan2(r.top + r.height / 2 - e.clientY, e.clientX - r.left - r.width / 2) * 180) / Math.PI; };
    const paint = () => { raf = 0; draw(want); };
    const down = (e: PointerEvent) => { if (held >= 0 || e.button) return; cancelAnimationFrame(run.current); held = e.pointerId; from = at(e); want = time.current; el.setPointerCapture(held); el.dataset.held = ""; };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== held) return;
      const a = at(e), step = ((a - from + 540) % 360) - 180;
      from = a; want = Math.min(MAX, Math.max(MIN, want + (step / 360) * YEAR));
      raf ||= requestAnimationFrame(paint);
    };
    const up = (e: PointerEvent) => { if (e.pointerId === held) { held = -1; delete el.dataset.held; } };
    const key = (e: KeyboardEvent) => {
      const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 30, PageDown: -30 }[e.key];
      if (!step && e.key !== "Home") return;
      e.preventDefault(); cancelAnimationFrame(run.current); draw(step ? time.current + step * DAY : Date.now());
    };
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); el.addEventListener("keydown", key);
    return () => { cancelAnimationFrame(raf); el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); el.removeEventListener("keydown", key); };
  }, []);

  return <section id="western" ref={root} className={s.western} aria-labelledby="western-title">
    <div className={s.westCopy}>
      <h2 id="western-title">Western astrology</h2>
      <p>Drag the Sun around the wheel to change the date. The planets move to where they are on that day.</p>
    </div>
    <div className={s.reading}>
      <p ref={date} className={s.date}>{dateText(FIRST, "UTC")}</p>
      <dl>{ORDER.map(i => <div key={BODIES[i].id}><dt>{BODIES[i].name}</dt><dd ref={n => { signs.current[i] = n; }}>{signOf(planetAt(BODIES[i].id, FIRST))}</dd></div>)}</dl>
    </div>
    <div ref={wheel} className={s.wheel} role="slider" tabIndex={0} aria-label="Date" aria-valuemin={0} aria-valuemax={Math.round((MAX - MIN) / DAY)} aria-valuenow={Math.round((FIRST - MIN) / DAY)} aria-valuetext={dateText(FIRST, "UTC")}>
      <img className={s.engraving} src="/images/messtar/sky/rings.webp" alt="" width="1200" height="1200" loading="lazy" decoding="async" draggable={false} />
      <svg viewBox="-500 -500 1000 1000" aria-hidden="true">
        <circle r="497" /><circle r="440" /><circle r="448" className={s.ticks} pathLength="360" />
        {BODIES.map(b => <circle key={b.id} r={b.r} className={s.orbit} />)}
        <path d={SIGNS.map((_, i) => `M${xy(i * 30, 440)}L${xy(i * 30, 497)}`).join("")} />
        {SIGNS.map((n, i) => {
          const upper = i > 5, r = upper ? 461 : 478;
          return <g key={n}><path id={`sign-${n}`} className={s.track} d={upper ? `M${xy(i * 30 + 30, r)}A${r} ${r} 0 0 1 ${xy(i * 30, r)}` : `M${xy(i * 30, r)}A${r} ${r} 0 0 0 ${xy(i * 30 + 30, r)}`} />
            <text><textPath href={`#sign-${n}`} startOffset="50%">{n}</textPath></text></g>;
        })}
      </svg>
      <img className={s.earth} src="/images/messtar/sky/armillary.webp" alt="" width="386" height="506" loading="lazy" decoding="async" draggable={false} />
      {BODIES.map((b, i) => <img key={b.id} ref={n => { bodies.current[i] = n; }} className={s.planet} src={`/images/messtar/sky/${b.img}.webp`} alt="" width={b.iw} height={b.ih} loading="lazy" decoding="async" draggable={false}
        style={{ "--w": b.w, "--ar": b.ih / b.iw, transform: where(planetAt(b.id, FIRST), b.r) } as React.CSSProperties} />)}
    </div>
  </section>;
}
