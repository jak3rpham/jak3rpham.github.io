"use client";
import { useEffect, useRef, useState } from "react";
import { HEXAGRAMS } from "./hexagrams";
import { calm } from "./use";
import m from "./Messtar.module.css";
import s from "./Scenes.module.css";

const FLIGHT = 820;
const face = (heads: boolean) => `rotateX(${heads ? 0 : 180}deg)`;

export function IChing() {
  const [lines, setLines] = useState<number[]>([]);
  const [coins, setCoins] = useState([true, false, true]);
  const [busy, setBusy] = useState(false);
  const arcs = useRef<(HTMLSpanElement | null)[]>([]), spins = useRef<(HTMLSpanElement | null)[]>([]), timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const done = lines.length === 6;
  const toss = () => {
    if (busy) return;
    if (done) { setLines([]); return; }
    const next = coins.map(() => Math.random() < .5), total = next.reduce((a, h) => a + (h ? 3 : 2), 0);
    setCoins(next);
    const land = () => { setLines(l => [...l, total]); setBusy(false); };
    if (calm()) return land();
    setBusy(true);
    next.forEach((h, i) => {
      const lean = [-16, 6, 18][i], delay = i * 70;
      arcs.current[i]!.animate([{ transform: "none", easing: "cubic-bezier(.2,.7,.4,1)" }, { transform: `translate(${lean}px,-130px) scale(1.12)`, offset: .44, easing: "cubic-bezier(.6,0,.8,.4)" }, { transform: "none", offset: .84, easing: "ease-out" }, { transform: "translateY(-10px)", offset: .92, easing: "ease-in" }, { transform: "none" }], { duration: FLIGHT, delay });
      spins.current[i]!.animate([{ transform: `rotateZ(0deg) ${face(coins[i])}` }, { transform: `rotateZ(${lean}deg) rotateX(${1080 + (h ? 0 : 180)}deg)`, offset: .84 }, { transform: `rotateZ(0deg) rotateX(${1080 + (h ? 0 : 180)}deg)` }], { duration: FLIGHT, delay, fill: "backwards" });
    });
    timer.current = window.setTimeout(land, FLIGHT + 150);
  };

  const hex = done ? HEXAGRAMS[lines.map(n => n % 2).join("")] : null;
  return <section id="iching" className={s.iching} aria-labelledby="iching-title">
    <img className={s.bagua} src="/images/messtar/sky/bagua-large.webp" alt="" width="1241" height="1243" loading="lazy" decoding="async" draggable={false} style={{ transform: `rotate(${lines.length * 45}deg)` }} />
    <div className={s.ichCopy}>
      <h2 id="iching-title">I Ching</h2>
      <p>Toss three coins six times. Each toss adds a line, from the bottom up.</p>
      <button type="button" className={m.btn} aria-disabled={busy} onClick={toss}>{done ? "Start again" : "Toss the coins"}</button>
    </div>
    <div className={s.coins} onClick={done ? undefined : toss}>
      {coins.map((h, i) => <span key={i} ref={n => { arcs.current[i] = n; }} className={s.arc}>
        <span ref={n => { spins.current[i] = n; }} className={s.coin} style={{ transform: face(h) }}>
          <img src="/images/messtar/sky/coin.webp" alt="" width="420" height="420" loading="lazy" decoding="async" draggable={false} />
          <img className={s.tail} src="/images/messtar/sky/coin-tail.webp" alt="" width="420" height="420" loading="lazy" decoding="async" draggable={false} />
        </span>
      </span>)}
    </div>
    <div className={s.hexagram}>
      <div className={s.lines} aria-hidden="true">{[0, 1, 2, 3, 4, 5].map(i => <i key={i} data-line={lines[i] ? (lines[i] % 2 ? "yang" : "yin") : undefined} data-moving={lines[i] === 6 || lines[i] === 9 || undefined}><b /><b /></i>)}</div>
      <p aria-live="polite">{hex ? <><strong>{hex[2]}</strong><span>Hexagram {hex[0]}, <span lang="vi">{hex[1]}</span></span></> : <span>{lines.length ? `${lines.length} of 6 lines` : "No lines yet"}</span>}</p>
    </div>
  </section>;
}
