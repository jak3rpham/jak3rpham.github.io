"use client";
import { useRef, useState, type KeyboardEvent } from "react";
import m from "./Messtar.module.css";

const IMG = "/images/messtar";

const traditions = [
  { name: "Western astrology", text: "The natal chart, its houses and its aspects, from the exact time and place of birth.", screen: "chart", art: "astrolabe" },
  { name: "Tử Vi", text: "The Vietnamese twelve-palace chart, tested against the output of tuvi.vn.", screen: "tuvi", art: "palaces" },
  { name: "Numerology", text: "Core numbers from the name and the birthday, with Vietnamese accents handled.", screen: "numerology", art: "cartouche" },
  { name: "Tarot", text: "A card for the day, or a spread of three or five.", screen: "tarot", art: "planets" },
  { name: "I Ching", text: "Ask the Oracle in plain words, or cast a hexagram.", screen: "oracle", art: "bagua" },
  { name: "Lunar calendar", text: "The lunar date, the solar term and the good hours of the day.", screen: "today", art: "luopan" },
];

export function MesstarTraditions() {
  const [on, setOn] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (e: KeyboardEvent) => {
    const delta = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!delta) return;
    e.preventDefault();
    const next = (on + delta + traditions.length) % traditions.length;
    setOn(next);
    tabs.current[next]?.focus();
  };
  return (
    <section data-zone="dark" id="traditions" className={m.traditions} aria-label="Six traditions">
      <div className={m.list} role="tablist" aria-orientation="vertical" aria-label="Traditions in Messtar" onKeyDown={move}>
        {traditions.map((t, i) => (
          <button key={t.name} ref={el => { tabs.current[i] = el; }} type="button" role="tab" id={`tradition-${i}`} aria-controls="tradition-panel" aria-selected={on === i} tabIndex={on === i ? 0 : -1} onClick={() => setOn(i)}>{t.name}</button>
        ))}
      </div>
      <div className={m.stage} role="tabpanel" id="tradition-panel" aria-labelledby={`tradition-${on}`}>
        {traditions.map((t, i) => <img key={t.art} className={m.engraving} data-on={i === on} src={`${IMG}/${t.art}.webp`} alt="" loading="lazy" />)}
        <div className={m.device}>
          {traditions.map((t, i) => <img key={t.name} data-on={i === on} src={`${IMG}/${t.screen}.webp`} alt={i === on ? `${t.name} in the Messtar app` : ""} aria-hidden={i !== on} width="640" height="1391" loading="lazy" />)}
        </div>
        <p>{traditions[on].text}</p>
      </div>
    </section>
  );
}

const facts = ["Sun in Pisces, 12th house", "Moon in Capricorn, 9th house", "Venus in Taurus, 1st house"];
const sentences = [
  { text: "With the Moon in Capricorn, you process feelings slowly.", ok: true, fact: 1, why: "The facts place the Moon in Capricorn, so the sentence can stay." },
  { text: "Venus in Aries makes you fall in love fast.", ok: false, fact: 2, why: "The facts place Venus in Taurus. No fact pairs Venus with Aries." },
  { text: "You will win the lottery in March.", ok: false, fact: -1, why: "No chart can promise that, so the checker blocks it by rule." },
];

export function MesstarChecker() {
  const [on, setOn] = useState(0);
  const picked = sentences[on];
  return (
    <div className={m.checker}>
      <div className={m.sentences} role="group" aria-label="Sentences to check">
        {sentences.map((s, i) => <button key={s.text} type="button" aria-pressed={on === i} onClick={() => setOn(i)}>{s.text}</button>)}
      </div>
      <div className={m.verdict} data-ok={picked.ok}>
        <div aria-live="polite">
          <strong>{picked.ok ? "Kept" : "Rejected"}</strong>
          <p>{picked.why}</p>
        </div>
        <div>
          <span>Facts from a sample chart</span>
          <ul>{facts.map((f, i) => <li key={f} data-hit={picked.fact === i}>{f}</li>)}</ul>
        </div>
      </div>
    </div>
  );
}
