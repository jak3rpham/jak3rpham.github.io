"use client";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { SiteBar, SiteEnd, door } from "@/components/frame/Frame";
import { VideoLightbox } from "@/components/VideoLightbox";
import { WORK } from "@/lib/lab/content";
import s from "./NhaMinh.module.css";

const IMG = "/images/nha-minh", VID = "/videos/nha-minh";
const APP = "https://ai-riser-namdosan-fa737.web.app", CODE = "https://github.com/jak3rpham/ai-riser-namdosan";
const SYNC = "01_Dual_Screen_Realtime_Sync_RealUI_1080p";

type Box = [x: number, y: number, w: number, h: number];
const PHONE: Box = [349, 295, 341, 680], DASH: Box = [712, 214, 878, 854], CABINET: Box = [789, 295, 341, 680];
const SCAN: Box = [330, 330, 1260, 430], SCAN_TIGHT: Box = [620, 340, 680, 400], CALL: Box = [330, 310, 1260, 460], CALL_TIGHT: Box = [690, 310, 540, 460];
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function Screen({ clip, poster, box, tight = box, video, label }: { clip: string; poster: string; box: Box; tight?: Box; video: Ref<HTMLVideoElement>; label: string }) {
  const vars = Object.fromEntries(["x", "y", "w", "h"].flatMap((k, i) => [[`--${k}`, box[i]], [`--t${k}`, tight[i]]])) as CSSProperties;
  return <span className={s.crop} style={vars}>
    <video ref={video} src={`${VID}/${clip}.mp4`} poster={`${IMG}/${poster}.webp`} muted playsInline preload="metadata" tabIndex={-1} aria-label={label} />
  </span>;
}

/** Plays once when it comes into view, or rests on its last frame. A click plays it again. */
function Clip({ clip, poster, box, tight, label }: { clip: string; poster: string; box: Box; tight?: Box; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (calm() || (tight && matchMedia("(max-width: 860px)").matches)) {
      const end = () => { v.currentTime = Math.max(0, v.duration - .1); };
      if (v.readyState) end(); else v.addEventListener("loadedmetadata", end, { once: true });
      return () => v.removeEventListener("loadedmetadata", end);
    }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !v.ended) void v.play().catch(() => {}); else v.pause(); }, { threshold: .5 });
    io.observe(v.parentElement!);
    return () => io.disconnect();
  }, [tight]);
  return <button type="button" className={s.replay} aria-label={`Play again: ${label}`} onClick={() => { const v = ref.current; if (v) { v.currentTime = 0; void v.play().catch(() => {}); } }}>
    <Screen clip={clip} poster={poster} box={box} tight={tight} video={ref} label={label} />
  </button>;
}

function Window({ label, kind, children, className = "" }: { label?: string; kind: "wood" | "cage"; children: ReactNode; className?: string }) {
  return <figure className={`${s.window} ${s[kind]} ${className}`}>
    <div className={s.frame}>{children}</div>
    {label && <figcaption>{label}</figcaption>}
  </figure>;
}

