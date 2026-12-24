"use client";
import { useEffect, useRef } from "react";
import { door } from "@/components/frame/Frame";
import s from "./Messtar.module.css";

const SKY = "/images/messtar/sky";
/** Pieces riding the wheel, clockwise, 30 degrees apart. `size` is the width in 1/1440 units, `turn` tilts the drawing. */
const BODIES = [
  { id: "sun", name: "Sun", w: 425, h: 428, size: 236, turn: 0 },
  { id: "crescent", name: "Crescent moon", w: 141, h: 237, size: 92, turn: 12 },
  { id: "crane", name: "Crane", w: 478, h: 443, size: 236, turn: 0 },
  { id: "comet", name: "Comet", w: 464, h: 323, size: 226, turn: -28 },
  { id: "bagua", name: "Bagua", w: 460, h: 461, size: 206, turn: 0 },
  { id: "maidens", name: "Three sky maidens", w: 480, h: 454, size: 236, turn: 0 },
  { id: "full-moon", name: "Full moon", w: 256, h: 259, size: 168, turn: 0 },
  { id: "hands", name: "Two hands", w: 460, h: 441, size: 222, turn: 0 },
  { id: "eclipse", name: "Eclipse", w: 440, h: 442, size: 214, turn: 0 },
  { id: "saturn", name: "Saturn", w: 264, h: 137, size: 190, turn: 0 },
  { id: "astrolabe", name: "Astrolabe", w: 413, h: 445, size: 196, turn: 0 },
  { id: "jupiter", name: "Jupiter", w: 175, h: 174, size: 150, turn: 0 },
];
const FIRST = -45, IDLE = 1.7, SPIN = 66;
const place = (deg: number, turn: number) => `rotate(${deg.toFixed(3)}deg) translateY(calc(var(--R) * -1)) rotate(${turn}deg)`;
const wrap = (deg: number) => ((deg + 180) % 360 + 360) % 360 - 180;
const shown = (deg: number) => Math.abs(wrap(deg)) < 100;

function field(count: number, seed: number) {
  let n = seed;
  const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: count }, () => ({ x: (rnd() * 1600).toFixed(1), y: (rnd() * 1000).toFixed(1), r: (.5 + rnd() ** 3 * 1.7).toFixed(2), o: (.35 + rnd() * .6).toFixed(2) }));
}
/** No stars behind the name and the line under it, where they read as stray dots. */
const STARS = field(230, 77).filter(t => +t.x < 370 || +t.x > 1230 || +t.y < 290 || +t.y > 730);

export function Stars() {
  return <svg className={s.stars} viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    {STARS.map((t, i) => <circle key={i} cx={t.x} cy={t.y} r={t.r} opacity={t.o} />)}
  </svg>;
}

const Art = ({ id, w, h, className }: { id: string; w: number; h: number; className: string }) =>
  <img className={`${s.art} ${className}`} src={`${SKY}/${id}.webp`} alt="" width={w} height={h} draggable={false} />;

