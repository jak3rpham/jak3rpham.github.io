"use client";
import { useState } from "react";
import { Result, state, type Shared } from "./Ask";
import s from "./Exam.module.css";

const STEPS = [["The algae make harmful substances", 2], ["The corals turn white", 4], ["The water gets too warm", 1], ["The polyps push the algae out", 3]] as const;

export function Order({ n, how, given, onGive }: Shared) {
  const [picked, setPicked] = useState<number[]>([]);
  const pick = (i: number) => {
    const at = picked.indexOf(i), next = at < 0 ? [...picked, i] : picked.slice(0, at);
    setPicked(next);
    if (next.length === STEPS.length) { const wrong = next.flatMap((x, k) => (STEPS[x][1] === k + 1 ? [] : [x])); onGive({ text: next.join(), right: !wrong.length, wrong }); }
  };
  return <div className={`${s.q} ${s.order}`} data-q={n} data-marked={state(given)}>
    <p id={`q${n}-how`} className={s.how}>{how}</p>
    <p id={`q${n}`} className={s.statement}><span className={s.no} aria-hidden="true">{n}</span><span>How do corals turn white?</span><i className={s.ticked} data-pen="box" data-right={given?.right || undefined} /></p>
    <div role="group" aria-labelledby={`q${n}`} aria-describedby={`q${n}-how`} className={s.steps}>{STEPS.map(([text, right], i) => {
      const at = picked.indexOf(i) + 1, off = given?.wrong?.includes(i);
      return <button key={text} type="button" data-step={i} aria-pressed={at > 0} aria-disabled={!!given} onClick={() => { if (!given) pick(i); }}>
        <span className={s.slot} data-pen="box">{at > 0 && <><span className={s.sr}>Step </span><b>{at}</b></>}</span>
        {off && <ins><span className={s.sr}>should be </span>{right}</ins>}
        <span>{text}</span>
      </button>;
    })}</div>
    <Result given={given} note={given && (given.right ? "Correct! Warm water starts it." : "Warm water comes first. The red numbers show the order.")} onAgain={() => { setPicked([]); onGive(undefined); }} />
  </div>;
}
