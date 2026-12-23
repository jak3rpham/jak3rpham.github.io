"use client";
import { useRef, useState, type CSSProperties } from "react";
import { SiteBar, SiteEnd, door } from "@/components/frame/Frame";
import { WebGLLogo3D } from "@/components/WebGLLogo3D";
import { CHART, NUMBERS, WORK } from "@/lib/lab/content";
import { Loose } from "./Loose";
import s from "./Terra.module.css";

const IMG = "/images/terra-desk", POST = "/images/terra-social", SITE = "https://terra-plat.vn";
const SHEETS = [
  { id: "outsourcing", name: "HR outsourcing", w: 1300, h: 6289, url: `${SITE}/en/hr-outsourcing-services-in-vietnam` },
  { id: "hrsystem", name: "HR System", w: 1300, h: 3810, url: `${SITE}/en/terra-hr-system` },
  { id: "compliance", name: "HR compliance", w: 1200, h: 2108, url: `${SITE}/en/hr-compliance-consulting-vietnam` },
  { id: "customers", name: "Customer stories", w: 1300, h: 1958, url: `${SITE}/vi/cau-chuyen-khach-hang` },
];
type Sheet = (typeof SHEETS)[number];
const POSTS = [
  { file: "05-service-explainer-si-expat", w: 800, h: 800, alt: "Infographic about one-time social insurance claims for expatriates leaving Vietnam" },
  { file: "02-law-update-econtract-vi", w: 800, h: 450, alt: "Vietnamese infographic about electronic labour contracts from 1 July 2026" },
  { file: "04-seasonal-womens-day", w: 800, h: 1066, alt: "Sign on an easel for International Women's Day, surrounded by daisies" },
  { file: "03-culture-appreciation-party", w: 800, h: 450, alt: "Printed table card for the Employee Appreciation Party" },
  { file: "07-event-recap-terra-say-hi", w: 800, h: 450, alt: "Fruit cups and a sign at the terra say hi event" },
];
const FILMS = [
  { yt: "H90Xh4iIL3E", title: "Labor Report Course" },
  { yt: "xfQZ9phraEs", title: "Hướng dẫn nộp Báo cáo lao động" },
  { yt: "tUT2GXCuA8w", title: "CS Support with System" },
];
const REELS = ["KOyE_1iteRg", "YhC8UyHONow", "pufHm0nSpUM", "DqDP5OgD_mA", "thjQFT3E0gY", "08Gda8NMtwU", "eyQwwz9DEt8", "mGuokmBQNRQ", "K89Ty9_t6q0", "sjlbdZN1WWE"];
const TOOLS = [
  { name: "Page publisher", text: "Turns an HTML layout into a live WordPress page." },
  { name: "Weekly report", text: "Search Console, GA4 and PageSpeed in one dashboard." },
  { name: "Whitepaper form", text: "Sends the PDF to the reader and the lead to the CRM." },
];
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function Printout({ sheet, className, style, first, open }: { sheet: Sheet; className: string; style?: CSSProperties; first?: boolean; open: (x: Sheet) => void }) {
  return <Loose className={`${s.paper} ${s.printout} ${className}`}>
    <button type="button" onClick={() => open(sheet)} aria-label={`Read the ${sheet.name} page`}>
      <img src={`${IMG}/${sheet.id}.webp`} alt={`${sheet.name} page on terra-plat.vn`} width={sheet.w} height={sheet.h} style={style} draggable={false} {...(first ? { fetchPriority: "high" as const } : { loading: "lazy" as const })} />
    </button>
    <p>{sheet.name}</p>
  </Loose>;
}

const Lines = ({ widths }: { widths: number[] }) => <>{widths.map((w, i) => <i key={i} style={{ width: `${w}%` }} />)}</>;

function Publisher() {
  const doc = useRef<HTMLDivElement>(null), page = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(0);
  const publish = () => {
    setDone(n => n + 1);
    if (still()) return;
    const move = { duration: 620, easing: "cubic-bezier(.77,0,.175,1)" };
    doc.current?.animate([{ transform: "none" }, { transform: "translateX(112%)" }], move);
    page.current?.animate([{ transform: "translateX(-112%)" }, { transform: "none" }], { ...move, delay: 420, fill: "backwards", easing: "cubic-bezier(.23,1,.32,1)" });
  };
  return <div className={s.machine} data-done={done > 0 || undefined}>
    <div className={s.feed} aria-hidden="true">
      <div className={`${s.word} ${s.under}`}><b /><Lines widths={[94, 88, 97, 60, 0, 96, 91, 99, 84, 55, 0, 93, 87, 71]} /></div>
      <div ref={doc} className={s.word}><b /><Lines widths={[96, 90, 98, 72, 0, 94, 99, 86, 91, 48, 0, 97, 88, 64]} /></div>
    </div>
    <div className={s.slot}><button type="button" onClick={publish}>Publish</button></div>
    <div className={s.out} aria-hidden="true">
      <div ref={page} className={s.article}>
        <header><TerraMark /><span /><span /><span /></header>
        <div className={s.cover}><b /><b /></div>
        <div className={s.columns}><div><Lines widths={[98, 92, 96, 70, 0, 95, 88, 97, 52]} /></div><dl><Lines widths={[100, 100, 100, 100, 100]} /></dl></div>
      </div>
    </div>
    <span className={s.sr} role="status">{done ? "Article published" : ""}</span>
  </div>;
}

const TerraMark = () => <svg viewBox="50 40 180 130" aria-hidden="true"><path d="M58 162c42-14 122-14 164 0" stroke="#14796c" strokeWidth="11" strokeLinecap="round" fill="none" /><path d="M70 101v32M105 57v82M140 75v64M175 80v52M210 101v32" stroke="#14796c" strokeWidth="15" strokeLinecap="round" /></svg>;

