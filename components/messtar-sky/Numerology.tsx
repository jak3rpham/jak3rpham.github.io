"use client";
import { useState } from "react";
import { letterValues, reduce } from "./sky";
import s from "./Scenes.module.css";

const digits = (n: number) => String(n).split("").join(" + ");

export function Numerology() {
  const [name, setName] = useState("Minh An");
  const words = name.split(/\s+/).map(letterValues).filter(w => w.length), letters = words.flat(), sum = letters.reduce((a, l) => a + l.n, 0), end = reduce(sum);
  const steps: string[] = [];
  for (let n = sum; n !== end;) { const next = String(n).split("").reduce((a, d) => a + Number(d), 0); steps.push(`${digits(n)} = ${next}`); n = next; }
  return <section id="numerology" className={s.numerology} aria-labelledby="numerology-title">
    <div className={s.numCopy}>
      <h2 id="numerology-title">Numerology</h2>
      <p>Each letter has a number. Type a name to add them up.</p>
      <label htmlFor="name">Name</label>
      <input id="name" value={name} maxLength={24} autoComplete="off" spellCheck={false} onChange={e => setName(e.target.value)} />
    </div>
    <div className={s.letters} style={{ "--n": Math.max(7, letters.length + words.length * .5), "--w": Math.max(7, ...words.map(w => w.length)) } as React.CSSProperties} aria-hidden="true">
      {words.map((w, k) => <div key={k}>{w.map((l, i) => <span key={`${i}${l.c}`}><b>{l.c}</b><i>{l.n}</i></span>)}</div>)}
    </div>
    <div className={s.total}>
      <img className={s.moth} src="/images/messtar/sky/moth.webp" alt="" width="482" height="479" loading="lazy" decoding="async" draggable={false} />
      <div className={s.cartouche}>
        <img src="/images/messtar/sky/cartouche.webp" alt="" width="760" height="800" loading="lazy" decoding="async" draggable={false} />
        <strong key={end}>{letters.length ? end : ""}</strong>
      </div>
      <p aria-live="polite">{letters.length ? <><span>The letters add up to {sum}.</span>{steps.map(t => <span key={t}>{t}</span>)}</> : <span>Type at least one letter.</span>}</p>
    </div>
  </section>;
}