function CheckIn() {
  const phone = useRef<HTMLVideoElement>(null), dash = useRef<HTMLVideoElement>(null), news = useRef<HTMLParagraphElement>(null);
  const [taken, setTaken] = useState(false);
  const [run, setRun] = useState(0);
  const take = () => {
    const still = calm();
    [phone.current, dash.current].forEach(v => { if (v) { v.currentTime = still ? 3.8 : 1.25; if (!still) void v.play().catch(() => {}); } });
    setTaken(true); setRun(n => n + 1);
    setTimeout(() => news.current?.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" }), still ? 0 : 450);
  };
  return <section id="checkin" className={s.row} data-taken={taken || undefined}>
    <div className={s.left}>
      <Window kind="wood" className={s.dad}>
        <div className={s.phone}>
          <Screen clip={SYNC} poster="clip-01-first" box={PHONE} video={phone} label="The parents’ app, with a lunchtime dose waiting" />
          <button type="button" className={s.take} lang="vi" onClick={take}>Đã uống rồi</button>
        </div>
      </Window>
    </div>
    <svg className={s.wire} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 52C30 74 70 70 100 40" /><path d="M0 60C34 84 72 78 100 47" />
      {run > 0 && <path key={run} className={s.pulse} d="M0 52C30 74 70 70 100 40" />}
    </svg>
    <div className={s.right}>
      <Window kind="cage" className={s.daughter}>
        <Screen clip={SYNC} poster="clip-01-first" box={DASH} video={dash} label="The children’s dashboard" />
      </Window>
      <p ref={news} className={s.news} role="status">{taken && <span>Dad took his pill.</span>}</p>
    </div>
  </section>;
}

export function NhaMinh() {
  const [film, setFilm] = useState(false);
  const wide = (name: string, w: number, h: number, alt: string) => <img src={`${IMG}/${name}.webp`} width={w} height={h} alt={alt} loading="lazy" />;
  return <><SiteBar project={WORK.nhaminh} />
    <main id="content" tabIndex={-1} className={s.page}>
      <section id="hero" className={`${s.row} ${s.hero}`}>
        <div className={s.sky}>
          <h1 className={s.sign} lang="vi">Nhà Mình</h1>
          <p>A family app for keeping track of parents’ medicine.</p>
          <p>I designed it and built it with AI for AI Riser Vietnam 2026.</p>
          <div className={s.actions}>
            <button type="button" onClick={() => setFilm(true)}>Watch the film</button>
            <a href={APP} target="_blank" rel="noreferrer">Open the app</a>
            <a href={CODE} target="_blank" rel="noreferrer">Source code</a>
          </div>
          <div className={s.roof} aria-hidden="true" />
        </div>
        <div className={s.right}>
          <Window kind="cage"><img style={door("nhaminh") as CSSProperties} src={`${IMG}/two-screens.webp`} width="1680" height="1050" alt="The parents’ app on a phone beside the children’s dashboard" fetchPriority="high" /></Window>
        </div>
      </section>

      <CheckIn />

      <section id="apps" className={s.row}>
        <div className={s.left}>
          <h2>Parents’ app</h2>
          <Window kind="wood" label="Today’s pills and medicine cabinet">
            <div className={s.pair}>
              <div className={s.phone}>{wide("parent-today", 780, 1688, "Today screen with one Amlodipine tablet and a large button")}</div>
              <div className={s.phone}><Clip clip="02_App_BaMe_Lich_Uong_Va_Tu_Thuoc_RealUI_1080p" poster="clip-02-first" box={CABINET} label="from today’s pills to the medicine cabinet" /></div>
            </div>
          </Window>
          <Window kind="wood" label="Cháu Bi, the voice assistant">
            <div className={s.phone}>{wide("parent-chau-bi", 780, 1688, "Chat with Cháu Bi and a button for speaking")}</div>
          </Window>
          <div className={s.board}>
            <h2>Health limits</h2>
            <p>The app does not diagnose or change a prescription.</p>
            <p>Scanned prescriptions need to be checked by a person.</p>
            <p>This is a demo, and a pharmacist has not reviewed the drug data.</p>
          </div>
        </div>
        <div className={s.gap} aria-hidden="true" />
        <div className={s.right}>
          <h2>Children’s app</h2>
          <Window kind="cage" label="Prescription scan"><Clip clip="08_Dashboard_Con_Gemini_Vision_OCR_RealUI_1080p" poster="clip-08-first" box={SCAN} tight={SCAN_TIGHT} label="opening the prescription scan" /></Window>
          <Window kind="cage" label="Family profiles">{wide("clip-06-profiles", 1260, 400, "Profile of Ba Mười, with a switch to Mẹ Lan")}</Window>
          <Window kind="cage" label="Medicine and food warnings"><picture><source media="(max-width: 860px)" srcSet={`${IMG}/clip-05-warnings-tight.webp`} width="700" height="420" />{wide("clip-05-warnings", 1260, 420, "Warnings to avoid grapefruit with Amlodipine and Atorvastatin")}</picture></Window>
          <Window kind="cage" label="Google Calendar and Tasks">{wide("clip-07-google", 1260, 578, "A hospital appointment, the day’s schedule and a checklist")}</Window>
          <Window kind="cage" label="Calling Dad"><Clip clip="04_Dashboard_Con_InApp_Voice_Call_RealUI_1080p" poster="clip-04-first" box={CALL} tight={CALL_TIGHT} label="opening the call options" /></Window>
        </div>
      </section>

      <section id="film" className={s.street}>
        <button type="button" className={s.sheet} onClick={() => setFilm(true)} aria-label="Play the demo film, 1 minute 57">
          <img src={`${IMG}/film-poster.webp`} width="1280" height="720" alt="Pills, a glass of water and a phone on a table at night" loading="lazy" />
        </button>
        <div><h2>Demo film</h2><p>1:57, made with AI video</p></div>
      </section>
      <VideoLightbox videoId={film ? "5CNx1tlCGSM" : null} title="Nhà Mình demo film" onClose={() => setFilm(false)} />
    </main>
    <SiteEnd project="nhaminh" /></>;
}
