"use client";
import { useState } from "react";
import { Bubble } from "./Bubble";
import s from "./Exam.module.css";

const SHOTS = [
  { src: "question-types", text: "23 question types", alt: "The question type library, grouped by skill" },
  { src: "mock-test", text: "2 mock tests", alt: "A mock test open on the reading part, with a 60 minute timer" },
  { src: "grammar", text: "13 grammar lessons", alt: "The grammar page, with lessons sorted by band" },
  { src: "vocabulary", text: "14 vocabulary topics", alt: "The vocabulary page, with a list of topics and a word card" },
  { src: "home", text: "A six-step study plan", alt: "The home page, with a six-step study plan" },
];

export function Contents() {
  const [top, setTop] = useState(0), [dealt, setDealt] = useState(false);
  return <section id="contents" className={s.contents} aria-labelledby="contents-title">
    <div className={s.list}>
      <h2 id="contents-title">What’s on the site</h2>
      <div role="group" aria-labelledby="contents-title" className={s.options}>{SHOTS.map(({ text }, i) => <button key={text} type="button" aria-pressed={top === i} onClick={() => { setTop(i); setDealt(true); }}><Bubble letter={"ABCDE"[i]} on={top === i} seed={i * 5 + 2} /><span>{text}</span></button>)}</div>
      <p>No real exam papers are used.</p>
      <p>I can also paste in a text or a video transcript and have AI draft new questions from it.</p>
    </div>
    <div className={s.pile} data-dealt={dealt || undefined}>{SHOTS.map(({ src, alt }, i) => { const deep = (i - top + SHOTS.length) % SHOTS.length; return <img key={src} src={`/images/ielts/${src}.webp`} alt={alt} aria-hidden={deep > 0} data-deep={deep} width="2040" height="1148" loading="lazy" decoding="async" draggable={false} />; })}</div>
  </section>;
}
