"use client";
import { useRef, useState } from "react";
import s from "./Scenes.module.css";

const PALACES = [
  ["Mệnh", "Destiny", "destiny", 240, 256], ["Phụ Mẫu", "Parents", "parents", 240, 195], ["Phúc Đức", "Ancestry", "ancestry", 240, 230], ["Điền Trạch", "Property", "property", 240, 183],
  ["Quan Lộc", "Career", "career", 240, 240], ["Nô Bộc", "Friends", "friends", 240, 227], ["Thiên Di", "Travel", "travel", 240, 330], ["Tật Ách", "Health", "health", 240, 270],
  ["Tài Bạch", "Wealth", "wealth", 240, 238], ["Tử Tức", "Children", "children", 240, 362], ["Phu Thê", "Spouse", "spouse", 240, 230], ["Huynh Đệ", "Siblings", "siblings", 240, 260],
] as const;
/** Clockwise from the top left cell, as [column, row]. */
const CELLS = [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1]];
const X = [.2125, .4094, .5938, .7891], Y = [.2195, .4156, .5844, .7797];
/** Where the crane waits: just outside the frame, next to the palace. */
const PERCH = CELLS.map(([c, r]) => r === 0 ? [X[c], .035] : r === 3 ? [X[c], .965] : c === 3 ? [.965, Y[r]] : [.035, Y[r]]);

export function TuVi() {
  const [on, setOn] = useState(0);
  const cells = useRef<(HTMLButtonElement | null)[]>([]);
  const [left, setLeft] = useState(false);
  const go = (i: number) => { if (i === on) return; setLeft(PERCH[i][0] < PERCH[on][0]); setOn(i); };
  const keys = (e: React.KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: 11, ArrowUp: 11 }[e.key];
    if (!step) return;
    e.preventDefault(); const i = (on + step) % 12; go(i); cells.current[i]!.focus();
  };
  return <section id="tuvi" className={s.tuvi} aria-labelledby="tuvi-title">
    <img className={`${s.cloud} ${s.cloudL}`} src="/images/messtar/sky/cloud.webp" alt="" width="900" height="549" loading="lazy" decoding="async" draggable={false} />
    <img className={`${s.cloud} ${s.cloudR}`} src="/images/messtar/sky/cloud.webp" alt="" width="900" height="549" loading="lazy" decoding="async" draggable={false} />
    <div className={s.tuviCopy}>
      <h2 id="tuvi-title">Tử Vi</h2>
      <p>Vietnamese astrology splits a life into twelve palaces. Each one is read together with three others. Pick a palace to see them.</p>
    </div>
    <div className={s.board} role="group" aria-label="Twelve palaces" onKeyDown={keys}>
      <img className={s.frame} src="/images/messtar/sky/palaces.webp" alt="" width="1254" height="1254" loading="lazy" decoding="async" draggable={false} />
      {PALACES.map(([vi, en, img, w, h], i) => <button key={vi} ref={n => { cells.current[i] = n; }} type="button" className={s.cell} tabIndex={i === on ? 0 : -1} aria-pressed={i === on} aria-label={`${vi}, ${en}`}
        data-with={[4, 6, 8].includes((i - on + 12) % 12) || undefined} onClick={() => go(i)} style={{ left: `${X[CELLS[i][0]] * 100}%`, top: `${Y[CELLS[i][1]] * 100}%` }}>
        <img src={`/images/messtar/sky/p-${img}.webp`} alt="" width={w} height={h} loading="lazy" decoding="async" draggable={false} style={{ "--fit": Math.min(1, w / h) } as React.CSSProperties} />
      </button>)}
      <p className={s.palace} aria-live="polite"><b lang="vi">{PALACES[on][0]}</b><span>{PALACES[on][1]}</span></p>
      <div className={s.crane} style={{ transform: `translate(calc(${PERCH[on][0]}*var(--W)),calc(${PERCH[on][1]}*var(--W)))` }}>
        <img src="/images/messtar/sky/crane.webp" alt="" width="478" height="443" loading="lazy" decoding="async" draggable={false} data-left={left || undefined} />
      </div>
    </div>
  </section>;
}
