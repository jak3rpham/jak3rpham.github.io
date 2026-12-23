"use client";
import { useEffect, useState } from "react";
import { REEL } from "@/components/home/HeroReel";
import { VideoLightbox } from "@/components/VideoLightbox";
import { ABOUT, ARU_YT, CHART, CHART_NOTE, CONTACT, FACTS, FILMS, NUMBERS, ROLE, WORK, ext, type Work } from "@/lib/lab/content";
import { thumb } from "@/lib/videoData";
import { useSeen } from "../hooks";
import { SiteBar } from "@/components/frame/Frame";
import { LabSwitch } from "../LabSwitch";
import { Clip, ReelLoop } from "../ReelLoop";
import { Kerb, Roofline, Sky } from "./Sky";
import s from "./ChungCu.module.css";

const FLOORS = [
  { id: "roof", n: "R", t: "Rooftop" },
  { id: "work", n: "6", t: "Keypals, Nhà Mình" },
  { id: "f5", n: "5", t: "Messtar, Vitalité" },
  { id: "terra", n: "4", t: "terra" },
  { id: "f3", n: "3", t: "IELTS Studio, UpHub, Badminton" },
  { id: "films", n: "2", t: "Cinema: AI films, video" },
  { id: "about", n: "1", t: "Home: about Tatsuki" },
  { id: "contact", n: "G", t: "Ground floor: contact" },
];

