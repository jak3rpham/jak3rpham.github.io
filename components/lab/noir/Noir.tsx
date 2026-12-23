"use client";
import { useState } from "react";
import { REEL } from "@/components/home/HeroReel";
import { VideoLightbox } from "@/components/VideoLightbox";
import { ABOUT, ARU_YT, CHART, CHART_NOTE, CONTACT, FACTS, FILMS, NUMBERS, WORK, ext, type Work } from "@/lib/lab/content";
import { thumb } from "@/lib/videoData";
import { useSeen } from "../hooks";
import { LabSwitch } from "../LabSwitch";
import { Clip, ReelLoop } from "../ReelLoop";
import s from "./Noir.module.css";

const BURST = `polygon(${Array.from({ length: 36 }, (_, i) => {
  const a = (i / 36) * Math.PI * 2, r = i % 2 ? 37 : i % 4 ? 46 : 50;
  return `${(50 + r * Math.cos(a)).toFixed(1)}% ${(50 + r * Math.sin(a)).toFixed(1)}%`;
}).join(",")})`;
const ink = (n: string) => `/images/lab/noir/${n}.webp`;

function Panel({ className = "", cut = "", href, label, children }: { className?: string; cut?: string; href?: string; label?: string; children: React.ReactNode }) {
  const body = <span className={s.inner}>{children}</span>;
  const cls = `${s.panel} ${cut ? s[cut] : ""} ${className}`;
  return href ? <a data-in className={cls} href={href} aria-label={label} {...ext(href)}>{body}</a> : <div data-in className={cls}>{body}</div>;
}
/** Halftone print on top; the colour original underneath shows on hover and focus. */
function Print({ name, color, alt, fit = "" }: { name: string; color: string; alt: string; fit?: string }) {
  return <><img className={`${s.fill} ${fit}`} src={color} alt={alt} loading="lazy" /><img className={`${s.fill} ${s.print} ${fit}`} src={ink(name)} alt="" loading="lazy" /></>;
}
function Caption({ w, className = "", children }: { w: Work; className?: string; children?: React.ReactNode }) {
  return <div className={`${s.caption} ${className}`}><h3>{w.name}</h3><p>{w.line}</p>{children}<a className={s.go} href={w.href} {...ext(w.href)}>{w.cta}</a></div>;
}

