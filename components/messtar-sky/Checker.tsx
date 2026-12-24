"use client";
import { useState } from "react";
import s from "./Scenes.module.css";

const FACTS = [
  { img: "sun", w: 425, h: 428, text: "Sun in Pisces, 12th house" },
  { img: "full-moon", w: 256, h: 259, text: "Moon in Capricorn, 9th house" },
  { img: "venus", w: 144, h: 144, text: "Venus in Taurus, 1st house" },
];
const SENTENCES = [
  { text: "With the Moon in Capricorn, you process feelings slowly.", ok: true, fact: 1, why: "The Moon is in Capricorn." },
  { text: "Venus in Aries makes you fall in love fast.", ok: false, fact: 2, why: "Venus is in Taurus." },
  { text: "You will win the lottery in March.", ok: false, fact: -1, why: "The app doesn’t allow predictions like this." },
];

export function Checker() {
  const [on, setOn] = useState(0);
  const p = SENTENCES[on];
  return <section id="checker" className={s.checker} aria-labelledby="checker-title">
    <img className={s.feather} src="/images/messtar/sky/feather.webp" alt="" width="277" height="463" loading="lazy" decoding="async" draggable={false} />
    <div className={s.checkCopy}>
      <h2 id="checker-title">Checking the AI’s readings</h2>
      <p>The app calculates the chart and AI writes the reading. Pick a sentence to check it.</p>
    </div>
    <div className={s.sentences} role="group" aria-label="Sentences to check">
      {SENTENCES.map((x, i) => <button key={x.text} type="button" aria-pressed={i === on} data-ok={x.ok} onClick={() => setOn(i)}><span>{x.text}</span></button>)}
    </div>
    <div className={s.proof}>
      <h3>Sample chart</h3>
      <ul>{FACTS.map((f, i) => <li key={f.img} data-hit={p.fact === i || undefined}><img src={`/images/messtar/sky/${f.img}.webp`} alt="" width={f.w} height={f.h} loading="lazy" decoding="async" draggable={false} />{f.text}</li>)}</ul>
      <div className={s.verdict} aria-live="polite"><strong key={on}>{p.ok ? "Kept" : "Rejected"}</strong><p>{p.why}</p></div>
    </div>
  </section>;
}