function useFloor() {
  const [on, setOn] = useState("roof");
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setOn(e.target.id); }), { rootMargin: "-45% 0px -50% 0px" });
    FLOORS.forEach(f => { const el = document.getElementById(f.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return on;
}

function Unit({ w, sign, rail = "bars", awning = "", fit, children, className = "" }: { w: Work; sign: string; fit: string; rail?: "bars" | "wave" | "brick"; awning?: string; children: React.ReactNode; className?: string }) {
  return <article id={w.id} data-in className={`${s.unit} ${className}`}>
    <div className={s.front}>
      <a className={`${s.sign} ${s[sign]}`} href={w.href} {...ext(w.href)}><h2>{w.name}</h2></a>
      <div className={`${s.bay} ${awning ? s.shaded : ""}`}>
        {awning && <span className={`${s.awning} ${s[awning]}`} aria-hidden="true" />}
        <a className={s.window} href={w.href} {...ext(w.href)} aria-label={w.cta} tabIndex={-1} style={{ aspectRatio: fit, ...(w.href.startsWith("/") ? door(w.id) : {}) }} data-door>{children}</a>
        <span className={`${s.rail} ${s[rail]}`} aria-hidden="true" />
      </div>
    </div>
    <div className={s.note}><p>{w.line}</p><a href={w.href} {...ext(w.href)}>{w.cta}</a></div>
  </article>;
}
const door = (id: string) => ({ "--door": `door-${id}`, viewTransitionClass: "door" }) as React.CSSProperties;
const Aircon = ({ className = "" }: { className?: string }) => <span className={`${s.ac} ${className}`} aria-hidden="true"><i /></span>;

export function ChungCu({ lab = false }: { lab?: boolean }) {
  const root = useSeen<HTMLElement>();
  const on = useFloor();
  const [reel, setReel] = useState(false);
  const [film, setFilm] = useState<{ yt: string; title: string } | null>(null);
  return <>{!lab && <SiteBar />}<main id="content" tabIndex={-1} ref={root} className={`${s.page} ${lab ? "" : s.live}`}>
    <Sky />
    <nav className={s.lift} aria-label="Floors">{FLOORS.map(f => <a key={f.id} href={`#${f.id}`} aria-label={f.t} title={f.t} aria-current={on === f.id ? "true" : undefined}>{f.n}</a>)}</nav>

    <section id="roof" className={s.roof}>
      <div className={s.skyline}>
        <Roofline />
        <div className={s.tanks} aria-hidden="true"><span /><span /><span /></div>
        <div className={s.letters} aria-label="Tatsuki">{"TATSUKI".split("").map((c, i) => <b key={i} aria-hidden="true">{c}</b>)}</div>
      </div>
      <div className={s.terrace}>
        <div className={s.banner}><h1>Ideas into actual things.</h1></div>
        <div className={s.screen}><ReelLoop /><button onClick={() => setReel(true)}>Watch the reel</button></div>
        <div className={s.board}><p>I direct AI, connect disciplines, and make things happen.</p><p className={s.now}>Now: {ROLE}</p><ul>{FLOORS.slice(1).map(f => <li key={f.id}><a href={`#${f.id}`}><b>{f.n}</b>{f.t}</a></li>)}</ul></div>
      </div>
    </section>

    <div className={s.block}>
      <section id="work" className={`${s.floor} ${s.f64}`}>
        <Unit w={WORK.keypals} sign="sKeypals" fit="3/2" awning="aPink"><Clip className={`${s.media} ${s.cat}`} src="/videos/keypals/hero.mp4" poster="/images/keypals/hero-poster.webp" once /></Unit>
        <Unit w={WORK.nhaminh} sign="sNha" fit="16/10" rail="wave"><img className={`${s.media} ${s.top}`} src="/images/nha-minh/12-hai-man-hinh.png" alt="Nhà Mình, parent app beside the family dashboard" loading="lazy" /></Unit>
      </section>

      <section id="f5" className={`${s.floor} ${s.f46}`}>
        <Unit w={WORK.messtar} sign="sMesstar" fit="10/9" rail="brick" className={s.mes}><img className={s.orb} src="/images/messtar/armillary.webp" alt="Golden armillary sphere from the Messtar artwork" loading="lazy" /><img className={s.phone} src="/images/messtar/chart.webp" alt="Natal chart screen in Messtar" loading="lazy" /></Unit>
        <Unit w={WORK.vitalite} sign="sVita" fit="16/9" awning="aBlack"><img className={`${s.media} ${s.trimmed}`} src="/images/vitalite/hero.webp" alt="Vitalité hoodie campaign, a model in sunglasses in a concrete hall" loading="lazy" /></Unit>
      </section>

      <section id="terra" className={`${s.floor} ${s.office}`}>
        <a data-in className={`${s.sign} ${s.sTerra}`} href={WORK.terra.href}><h2>terra</h2></a>
        <div className={s.glass}>
          <a className={s.long} data-door style={door("terra")} href={WORK.terra.href} aria-label="Inside the terra work"><img src="/images/terra-outsourcing-preview.webp" alt="terra outsourcing landing page" loading="lazy" /></a>
          <div className={s.figures}><p>{WORK.terra.line}</p><dl>{NUMBERS.map(x => <div key={x.t}><dd>{x.n.replace("→", "to").replace("×", "x")}</dd><dt>{x.t}</dt></div>)}</dl></div>
          <figure><svg viewBox="0 0 600 168" preserveAspectRatio="none" role="img" aria-label="Monthly organic clicks for terra, rising from Dec 2024 to Apr 2026"><path d={`${CHART} L600,168 L0,168 Z`} fill="#0b6b60" /><path d={CHART} fill="none" stroke="#f6d02f" strokeWidth="5" vectorEffect="non-scaling-stroke" /></svg><figcaption>{CHART_NOTE}</figcaption></figure>
        </div>
        <a className={s.plate} href={WORK.terra.href}>{WORK.terra.cta}</a>
      </section>

      <section id="f3" className={`${s.floor} ${s.f3}`}>
        <Unit w={WORK.ielts} sign="sIelts" fit="4/3" rail="wave"><img className={`${s.media} ${s.top}`} src="/images/ielts-preview.webp" alt="IELTS Studio screen" loading="lazy" /></Unit>
        <Unit w={WORK.uphub} sign="sUphub" fit="4/3" awning="aGreen"><img className={`${s.media} ${s.top}`} src="/images/uphub.webp" alt="UpHub website" loading="lazy" /></Unit>
        <Unit w={WORK.badminton} sign="sBad" fit="1920/1230" rail="brick"><img className={`${s.media} ${s.top}`} src="/images/badminton-preview.webp" alt="Badminton Club app with sample players" loading="lazy" /></Unit>
      </section>

      <section id="films" className={`${s.floor} ${s.cinema}`}>
        <div data-in className={s.marquee}><h2>Now showing: Aru Otoko</h2><p>{WORK.aru.line}</p></div>
        <div className={s.house}>
          <a id="bong" data-door="bong" style={door("bong")} className={s.poster} href={WORK.bong.href} aria-label="Explore the Bóng Vespera process"><img src="/images/vng-demo/final/ad-mockup-final.webp" width={1664} height={2496} alt="Bóng Vespera campaign poster" loading="lazy" /></a>
          <button id="aru" data-door="aru" className={s.film} style={door("aru")} onClick={() => setFilm({ yt: ARU_YT, title: "Aru Otoko" })} aria-label="Play Aru Otoko, 33 seconds"><img src="/images/aru-otoko/poster/poster-horizontal.webp" width={1376} height={768} alt="Aru Otoko, a man in a dark coat above a city at dusk" loading="lazy" /><span>Play the film</span></button>
          <a className={s.poster} data-to="aru" href={WORK.aru.href} aria-label="Behind the film"><img src="/images/aru-otoko/poster/poster-vertical.webp" width={768} height={1376} alt="Aru Otoko vertical poster" loading="lazy" /></a>
        </div>
        <div className={s.stubs}><a data-to="bong" href={WORK.bong.href}><b>{WORK.bong.name}</b>{WORK.bong.line}<u>{WORK.bong.cta}</u></a><a data-to="aru" href={WORK.aru.href}><b>{WORK.aru.name}</b><u>{WORK.aru.cta}</u></a></div>
        <div id="video" className={s.tvs}>{FILMS.map(f => <button key={f.yt} onClick={() => setFilm({ yt: f.yt, title: f.title })}><span className={s.tv}><img src={thumb(f.yt)} alt="" loading="lazy" /></span>{f.title}</button>)}</div>
        <a className={s.plate} href="/video">All films</a>
      </section>

      <section id="about" className={`${s.floor} ${s.homeFloor}`}>
        <Aircon className={s.acHome} />
        <div data-in className={s.doorway}><img src="/images/hero-portrait.webp" width={1100} height={1375} alt="Pham Ngoc Thanh, also known as Tatsuki" loading="lazy" /><span className={`${s.shutter} ${s.shL}`} aria-hidden="true" /><span className={`${s.shutter} ${s.shR}`} aria-hidden="true" /></div>
        <div className={s.paper}><h2>Hi, I’m Thanh. Call me Tatsuki.</h2>{ABOUT.map(t => <p key={t}>{t}</p>)}<dl>{FACTS.map(f => <div key={f.k}><dt>{f.k}</dt><dd>{f.v}</dd></div>)}</dl></div>
      </section>

      <footer id="contact" className={`${s.floor} ${s.ground}`}>
        <div className={s.shop}>
          <span className={s.roller} aria-hidden="true" />
          <div className={s.shopIn}><h2>Open. Come in.</h2><a className={s.mail} href={`mailto:${CONTACT.email}`}>Send an email</a></div>
        </div>
        <ul className={s.boxes}>{[{ t: CONTACT.email, href: `mailto:${CONTACT.email}` }, { t: CONTACT.phone, href: "tel:+84398812349" }, ...CONTACT.links].map(l => <li key={l.t}><a href={l.href} {...ext(l.href)}>{l.t}</a></li>)}</ul>
      </footer>
    </div>
    <div className={s.street} aria-hidden="true"><Kerb /></div>
    <VideoLightbox sources={reel ? REEL.full : null} poster={REEL.fullPoster} title="Tatsuki reel 2026" onClose={() => setReel(false)} />
    <VideoLightbox videoId={film?.yt ?? null} title={film?.title} onClose={() => setFilm(null)} />
    {lab && <LabSwitch on="b" />}
  </main></>;
}
