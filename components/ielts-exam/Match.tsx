"use client";
import { useEffect, useRef, useState } from "react";
import { Result, state, type Shared } from "./Ask";
import s from "./Exam.module.css";

const WORDS = [["mitigate", 1], ["deplete", 3], ["sustainable", 2], ["emissions", 0]] as const;
const MEANINGS = ["gases released into the air", "to make something harmful less severe", "able to continue over the long term", "to use up a resource until little remains"];
/** Where the red pen joins a word to its meaning, by word number. */
export const RIGHT_MEANING = WORDS.map(([, m]) => m);

const bend = (x0: number, y0: number, x1: number, y1: number) => { const k = (x1 - x0) * 0.04; return `M${x0} ${y0}Q${(x0 + x1) / 2 + k} ${(y0 + y1) / 2 - 5 - k} ${x1} ${y1}`; };

export function Match({ n, how, given, onGive }: Shared) {
  const box = useRef<HTMLDivElement>(null), loose = useRef<SVGPathElement>(null), dragged = useRef(false);
  const [links, setLinks] = useState<(number | undefined)[]>([]), [held, setHeld] = useState<number>(), [lines, setLines] = useState<string[]>([]);
  const spot = (sel: string) => { const o = box.current!.getBoundingClientRect(), r = box.current!.querySelector(`${sel} i`)!.getBoundingClientRect(); return [r.left + r.width / 2 - o.left, r.top + r.height / 2 - o.top] as const; };

  useEffect(() => {
    const draw = () => setLines(WORDS.map((_, w) => (links[w] === undefined ? "" : bend(...spot(`[data-w="${w}"]`), ...spot(`[data-m="${links[w]}"]`)))));
    const size = new ResizeObserver(draw); size.observe(box.current!);
    return () => size.disconnect();
  }, [links]);

  const join = (w: number, m: number) => {
    const next = WORDS.map((_, i) => (i === w ? m : links[i] === m ? undefined : links[i]));
    setLinks(next); setHeld(undefined);
    if (next.every(x => x !== undefined)) { const wrong = next.flatMap((x, i) => (x === RIGHT_MEANING[i] ? [] : [i])); onGive({ text: next.join(), right: !wrong.length, wrong }); }
  };
  const grab = (e: React.PointerEvent<HTMLButtonElement>, w: number) => {
    dragged.current = false;
    if (given || e.button || (e.pointerType !== "mouse" && !(e.target as Element).closest("i"))) return;
    const b = e.currentTarget, x = e.clientX, y = e.clientY, at = spot(`[data-w="${w}"]`), o = box.current!.getBoundingClientRect();
    b.setPointerCapture(e.pointerId);
    const move = (q: PointerEvent) => {
      if (!dragged.current && Math.hypot(q.clientX - x, q.clientY - y) < 7) return;
      dragged.current = true; loose.current!.setAttribute("d", bend(...at, q.clientX - o.left, q.clientY - o.top));
    };
    const end = (q: PointerEvent) => {
      b.removeEventListener("pointermove", move); b.removeEventListener("pointerup", end); b.removeEventListener("pointercancel", end);
      loose.current!.setAttribute("d", "");
      const m = q.type === "pointerup" && dragged.current && document.elementFromPoint(q.clientX, q.clientY)?.closest<HTMLElement>("[data-m]");
      if (m && box.current!.contains(m)) join(w, +m.dataset.m!);
    };
    b.addEventListener("pointermove", move); b.addEventListener("pointerup", end); b.addEventListener("pointercancel", end);
  };

  return <div className={s.q} data-q={n} data-marked={state(given)}>
    <p id={`q${n}-how`} className={s.how}>{how}</p>
    <p id={`q${n}`} className={s.statement}><span className={s.no} aria-hidden="true">{n}</span><span>Match each word with its meaning.</span><i className={s.ticked} data-pen="box" data-right={given?.right || undefined} /></p>
    <div ref={box} role="group" aria-labelledby={`q${n}`} aria-describedby={`q${n}-how`} className={s.match}>
      <div>{WORDS.map(([word], w) => <button key={word} type="button" data-w={w} aria-pressed={held === w} aria-disabled={!!given} onPointerDown={e => grab(e, w)}
        onClick={() => { if (dragged.current) { dragged.current = false; return; } if (!given) setHeld(held === w ? undefined : w); }}>
        <span>{word}{links[w] !== undefined && <span className={s.sr}>, matched with: {MEANINGS[links[w]!]}</span>}</span><i data-pen="box" />
      </button>)}</div>
      <div>{MEANINGS.map((text, m) => <button key={text} type="button" data-m={m} aria-disabled={!!given || held === undefined} onClick={() => { if (!given && held !== undefined) join(held, m); }}>
        <i data-pen="box" /><span>{text}</span>
      </button>)}</div>
      <svg aria-hidden="true">{lines.map((d, w) => d && <g key={`${w}${links[w]}`} data-off={given?.wrong?.includes(w) || undefined}><path d={d} pathLength="1" /><path d={d} pathLength="1" /></g>)}<g><path ref={loose} /></g></svg>
    </div>
    <p className={s.sr} aria-live="polite">{held === undefined ? "" : `${WORDS[held][0]} picked. Now pick its meaning.`}</p>
    <Result given={given} note={given && (given.right ? "Correct! Planting trees can mitigate climate change." : "The red lines show the right meanings.")} onAgain={() => { setLinks([]); setHeld(undefined); onGive(undefined); }} />
  </div>;
}
