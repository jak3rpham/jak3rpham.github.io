"use client";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Bubble } from "./Bubble";
import type { Mark } from "./RedPen";
import s from "./Exam.module.css";

export type Given = { text: string; right: boolean; wrong?: number[] };
type Option = { letter: string; text: string; note: string; right?: boolean };
export type Shared = { n: number; how: string; given?: Given; onGive: (g: Given | undefined) => void };

/** What the red pen draws once question n is answered. */
export function marksFor(n: number, g: Given | undefined, evidence: string[] = []): Mark[] {
  if (!g) return [];
  const q = `[data-q="${n}"]`;
  return [
    ...(g.right ? [{ on: `${q} [data-right]`, draw: "tick", at: 380 } as Mark] : [{ on: `${q} [data-wrong]`, draw: "cross", at: 380 } as Mark, { on: `${q} [data-answer]`, draw: "ring", at: 900 } as Mark]),
    ...evidence.map((on, i): Mark => ({ on, draw: "underline", at: (g.right ? 850 : 1500) + i * 400 })),
  ];
}

export function Result({ given, note, onAgain }: { given?: Given; note?: string; onAgain: () => void }) {
  return <div className={s.result}>
    <p className={s.note} role="status">{given && !given.right && <span className={s.sr}>Wrong. </span>}{note?.split(" ").map((w, i) => <span key={given!.text + i} style={{ "--i": i } as React.CSSProperties}>{w} </span>)}</p>
    {given && <button type="button" className={s.again} onClick={e => { onAgain(); e.currentTarget.closest("[data-q]")!.querySelector<HTMLElement>("[role=group] button, input")!.focus({ preventScroll: true }); }}>Rub it out and try again</button>}
  </div>;
}

export const state = (g?: Given) => (g ? (g.right ? "right" : "wrong") : undefined);

export function Choice({ n, how, statement, options, given, onGive, children }: Shared & { statement: ReactNode; options: Option[]; children?: ReactNode }) {
  return <div className={s.q} data-q={n} data-marked={state(given)}>
    <p id={`q${n}-how`} className={s.how}>{how}</p>
    <p id={`q${n}`} className={s.statement}><span className={s.no} aria-hidden="true">{n}</span><span>{statement}</span></p>
    {children}
    <div role="group" aria-labelledby={`q${n}-how q${n}`} className={s.options}>{options.map(({ letter, text, right }, i) => {
      const on = given?.text === text;
      return <button key={text} type="button" aria-pressed={on} aria-disabled={!!given} onClick={() => { if (!given) onGive({ text, right: !!right }); }}>
        <span data-pen="box" data-right={(on && right) || undefined} data-wrong={(on && !right) || undefined} data-answer={(right && n > 1) || undefined}><Bubble letter={letter} on={on} seed={i * 5 + n * 3} /></span>
        <span data-answer={(right && n === 1) || undefined}>{text}</span>
      </button>;
    })}</div>
    <Result given={given} note={options.find(o => o.text === given?.text)?.note} onAgain={() => onGive(undefined)} />
  </div>;
}

const CALL = "You’d like to book the main hall for a birthday party. Let me take some details. The hall holds up to eighty people, and the hire fee is forty pounds an hour, with a minimum booking of three hours. There’s also a refundable deposit of fifty pounds, which we return within seven days after the event if there’s no damage.";
const never = () => () => {};

export function Listen({ n, how, given, onGive }: Shared) {
  const [playing, setPlaying] = useState(false), [empty, setEmpty] = useState(false), input = useRef<HTMLInputElement>(null);
  const speaks = useSyncExternalStore(never, () => "speechSynthesis" in window, () => true);
  useEffect(() => { const hush = () => window.speechSynthesis?.cancel(); addEventListener("pagehide", hush); return () => { removeEventListener("pagehide", hush); hush(); }; }, []);
  const play = () => {
    speechSynthesis.cancel();
    if (playing) { setPlaying(false); return; }
    const u = new SpeechSynthesisUtterance(CALL); u.lang = "en-GB"; u.rate = 0.95; u.onend = u.onerror = () => setPlaying(false);
    setPlaying(true); speechSynthesis.speak(u);
  };
  const check = () => {
    const text = input.current!.value.trim();
    setEmpty(!text);
    if (!text) { input.current!.focus(); return; }
    onGive({ text, right: /^£?\s*(50|fifty)(\s*pounds?)?\.?$/i.test(text) });
  };
  const forty = /^£?\s*(40|forty)\b/i.test(given?.text ?? "");
  return <div className={s.q} data-q={n} data-marked={state(given)}>
    <p className={s.how}>{how}</p>
    <div className={s.call}>
      {speaks && <button type="button" className={s.play} onClick={play}>{playing ? "Stop" : "Play the call"}</button>}
      <details open={!speaks || undefined}><summary>Read it instead</summary><p>{CALL}</p></details>
    </div>
    <form className={s.gap} onSubmit={e => { e.preventDefault(); if (!given) check(); }}>
      <label htmlFor="deposit" className={s.statement}><span className={s.no} aria-hidden="true">{n}</span><span>How many pounds is the deposit?</span></label>
      <span data-pen="box" className={s.blank}><input id="deposit" ref={input} type="text" readOnly={!!given} maxLength={14} autoComplete="off" autoCapitalize="none" spellCheck={false} enterKeyHint="done" aria-describedby={empty ? "deposit-empty" : undefined} onChange={() => setEmpty(false)} />
        <i data-pen="box" data-right={given?.right || undefined} data-wrong={(given && !given.right) || undefined} /></span>
      {!given && <button type="submit" className={s.check}>Check</button>}
      {empty && <p id="deposit-empty" className={s.empty} role="alert">Type an answer first.</p>}
    </form>
    <Result given={given} note={given && (given.right ? "Correct! Forty pounds was the hire fee." : forty ? "Fifty. Forty pounds is the hire fee." : "Fifty. The call says “a refundable deposit of fifty pounds”.")} onAgain={() => { input.current!.value = ""; onGive(undefined); }} />
  </div>;
}