function Player({ yt, title, poster, tall }: { yt: string; title: string; poster: string; tall?: boolean }) {
  const [on, setOn] = useState(false);
  return <div className={tall ? s.tall : s.wide}>{on
    ? <iframe src={`https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0&playsinline=1`} title={title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
    : <button type="button" onClick={() => setOn(true)} aria-label={`Play ${title}`}><img src={poster} alt="" width={tall ? 540 : 1280} height={tall ? 960 : 720} loading="lazy" draggable={false} /><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" /><path d="M19 14.5v19L34.5 24z" /></svg></button>}</div>;
}

function Reels() {
  const [at, setAt] = useState(0);
  return <div className={s.reels}>
    <div className={s.phone}><Player key={at} tall yt={REELS[at]} title={`reel ${at + 1}`} poster={`${IMG}/reel-${at + 1}.webp`} /></div>
    <div className={s.pick}>
      <h3>Reels</h3>
      <div role="group" aria-label="Choose a reel">{REELS.map((id, i) => <button key={id} type="button" aria-pressed={i === at} aria-label={`Reel ${i + 1}`} onClick={() => setAt(i)}><img src={`${IMG}/reel-${i + 1}.webp`} alt="" width="540" height="960" loading="lazy" /></button>)}</div>
    </div>
  </div>;
}

export function Terra() {
  const box = useRef<HTMLDialogElement>(null);
  const [sheet, setSheet] = useState<Sheet>(SHEETS[0]);
  const open = (x: Sheet) => { setSheet(x); box.current?.showModal(); box.current?.scrollTo(0, 0); };
  const [outsourcing, hrsystem, compliance, customers] = SHEETS;
  return <><SiteBar project={WORK.terra} />
    <main id="content" tabIndex={-1} className={s.desk}>
      <section id="pages" className={s.top}>
        <div className={s.hero}>
          <div className={s.weight}><WebGLLogo3D className="h-full w-full" /></div>
          <h1>terra</h1>
          <p className={s.lead}>Marketing for an HR and payroll company in Vietnam, in a team of three.</p>
          <p>Digital Marketing Executive, Sep 2024 to Jun 2026</p>
          <a className={s.btn} href={SITE} target="_blank" rel="noreferrer">Visit terra-plat.vn</a>
        </div>
        <Printout sheet={outsourcing} className={s.p1} style={door("terra")} first open={open} />
        <div className={s.pagesCopy}><h2>Web pages</h2><p>I did the keywords, copy, layout and build.</p></div>
        <Printout sheet={hrsystem} className={s.p2} open={open} />
        <div className={s.pair}>
          <Printout sheet={compliance} className={s.p3} open={open} />
          <Printout sheet={customers} className={s.p4} open={open} />
        </div>
      </section>

      <section id="tools" className={s.tools}>
        <h2>Tools I built for the team</h2>
        <div className={s.publisher}>
          <Publisher />
          <h3>Article publisher</h3>
          <p>Puts a Word file on the website in one click. It used to take about an hour.</p>
        </div>
        <Loose className={`${s.paper} ${s.list}`}>
          {TOOLS.map(t => <div key={t.name}><h3>{t.name}</h3><p>{t.text}</p></div>)}
          <p>I also set up ads and email flows.</p>
        </Loose>
      </section>

      <section id="results" className={s.results}>
        <div className={s.graph}>
          <h2>Search traffic</h2>
          <svg viewBox="-8 0 616 172" role="img" aria-label="Monthly clicks from December 2024 to April 2026: a slow first half of 2025, high points in September 2025, January 2026 and March 2026, then a drop in April">
            <path className={s.axis} d="M-8 168H608" /><path className={s.pen} d={CHART} /><ellipse className={s.ring} cx="562.5" cy="13" rx="15" ry="10" />
          </svg>
          <p>Monthly clicks from Google, Dec 2024 to Apr 2026</p>
          <p className={s.peak}>Peak in March 2026: 2,137 clicks a day, up from 175. Traffic dropped in April.</p>
        </div>
        <Loose className={s.tape}><dl>{NUMBERS.map(x => <div key={x.t}><dd>{x.n.replace("→", "to")}</dd><dt>{x.t}</dt></div>)}</dl></Loose>
      </section>

      <section id="social" className={s.social}>
        <div className={s.socialCopy}><h2>Social posts and events</h2><p>I designed the visuals. Our Content Strategist planned the channel.</p></div>
        <div className={s.prints}>{POSTS.map((p, i) => <Loose key={p.file} className={`${s.paper} ${s.print} ${s[`s${i + 1}`]}`}><img src={`${POST}/${p.file}.webp`} alt={p.alt} width={p.w} height={p.h} loading="lazy" draggable={false} /></Loose>)}</div>
      </section>

      <section id="films" className={s.films}>
        <h2>Videos I edited</h2>
        <div className={s.filmDesk}>
          {FILMS.map((f, i) => <figure key={f.yt} className={s[`f${i + 1}`]}><Player yt={f.yt} title={f.title} poster={`${IMG}/film-${i + 1}.webp`} /><figcaption lang={i === 1 ? "vi" : undefined}>{f.title}</figcaption></figure>)}
          <Reels />
        </div>
      </section>
    </main>
    <SiteEnd project="terra" />
    <dialog ref={box} className={s.reader} aria-label={`${sheet.name} page`} onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <div className={s.readerBar}><a href={sheet.url} target="_blank" rel="noreferrer">Open the live page</a><button type="button" onClick={() => box.current?.close()}>Close</button></div>
      <img src={`${IMG}/${sheet.id}.webp`} alt={`${sheet.name} page on terra-plat.vn`} width={sheet.w} height={sheet.h} />
    </dialog></>;
}
