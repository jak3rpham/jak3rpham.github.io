"use client";
import { useState } from "react";
import { Moon } from "./Moon";
import { birthSky, isDate } from "./sky";
import s from "./Scenes.module.css";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const START = birthSky(1996, 3, 14, (d, h) => Date.UTC(1996, 2, d, h));

export function Birth() {
  const [v, setV] = useState({ d: "14", m: "3", y: "1996" });
  const [sky, setSky] = useState(START);
  const [error, setError] = useState("");
  const change = (k: "d" | "m" | "y") => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const next = { ...v, [k]: k === "m" ? e.target.value : e.target.value.replace(/\D/g, "") };
    setV(next);
    const [y, m, d] = [Number(next.y), Number(next.m), Number(next.d)];
    if (next.y.length < 4 || !next.d) return setError("Enter a day and a four-digit year.");
    if (y < 1900) return setError("Enter a year from 1900 on.");
    if (!isDate(y, m, d)) return setError("This date does not exist.");
    if (new Date(y, m - 1, d).getTime() > Date.now()) return setError("Enter a date that has passed.");
    setError(""); setSky(birthSky(y, m, d));
  };
  return <section id="birth" className={s.birth} aria-labelledby="birth-title">
    <div className={s.birthCopy}>
      <h2 id="birth-title">Your birth date</h2>
      <p>Worked out in your browser. The date is not saved or sent.</p>
      <div className={s.fields} role="group" aria-labelledby="birth-title">
        <label>Day<input inputMode="numeric" maxLength={2} value={v.d} onChange={change("d")} autoComplete="off" aria-invalid={!!error} aria-describedby="birth-error" /></label>
        <label>Month<select value={v.m} onChange={change("m")} autoComplete="off">{MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</select></label>
        <label>Year<input inputMode="numeric" maxLength={4} value={v.y} onChange={change("y")} autoComplete="off" aria-invalid={!!error} aria-describedby="birth-error" /></label>
      </div>
      <p id="birth-error" className={s.error} role="alert">{error}</p>
    </div>
    <div className={s.gifts} data-stale={!!error || undefined} aria-live="polite">
      <div className={s.gift}>
        <span className={s.art}><img src="/images/messtar/sky/sun.webp" alt="" width="425" height="428" loading="lazy" decoding="async" draggable={false} /></span>
        <p><b>{sky.signs.join(" or ")}</b><span>{sky.signs.length > 1 ? "Sun sign, depending on the birth time" : "Sun sign"}</span></p>
      </div>
      <div className={s.gift}>
        <span className={s.art}><Moon angle={sky.angle} /></span>
        <p><b>{sky.phase}</b><span>The Moon that night</span></p>
      </div>
      <div className={s.gift}>
        <span className={s.art}><img src="/images/messtar/sky/cartouche.webp" alt="" width="760" height="800" loading="lazy" decoding="async" draggable={false} /></span>
        <p><b>{sky.path}</b><span>Life path number</span></p>
      </div>
    </div>
  </section>;
}
