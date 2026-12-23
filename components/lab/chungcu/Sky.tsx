"use client";
import { useEffect, useId, useRef, type CSSProperties } from "react";
import s from "./Sky.module.css";

const CLOUDS = {
  tall: { w: 300, h: 150, d: "M26 138A27 27 0 0 1 22 85A34 34 0 0 1 68 52A52 52 0 0 1 164 34A36 36 0 0 1 220 66A25 25 0 0 1 262 86A27 27 0 0 1 274 138Q250 144 226 138H150Q122 146 96 138Z", l: "M92 84a30 30 0 0 1 46 -20M176 92a24 24 0 0 1 38 -12M60 112h44M190 116h52" },
  low: { w: 360, h: 104, d: "M18 94A20 20 0 0 1 24 55A22 22 0 0 1 62 44A31 31 0 0 1 120 34A40 40 0 0 1 196 30A28 28 0 0 1 244 48A19 19 0 0 1 282 58A16 16 0 0 1 312 66A15 15 0 0 1 344 94H236Q220 101 200 94Z", l: "M128 62a24 24 0 0 1 38 -14M206 68a18 18 0 0 1 28 -8M52 76h38M254 78h40" },
  puff: { w: 200, h: 110, d: "M20 100A21 21 0 0 1 22 58A25 25 0 0 1 60 40A37 37 0 0 1 130 38A24 24 0 0 1 166 62A20 20 0 0 1 180 100H120Q104 107 86 100Z", l: "M74 66a22 22 0 0 1 34 -14M42 82h30M124 80h30" },
  bar: { w: 420, h: 74, d: "M14 40A11 11 0 0 1 24 20H92A24 24 0 0 1 136 16A30 30 0 0 1 192 18H262A10 10 0 0 1 262 38H318A20 20 0 0 1 352 36H396A9 9 0 0 1 396 54H298A8 8 0 0 1 298 70H128A8 8 0 0 1 128 54H66A7 7 0 0 1 66 40Z", l: "M118 34h70M216 50h98" },
};
type Tone = "day" | "warm" | "dusk" | "night";

function Cloud({ kind, tone, w, at, slow = 80, flip }: { kind: keyof typeof CLOUDS; tone: Tone; w: number; at: CSSProperties; slow?: number; flip?: boolean }) {
  const id = useId(), c = CLOUDS[kind];
  return <div className={s.depth} style={{ width: w, ...at }}>
    <svg className={`${s.cloud} ${s[tone]}`} viewBox={`0 0 ${c.w} ${c.h}`} style={{ animationDuration: `${slow}s`, animationDelay: `-${slow * .3}s` }}>
      <clipPath id={id}><path d={c.d} /></clipPath>
      <g transform={flip ? `translate(${c.w} 0) scale(-1 1)` : undefined}>
        <path className={s.under} d={c.d} />
        <g clipPath={`url(#${id})`}><path className={s.top} d={c.d} transform={`translate(${flip ? 6 : -6} -11)`} /></g>
        <path className={s.brush} d={c.l} />
      </g>
    </svg>
  </div>;
}

const WING = "M75 46Q74 22 50 3Q51 11 45 13Q47 20 40 22Q43 29 36 33Q42 40 42 52Q60 53 75 46Z";
function Egret({ x, y, k, beat }: { x: number; y: number; k: number; beat: number }) {
  return <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path className={`${s.wing} ${s.back}`} style={{ animationDelay: `${beat}s` }} d={WING} transform="translate(7 -1)" />
    <path d="M36 54L6 60M37 56L9 63" fill="none" stroke="#3d4c59" strokeWidth="2.2" strokeLinecap="round" />
    <path d="M101 37L121 41L101 42Z" fill="#e9a52f" />
    <path d="M104 38Q100 31 92 34Q86 37 87 44Q86 48 78 45Q62 41 48 48Q38 53 28 53L32 59Q50 63 70 58Q90 54 94 46Q95 42 104 42Z" fill="#fffdf4" />
    <path d="M32 59Q50 63 70 58Q86 55 92 49Q72 56 32 59Z" fill="#bcd3dc" />
    <path className={s.wing} style={{ animationDelay: `${beat}s` }} d={WING} />
  </g>;
}
const SWALLOW = "M2 12Q26 2 48 17Q53 12 60 14L66 17L60 19Q58 23 52 25Q66 38 66 62Q52 38 42 30Q32 34 14 46Q26 34 27 32Q20 33 8 36Q26 28 38 23Q24 12 2 12Z";
const star = (x: number, y: number, r: number) => `M${x} ${y - r}Q${x + r * .16} ${y - r * .16} ${x + r} ${y}Q${x + r * .16} ${y + r * .16} ${x} ${y + r}Q${x - r * .16} ${y + r * .16} ${x - r} ${y}Q${x - r * .16} ${y - r * .16} ${x} ${y - r}Z`;
const Stars = ({ className, dots }: { className: string; dots: number[][] }) => <svg className={`${s.stars} ${className}`} viewBox="0 0 340 700" width="340" height="700"><path d={dots.map(([x, y, r]) => star(x, y, r)).join("")} /></svg>;
const Swallows = ({ className }: { className: string }) => <svg className={`${s.swallows} ${className}`} viewBox="0 0 170 130" width="170" height="130"><path d={SWALLOW} transform="translate(92 6) scale(.8)" /><path d={SWALLOW} transform="translate(26 44) scale(.62) rotate(-12)" /><path d={SWALLOW} transform="translate(96 84) scale(.5) rotate(8)" /></svg>;

