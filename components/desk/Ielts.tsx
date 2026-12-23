"use client";
import { useState } from "react";
import { SiteBar, SiteEnd, door } from "@/components/frame/Frame";
import { WORK } from "@/lib/lab/content";
import { Loose } from "./Loose";
import s from "./Ielts.module.css";

const APP = "https://ielts-test-kohl.vercel.app/", CODE = "https://github.com/jak3rpham/Ielts-Test";
const ANSWERS = ["True", "False", "Not Given"];
const RIGHT = "Not Given";
const VISITORS = [["Museums", "420", "510"], ["Theme parks", "610", "880"], ["Historic sites", "350", "300"], ["Zoos & aquariums", "280", "260"]];
const PRINTS = [
  { id: "types", src: "question-types", alt: "The question type library, grouped by skill", text: "23 question types" },
  { id: "mock", src: "mock-test", alt: "A mock test open on the reading part, with a 60 minute timer", text: "2 mock tests" },
  { id: "grammar", src: "grammar", alt: "The grammar page with lessons sorted by band", text: "13 grammar lessons" },
];

function Pen() {
  return <svg viewBox="0 0 520 40" aria-hidden="true">
    <path d="M2 20 44 11v18z" fill="#d9b98a" /><path d="M2 20l13-2.8v5.6z" fill="#b3261e" />
    <rect x="44" y="7" width="330" height="26" fill="#f3e6d2" /><rect x="44" y="7" width="330" height="8" fill="#fffaf0" /><rect x="44" y="26" width="330" height="7" fill="#d8c4a5" />
    <rect x="366" y="4" width="148" height="32" rx="5" fill="#b3261e" /><rect x="366" y="7" width="148" height="7" fill="#d9564b" /><rect x="378" y="0" width="112" height="7" rx="3" fill="#8b1a14" />
  </svg>;
}

function Question() {
  const [picked, setPicked] = useState<string | null>(null);
  return <section id="question" className={s.question}>
    <div className={s.exam} data-marked={picked !== null || undefined}>
      <h2>Try a question from the site</h2>
      <div className={s.passage}>
        <h3>The quiet engineering of coral reefs</h3>
        <p><b>C</b>What is less widely appreciated is the role reefs play far beyond their own boundaries. By absorbing the force of incoming waves, reefs shield coastlines from erosion, sparing coastal communities the expense of artificial barriers. Researchers have estimated that, were certain reefs to vanish, <mark>the cost of replacing this natural protection with engineered defences would run into billions.</mark> The reef, in effect, performs costly civil engineering for free.</p>
      </div>
      <div className={s.answer}>
        <p id="statement" className={s.statement}>Most governments have already built artificial barriers to replace reefs.</p>
        <div role="group" aria-labelledby="statement" className={s.options}>{ANSWERS.map(a => <button key={a} type="button" aria-pressed={picked === a} data-right={(picked !== null && a === RIGHT) || undefined} data-wrong={(picked === a && a !== RIGHT) || undefined} onClick={() => setPicked(a)}>
          <span>{a}<svg viewBox="0 0 200 70" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M150 9C96-1 14 8 9 36c-4 25 66 30 112 26 46-3 76-16 70-35C185 9 120 2 62 13" /></svg></span>
        </button>)}</div>
        <p className={s.red} aria-live="polite">{picked && "Not Given. Paragraph C only mentions the high replacement cost, not whether governments have built barriers."}</p>
      </div>
    </div>
    <Loose className={s.pen}><Pen /></Loose>
  </section>;
}

function Writing() {
  const [top, setTop] = useState(1);
  const tab = (n: number) => <button type="button" className={s.tab} aria-pressed={top === n} onClick={() => setTop(n)}>Task {n}</button>;
  return <section id="writing" className={s.writing}>
    <div className={s.copy}>
      <h2>Writing is graded by AI</h2>
      <p>Task 1 and Task 2 are graded separately, because they ask for different things.</p>
      <p>You get a band for each of the four criteria, the main corrections and what to fix next. The comments are in Vietnamese.</p>
      <p>The bands are estimates. I haven’t checked them against a real examiner.</p>
    </div>
    <div className={s.stack} role="group" aria-label="Writing tasks">
      <div className={`${s.task} ${s.one}`} data-top={top === 1 || undefined}>{tab(1)}
        <div className={s.page} aria-hidden={top !== 1}>
          <p>The table below shows the number of visitors (in thousands) to four types of tourist attraction in a country in 2010 and 2020.</p>
          <table><thead><tr><th scope="col">Attraction</th><th scope="col">2010</th><th scope="col">2020</th></tr></thead><tbody>{VISITORS.map(([a, b, c]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td><td>{c}</td></tr>)}</tbody></table>
          <p className={s.red}>A factual report. It needs an overview and accurate figures. Giving your opinion costs marks.</p>
        </div>
      </div>
      <div className={`${s.task} ${s.two}`} data-top={top === 2 || undefined}>{tab(2)}
        <div className={s.page} aria-hidden={top !== 2}>
          <p>Some people believe that unpaid community service should be a compulsory part of high school programmes. To what extent do you agree or disagree?</p>
          <div className={s.lines} aria-hidden="true" />
          <p className={s.red}>An essay. It needs a clear position, with reasons and examples.</p>
        </div>
      </div>
    </div>
  </section>;
}

function Flashcard() {
  const [back, setBack] = useState(false);
  return <Loose className={s.vocab}>
    <button type="button" className={s.flash} data-back={back || undefined} aria-pressed={back} aria-label="Flip the vocabulary card" onClick={() => setBack(b => !b)}>
      <span className={s.front} aria-hidden={back}><b>mitigate</b><span>verb</span></span>
      <span className={s.rear} aria-hidden={!back}><span>to make something harmful less severe</span><i>Planting trees can mitigate climate change.</i></span>
    </button>
    <p>14 vocabulary topics</p>
  </Loose>;
}

export function Ielts() {
  return <><SiteBar project={WORK.ielts} />
    <main id="content" tabIndex={-1} className={s.desk}>
      <section id="hero" className={s.hero}>
        <div className={s.heroCopy}>
          <h1>IELTS <i>Studio</i></h1>
          <p>An IELTS practice site I built to study with and to teach from.</p>
          <div className={s.links}><a className={s.btn} href={APP} target="_blank" rel="noreferrer">Open the site</a><a className={s.code} href={CODE} target="_blank" rel="noreferrer">Source code</a></div>
        </div>
        <img className={s.shot} style={door("ielts")} src="/images/ielts/home.webp" alt="IELTS Studio home page with a six-step study plan" width="2040" height="1148" fetchPriority="high" />
      </section>

      <Question />
      <Writing />

      <section id="contents" className={s.contents}>
        <div className={s.copy}>
          <h2>What’s on the site</h2>
          <p>No real exam papers are used.</p>
          <p>I can also paste in a text or a video transcript and have AI draft new questions from it.</p>
        </div>
        {PRINTS.map(p => <Loose key={p.id} className={`${s.print} ${s[p.id]}`}><img src={`/images/ielts/${p.src}.webp`} alt={p.alt} width="2040" height="1148" loading="lazy" draggable={false} /><p>{p.text}</p></Loose>)}
        <Flashcard />
      </section>

      <section id="built" className={s.built}>
        <h2>Built in June 2026</h2>
        <p>Next.js, Supabase and the Claude API. You can use it without an account, and your progress stays in the browser.</p>
      </section>
    </main>
    <SiteEnd project="ielts" /></>;
}
