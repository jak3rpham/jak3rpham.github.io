"use client";
import { useEffect, useRef, useState } from "react";
import { SiteBar, SiteEnd, door } from "@/components/frame/Frame";
import { useSeen } from "@/components/lab/hooks";
import { WORK } from "@/lib/lab/content";
import s from "./Bong.module.css";

const ART = "/images/vng-demo";

const PLATES = [
  { file: "kf1-the-gate-at-dawn", title: "The Gate at Dawn", note: "The first try came out as a Japanese torii.", alt: "A weathered three-tiered gate under storm clouds, hills and fog beyond the arch" },
  { file: "kf2-the-wanderer-enters", title: "The Wanderer Enters", alt: "A figure in a teal robe and wide hat walks through a gate into thick fog" },
  { file: "kf3-path-of-guardians", title: "Path of Guardians", alt: "The wanderer far down a stone path lined with mossy seated statues" },
  { file: "kf4-the-kneeling-moment", title: "The Kneeling Moment", alt: "A gloved hand touches a stone face held in roots and moss, a red leaf below" },
  { file: "kf5-after-the-recognition", title: "After the Recognition", note: "The first two tries came out as demons.", alt: "The wanderer stands beside a fallen stone head, two statues and red lights in the fog" },
];

function Plate({ i }: { i: number }) {
  const p = PLATES[i];
  return <figure className={s[`p${i + 1}`]}>
    <span className={s.plate} data-in><img src={`${ART}/stills/${p.file}.webp`} alt={p.alt} width="1664" height="2496" loading="lazy" /></span>
    <figcaption><h3>{p.title}</h3>{p.note && <p>{p.note}</p>}</figcaption>
  </figure>;
}

function Clip({ file, label, children, className }: { file: string; label: string; children: string; className: string }) {
  const video = useRef<HTMLVideoElement>(null), held = useRef(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const save = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (save || matchMedia("(prefers-reduced-motion: reduce)").matches) held.current = true;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) v.pause();
      else if (!held.current) void v.play().catch(() => {});
    }, { threshold: .3 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  const toggle = () => {
    const v = video.current;
    if (!v) return;
    held.current = !v.paused;
    if (v.paused) void v.play().catch(() => {}); else v.pause();
  };
  return <figure className={className}>
    <span className={s.plate}><video ref={video} src={`${ART}/motion/${file}.mp4`} poster={`${ART}/motion/${file}.webp`} width="720" height="960" muted loop playsInline preload="none" aria-label={label} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} /></span>
    <figcaption className={s.clipText}>
      <p>{children}</p>
      <button type="button" className={s.btn} onClick={toggle} aria-label={`${playing ? "Pause" : "Play"}: ${label}`}>{playing ? "Pause" : "Play"}</button>
    </figcaption>
  </figure>;
}

export function Bong() {
  const root = useSeen<HTMLElement>();
  return <><SiteBar project={WORK.bong} />
    <main ref={root} id="content" tabIndex={-1} className={s.page}>
      <section className={s.hero}>
        <div className={s.title}>
          <h1><span>Bóng</span> <span>Vespera</span></h1>
          <p>A fictional mobile RPG ad campaign I made in six hours with four AI models.</p>
        </div>
        <span className={`${s.plate} ${s.poster}`} style={door("bong")}><img src={`${ART}/final/ad-mockup-final.webp`} alt="Bóng Vespera poster: a traveller in a wide hat faces a giant fallen statue in a misty green valley" width="1664" height="2496" fetchPriority="high" /></span>
      </section>

      <section id="story" className={s.story}>
        <div className={s.left}><Plate i={0} /><Plate i={2} /><Plate i={4} /></div>
        <div className={s.right}>
          <div className={s.tale}>
            <h2>The story</h2>
            <p>A wanderer enters a forgotten valley where the ruins whisper names, including the wanderer’s own.</p>
          </div>
          <Plate i={1} /><Plate i={3} />
        </div>
      </section>

      <section id="logo" className={s.logo}>
        <div className={s.tale}>
          <h2>The logo</h2>
          <p>Flux misspelled the name, so I made the logo in GPT Image.</p>
        </div>
        <div className={s.pair}>
          <figure><span className={s.plate}><img src={`${ART}/type/logo-flux.webp`} alt="Flux version of the logo, spelled BIÔNG VESPERA" width="369" height="556" loading="lazy" /></span><figcaption>Flux</figcaption></figure>
          <figure><span className={s.plate}><img src={`${ART}/type/logo-gpt.webp`} alt="GPT Image version of the logo, spelled BÓNG VESPERA" width="369" height="556" loading="lazy" /></span><figcaption>GPT Image</figcaption></figure>
        </div>
      </section>

      <section id="motion" className={s.motion}>
        <h2>Motion tests</h2>
        <Clip className={s.good} file="motion-kf3-to-kf5-seedance" label="Frames 3 and 5">Frames 3 and 5, animated in Seedance.</Clip>
        <Clip className={s.chain} file="motion-multiframes-experimental" label="All five frames">All five frames in one clip, with visible jumps between scenes.</Clip>
      </section>

      <section id="ideas" className={s.ideas}>
        <h2>Other ideas</h2>
        <article><h3>The Last Lantern</h3><p>A girl carries the last living flame through a fallen empire.</p></article>
        <article><h3>Heaven’s Edge</h3><p>A warrior climbs a thousand-step shrine to fight a god.</p></article>
      </section>
    </main>
    <SiteEnd project="bong" />
  </>;
}