export function Noir() {
  const root = useSeen<HTMLElement>();
  const [reel, setReel] = useState(false);
  const [film, setFilm] = useState<{ yt: string; title: string } | null>(null);
  return <main ref={root} className={s.page}>
    <header className={s.head}><a href="#top" className={s.name}>Tatsuki</a><nav aria-label="Main"><a href="#work">Work</a><a href="#films">Films</a><a href="#about">About</a><a href="#contact">Contact</a></nav></header>

    <section id="top" className={s.hero}>
      <Panel cut="cutR" className={s.heroReel}><ReelLoop className={s.fill} /></Panel>
      <Panel cut="cutL" className={s.heroMe}><span className={s.red} /><img className={`${s.fill} ${s.onRed}`} src={ink("portrait")} alt="Pham Ngoc Thanh, printed in halftone" /></Panel>
      <span className={s.kanji} lang="ja" aria-label="Tatsuki">達樹</span>
      <div className={s.title}><h1>Ideas into actual things.</h1><p>I direct AI, connect disciplines, and make things happen. Growth, products, creative.</p>
        <div className={s.row}><a className={s.btn} href="#work">Explore selected work</a><button className={`${s.btn} ${s.line}`} onClick={() => setReel(true)}>Watch the reel</button></div></div>
    </section>

    <section id="terra" className={s.terra}>
      <Panel href={WORK.terra.href} label="Inside the terra work" className={s.terraSite}><span className={s.long}><img src="/images/terra-outsourcing-preview.webp" alt="terra outsourcing landing page" loading="lazy" /><img className={s.print} src={ink("terra")} alt="" loading="lazy" /></span></Panel>
      <div className={s.terraText}><h2>One brand. Many moving parts.</h2><p>{WORK.terra.line}</p><a className={s.go} href={WORK.terra.href}>{WORK.terra.cta}</a></div>
      <Panel className={s.press}><img className={s.fill} src={ink("press")} alt="A press turning loose pages into bound books" loading="lazy" /></Panel>
      <div className={s.burst} style={{ clipPath: BURST }}><b>{NUMBERS[0].n}</b><span>{NUMBERS[0].t}</span></div>
      <dl className={s.nums}>{NUMBERS.slice(1).map(x => <div key={x.t}><dt>{x.t}</dt><dd>{x.n}</dd></div>)}</dl>
      <Panel className={s.chart}><svg viewBox="0 0 600 180" preserveAspectRatio="none" role="img" aria-label="Monthly organic clicks for terra, rising from Dec 2024 to Apr 2026"><path className={s.area} d={`${CHART} L600,180 L0,180 Z`} /><path d={CHART} fill="none" stroke="#0c0c0c" strokeWidth="5" vectorEffect="non-scaling-stroke" /></svg><small>{CHART_NOTE}</small></Panel>
    </section>

    <section id="work" className={s.work}>
      <h2 className={s.big}>Things you can open.</h2>
      <div className={s.keypals}><Panel href={WORK.keypals.href} label="Explore Keypals"><Clip className={s.fill} src="/videos/keypals/hero.mp4" poster="/images/keypals/hero-poster.webp" once /><img className={`${s.fill} ${s.print}`} src={ink("keypals")} alt="A striped cat sitting on a mechanical keyboard" loading="lazy" /></Panel>
        <span className={s.sfx} lang="ja" aria-hidden="true">カタカタ</span><Caption w={WORK.keypals} /></div>
      <div className={s.duo}>
        <div className={s.nha}><Panel cut="cutR" href={WORK.nhaminh.href} label="Explore Nhà Mình"><Print name="nhaminh" color="/images/nha-minh/12-hai-man-hinh.png" alt="Nhà Mình, the parent app beside the family dashboard" fit={s.topLeft} /></Panel><Caption w={WORK.nhaminh} /></div>
        <div className={s.mes}><Panel cut="cutL" href={WORK.messtar.href} label="Explore Messtar"><span className={s.rays} /><img className={s.sphere} src={ink("armillary")} alt="An armillary sphere from the Messtar artwork" loading="lazy" /><img className={s.phone} src="/images/messtar/chart.webp" alt="Natal chart screen in Messtar" loading="lazy" /></Panel><Caption w={WORK.messtar} /></div>
      </div>
      <div className={s.vita}><Panel href={WORK.vitalite.href} label="Explore Vitalité"><Print name="vitalite" color="/images/vitalite/hero.webp" alt="Vitalité hoodie campaign, a model in sunglasses on a city street" /></Panel><Caption w={WORK.vitalite} /></div>
      <div className={s.trio}>{([["ielts", "ielts", "/images/ielts-preview.webp"], ["uphub", "uphub", "/images/uphub.webp"], ["badminton", "badminton", "/images/badminton-preview.webp"]] as const).map(([id, img, src], i) => { const w = WORK[id]; return <article key={id}><Panel cut={["cutR", "cutBoth", "cutL"][i]} href={w.href} label={w.cta}><Print name={img} color={src} alt={`${w.name} screen`} fit={s.top} /></Panel><h3>{w.name}</h3><p>{w.line}</p></article>; })}</div>
    </section>

    <div className={s.night}>
      <section id="films" className={s.aru}>
        <button data-in className={`${s.panel} ${s.poster}`} onClick={() => setFilm({ yt: ARU_YT, title: "Aru Otoko" })} aria-label="Play Aru Otoko, 33 seconds"><span className={s.inner}><img className={s.fill} src="/images/aru-otoko/poster/poster-horizontal.webp" alt="Aru Otoko, a man in a dark coat above a city at dusk" loading="lazy" /><span className={s.playBtn}>Play the film</span></span></button>
        <span className={s.rain} lang="ja" aria-hidden="true">ザーザー</span>
        <Caption w={WORK.aru} />
        <div className={s.stills}>{[["s01-back", "cutR"], ["s07-closeup", "cutBoth"], ["s06-vending", "cutBoth"], ["s05-rooftop", "cutL"]].map(([f, c]) => <Panel key={f} cut={c} href={WORK.aru.href} label="Behind the film"><img className={s.fill} src={`/images/aru-otoko/stills/${f}.webp`} alt="Aru Otoko film still" loading="lazy" /></Panel>)}</div>
      </section>
      <section id="bong" className={s.bong}>
        <div className={s.slices}>{["kf1-the-gate-at-dawn", "kf2-the-wanderer-enters", "kf3-path-of-guardians", "kf4-the-kneeling-moment", "kf5-after-the-recognition"].map(f => <a key={f} href={WORK.bong.href} aria-label="Explore the Bóng Vespera process"><img src={`/images/vng-demo/stills/${f}.webp`} alt="" loading="lazy" /></a>)}</div>
        <Caption w={WORK.bong} />
      </section>
      <section className={s.films}><h2 className={s.big}>Video & brand</h2>
        <div className={s.filmGrid}>{FILMS.map(f => <button key={f.yt} data-in className={s.panel} onClick={() => setFilm({ yt: f.yt, title: f.title })}><span className={s.inner}><img className={`${s.fill} ${s.gray}`} src={thumb(f.yt)} alt="" loading="lazy" /></span><span className={s.filmName}>{f.title}</span></button>)}</div>
        <a className={s.go} href="/video">All films</a>
      </section>
      <section id="about" className={s.about}>
        <Panel className={s.me}><Print name="portrait" color="/images/hero-portrait.webp" alt="Pham Ngoc Thanh, also known as Tatsuki" fit={s.top} /></Panel>
        <div className={s.talk}><h2 className={s.bubble}>Hi, I’m Thanh. Call me Tatsuki.</h2>{ABOUT.map(t => <p key={t}>{t}</p>)}<dl>{FACTS.map(f => <div key={f.k}><dt>{f.k}</dt><dd>{f.v}</dd></div>)}</dl></div>
      </section>
      <footer id="contact" className={s.end}><h2>To be continued.</h2><a className={`${s.btn} ${s.redBtn}`} href={`mailto:${CONTACT.email}`}>Send an email</a>
        <ul><li><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li><li><a href="tel:+84398812349">{CONTACT.phone}</a></li>{CONTACT.links.map(l => <li key={l.t}><a href={l.href} {...ext(l.href)}>{l.t}</a></li>)}</ul></footer>
    </div>
    <VideoLightbox sources={reel ? REEL.full : null} poster={REEL.fullPoster} title="Tatsuki reel 2026" onClose={() => setReel(false)} />
    <VideoLightbox videoId={film?.yt ?? null} title={film?.title} onClose={() => setFilm(null)} />
    <LabSwitch on="a" />
  </main>;
}
