"use client";
import { useEffect, useRef, useState } from "react";
import { calm } from "./use";
import m from "./Messtar.module.css";
import s from "./Scenes.module.css";

const SCREENS = [["chart", "Western astrology"], ["tuvi", "Tử Vi"], ["numerology", "Numerology"], ["reading", "Daily reading"], ["iching", "I Ching"], ["today", "Lunar calendar"], ["tarot", "Tarot"]];
const FIRST = 3;

export function Screens() {
  const row = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(FIRST);
  const mid = (n: Element) => { const r = n.getBoundingClientRect(); return r.left + r.width / 2; };
  useEffect(() => {
    const el = row.current!;
    let raf = 0;
    el.scrollTo({ left: el.scrollLeft + mid(el.children[FIRST]) - mid(el), behavior: "instant" });
    const look = () => { raf = 0; const c = mid(el); setOn([...el.children].map((n, i) => ({ i, d: Math.abs(mid(n) - c) })).sort((a, b) => a.d - b.d)[0].i); };
    const scroll = () => { raf ||= requestAnimationFrame(look); };
    el.addEventListener("scroll", scroll, { passive: true });
    return () => { el.removeEventListener("scroll", scroll); cancelAnimationFrame(raf); };
  }, []);
  const show = (i: number) => { const el = row.current!; el.scrollBy({ left: mid(el.children[i]) - mid(el), behavior: calm() ? "instant" : "smooth" }); };
  return <section id="app" className={s.screens} aria-labelledby="app-title">
    <img className={`${s.peak} ${s.peakL}`} src="/images/messtar/sky/mountain.webp" alt="" width="981" height="561" loading="lazy" decoding="async" draggable={false} />
    <img className={`${s.peak} ${s.peakR}`} src="/images/messtar/sky/mountain.webp" alt="" width="981" height="561" loading="lazy" decoding="async" draggable={false} />
    <div className={s.appCopy}>
      <h2 id="app-title">In the app</h2>
      <p>The daily reading works without an account.</p>
      <a className={m.btn} href="https://messtar.app" target="_blank" rel="noreferrer">Open Messtar</a>
    </div>
    <div ref={row} className={s.row} tabIndex={0} role="group" aria-label="App screens" data-lenis-prevent-touch>
      {SCREENS.map(([id, name], i) => <img key={id} src={`/images/messtar/${id}.webp`} alt={`${name} in the Messtar app`} width="640" height="1391" loading="lazy" decoding="async" draggable={false} data-on={i === on || undefined} onClick={() => show(i)} />)}
    </div>
    <div className={s.tabs} role="group" aria-label="Choose a screen">{SCREENS.map(([id, name], i) => <button key={id} type="button" aria-pressed={i === on} onClick={() => show(i)}>{name}</button>)}</div>
  </section>;
}
