"use client";
import { useEffect, useRef, type ReactNode } from "react";
import s from "./Exam.module.css";

/** The printed bubble form. Keeps red blocks on its grid, so no bubble is cut in half. */
export function Form({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const form = ref.current!, blocks = [...form.querySelectorAll<HTMLElement>("[data-snap]")];
    const snap = () => {
      const cell = form.clientWidth / (form.clientWidth >= 900 ? 36 : 19);
      for (const b of blocks) {
        b.style.setProperty("--shift", "0px"); b.style.minHeight = "";
        const o = b.getBoundingClientRect(), y = (o.top - form.getBoundingClientRect().top) / cell;
        b.style.setProperty("--shift", `${(Math.ceil(y - 0.02) - y) * cell}px`); b.style.minHeight = `${Math.ceil(o.height / cell - 0.02) * cell}px`;
      }
    };
    snap(); document.fonts.ready.then(snap);
    const watch = new ResizeObserver(snap); watch.observe(form);
    return () => watch.disconnect();
  }, []);
  return <div ref={ref} className={s.form}>{children}</div>;
}
