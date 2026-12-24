"use client";
import { useEffect, useRef } from "react";
import { pencilOn } from "./graphite";
import s from "./Exam.module.css";

/** The printed bubble next to an answer, shaded in pencil when picked. */
export function Bubble({ letter, on, seed }: { letter: string; on: boolean; seed: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, ctx = c.getContext("2d", { willReadFrequently: true })!, w = c.clientWidth, dpr = Math.min(2, devicePixelRatio || 1);
    c.width = c.height = w * dpr; ctx.scale(dpr, dpr);
    if (!on) return;
    const shade = pencilOn(ctx, dpr), still = matchMedia("(prefers-reduced-motion: reduce)").matches, t0 = performance.now();
    let raf = 0;
    const step = (now: number) => { const p = still ? 1 : Math.min(1, Math.max(0, now - t0) / 300); ctx.clearRect(0, 0, w, w); shade(w / 2, w / 2, w * 0.4, seed, p); if (p < 1) raf = requestAnimationFrame(step); };
    step(t0);
    return () => cancelAnimationFrame(raf);
  }, [on, seed]);
  return <span className={s.bubble} aria-hidden="true">{letter}<canvas ref={ref} /></span>;
}
