"use client";
import { useMemo, useRef, useState } from "react";
import { Choice, Listen, marksFor, type Given } from "./Ask";
import { Match, RIGHT_MEANING } from "./Match";
import { Order } from "./Order";
import { RedPen, type Mark } from "./RedPen";
import s from "./Exam.module.css";

const VISITORS = [["Museums", "420", "510"], ["Theme parks", "610", "880"], ["Historic sites", "350", "300"], ["Zoos & aquariums", "280", "260"]];
const RING: Mark[] = [{ on: "[data-score]", draw: "ring", at: 500 }];
const BLEACHED = ["[data-warm]", "[data-white]"];
const NONE: Mark[] = [];

export function Questions() {
  const first = useRef<HTMLElement>(null), more = useRef<HTMLElement>(null), total = useRef<HTMLDivElement>(null);
  const [given, setGiven] = useState<Record<number, Given | undefined>>({}), [round, setRound] = useState(0);
  const { 1: g1, 2: g2, 3: g3, 4: g4, 5: g5, 6: g6 } = given, all = [g1, g2, g3, g4, g5, g6];
  const left = all.filter(g => !g).length, score = all.filter(g => g?.right).length;
  const ask = (n: number) => ({ n, given: given[n], onGive: (g: Given | undefined) => setGiven(old => ({ ...old, [n]: g })) });
  const marks = useMemo(() => [...marksFor(1, g1, ["[data-claim]", "[data-cost]"]), ...marksFor(2, g2, ["[data-free]"]),
    ...(g3?.right ? marksFor(3, g3, BLEACHED) : g3 ? [...g3.wrong!.map((i, k): Mark => ({ on: `[data-step="${i}"] b`, draw: "strike", at: 380 + k * 260 })), ...BLEACHED.map((on, i): Mark => ({ on, draw: "underline", at: 1700 + i * 700 }))] : [])], [g1, g2, g3]);
  const moreMarks = useMemo(() => [
    ...(g4?.right ? marksFor(4, g4) : (g4?.wrong ?? []).map((w, k): Mark => ({ on: `[data-w="${w}"] i`, to: `[data-m="${RIGHT_MEANING[w]}"] i`, draw: "link", at: 380 + k * 320 }))),
    ...marksFor(5, g5), ...marksFor(6, g6, ["[data-up]", "[data-down]", "[data-down2]"])], [g4, g5, g6]);

  return <>
    <section id="question" ref={first} className={s.paper} aria-labelledby="q-title" data-cost-noted={(g1 && (g1.right ? "right" : "wrong")) || undefined}>
      <div className={s.passage}>
        <h2 id="q-title">The quiet engineering of coral reefs</h2>
        <p className={s.wide}><b>A</b>Coral reefs are often described as the rainforests of the sea, yet the comparison undersells their peculiarity. A reef is not a single organism but a partnership: tiny animals called polyps build limestone skeletons, while microscopic algae living inside their tissue convert sunlight into food. Neither partner thrives alone. The algae supply the polyps with energy; the polyps, in return, offer the algae shelter and a steady supply of nutrients.</p>
        <p className={s.key}><b>B</b>This arrangement is also the reef’s central vulnerability. <span data-warm>When water grows too warm, the algae produce substances harmful to their hosts, and the polyps expel them.</span> Stripped of their colourful tenants, <span data-white>the corals turn ghostly white</span>, a phenomenon known as bleaching. Bleached coral is not dead, but it is starving, and if cool conditions do not return promptly, large stretches of reef may perish within weeks.</p>
        <p className={s.key}><b>C</b>What is less widely appreciated is the role reefs play far beyond their own boundaries. By absorbing the force of incoming waves, reefs shield coastlines from erosion, sparing coastal communities the expense of artificial barriers. Researchers have estimated that, were certain reefs to vanish, <span data-cost>the cost of replacing this natural protection with engineered defences would run into billions.</span> <span data-free>The reef, in effect, performs costly civil engineering for free.</span><span className={s.margin} aria-hidden="true">only the cost</span></p>
        <p className={s.wide}><b>D</b>Restoration efforts have multiplied in recent years, ranging from coral nurseries to the selective breeding of heat-tolerant strains. Results are encouraging but modest in scale; no programme has yet matched the pace at which reefs are being lost. Most scientists agree that local restoration, however ingenious, cannot substitute for addressing the warming of the oceans themselves.</p>
      </div>
      <div className={s.ask}>
        <Choice key={`1${round}`} {...ask(1)} how="Is this true, false or not given in the text?" statement={<>Most governments <span data-claim>have already built</span> artificial barriers to replace reefs.</>} options={[
          { letter: "T", text: "True", note: "Not Given. The text never says they have built any." },
          { letter: "F", text: "False", note: "Not Given. The text never says they haven’t." },
          { letter: "NG", text: "Not Given", right: true, note: "Correct! The text talks about the cost, but never says who has built any." },
        ]} />
        <Choice key={`2${round}`} {...ask(2)} how="Choose the right answer." statement="What does “costly civil engineering for free” in paragraph C say about reefs?" options={[
          { letter: "A", text: "They are expensive to maintain", note: "B. Engineers would cost a lot. The reef does the same job for free." },
          { letter: "B", text: "They give valuable protection at no cost", right: true, note: "Correct! Reefs protect the coast, and it costs nothing." },
          { letter: "C", text: "They were built by engineers", note: "B. The reef does an engineer’s job, but nobody built it." },
        ]} />
      </div>
      <Order key={`3${round}`} {...ask(3)} how="Number the steps in the right order. Paragraph B explains them." />
      <RedPen paper={first} marks={marks} />
    </section>

    <section id="more" ref={more} className={`${s.paper} ${s.second}`} aria-labelledby="more-title">
      <h2 id="more-title">Three more questions</h2>
      <Match key={`4${round}`} {...ask(4)} how="Drag a line from each word, or pick a word and then its meaning." />
      <Listen key={`5${round}`} {...ask(5)} how="Listen to a call about booking a hall. Your browser reads it aloud." />
      <div className={s.report}>
        <table><caption>Visitors (in thousands) to four types of tourist attraction in a country in 2010 and 2020</caption><thead><tr><th scope="col">Attraction</th><th scope="col">2010</th><th scope="col">2020</th></tr></thead>
          <tbody>{VISITORS.map(([a, b, c], i) => <tr key={a}><th scope="row">{a}</th><td>{b}</td><td><span data-up={i === 1 || undefined} data-down={i === 2 || undefined} data-down2={i === 3 || undefined}>{c}</span></td></tr>)}</tbody></table>
        <Choice key={`6${round}`} {...ask(6)} how="This table is from Writing Task 1." statement="Which sentence is the best overview of the table?" options={[
          { letter: "A", text: "Museums had 420,000 visitors in 2010.", note: "C. The figure is right, but it is only one detail." },
          { letter: "B", text: "Theme parks are more fun than museums.", note: "C. A report needs facts. Giving your opinion costs marks." },
          { letter: "C", text: "Theme parks grew the most, while historic sites and zoos lost visitors.", right: true, note: "Correct! It covers the main changes, and the figures are accurate." },
        ]} />
      </div>
      <RedPen paper={more} marks={moreMarks} />
      <div ref={total} className={s.score}>
        <p role="status">{left ? <>{left === 6 ? "Answer all six to get your score." : `${left} ${left === 1 ? "question" : "questions"} left before you get your score.`}</> : <><span>Your score</span> <strong data-score>{score}/6</strong></>}</p>
        {!left && <button type="button" className={s.again} onClick={() => { setGiven({}); setRound(r => r + 1); first.current!.querySelector<HTMLElement>("[role=group] button")!.focus({ preventScroll: true }); first.current!.scrollIntoView({ block: "start" }); }}>Start again</button>}
        <RedPen paper={total} marks={left ? NONE : RING} />
      </div>
    </section>
  </>;
}
