"use client";
import { useEffect, useRef, type RefObject } from "react";

/** Plays a muted loop only while it is on screen, never under reduced motion or data saver.
 *  `afterLoad` holds the download back until the page itself has finished loading. */
export function usePlayInView<T extends HTMLVideoElement>(active = true, afterLoad = false): RefObject<T | null> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const save = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!active || save || matchMedia("(prefers-reduced-motion: reduce)").matches) { v.pause(); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !v.ended) void v.play().catch(() => {}); else v.pause(); }, { threshold: .15 });
    const watch = () => io.observe(v);
    if (!afterLoad || document.readyState === "complete") watch();
    else addEventListener("load", watch, { once: true });
    return () => { removeEventListener("load", watch); io.disconnect(); };
  }, [active, afterLoad]);
  return ref;
}

/** Marks [data-in] children with data-seen once they enter the viewport. */
export function useSeen<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    root.setAttribute("data-live", "true");
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.setAttribute("data-seen", "true"); io.unobserve(e.target); }
    }), { threshold: .12 });
    root.querySelectorAll("[data-in]").forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);
  return ref;
}
