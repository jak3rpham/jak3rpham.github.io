import { useEffect, useRef } from "react";

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Runs once, when the element's top passes the given part of the screen height. */
export function useSeen(el: React.RefObject<HTMLElement | null>, at: number, run: () => void | (() => void)) {
  const fn = useRef(run);
  useEffect(() => {
    let undo: void | (() => void);
    const off = () => { removeEventListener("scroll", check); removeEventListener("resize", check); };
    const check = () => {
      const r = el.current!.getBoundingClientRect();
      if (r.top > innerHeight * at || r.bottom < 0) return;
      off(); undo = fn.current();
    };
    addEventListener("scroll", check, { passive: true }); addEventListener("resize", check);
    check();
    return () => { off(); undo?.(); };
  }, [el, at]);
}
