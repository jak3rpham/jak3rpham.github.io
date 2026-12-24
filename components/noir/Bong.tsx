"use client";
import { SiteBar, SiteEnd, door } from "@/components/frame/Frame";
import { useSeen } from "@/components/lab/hooks";
import { WORK } from "@/lib/lab/content";
import { ART, Caption, FRAMES, Layer, Leaves, Mist, OpenButton, POSTER, WholePicture, useOn } from "./valley/art";
import { Clip } from "./valley/Clip";
import { Names } from "./valley/Names";
import { Walk } from "./valley/Walk";
import s from "./Bong.module.css";

type Ring = [number, number, number, number];
type Try = { src: string; w: number; h: number; alt: string; text: string; rings?: Ring[] };

const LOGOS: Try[] = [
  { src: "type/logo-flux", w: 369, h: 556, alt: "Flux version of the logo, spelled BIÔNG VESPERA", text: "Flux", rings: [[160, 233, 44, 34]] },
  { src: "type/logo-gpt", w: 369, h: 556, alt: "GPT Image version of the logo, spelled BÓNG VESPERA", text: "GPT Image" },
];
const TAGLINES: Try[] = [
  { src: "valley/try-flux-tagline", w: 368, h: 413, alt: "Flux version of the tagline, spelled SỖNG MÂ KHÂNG QUÁN", text: "The tagline, by Flux", rings: [[133, 172, 92, 38], [270, 174, 54, 36], [189, 300, 122, 36], [186, 372, 98, 34]] },
  { src: "valley/try-gpt-tagline", w: 384, h: 413, alt: "GPT Image version of the tagline, spelled SƯƠNG MÙ KHÔNG QUÊN", text: "The tagline, by GPT Image" },
];
const LAYERS: Try[] = [
  { src: "valley/try-art", w: 368, h: 555, alt: "The poster picture without any lettering", text: "The poster before the logo" },
  { src: "valley/try-overlay", w: 368, h: 553, alt: "A dark teal gradient with an orange streak", text: "A dark overlay I dropped" },
];

function Tries({ of, className }: { of: Try[]; className: string }) {
  return <div className={className}>{of.map(t => <figure key={t.src} data-in>
    <span className={s.framed}><img src={`${ART}/${t.src}.webp`} alt={t.alt} width={t.w} height={t.h} loading="lazy" />
      {t.rings && <svg viewBox={`0 0 ${t.w} ${t.h}`} aria-hidden="true">{t.rings.map(([cx, cy, rx, ry]) => <ellipse key={cy} cx={cx} cy={cy} rx={rx} ry={ry} pathLength="1" transform={`rotate(-4 ${cx} ${cy})`} />)}</svg>}
    </span>
    <figcaption>{t.text}</figcaption>
  </figure>)}</div>;
}

export function Bong() {
  const root = useSeen<HTMLElement>(), hero = useOn<HTMLElement>(), face = useOn<HTMLElement>(), sky = useOn<HTMLElement>();
  return <WholePicture><SiteBar project={WORK.bong} />
    <main ref={root} id="content" tabIndex={-1} className={s.page}>
      <section ref={hero} className={s.hero}>
        <h1 className={s.srOnly}>Bóng Vespera</h1>
        <div className={s.poster} style={door("bong")}><Layer name="poster" alt={POSTER.alt} eager /></div>
        <Mist /><Leaves />
        <div className={s.intro}>
          <p>A fictional mobile RPG ad campaign I made in six hours with four AI models.</p>
          <OpenButton picture={POSTER} name="Poster">See the whole poster</OpenButton>
        </div>
      </section>

      <Walk />

      <section ref={face} className={s.face}>
        <Layer name="face" alt={FRAMES.face.alt} />
        <Leaves />
        <Caption id="face" />
      </section>

      <Names />

      <section id="motion" className={s.motion}>
        <div className={s.back}><div className={s.plate}><Layer name="path" /><Layer name="guard-left" box={[0, 44, 34, 56]} /><Layer name="guard-right" box={[78, 56, 22, 44]} /></div></div>
        <h2>Motion tests</h2>
        <Clip className={s.good} file="motion-kf3-to-kf5-seedance" label="Frames 3 and 5">Frames 3 and 5, animated in Seedance.</Clip>
        <Clip className={s.chain} file="motion-multiframes-experimental" label="All five frames">All five frames in one clip, with visible jumps between scenes.</Clip>
      </section>

      <section id="logo" className={s.logo}>
        <div className={s.wallLeft}>
          <div className={s.tale}>
            <h2>The logo</h2>
            <p>Flux misspelled the name, so I made the logo in GPT Image.</p>
            <p>It misspelled the tagline too. It should say Sương mù không quên, “the mist does not forget”. I left the tagline out of the poster.</p>
          </div>
          <Tries of={LAYERS} className={s.tries} />
        </div>
        <div className={s.wallRight}><Tries of={LOGOS} className={s.tries} /><Tries of={TAGLINES} className={s.tries} /></div>
      </section>

      <section ref={sky} id="ideas" className={s.ideas}>
        <div className={s.back}><div className={s.plate}><Layer name="door" box={[36, 50, 31, 34]} /><Layer name="gate" /></div></div>
        <Mist />
        <h2>Other ideas</h2>
        <article className={s.lantern}><h3>The Last Lantern</h3><p>A girl carries the last living flame through a fallen empire.</p></article>
        <article className={s.edge}><h3>Heaven’s Edge</h3><p>A warrior climbs a thousand-step shrine to fight a god.</p></article>
      </section>
    </main>
    <SiteEnd project="bong" />
  </WholePicture>;
}
