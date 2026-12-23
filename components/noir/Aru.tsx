"use client";
import { useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { MultiScrub, type ScrubLayer } from "@/components/MultiScrub";
import { VideoLightbox } from "@/components/VideoLightbox";
import { SiteBar, SiteEnd } from "@/components/frame/Frame";
import { useSeen } from "@/components/lab/hooks";
import { ASSET_S00, CUTS, LEARNINGS, POSTER, REELS_IG, REFERENCES, REFERENCE_CREDIT, SOURCE_BY_ID, TOOLING, YT } from "@/lib/aruData";
import { WORK } from "@/lib/lab/content";
import s from "./Aru.module.css";

const FRAMES = "/images/aru-otoko/frames", STILLS = "/images/aru-otoko/stills";
const FOCUS: Record<string, string> = { s00: "43%", s01: "50%", s02: "52%", s03: "48%", s04: "76%", s05: "66%", s06: "57%", s07: "57%", s08: "52%", s09: "69%", s10: "49%" };
const ROWS: [string, number][][] = [
  [["s00", 1.15], ["s01", 1]],
  [["s02", 1], ["s03", 1.15]],
  [["s04", 1], ["s05", 1.1], ["s06", 1]],
  [["s07", 1], ["s08", 1.3]],
  [["s09", 1.12], ["s10", 1]],
];
const LAYERS: ScrubLayer[] = [
  { dir: `${FRAMES}/s01`, count: 50, fallback: `${STILLS}/s01-back.webp`, alt: "Back view, walking away down a dusk street", minWidth: 768, wrapClass: `${s.step} ${s.stepBack}` },
  { dir: `${FRAMES}/s00`, count: ASSET_S00.frameCount, fallback: ASSET_S00.still, alt: "A man walking on wet asphalt under amber streetlight, seen from the knees down", wrapClass: `${s.step} ${s.stepMain}` },
  { dir: `${FRAMES}/s09`, count: 50, fallback: `${STILLS}/s09-profile.webp`, alt: "Side profile, tracked alongside the walk", minWidth: 768, wrapClass: `${s.step} ${s.stepSide}` },
  { dir: `${FRAMES}/s03`, count: 50, fallback: `${STILLS}/s03-crossing.webp`, alt: "Legs crossing a wet road as headlights approach", minWidth: 768, wrapClass: `${s.step} ${s.stepCross}` },
];
const FILM = { id: YT.hero!, title: "Aru Otoko, final music video", vertical: false };
const VERTICAL = { id: YT.vertical!, title: "Aru Otoko vertical cut", vertical: true };

const cutAt = (i: number, n: number) => (i === 0 ? s.cutR : i === n - 1 ? s.cutL : s.cutBoth);
const grow = (n: number) => ({ "--w": n }) as CSSProperties;
const TRIM: Record<string, number> = { s01: 1.06, s08: 1.34, s10: 1.06 };
const at = (id: string, x = FOCUS[id]): CSSProperties => ({ objectPosition: `${x} 50%`, scale: TRIM[id] });

function Panel({ cut = "", className = "", wipe = false, style, children }: { cut?: string; className?: string; wipe?: boolean; style?: CSSProperties; children?: ReactNode }) {
  return <span className={`${s.panel} ${cut} ${className}`} data-in={wipe || undefined} style={style}><span className={s.inner}>{children}</span></span>;
}

const RATIO = ["800/450", "800/335", "800/414"];
function Reference({ i }: { i: number }) {
  const r = REFERENCES[i];
  return <figure>
    <Panel wipe style={{ aspectRatio: RATIO[i] }}><img src={r.src} alt={`Style reference for ${r.label.toLowerCase()}`} loading="lazy" /></Panel>
    <figcaption><b>{r.label}</b> {r.note}</figcaption>
  </figure>;
}

function Shots() {
  const [id, setId] = useState("s00");
  const [playing, setPlaying] = useState(false);
  const viewer = useRef<HTMLDivElement>(null), play = useRef<HTMLButtonElement>(null);
  const shot = SOURCE_BY_ID[id];
  const pick = (next: string) => {
    setId(next); setPlaying(false);
    if (matchMedia("(max-width: 860px)").matches) viewer.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const stop = () => { setPlaying(false); requestAnimationFrame(() => play.current?.focus()); };
  return <section id="shots" className={s.shots}>
    <div className={s.head}>
      <h2><span>Eleven shots.</span> <span>Eight made the cut.</span></h2>
      <p>Frames in colour are in the final edit. The three in black and white were left out, and they turn to colour when you pick them.</p>
    </div>
    <div ref={viewer} className={s.viewer}>
      {playing && shot.youtube
        ? <div className={s.screen}>
            <span className={s.view}><iframe src={`https://www.youtube.com/embed/${shot.youtube}?autoplay=1&rel=0`} title={`${shot.title}, raw clip`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /></span>
            <button type="button" className={s.strike} autoFocus onClick={stop}>Back to the still</button>
          </div>
        : <button ref={play} type="button" className={s.screen} onClick={() => setPlaying(true)}>
            <span className={s.view}><img src={shot.still} alt={shot.content} style={{ scale: TRIM[id] }} width="1376" height="768" loading="lazy" /></span>
            <span className={s.strike}>Play the raw clip</span>
          </button>}
      <div className={s.about}>
        <h3 aria-live="polite">{shot.title}</h3>
        <p>{shot.content}</p>
        {shot.note && <p>{shot.note}</p>}
        <p className={s.small}>File name on the timeline: {shot.label}</p>
        <details>
          <summary>Read the two prompts</summary>
          <h4>Image</h4><p>{shot.imgPrompt || "The source follows the film’s shared character and visual direction."}</p>
          <h4>Motion</h4><p>{shot.motPrompt || "Motion was developed within the shared visual language of the film."}</p>
        </details>
      </div>
    </div>
    <div className={s.side}>
      <div className={s.sheet} role="group" aria-label="Choose a shot">{ROWS.map(row => <div key={row[0][0]} className={s.row} data-n={row.length}>{row.map(([key, w], i) => {
        const x = SOURCE_BY_ID[key];
        return <button key={key} type="button" className={s.pick} style={grow(w)} aria-pressed={key === id} aria-label={x.usedInEdit ? x.title : `${x.title}, left out of the edit`} onClick={() => pick(key)}>
          <Panel cut={cutAt(i, row.length)}>
            <img src={x.still} alt="" style={at(key)} loading="lazy" />
            {!x.usedInEdit && <img className={s.print} src={`/images/lab/noir/aru-${key}.webp`} alt="" style={at(key)} loading="lazy" />}
          </Panel>
        </button>;
      })}</div>)}</div>
      <div className={s.aside}><h3>Let the edit reject good-looking footage</h3><p>A visually strong source clip can still weaken the sequence. Unused explorations remain available here because they show the selection process.</p></div>
    </div>
  </section>;
}

function Edit() {
  const [on, setOn] = useState(0);
  const cut = CUTS[on];
  return <section id="pipeline" className={s.edit}>
    <div className={s.head}>
      <h2>The rhythm was a human decision.</h2>
      <p>Every clip came back the same length. The pace was made in CapCut, with speed ramps and beat-aware cuts. The narrower the panel, the faster it plays.</p>
    </div>
    <span className={`${s.sfx} ${s.snip}`} lang="ja" aria-hidden="true">チョキ</span>
    <div className={s.scroller}><div className={s.timeline} role="group" aria-label="The cuts, in order">{CUTS.map((c, i) => <button key={c.index} type="button" className={s.cut} style={grow(1 / c.speed)} aria-pressed={i === on} aria-label={`${c.speed}×, ${c.label}`} onClick={() => setOn(i)}>
      <Panel cut={cutAt(i, CUTS.length)}>{c.construct ? <span className={s.dots} /> : <img src={SOURCE_BY_ID[c.source].still} alt="" style={at(c.source, i === 0 ? "82%" : i === 10 ? "18%" : undefined)} loading="lazy" />}</Panel>
      <b>{c.speed}×</b>
    </button>)}</div></div>
    <div className={s.under}>
      <div className={s.now}>
        <Panel className={s.frame}>{cut.construct ? <span className={s.dots} /> : <img src={SOURCE_BY_ID[cut.source].still} alt={SOURCE_BY_ID[cut.source].content} style={{ scale: TRIM[cut.source] }} width="1376" height="768" />}</Panel>
        <div className={s.caption} aria-live="polite"><h3>{cut.label} at {cut.speed}×</h3><p>{cut.note}</p></div>
      </div>
      <div className={s.aside}>
        <h3>Motion needs editorial judgement</h3>
        <p>The model returned fixed-length clips. Timing, emphasis and the relation to the music came from the cut, rather than the generation duration.</p>
        <p className={s.small}>Sequence and speed multipliers reconstructed from the edit. Panel widths do not represent exact durations.</p>
      </div>
    </div>
  </section>;
}

function Vertical({ onPlay }: { onPlay: (e: MouseEvent<HTMLElement>) => void }) {
  const [reel, setReel] = useState(false);
  return <section id="vertical" className={s.vertical}>
    <button type="button" className={`${s.screen} ${s.tall}`} onClick={onPlay}>
      <span className={s.view}><img src={POSTER.vertical} alt="Aru Otoko vertical poster, the man standing on a ledge above a long avenue" width="768" height="1376" loading="lazy" /></span>
      <span className={s.strike}>Play the vertical cut</span>
    </button>
    <div className={s.reframed}>
      <h2>The vertical cut.</h2>
      <p>The same film cut again at 9:16, and a short reel that explains the process behind it.</p>
    </div>
    <div className={s.reel}>
      {reel
        ? <div className={s.screen}><span className={s.view}><iframe src={`${REELS_IG.permalink}embed/`} title="Aru Otoko process reel" allowFullScreen /></span></div>
        : <button type="button" className={s.screen} onClick={() => setReel(true)}><span className={s.view}><img src={TOOLING.screenshot} alt="" loading="lazy" /></span><span className={s.strike}>Load the process reel</span></button>}
      <a className={s.go} href={REELS_IG.permalink} target="_blank" rel="noreferrer">Open it on Instagram</a>
    </div>
  </section>;
}

export function Aru() {
  const root = useSeen<HTMLElement>();
  const [film, setFilm] = useState<typeof FILM | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const open = (next: typeof FILM) => (e: MouseEvent<HTMLElement>) => { opener.current = e.currentTarget; setFilm(next); };
  const close = () => { setFilm(null); opener.current?.focus({ preventScroll: true }); };
  return <><SiteBar project={WORK.aru} />
    <main ref={root} id="content" tabIndex={-1} className={s.page}>
      <section id="film" className={s.hero}>
        <Panel cut={s.cutR} className={s.poster} style={{ viewTransitionName: "door-aru" }}><img src={POSTER.horizontal} alt="A man in a dark coat looks out over a city lit amber at dusk" width="1376" height="768" fetchPriority="high" /></Panel>
        <span className={s.kanji} lang="ja">ある男</span>
        <div className={`${s.caption} ${s.title}`}>
          <h1>Aru Otoko</h1>
          <p>A 33-second AI music video about a man caught in the pace of the city, directed and edited solo.</p>
          <button type="button" className={s.btn} onClick={open(FILM)}>Play the film</button>
        </div>
      </section>

      <section className={s.rush}>
        <h2>The city rushes. He stays still.</h2>
        <div className={s.spread}>
          {["s06", "s10", "s01"].map((id, i) => <Panel key={id} wipe cut={i ? s.cutBoth : s.cutR}><img src={SOURCE_BY_ID[id].still} alt={SOURCE_BY_ID[id].content} style={at(id)} loading="lazy" /></Panel>)}
          <Panel cut={s.cutL} className={s.still}><img src={SOURCE_BY_ID.s04.still} alt="He stops under a streetlight on a quiet stretch of pavement" loading="lazy" /></Panel>
          <span className={`${s.sfx} ${s.roar}`} lang="ja" aria-hidden="true">ゴォォ</span>
          <span className={`${s.sfx} ${s.hush}`} lang="ja" aria-hidden="true">シーン</span>
        </div>
        <p className={s.caption}>Made in 2026, the film runs 33 seconds at 136 beats per minute. Eight of the 11 generated clips made the cut, each 5.04 seconds long.</p>
      </section>

      <section id="walk" className={s.walk}>
        <div className={s.head}><h2>Scroll, and he walks.</h2><p>Set the pace. Let the city move around him.</p></div>
        <div className={s.stage}>
          <MultiScrub layers={LAYERS} heightVh={200} heightVhMobile={150} className={s.scrub} />
          <div className={s.rail} aria-hidden="true"><span><span className={`${s.sfx} ${s.steps}`} lang="ja">コツコツ</span></span></div>
        </div>
      </section>

      <Shots />
      <Edit />

      <section id="world" className={s.world}>
        <a className={s.canvas} href={TOOLING.screenshot} target="_blank" rel="noreferrer">
          <Panel><img src={TOOLING.screenshot} alt="The production canvas, prompts, reference photos and clips wired together by hand" width="2000" height="2000" loading="lazy" /></Panel>
          <span className={s.go}>Open the full production canvas</span>
        </a>
        <div className={s.rules}>
          <h2>Keeping every shot in one world.</h2>
          <h3>Visual language</h3><p>Comic shading, ink, halftone texture and a restrained warm palette define the world.</p>
          <h3>Character continuity</h3><p>A fixed wardrobe and repeated character direction hold the protagonist across shots.</p>
          <h3>Motion</h3><p>Nano Banana 2 image direction feeds Seedance motion exploration. Editing turned the separate clips into a progression with intention.</p>
        </div>
        <div className={s.refs}>
          <div><Reference i={0} />
            <div className={s.aside}><h3>Direct the world before the shot</h3><p>A shared palette, texture and character definition gave the generations something consistent to return to.</p></div>
            <p className={`${s.small} ${s.credit}`}>{REFERENCE_CREDIT}</p>
          </div>
          <div><Reference i={1} /><Reference i={2} /></div>
        </div>
      </section>

      <Vertical onPlay={open(VERTICAL)} />

      <section id="learnings" className={s.learned}>
        <Panel wipe className={s.face}><img src={SOURCE_BY_ID.s09.still} alt="The man in profile, looking ahead, city lights soft behind him" loading="lazy" /></Panel>
        <h2 className={s.caption}>What stayed with me.</h2>
        <div className={s.notes}>{LEARNINGS.map(l => <article key={l.title}><h3>{l.title}</h3><p>{l.body}</p></article>)}</div>
      </section>
    </main>
    <SiteEnd project="aru" />
    <VideoLightbox videoId={film?.id ?? null} title={film?.title} vertical={film?.vertical} onClose={close} />
  </>;
}
