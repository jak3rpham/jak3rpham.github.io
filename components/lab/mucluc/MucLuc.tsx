"use client";
import { useRef, useState } from "react";
import { REEL } from "@/components/home/HeroReel";
import { VideoLightbox } from "@/components/VideoLightbox";
import { ABOUT, ARU_YT, CHART, CHART_NOTE, CONTACT, FACTS, FILMS, NUMBERS, WORK, ext } from "@/lib/lab/content";
import { thumb } from "@/lib/videoData";
import { useSeen } from "../hooks";
import { LabSwitch } from "../LabSwitch";
import { Clip, ReelLoop } from "../ReelLoop";
import s from "./MucLuc.module.css";

const pic = (src: string, cls = "") => <img src={src} alt="" className={cls} />;
const MEDIA: Record<string, React.ReactNode> = {
  terra: pic("/images/terra-outsourcing-preview.webp", s.pan),
  nhaminh: pic("/images/nha-minh/12-hai-man-hinh.png", s.tl),
  messtar: <span className={s.mes}>{pic("/images/messtar/armillary.webp")}{pic("/images/messtar/chart.webp")}{pic("/images/messtar/tarot.webp")}</span>,
  vitalite: pic("/images/vitalite/hero.webp", s.face),
  ielts: pic("/images/ielts-preview.webp", s.tl),
  uphub: pic("/images/uphub.webp", s.tl),
  badminton: pic("/images/badminton-preview.webp", s.tl),
  aru: pic("/images/aru-otoko/poster/poster-horizontal.webp"),
  bong: pic("/images/vng-demo/stills/kf3-path-of-guardians.webp", s.mid),
};
const media = (id: string, on: boolean) => id === "keypals" ? <Clip src="/videos/keypals/hero.mp4" poster="/images/keypals/hero-poster.webp" once active={on} /> : MEDIA[id];
const PEEK: Record<string, number> = { terra: 6, keypals: 62, nhaminh: 24, messtar: 40, vitalite: 22, ielts: 20, uphub: 44, badminton: 26, aru: 40, bong: 46 };
const ORDER = ["terra", "keypals", "nhaminh", "messtar", "vitalite", "ielts", "uphub", "badminton", "aru", "bong"];

export function MucLuc() {
  const root = useSeen<HTMLElement>();
  const list = useRef<HTMLUListElement>(null);
  const timer = useRef(0);
  const [open, setOpen] = useState(0);
  const [reel, setReel] = useState(false);
  const [film, setFilm] = useState<{ yt: string; title: string } | null>(null);
  const show = (i: number) => setOpen(i);
  const last = ORDER.length + 1;
  const row = (i: number, peek = 0) => ({
    className: `${s.row} ${i === open ? s.on : ""} ${i > open ? s.after : ""}`,
    style: { "--i": i, "--peek": `${-peek}%` } as React.CSSProperties,
    onPointerEnter: (e: React.PointerEvent) => { if (e.pointerType !== "mouse") return; clearTimeout(timer.current); timer.current = window.setTimeout(() => show(i), 70); },
    onPointerLeave: () => clearTimeout(timer.current),
  });
  const head = (i: number, name: string, kind: string) => <button data-row={i} className={s.head} aria-expanded={i === open} aria-controls={`row-${i}`} onClick={() => show(i)} onFocus={() => show(i)}><span className={s.name}>{name}</span><span className={s.kind}>{kind}</span></button>;
  const keys = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    list.current?.querySelector<HTMLButtonElement>(`[data-row="${Math.min(Math.max(open + d, 0), last)}"]`)?.focus({ preventScroll: true });
  };
  return <main ref={root} className={s.page}>
    <header className={s.top}><a href="#index">Tatsuki</a><nav aria-label="Main"><a href="#growth">Growth</a><a href="#about">About</a><a href="#contact">Contact</a></nav></header>
    <ul ref={list} id="index" className={s.list} style={{ "--n": last } as React.CSSProperties} onKeyDown={keys}>
      <li {...row(0)}>{head(0, "Tatsuki", "Growth, products, creative")}
        <div id="row-0" className={s.body} inert={open !== 0}><div className={s.text}><h1>Ideas into actual things.</h1><p>I direct AI, connect disciplines, and make things happen.</p><button className={s.btn} onClick={() => setReel(true)}>Watch the reel</button></div><div className={s.media}><ReelLoop active={open === 0} /></div></div></li>
      {ORDER.map((id, n) => { const w = WORK[id], i = n + 1; return <li key={id} {...row(i, PEEK[id])}>{head(i, w.name, w.kind)}
        <div id={`row-${i}`} className={s.body} inert={open !== i}><div className={s.text}><p>{w.line}</p><div className={s.acts}><a className={s.btn} href={w.href} {...ext(w.href)}>{w.cta}</a>{id === "aru" && <button className={`${s.btn} ${s.ghost}`} onClick={() => setFilm({ yt: ARU_YT, title: "Aru Otoko" })}>Play the film</button>}</div></div>
          <a className={s.media} href={w.href} {...ext(w.href)} tabIndex={-1} aria-hidden="true">{media(id, open === i)}</a></div></li>; })}
      <li {...row(last, 14)}>{head(last, "Video & brand", "TVCs, events, music videos")}
        <div id={`row-${last}`} className={s.body} inert={open !== last}><div className={s.text}><p>End-to-end production: TVCs, brand films, event recaps, music videos, explainers. Two-time Top 1 TVC at Business Challenge.</p><a className={s.btn} href="/video">All films</a></div>
          <div className={`${s.media} ${s.films}`}>{FILMS.map(f => <button key={f.yt} onClick={() => setFilm({ yt: f.yt, title: f.title })} aria-label={`Play ${f.title}`}><img src={thumb(f.yt)} alt="" /></button>)}</div></div></li>
    </ul>

    <section id="growth" className={s.growth}>
      <h2>One brand. Many moving parts.</h2>
      <figure data-in><svg viewBox="0 0 600 180" preserveAspectRatio="none" role="img" aria-label="Monthly organic clicks for terra, rising from Dec 2024 to Apr 2026"><path d={CHART} fill="none" stroke="currentColor" strokeWidth="9" vectorEffect="non-scaling-stroke" /></svg><figcaption>{CHART_NOTE}</figcaption></figure>
      <p className={s.sum}>{NUMBERS.map(n => <span key={n.t}><b>{n.n}</b> {n.t}. </span>)}</p>
    </section>
    <section id="about" className={s.about}>
      <img src="/images/hero-portrait.webp" alt="Pham Ngoc Thanh, also known as Tatsuki" loading="lazy" />
      <div><h2>Hi, I’m Thanh. Call me Tatsuki.</h2>{ABOUT.map(t => <p key={t}>{t}</p>)}<dl>{FACTS.map(f => <div key={f.k}><dt>{f.k}</dt><dd>{f.v}</dd></div>)}</dl></div>
    </section>
    <footer id="contact" className={s.contact}><h2><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></h2><ul><li><a href="tel:+84398812349">{CONTACT.phone}</a></li>{CONTACT.links.map(l => <li key={l.t}><a href={l.href} {...ext(l.href)}>{l.t}</a></li>)}</ul></footer>
    <VideoLightbox sources={reel ? REEL.full : null} poster={REEL.fullPoster} title="Tatsuki reel 2026" onClose={() => setReel(false)} />
    <VideoLightbox videoId={film?.yt ?? null} title={film?.title} onClose={() => setFilm(null)} />
    <LabSwitch on="d" />
  </main>;
}
