"use client";
import { useEffect, useRef } from "react";
import { pencilOn } from "./graphite";
import { place } from "./letters";
import s from "./Exam.module.css";

export function Built() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, ctx = c.getContext("2d", { willReadFrequently: true })!, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, begun = 0, drawn = "";
    const draw = (now: number) => {
      const w = c.clientWidth, h = c.clientHeight, wide = w >= 900, cell = w / (wide ? 36 : 19), dpr = Math.min(wide ? 1.5 : 2, devicePixelRatio || 1);
      drawn = `${w} ${h}`;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const shade = pencilOn(ctx, dpr), cells = wide ? place("2026", 19, 2, 9) : place("2026", 2, 1, 7);
      const step = (t: number) => {
        const at = still ? Infinity : t - begun; let done = true;
        ctx.clearRect(0, 0, w, h);
        cells.forEach(([x, y], i) => { const p = Math.min(1, Math.max(0, (at - i * 34) / 140)); if (p < 1) done = false; if (p) shade((x + 0.5) * cell, (y + 0.5) * cell, cell * 0.38, x * 7 + y * 13, p); });
        if (!done) raf = requestAnimationFrame(step);
      };
      cancelAnimationFrame(raf); step(now);
    };
    const size = new ResizeObserver(() => { if (begun && drawn !== `${c.clientWidth} ${c.clientHeight}`) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } });
    const start = () => { begun = performance.now(); draw(begun); };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); start(); } }, { threshold: 0.3 });
    if (still) start(); else io.observe(c);
    size.observe(c);
    return () => { io.disconnect(); size.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  return <section id="built" className={s.built} data-snap aria-labelledby="built-title">
    <canvas ref={ref} className={s.year} aria-hidden="true" />
    <div className={s.how2}>
      <h2 id="built-title">Built in June 2026</h2>
      <p>Next.js, Supabase and the Claude API. You can use it without an account, and your progress stays in the browser.</p>
    </div>
  </section>;
}
