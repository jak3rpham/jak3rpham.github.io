"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { pencilOn } from "./graphite";
import { RedPen, type Mark } from "./RedPen";
import s from "./Exam.module.css";

const OPTIONS = [["T", "True"], ["F", "False"], ["NG", "Not Given"]] as const;
type Answer = (typeof OPTIONS)[number][1];
const RIGHT: Answer = "Not Given";
const NOTES: Record<Answer, string> = {
  True: "Not Given. The text never says they have built any.",
  False: "Not Given. The text never says they haven’t.",
  "Not Given": "Correct! The text talks about the cost, but never says who has built any.",
};

/** The printed bubble next to an answer, shaded in pencil when picked. */
function Bubble({ letter, on, seed }: { letter: string; on: boolean; seed: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, ctx = c.getContext("2d", { willReadFrequently: true })!, w = c.clientWidth, dpr = Math.min(2, devicePixelRatio || 1);
    c.width = c.height = w * dpr; ctx.scale(dpr, dpr);
    if (!on) return;
    const shade = pencilOn(ctx, dpr), still = matchMedia("(prefers-reduced-motion: reduce)").matches, t0 = performance.now();
    let raf = 0;
    const step = (now: number) => { const p = still ? 1 : Math.min(1, Math.max(0, now - t0) / 300); ctx.clearRect(0, 0, w, w); shade(w / 2, w / 2, w * 0.4, seed, p); if (p < 1) raf = requestAnimationFrame(step); };
    step(t0);
    return () => cancelAnimationFrame(raf);
  }, [on, seed]);
  return <span className={s.bubble} aria-hidden="true">{letter}<canvas ref={ref} /></span>;
}

export function Question() {
  const paper = useRef<HTMLElement>(null), [picked, setPicked] = useState<Answer | null>(null);
  const marks = useMemo((): Mark[] => !picked ? [] : [
    ...(picked === RIGHT ? [{ on: "[data-right]", draw: "tick", at: 380 } as Mark] : [{ on: "[data-wrong]", draw: "cross", at: 380 } as Mark, { on: "[data-answer]", draw: "ring", at: 900 } as Mark]),
    { on: "[data-claim]", draw: "underline", at: picked === RIGHT ? 850 : 1500 },
    { on: "[data-cost]", draw: "underline", at: picked === RIGHT ? 1250 : 1900 },
  ], [picked]);
  return <section id="question" ref={paper} className={s.paper} aria-labelledby="q-title" data-marked={picked ? (picked === RIGHT ? "right" : "wrong") : undefined}>
    <div className={s.passage}>
      <h2 id="q-title">The quiet engineering of coral reefs</h2>
      <p className={s.wide}><b>A</b>Coral reefs are often described as the rainforests of the sea, yet the comparison undersells their peculiarity. A reef is not a single organism but a partnership: tiny animals called polyps build limestone skeletons, while microscopic algae living inside their tissue convert sunlight into food. Neither partner thrives alone. The algae supply the polyps with energy; the polyps, in return, offer the algae shelter and a steady supply of nutrients.</p>
      <p className={s.wide}><b>B</b>This arrangement is also the reef’s central vulnerability. When water grows too warm, the algae produce substances harmful to their hosts, and the polyps expel them. Stripped of their colourful tenants, the corals turn ghostly white, a phenomenon known as bleaching. Bleached coral is not dead, but it is starving, and if cool conditions do not return promptly, large stretches of reef may perish within weeks.</p>
      <p className={s.key}><b>C</b>What is less widely appreciated is the role reefs play far beyond their own boundaries. By absorbing the force of incoming waves, reefs shield coastlines from erosion, sparing coastal communities the expense of artificial barriers. Researchers have estimated that, were certain reefs to vanish, <span data-cost>the cost of replacing this natural protection with engineered defences would run into billions.</span> The reef, in effect, performs costly civil engineering for free.<span className={s.margin} aria-hidden="true">only the cost</span></p>
      <p className={s.wide}><b>D</b>Restoration efforts have multiplied in recent years, ranging from coral nurseries to the selective breeding of heat-tolerant strains. Results are encouraging but modest in scale; no programme has yet matched the pace at which reefs are being lost. Most scientists agree that local restoration, however ingenious, cannot substitute for addressing the warming of the oceans themselves.</p>
    </div>
    <div className={s.ask}>
      <p id="q1-how" className={s.how}>Is this true, false or not given in the text?</p>
      <p id="q1" className={s.statement}><span className={s.no} aria-hidden="true">1</span><span>Most governments <span data-claim>have already built</span> artificial barriers to replace reefs.</span></p>
      <div role="group" aria-labelledby="q1-how q1" className={s.options}>{OPTIONS.map(([letter, a], i) => <button key={a} type="button" aria-pressed={picked === a} aria-disabled={picked !== null} onClick={() => { if (!picked) setPicked(a); }}>
        <span data-pen="box" data-right={(picked === a && a === RIGHT) || undefined} data-wrong={(picked === a && a !== RIGHT) || undefined}><Bubble letter={letter} on={picked === a} seed={i * 5 + 3} /></span>
        <span data-answer={a === RIGHT || undefined}>{a}</span>
      </button>)}</div>
      <div className={s.result}>
        <p className={s.note} role="status">{picked && picked !== RIGHT && <span className={s.sr}>Wrong. </span>}{picked && NOTES[picked].split(" ").map((w, i) => <span key={picked + i} style={{ "--i": i } as React.CSSProperties}>{w} </span>)}</p>
        {picked && <button type="button" className={s.again} onClick={e => { setPicked(null); e.currentTarget.closest("section")!.querySelector<HTMLButtonElement>("[role=group] button")!.focus({ preventScroll: true }); }}>Rub it out and try again</button>}
      </div>
    </div>
    <RedPen paper={paper} marks={marks} />
  </section>;
}
