"use client";
import { useRef, useState } from "react";
import { Caption, FRAMES, Layer, Leaves, Mist, useOn } from "./art";
import s from "../Bong.module.css";

const ECHOES = [[3, 20, .28, .5], [67, 15, .4, .6], [30, 27, .26, .38], [80, 28, .3, .42], [3, 50, .24, .34], [55, 55, .22, .4], [36, 62, .2, .3]];

/** The last frame. A typed name shows in the fog, behind the figures. */
export function Names() {
  const root = useOn<HTMLElement>(), fog = useRef<HTMLOutputElement>(null), field = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(""), [said, setSaid] = useState({ name: "", n: 0 });
  const say = (e: React.FormEvent) => {
    e.preventDefault();
    const v = name.trim();
    if (!v) { field.current?.focus(); return; }
    setSaid({ name: v, n: said.n + 1 });
    if (matchMedia("(pointer:coarse)").matches) field.current?.blur();
    const at = fog.current?.getBoundingClientRect();
    if (at && (at.top < 60 || at.bottom > innerHeight)) fog.current?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  const letters = [...name];
  return <section ref={root} id="names" className={s.ruin}>
    <div className={s.plate} data-lit={said.n % 2 === 1 || undefined}><Layer name="ruin" alt={FRAMES.ruin.alt} />
      <span className={s.ember} style={{ left: "71.1%", top: "31%" }} /><span className={s.ember} style={{ left: "77.8%", top: "49.5%" }} />
    </div>
    <div key={said.n} className={s.echoes} aria-hidden="true">{said.name && ECHOES.map(([x, y, size, o], i) => <span key={x} style={{ left: `${x}%`, top: `${y}%`, "--size": size, "--o": o, animationDelay: `${i * 160}ms` } as React.CSSProperties}>{said.name}</span>)}</div>
    <output ref={fog} className={s.name} htmlFor="valley-name" style={{ "--n": Math.max(4, letters.length) } as React.CSSProperties}>
      <span className={s.srOnly}>{said.name}</span>
      <span aria-hidden="true">{letters.map((c, i) => <span key={`${i}${c}`}>{c}</span>)}</span>
    </output>
    <div className={`${s.plate} ${s.front}`}><Layer name="ruin-front" /></div>
    <Mist />
    <Leaves />
    <div className={s.ask}>
      <Caption id="ruin" />
      <form onSubmit={say}>
        <label htmlFor="valley-name">Give the valley your name</label>
        <span><input ref={field} id="valley-name" value={name} onChange={e => setName(e.target.value)} maxLength={18} autoComplete="off" autoCapitalize="words" spellCheck={false} enterKeyHint="done" /><button type="submit" className={s.btn}>Whisper it</button></span>
        <small>Your name stays on this page and is gone when you leave.</small>
      </form>
    </div>
  </section>;
}
