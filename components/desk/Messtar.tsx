"use client";
import { useState } from "react";
import { SiteBar, SiteEnd, door } from "@/components/frame/Frame";
import { WORK } from "@/lib/lab/content";
import { Loose } from "./Loose";
import s from "./Messtar.module.css";

const IMG = "/images/messtar", APP = "https://messtar.app";

const TRADITIONS = [
  { id: "western", name: "Western astrology", screen: "chart", tool: "armillary", w: 685, h: 900 },
  { id: "tuvi", name: "Tử Vi", screen: "tuvi", tool: "palaces", w: 434, h: 440 },
  { id: "numerology", name: "Numerology", screen: "numerology", tool: "cartouche", w: 417, h: 439 },
  { id: "tarot", name: "Tarot", screen: "tarot", tool: "card-m18", w: 400, h: 686 },
  { id: "iching", name: "I Ching", screen: "iching", tool: "bagua", w: 440, h: 440 },
  { id: "lunar", name: "Lunar calendar", screen: "today", tool: "luopan", w: 440, h: 438 },
];

const FACTS = ["Sun in Pisces, 12th house", "Moon in Capricorn, 9th house", "Venus in Taurus, 1st house"];
const SENTENCES = [
  { text: "With the Moon in Capricorn, you process feelings slowly.", ok: true, fact: 1, why: "The Moon is in Capricorn." },
  { text: "Venus in Aries makes you fall in love fast.", ok: false, fact: 2, why: "Venus is in Taurus." },
  { text: "You will win the lottery in March.", ok: false, fact: -1, why: "The app doesn’t allow predictions like this." },
];

const CARDS = [
  ["m18", "The Moon"], ["m00", "The Fool"], ["m19", "The Sun"], ["m09", "The Hermit"],
  ["m02", "The High Priestess"], ["m07", "The Chariot"], ["m10", "Wheel of Fortune"], ["m16", "The Tower"],
];

function Tool({ i, on, pick }: { i: number; on: boolean; pick: (i: number) => void }) {
  const t = TRADITIONS[i];
  return <Loose className={`${s.tool} ${s[t.id]}`}>
    <button type="button" aria-pressed={on} onClick={() => pick(i)}>
      <span className={s.object}><img src={`${IMG}/${t.tool}.webp`} alt="" width={t.w} height={t.h} draggable={false} />{t.id === "numerology" && <b aria-hidden="true">33</b>}</span>
      <span className={s.tag}>{t.name}</span>
    </button>
  </Loose>;
}

function Table() {
  const [on, setOn] = useState(0);
  return <section id="hero" className={s.hero}>
    <div className={s.copy}>
      <h1>Messtar</h1>
      <p>An astrology app I built, covering six traditions.</p>
      <a className={s.btn} href={APP} target="_blank" rel="noreferrer">Open Messtar</a>
    </div>
    <div className={s.set} style={door("messtar")} role="group" aria-label="Western astrology and the app">
      <Tool i={0} on={on === 0} pick={setOn} />
      <div className={s.phone}>{TRADITIONS.map((t, i) => <img key={t.id} src={`${IMG}/${t.screen}.webp`} data-on={i === on} alt={i === on ? `${t.name} in the Messtar app` : ""} aria-hidden={i !== on} width="640" height="1391" />)}</div>
    </div>
    <div className={s.tools} role="group" aria-label="More traditions">{TRADITIONS.slice(1).map((t, i) => <Tool key={t.id} i={i + 1} on={on === i + 1} pick={setOn} />)}</div>
    <span className={s.sr} aria-live="polite">{TRADITIONS[on].name} on the phone</span>
  </section>;
}

function Checker() {
  const [on, setOn] = useState(0);
  const p = SENTENCES[on];
  return <section id="checker" className={s.checker}>
    <div className={s.ask}>
      <h2>Checking the AI’s readings</h2>
      <p>The app calculates the chart and AI writes the reading. Pick a sentence to check it.</p>
      <div className={s.slips} role="group" aria-label="Sentences to check">{SENTENCES.map((x, i) => <Loose key={x.text} className={s.slip}>
        <button type="button" aria-pressed={i === on} onClick={() => setOn(i)}>{x.text}</button>
      </Loose>)}</div>
    </div>
    <div className={s.sheet}>
      <h3>Sample chart</h3>
      <ul>{FACTS.map((f, i) => <li key={f} data-hit={p.fact === i ? (p.ok ? "ok" : "no") : undefined}>{f}</li>)}</ul>
      <div className={s.verdict} data-ok={p.ok} aria-live="polite"><strong key={on}>{p.ok ? "Kept" : "Rejected"}</strong><p>{p.why}</p></div>
    </div>
  </section>;
}

function Cards() {
  const [up, setUp] = useState<string[]>(["m18", "m19", "m07"]);
  const turn = (id: string) => setUp(u => (u.includes(id) ? u.filter(x => x !== id) : [...u, id]));
  return <section id="cards" className={s.cards}>
    <div className={s.cardCopy}>
      <h2>Tarot deck</h2>
      <p>I directed the artwork for all 78 cards, made with AI.</p>
    </div>
    {CARDS.map(([id, name]) => <Loose key={id} className={s.card}>
      <button type="button" aria-pressed={up.includes(id)} aria-label={`${name}, face up`} onClick={() => turn(id)}>
        <img className={s.back} src={`${IMG}/card-back.webp`} alt="" width="400" height="686" loading="lazy" draggable={false} />
        <img className={s.face} src={`${IMG}/card-${id}.webp`} alt="" width="400" height="686" loading="lazy" draggable={false} />
      </button>
    </Loose>)}
  </section>;
}

export function Messtar() {
  return <><SiteBar project={WORK.messtar} />
    <main id="content" tabIndex={-1} className={s.desk}>
      <Table />
      <Checker />
      <section id="accuracy" className={s.accuracy}>
        <div className={s.moon}><img src={`${IMG}/full-moon.webp`} alt="Engraving of a full moon with a thin line across it" width="232" height="232" loading="lazy" /><i aria-hidden="true" /></div>
        <div className={s.nasa}>
          <h2>Checked against NASA data</h2>
          <p>The largest error in 130 positions was 16.5 arcseconds. The line on the Moon shows it to scale.</p>
        </div>
        <img className={s.starmap} src={`${IMG}/starmap.webp`} alt="Engraved star map" width="1200" height="675" loading="lazy" draggable={false} />
        <div className={s.daily}>
          <h2>Daily reading</h2>
          <p>You can use it without an account.</p>
        </div>
        <Loose className={s.reading}><img src={`${IMG}/reading.webp`} alt="A daily reading in Messtar" width="640" height="1391" loading="lazy" draggable={false} /></Loose>
      </section>
      <Cards />
    </main>
    <SiteEnd project="messtar" /></>;
}
