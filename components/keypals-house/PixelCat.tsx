"use client";
import { useEffect, useRef } from "react";
import s from "./House.module.css";

const ROWS = { walk: [0, 6, 100], sit: [1, 4, 340], happy: [2, 4, 160], jump: [3, 5, 90], sleep: [4, 4, 380] } as const;
type Move = keyof typeof ROWS;

/** The pixel cat walks the taskbar and hops onto the top edge of the note. */
export function PixelCat({ onPet }: { onPet: () => void }) {
  const cat = useRef<HTMLButtonElement>(null), cheer = useRef(0);
  useEffect(() => {
    const el = cat.current!, screen = el.parentElement!, still = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0, x = .12, dir = 1, up = 0, from = 0, hop = 0, rest = 0, last = 0, wide = 1, tall = 1, note = { x0: 0, x1: 1, y: 0 }, drawn = "";
    const size = () => {
      const a = screen.getBoundingClientRect(), b = screen.querySelector("textarea")!.getBoundingClientRect(), c = el.offsetWidth;
      wide = a.width; tall = screen.querySelector<HTMLElement>("[data-taskbar]")!.offsetTop;
      note = { x0: (b.left - a.left) / wide, x1: (b.right - a.left - c) / wide, y: tall - (b.top - a.top) };
    };
    const watch = new ResizeObserver(size); watch.observe(screen); size();
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(.05, (t - last) / 1000); last = t;
      let move: Move = "walk", y = up * note.y;
      if (still.matches) move = "sit";
      else if (t < cheer.current) move = "happy";
      else if (hop) {
        const k = Math.min(1, (t - hop) / 460); move = "jump"; x += dir * dt * .1;
        y = (from + (up - from) * k) * note.y + Math.sin(Math.PI * k) * (up > from ? 26 : 10); if (k === 1) hop = 0;
      } else if (t < rest) move = up ? "sleep" : "sit";
      else {
        const lo = up ? note.x0 : 0, hi = up ? note.x1 : 1 - el.offsetWidth / wide; x += dir * dt * (26 / wide) * 1.6;
        if (x > hi || x < lo) { x = Math.min(hi, Math.max(lo, x)); dir = -dir; }
        if (Math.random() < dt / 7) { if (Math.random() < .5) rest = t + 2600; else if (up || (x > note.x0 && x < note.x1)) { from = up; up = up ? 0 : 1; hop = t; } }
      }
      const [row, n, ms] = ROWS[move], f = still.matches ? 0 : Math.floor(t / ms) % n;
      el.style.transform = `translate3d(${(x * wide).toFixed(1)}px,${(tall - el.offsetHeight - y).toFixed(1)}px,0)`;
      const key = `${row} ${f} ${dir}`;
      if (key !== drawn) { drawn = key; const i = el.firstElementChild as HTMLElement; i.style.backgroundPosition = `${f * 20}% ${row * 25}%`; i.style.transform = `scaleX(${dir})`; }
    };
    const seen = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) raf = requestAnimationFrame(tick); });
    seen.observe(screen);
    return () => { cancelAnimationFrame(raf); watch.disconnect(); seen.disconnect(); };
  }, []);
  return <button ref={cat} type="button" className={s.pixel} aria-label="Pet the pixel cat" onClick={() => { cheer.current = performance.now() + 1400; onPet(); }}><span /></button>;
}