export function Opening() {
  const root = useRef<HTMLElement>(null), sky = useRef<HTMLDivElement>(null);
  const bodies = useRef<(HTMLImageElement | null)[]>([]);
  const ring = useRef<SVGSVGElement>(null), disc = useRef<HTMLImageElement>(null), day = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = root.current!, grab = sky.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const layers = [...el.querySelectorAll<HTMLElement>("[data-depth]")].map(n => ({ n, d: Number(n.dataset.depth), lift: Number(n.dataset.lift) }));
    let angle = FIRST, vel = calm ? 0 : SPIN, last = 0, raf = 0, held = -1, from = 0, moved = 0, seen = "";
    let mx = 0, my = 0, px = 0, py = 0;

    const draw = () => {
      BODIES.forEach((b, i) => {
        const n = bodies.current[i], deg = angle + i * 30;
        if (!n) return;
        const on = shown(deg);
        if (on) n.style.transform = place(wrap(deg), b.turn);
        if (n.style.visibility !== (on ? "visible" : "hidden")) n.style.visibility = on ? "visible" : "hidden";
      });
      ring.current!.style.transform = `rotate(${angle.toFixed(3)}deg)`;
      disc.current!.style.transform = `rotate(${(-angle * .45).toFixed(3)}deg)`;
      day.current!.style.opacity = Math.max(0, Math.cos((angle * Math.PI) / 180)).toFixed(3);
    };
    const tell = () => {
      const top = BODIES.map((b, i) => ({ b, d: Math.abs(wrap(angle + i * 30)) })).sort((a, b) => a.d - b.d)[0].b.name;
      if (top === seen) return;
      seen = top;
      grab.setAttribute("aria-valuenow", String(Math.round(wrap(angle))));
      grab.setAttribute("aria-valuetext", `${top} at the top`);
    };
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(.05, (t - last) / 1000 || 0), y = window.scrollY;
      last = t;
      if (y > el.offsetTop + el.offsetHeight) return;
      if (held < 0) { vel += (IDLE - vel) * (1 - Math.exp(-dt / .95)); angle += vel * dt; }
      draw();
      px += (mx - px) * Math.min(1, dt * 4); py += (my - py) * Math.min(1, dt * 4);
      layers.forEach(l => { l.n.style.transform = `translate3d(${(px * l.d).toFixed(2)}px,${(py * l.d * .4 + y * l.lift).toFixed(2)}px,0)`; });
    };

    const at = (e: PointerEvent) => {
      const c = ring.current!.parentElement!.getBoundingClientRect();
      return (Math.atan2(e.clientX - c.left, c.top - e.clientY) * 180) / Math.PI;
    };
    const down = (e: PointerEvent) => {
      if (held >= 0 || e.button) return;
      held = e.pointerId; from = at(e); moved = e.timeStamp; vel = 0;
      grab.setPointerCapture(held); grab.dataset.held = "";
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== held) return;
      const a = at(e), step = wrap(a - from), dt = Math.max(1, e.timeStamp - moved) / 1000;
      angle += step; from = a; moved = e.timeStamp;
      vel = calm ? 0 : Math.max(-220, Math.min(220, vel * .6 + (step / dt) * .4));
      if (calm) draw();
      hint.current!.dataset.done = "";
      tell();
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== held) return;
      if (e.timeStamp - moved > 90) vel = 0;
      held = -1; delete grab.dataset.held;
    };
    const key = (e: KeyboardEvent) => {
      const step = { ArrowRight: 15, ArrowUp: 15, ArrowLeft: -15, ArrowDown: -15 }[e.key];
      if (!step) return;
      e.preventDefault(); angle += step; vel = 0; draw(); tell();
      hint.current!.dataset.done = "";
    };
    const look = (e: PointerEvent) => { if (e.pointerType === "mouse") { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } };

    grab.addEventListener("pointerdown", down); grab.addEventListener("pointermove", move);
    grab.addEventListener("pointerup", up); grab.addEventListener("pointercancel", up); grab.addEventListener("keydown", key);
    if (!calm) { el.addEventListener("pointermove", look); raf = requestAnimationFrame(tick); }
    return () => {
      cancelAnimationFrame(raf); el.removeEventListener("pointermove", look);
      grab.removeEventListener("pointerdown", down); grab.removeEventListener("pointermove", move);
      grab.removeEventListener("pointerup", up); grab.removeEventListener("pointercancel", up); grab.removeEventListener("keydown", key);
    };
  }, []);

  return <section id="hero" ref={root} className={s.hero} style={door("messtar")}>
    <div ref={day} className={s.day} style={{ opacity: .707 }} />
    <Stars />
    <div ref={sky} className={s.sky} role="slider" tabIndex={0} aria-label="Turn the sky" aria-valuemin={-180} aria-valuemax={180} aria-valuenow={FIRST} aria-valuetext="Crescent moon at the top">
      <div className={s.axis}>
        <img ref={disc} className={s.disc} src={`${SKY}/rings.webp`} fetchPriority="high" alt="" width="1200" height="1200" draggable={false} />
        <svg ref={ring} className={s.ring} viewBox="-1000 -1000 2000 2000" style={{ transform: `rotate(${FIRST}deg)` }} aria-hidden="true">
          <circle r="985" /><circle r="955" />
          <circle r="970" pathLength="360" className={s.degrees} /><circle r="962" pathLength="72" className={s.fives} />
        </svg>
        {BODIES.map((b, i) => <img key={b.id} ref={n => { bodies.current[i] = n; }} className={s.body} src={`${SKY}/${b.id}.webp`} alt="" width={b.w} height={b.h} draggable={false}
          style={{ "--w": b.size, "--ar": b.h / b.w, transform: place(wrap(FIRST + i * 30), b.turn), visibility: shown(FIRST + i * 30) ? "visible" : "hidden" } as React.CSSProperties} />)}
      </div>
    </div>
    <div className={s.title} data-depth="0" data-lift=".32">
      <h1>Messtar</h1>
      <p>An astrology app I built, covering six traditions.</p>
      <a className={s.btn} href="https://messtar.app" target="_blank" rel="noreferrer">Open Messtar</a>
    </div>
    <div className={s.land} aria-hidden="true">
      <div data-depth="-7" data-lift=".2"><Art id="mountain-far" w={900} h={515} className={s.farA} /><Art id="mountain-far" w={900} h={515} className={s.farB} /></div>
      <div data-depth="-14" data-lift=".12"><Art id="mountain" w={981} h={561} className={s.hillA} /><Art id="mountain" w={981} h={561} className={s.hillB} /></div>
      <div data-depth="-22" data-lift=".05"><Art id="cloud" w={900} h={549} className={s.cloudA} /><Art id="cloud" w={900} h={549} className={s.cloudB} /><Art id="telescope" w={620} h={710} className={s.scope} /><Art id="armillary" w={386} h={506} className={s.globe} /></div>
      <div data-depth="-34" data-lift="0"><Art id="wave" w={486} h={298} className={s.waveA} /><Art id="carp" w={460} h={310} className={s.carp} /><Art id="wave" w={486} h={298} className={s.waveB} /><Art id="cloudband" w={442} h={179} className={s.bandA} /><Art id="cloudband" w={442} h={179} className={s.bandB} /></div>
    </div>
    <p ref={hint} className={s.hint}>Drag the sky to turn it</p>
  </section>;
}
