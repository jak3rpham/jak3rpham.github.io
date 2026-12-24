"use client";
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { NUMBERS } from "@/lib/lab/content";
import { still } from "./camera";
import { alt, CHART, IMG, isVideo, kindName, linkText, PIECES, text, when, type Piece } from "./data";
import s from "./Opened.module.css";

export const Play = () => <svg className={s.play} viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" /><path d="M19 14.5v19L34.5 24z" /></svg>;

export function Chart({ big }: { big?: boolean }) {
  const label = "Monthly clicks from December 2024 to April 2026: a slow first half of 2025, high points in September 2025, January 2026 and March 2026, then a drop in April";
  const k = big ? 2.1 : 1, floor = 168 * k;
  return <svg className={s.chart} viewBox={`-30 -14 660 ${floor + (big ? 58 : 20)}`} {...(big ? { role: "img", "aria-label": label } : { "aria-hidden": true })}>
    <g transform={`scale(1 ${k})`}><path className={s.area} d={`${CHART}L600,168L0,168Z`} /><path className={s.axis} d="M-8 168H608" /><path className={s.curve} d={CHART} /></g><circle cx="562.5" cy={12 * k} r="7" />
    {big && ["Dec 2024", "Mar", "Jun", "Sep", "Dec", "Mar 2026"].map((t, i) => <text key={i} x={i * 112.5} y={floor + 34}>{t}</text>)}
  </svg>;
}

function Publisher() {
  const doc = useRef<HTMLDivElement>(null), page = useRef<HTMLDivElement>(null), [done, setDone] = useState(0);
  const publish = () => {
    setDone(n => n + 1); if (still()) return;
    doc.current?.animate([{ transform: "none" }, { transform: "translateX(112%)" }], { duration: 620, easing: "cubic-bezier(.77,0,.175,1)" });
    page.current?.animate([{ transform: "translateX(-112%)" }, { transform: "none" }], { duration: 620, delay: 420, fill: "backwards", easing: "cubic-bezier(.23,1,.32,1)" });
  };
  const lines = (w: number[]) => w.map((n, i) => <i key={i} style={{ width: `${n}%` }} />);
  return <div className={s.machine} data-done={done > 0 || undefined}>
    <div className={s.tray} aria-hidden="true"><div ref={doc} className={s.word}><b />{lines([96, 90, 98, 72, 0, 94, 99, 86, 91, 48, 0, 97, 88, 64])}</div></div>
    <button type="button" className={s.btn} onClick={publish}>Publish</button>
    <div className={s.tray} aria-hidden="true"><div ref={page} className={s.article}><img src={`${IMG}/net-salary-s.webp`} alt="" width="480" height="320" />{lines([98, 92, 96, 70, 0, 95, 88, 97, 52])}</div></div>
    <span className={s.sr} role="status">{done ? "Article published" : ""}</span>
  </div>;
}

function Show({ p }: { p: Piece }) {
  if (p.id === "publisher") return <Publisher />;
  if (p.kind === "tool") return null;
  if (isVideo(p)) return <iframe className={p.kind === "reel" ? s.reel : s.film} src={`https://www.youtube-nocookie.com/embed/${p.href}?autoplay=1&rel=0&playsinline=1`} title={p.t} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />;
  return <img data-long={p.ar < .7 || undefined} src={`${IMG}/${p.id}.webp`} alt={alt(p)} width={p.w} height={p.h} style={{ "--ar": p.ar } as React.CSSProperties} />;
}

export function Opened({ id, ids, from, show, closed }: { id: string | null; ids: string[]; from: RefObject<DOMRect | null>; show: (id: string) => void; closed: (id: string) => void }) {
  const box = useRef<HTMLDialogElement>(null), look = useRef<HTMLDivElement>(null);
  const p = PIECES.find(p => p.id === id), i = id ? ids.indexOf(id) : -1;
  useLayoutEffect(() => {
    const d = box.current!; if (!id) return;
    look.current?.scrollTo(0, 0);
    if (d.open) return;
    d.showModal();
    const a = from.current, b = look.current!.getBoundingClientRect();
    if (!a || still() || !b.width) return;
    const k = Math.max(.2, Math.min(a.width / b.width, a.height / b.height));
    d.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${k})`, opacity: .2 }, { transform: "none", opacity: 1 }], { duration: 280, easing: "cubic-bezier(.23,1,.32,1)" });
  }, [id, from]);
  useEffect(() => { document.documentElement.style.overflow = id ? "hidden" : ""; return () => { document.documentElement.style.overflow = ""; }; }, [id]);
  const step = (n: number) => { const to = ids[i + n]; if (to) show(to); };
  return <dialog ref={box} className={s.box} aria-labelledby="opened" onClose={() => id && closed(id)} onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
    onKeyDown={e => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); }}>
    {id && <div className={s.inner}>
      <div ref={look} className={s.look} data-kind={p?.kind ?? "chart"} data-id={id} tabIndex={p && p.ar < .7 && !isVideo(p) ? 0 : undefined}>{id === "chart" ? <Chart big /> : p && (p.kind === "tool" && p.id !== "publisher" ? <p className={s.say}>{text(p)}</p> : <Show key={p.id} p={p} />)}</div>
      <div className={s.side}>
        <h2 id="opened" lang={p?.id === "film-2" ? "vi" : undefined}>{p ? p.t : "Search traffic"}</h2>
        {!p && <><p>Monthly clicks from Google, Dec 2024 to Apr 2026</p><p>Peak in March 2026: 2,137 clicks a day, up from 175. Traffic dropped in April.</p><dl>{NUMBERS.map(x => <div key={x.t}><dd>{x.n.replace("→", "to")}</dd><dt>{x.t}</dt></div>)}</dl></>}
        {p && (p.kind !== "tool" || p.id === "publisher") && <p>{text(p)}</p>}
        {p && p.kind === "tool" && p.id !== "publisher" && <p>{p.id === "ads" ? "I set these up." : "A tool I built for the team."}</p>}
        {p && when(p) && <p>{when(p)}</p>}
        {p?.href && !isVideo(p) && <a className={s.btn} href={p.href} target="_blank" rel="noreferrer">{linkText(p)}</a>}
        {p && isVideo(p) && <a className={s.btn} href={`https://www.youtube.com/watch?v=${p.href}`} target="_blank" rel="noreferrer">Watch on YouTube</a>}
      </div>
      <div className={s.nav}>
        <button type="button" disabled={i <= 0} onClick={() => step(-1)}>Previous</button>
        <button type="button" disabled={i < 0 || i >= ids.length - 1} onClick={() => step(1)}>Next</button>
        <button type="button" onClick={() => box.current?.close()}>Close</button>
      </div>
    </div>}
    <span className={s.sr} role="status">{p ? `${kindName(p)}: ${p.t}` : ""}</span>
  </dialog>;
}