function useAwake<T extends Element>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const io = new IntersectionObserver(es => es.forEach(e => e.target.toggleAttribute("data-awake", e.isIntersecting)));
    ref.current?.querySelectorAll("[data-scene]").forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);
  return ref;
}

export function Sky() {
  const ref = useAwake<HTMLDivElement>();
  return <div ref={ref} className={s.sky} aria-hidden="true">
    <div className={s.dome} data-scene>
      <span className={s.sun} />
      <Cloud kind="low" tone="day" w={330} at={{ top: "24%", left: "calc(50% - 200px)" }} slow={110} />
      <Cloud kind="tall" tone="day" w={270} at={{ top: "5%", right: "calc(50% - var(--w)/2 - 60px)" }} slow={90} />
      <Cloud kind="puff" tone="day" w={150} at={{ top: "66%", left: "calc(50% - var(--w)/2 - 250px)" }} slow={70} />
      <div className={s.flock}><svg viewBox="0 0 330 150" width="330" height="150">
        <Egret x={214} y={26} k={.62} beat={0} /><Egret x={138} y={2} k={.5} beat={-.4} /><Egret x={136} y={66} k={.54} beat={-.75} /><Egret x={64} y={88} k={.44} beat={-.2} /><Egret x={62} y={18} k={.4} beat={-.9} />
      </svg></div>
    </div>
    <div className={`${s.side} ${s.left}`} data-scene>
      <span className={s.lowSun} />
      <Cloud kind="tall" tone="day" w={260} at={{ top: "13.5%", right: -70 }} slow={96} />
      <Cloud kind="low" tone="warm" w={280} at={{ top: "24.5%", right: 10 }} slow={84} flip />
      <Cloud kind="puff" tone="warm" w={170} at={{ top: "33%", right: -80 }} slow={76} />
      <span className={s.far} />
      <Cloud kind="bar" tone="dusk" w={330} at={{ bottom: 3680, right: -110 }} slow={120} />
      <Swallows className={s.sw1} />
      <svg className={s.kite} viewBox="0 0 160 300" width="160" height="300"><path d="M86 34Q96 160 132 298" fill="none" stroke="#7b4a40" strokeWidth="1.4" /><g><path d="M14 40Q78 -22 146 34Q82 24 14 40Z" fill="#c8362a" /><path d="M46 27Q80 12 114 23Q80 22 46 27Z" fill="#ffe0a0" /><path d="M81 24L84 66" stroke="#7b4a40" strokeWidth="3" /><path d="M58 70Q84 44 112 66Q86 60 58 70Z" fill="#c8362a" /></g></svg>
      <Stars className={s.starsL} dots={[[322, 40, 6], [246, 120, 4], [60, 60, 5], [130, 210, 7], [30, 300, 4], [285, 250, 4]]} />
      <span className={s.mid} /><span className={s.near} />
    </div>
    <div className={`${s.side} ${s.right}`} data-scene>
      <span className={s.moon} />
      <Cloud kind="low" tone="day" w={300} at={{ top: "17%", left: -120 }} slow={100} flip />
      <Cloud kind="puff" tone="warm" w={190} at={{ top: "27.5%", left: 20 }} slow={72} />
      <Stars className={s.starsR} dots={[[26, 30, 7], [150, 90, 4], [250, 24, 5], [30, 220, 4], [300, 150, 6], [18, 330, 5], [110, 470, 4]]} />
      <span className={s.far} />
      <Cloud kind="tall" tone="warm" w={280} at={{ top: "37%", left: -150 }} slow={104} flip />
      <Cloud kind="bar" tone="dusk" w={360} at={{ top: "49%", left: -60 }} slow={120} flip />
      <Swallows className={s.sw2} />
      <Cloud kind="bar" tone="night" w={260} at={{ top: "66.6%", left: -40 }} slow={130} />
      <span className={s.mid} /><span className={s.near} />
    </div>
  </div>;
}

export const Roofline = () => <span className={s.roofline} aria-hidden="true"><i /></span>;
export const Kerb = () => <><span className={`${s.kerb} ${s.kerbL}`} /><span className={`${s.kerb} ${s.kerbR}`} /><span className={s.cub} /></>;
