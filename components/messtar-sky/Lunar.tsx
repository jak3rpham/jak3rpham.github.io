"use client";
import { useEffect, useRef } from "react";
import { Moon } from "./Moon";
import { phaseName } from "./sky";
import { calm } from "./use";
import s from "./Scenes.module.css";

const DAYS = 30, FIRST = 15;
const angle = (day: number) => ((day - 1) * 360) / 29.53;
const near = (d: number) => ((d + 15) % 30 + 30) % 30 - 15;
/** Place on the arc for a moon `d` days from the middle one, in calendar units. */
function place(d: number) {
  const a = Math.abs(d), x = Math.sign(d) * (a < 1 ? a * 236 : 236 + (a - 1) * 150), k = a < 1 ? 1 - a * .47 : Math.max(.3, .53 - (a - 1) * .035);
  return `translate(calc(${x.toFixed(1)}*var(--m)),calc(${(a ** 1.6 * 12).toFixed(1)}*var(--m))) scale(${k.toFixed(3)})`;
}

export function Lunar() {
  const strand = useRef<HTMLDivElement>(null), day = useRef<HTMLElement>(null), phase = useRef<HTMLSpanElement>(null);
  const moons = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => {
    const el = strand.current!, still = calm();
    let at = FIRST, to = FIRST, held = -1, x0 = 0, from = 0, moved = 0, vel = 0, lastX = 0, lastT = 0, raf = 0, last = 0;
    const draw = () => {
      moons.current.forEach((n, i) => {
        const d = near(i + 1 - at), on = Math.abs(d) < 6.5;
        if (n!.style.visibility !== (on ? "visible" : "hidden")) n!.style.visibility = on ? "visible" : "hidden";
        if (on) n!.style.transform = place(d);
      });
      const now = ((Math.round(at) - 1) % DAYS + DAYS) % DAYS + 1;
      if (day.current!.textContent === `Day ${now}`) return;
      day.current!.textContent = `Day ${now}`; phase.current!.textContent = phaseName(angle(now));
      el.setAttribute("aria-valuenow", String(now)); el.setAttribute("aria-valuetext", `Day ${now}, ${phaseName(angle(now))}`);
    };
    const tick = (t: number) => {
      const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
      if (held < 0) at += (to - at) * (1 - Math.exp(-dt * 9));
      if (held < 0 && Math.abs(to - at) < .002) { at = to; raf = 0; } else raf = held < 0 ? requestAnimationFrame(tick) : 0;
      draw();
    };
    const go = () => { if (still) { at = to; draw(); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const unit = () => moons.current[0]!.offsetWidth / 250 * 190;
    const down = (e: PointerEvent) => { if (held >= 0 || e.button) return; held = e.pointerId; x0 = lastX = e.clientX; lastT = e.timeStamp; from = at; moved = vel = 0; el.setPointerCapture(held); el.dataset.held = ""; };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== held) return;
      const dx = e.clientX - x0; moved = Math.max(moved, Math.abs(dx));
      vel = vel * .5 + (e.clientX - lastX) / Math.max(1, e.timeStamp - lastT) * .5; lastX = e.clientX; lastT = e.timeStamp;
      at = from - dx / unit(); if (!raf) raf = requestAnimationFrame(tick);
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== held) return;
      held = -1; delete el.dataset.held;
      if (moved < 6 && e.type === "pointerup") {
        const mid = el.getBoundingClientRect(), dx = e.clientX - mid.left - mid.width / 2;
        const hit = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map(d => ({ d, off: Math.abs((Math.abs(d) < 1 ? 0 : Math.sign(d) * (236 + (Math.abs(d) - 1) * 150)) * unit() / 190 - dx) })).sort((a, b) => a.off - b.off)[0].d;
        to = Math.round(at) + hit;
      } else to = Math.round(at - (e.timeStamp - lastT < 90 ? vel * 260 / unit() : 0));
      go();
    };
    const key = (e: KeyboardEvent) => {
      const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (!step) return;
      e.preventDefault(); to = Math.round(to) + step; go();
    };
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); el.addEventListener("keydown", key);
    return () => { cancelAnimationFrame(raf); el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); el.removeEventListener("keydown", key); };
  }, []);

  return <section id="lunar" className={s.lunar} aria-labelledby="lunar-title">
    <div className={s.lunarCopy}>
      <h2 id="lunar-title">Lunar calendar</h2>
      <p>A lunar month has 29 or 30 days. Drag the Moon to go through them.</p>
    </div>
    <div ref={strand} className={s.strand} role="slider" tabIndex={0} aria-label="Day of the lunar month" aria-valuemin={1} aria-valuemax={DAYS} aria-valuenow={FIRST} aria-valuetext={`Day ${FIRST}, ${phaseName(angle(FIRST))}`}>
      {Array.from({ length: DAYS }, (_, i) => <div key={i} ref={n => { moons.current[i] = n; }} className={s.bead} style={{ transform: place(near(i + 1 - FIRST)), visibility: Math.abs(near(i + 1 - FIRST)) < 6.5 ? "visible" : "hidden" }}><Moon angle={angle(i + 1)} /></div>)}
    </div>
    <p className={s.day}><b ref={day}>Day {FIRST}</b><span ref={phase}>{phaseName(angle(FIRST))}</span></p>
    <div className={s.sea} aria-hidden="true">
      {[0, 1, 2, 3, 4].map(i => <img key={i} src="/images/messtar/sky/wave.webp" alt="" width="486" height="298" loading="lazy" decoding="async" draggable={false} />)}
      <img className={s.fish} src="/images/messtar/sky/carp.webp" alt="" width="460" height="310" loading="lazy" decoding="async" draggable={false} />
    </div>
  </section>;
}
