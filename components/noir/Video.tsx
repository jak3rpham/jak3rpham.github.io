"use client";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { SiteBar, SiteEnd } from "@/components/frame/Frame";
import { REEL } from "@/lib/reel";
import { VIDEO } from "@/lib/lab/content";
import { GROUPS, REEL_CLIP, type Clip } from "./videoClips";
import s from "./Video.module.css";

const SLATS = Array.from({ length: 11 }, (_, i) => i);

function Strip({ clip, on, onPick }: { clip: Clip; on: boolean; onPick: (clip: Clip, el: HTMLElement) => void }) {
  return <button type="button" className={s.strip} aria-pressed={on} data-clip={clip.id} style={{ "--n": clip.frames, "--r": clip.ratio } as CSSProperties} onClick={e => onPick(clip, e.currentTarget)}>
    <span className={s.film}>
      <span className={s.frames}>{Array.from({ length: clip.frames }, (_, i) => <img key={i} src={`/images/video/${clip.id}-${i + 1}.webp`} alt="" width={clip.ratio > 1 ? 480 : 240} height={Math.round((clip.ratio > 1 ? 480 : 240) / clip.ratio)} loading="lazy" />)}</span>
      {clip.top && <svg className={s.pencil} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M58 3C24 1 2 14 2 49c0 38 26 49 53 48 30-1 43-17 43-49C98 17 77 5 38 7" /></svg>}
    </span>
    <span className={s.label}><b>{clip.title}</b> <span>{clip.time}</span></span>
  </button>;
}

export function Video() {
  const [clip, setClip] = useState(REEL_CLIP);
  const [playing, setPlaying] = useState(false);
  const [plain, setPlain] = useState(false);
  const film = useRef<HTMLVideoElement>(null);
  const held = useRef<{ el: HTMLElement; top: number } | null>(null);
  const reel = clip.id === REEL_CLIP.id;
  const tall = clip.ratio < 1;

  // iPhones only allow sound when play() runs inside the tap itself.
  const start = (next: Clip) => {
    flushSync(() => { setClip(next); setPlaying(true); });
    void film.current?.play().catch(() => {});
  };
  const pick = (next: Clip, el: HTMLElement) => {
    held.current = { el, top: el.getBoundingClientRect().top };
    start(next);
  };
  // On a phone the screen sits above the list, so a taller film would push the list down.
  useLayoutEffect(() => {
    const h = held.current;
    held.current = null;
    if (h) scrollBy({ top: h.el.getBoundingClientRect().top - h.top, behavior: "instant" });
  }, [clip]);

  return <><SiteBar project={VIDEO} />
    <main id="content" tabIndex={-1} className={s.page}>
      <div className={s.booth} data-tall={tall || undefined}>
        <div className={s.head}>
          <h1>Films</h1>
          <p>These are the videos I&apos;ve worked on, mostly as the editor.</p>
        </div>
        <div className={s.player}>
          <div className={s.stage}>
            <div className={s.screen}>
              {!playing
                ? <button type="button" className={s.start} onClick={() => start(clip)}><img src={REEL.playerPoster} srcSet={`/images/home/reel-full-1080.webp 1080w, ${REEL.playerPoster} 1500w`} sizes="(max-width: 767px) 100vw, 760px" alt="Strips of film from the reel, with a card that reads Two-time Top 1 TVC" width="1500" height="844" fetchPriority="high" /><span>Watch the reel</span></button>
                : reel
                  ? <video key={plain ? "h264" : "av1"} ref={film} poster={REEL.playerPoster} title="Reel 2026" controls autoPlay playsInline onError={() => setPlain(true)}>{(plain ? REEL.full.slice(1) : REEL.full).map(v => <source key={v.src} src={v.src} type={v.type} />)}</video>
                  : <iframe key={clip.id} src={`https://www.youtube.com/embed/${clip.yt ?? clip.id}?autoplay=1&rel=0&playsinline=1`} title={clip.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />}
              {playing && <span key={`blinds-${clip.id}`} className={s.blinds} aria-hidden="true">{SLATS.map(i => <i key={i} />)}</span>}
            </div>
          </div>
          <div className={s.caption} aria-live="polite">
            <strong>{clip.title}</strong>
            {clip.note && <p>{clip.note}</p>}
            {clip.link && <a href={clip.link.href}>{clip.link.text}</a>}
          </div>
        </div>
      </div>

      <div className={s.sheet}>
        <div className={s.strips}><Strip clip={REEL_CLIP} on={reel} onPick={pick} /></div>
        {GROUPS.map(g => <section key={g.name}>
          <h2>{g.name}</h2>
          <div className={`${s.strips} ${g.name === "Shorts" ? s.shorts : ""}`}>{g.clips.map(c => <Strip key={c.id} clip={c} on={c.id === clip.id} onPick={pick} />)}</div>
        </section>)}
      </div>
    </main>
    <SiteEnd project="video" />
  </>;
}
