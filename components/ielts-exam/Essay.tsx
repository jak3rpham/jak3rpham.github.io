"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { RedPen, type Mark } from "./RedPen";
import s from "./Exam.module.css";

type Fix = { was: string; now: string; why: string; vi: string };
type Part = string | Fix;
const fix = (was: string, now: string, why: string, vi: string): Fix => ({ was, now, why, vi });

const ESSAY: { text: Part[]; note?: string }[] = [
  { note: "Clear position.", text: [
    "Nowadays, some people ", fix("thinks", "think", "“People” is plural, so the verb has no s.", "“People” là số nhiều nên động từ không thêm s."),
    " that high school students should ", fix("to do", "do", "After “should”, use the verb without “to”.", "Sau “should” dùng động từ nguyên mẫu, không có “to”."),
    " unpaid community service. I agree with this idea, because it helps young people learn about ", fix("the society", "society", "“Society” in general doesn’t take “the”.", "Nói về xã hội nói chung thì không dùng “the”."), " and about themselves."] },
  { note: "Good example.", text: [
    "Firstly, volunteering teaches skills that are hard to learn in a classroom. Students have to work with people of different ages and manage their time. For example, a student who ", fix("spend", "spends", "“A student” is singular, so the verb takes an s.", "“A student” là số ít nên động từ thêm s."),
    " every Saturday at a food bank must plan their homework carefully. These skills are useful when they ", fix("will look", "look", "After “when”, use the present tense to talk about the future.", "Sau “when”, nói về tương lai vẫn dùng thì hiện tại."), " for a job later."] },
  { text: [
    "Secondly, the community benefits. Many charities do not have enough ", fix("staffs", "staff", "“Staff” already means a group of people, so it doesn’t take an s here.", "“Staff” đã chỉ cả nhóm người nên ở đây không thêm s."),
    ", so a few hours of help each week can make a real difference. Older people also enjoy ", fix("to talk", "talking", "“Enjoy” is followed by the -ing form.", "Sau “enjoy” dùng V-ing."),
    " with students. Although the work is unpaid, ", fix("but", "", "“Although” already links the two parts. Leave out “but”.", "Đã có “although” thì bỏ “but”."),
    " students still receive something valuable, such as ", fix("an advice", "advice", "“Advice” is uncountable, so it can’t take “an”.", "“Advice” không đếm được nên không dùng “an”."), " from experienced adults."] },
  { text: [
    "Some parents worry that this takes time away from study. Schools can solve this by ", fix("limit", "limiting", "After “by”, use the -ing form.", "Sau “by” dùng V-ing."),
    " the service to two hours a week. They can also let students choose the ", fix("work, this", "work. This", "Two full sentences can’t be joined with only a comma.", "Không nối hai câu hoàn chỉnh chỉ bằng dấu phẩy."), " makes it feel less like a punishment."] },
  { note: "Too short. Write at least 250 words.", text: [
    "In conclusion, I believe community service should be a compulsory part of high school. It builds skills, supports local people and ", fix("prepare", "prepares", "The subject is “it”, so the verb takes an s, like “builds” and “supports”.", "Chủ ngữ là “it” nên động từ thêm s, giống “builds” và “supports”."), " students for adult life."] },
];
const FIRST = ESSAY[0].text[1] as Fix;
const BANDS = [["Task response", "5.5"], ["Coherence and cohesion", "6.0"], ["Vocabulary", "6.0"], ["Grammar", "5.0"]];

export function Essay() {
  const paper = useRef<HTMLDivElement>(null), [seen, setSeen] = useState<number[]>([]), [picked, setPicked] = useState<Fix | null>(null), shown = picked ?? FIRST;
  useEffect(() => {
    const el = paper.current!, still = matchMedia("(prefers-reduced-motion: reduce)").matches; el.dataset.live = "";
    const parts = [...el.querySelectorAll("[data-part]")];
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
      io.unobserve(e.target); const i = parts.indexOf(e.target); setSeen(old => (old.includes(i) ? old : [...old, i]));
    }), { rootMargin: still ? "99999px" : "0px 0px -22% 0px" });
    parts.forEach(p => io.observe(p));
    return () => io.disconnect();
  }, []);
  const marks = useMemo(() => seen.flatMap(i => ESSAY[i].text.filter(t => typeof t !== "string").map((_, k): Mark => ({ on: `[data-part="${i}"] [data-fix="${k}"] del`, draw: "strike", at: 250 + k * 420 }))), [seen]);

  return <section id="writing" className={s.writing} data-snap aria-labelledby="writing-title">
    <div className={s.about} data-snap>
      <h2 id="writing-title">Writing is graded by AI</h2>
      <p>You get a band for each of the four criteria, the main corrections and what to fix next. The comments are in Vietnamese.</p>
      <p>Task 1 and Task 2 are graded separately, because they ask for different things.</p>
      <p>The bands are estimates. I haven’t checked them against a real examiner.</p>
    </div>
    <div className={s.work}>
      <div ref={paper} className={s.essay}>
        <p className={s.task}>Some people believe that unpaid community service should be a compulsory part of high school programmes. To what extent do you agree or disagree?</p>
        <p className={s.sample}>Sample essay, written to show the marking</p>
        <div className={s.lines}>{ESSAY.map(({ text, note }, i) => { let k = -1; return <p key={i} data-part={i} data-seen={seen.includes(i) || undefined}>
          {text.map((t, j) => { if (typeof t === "string") return t; k++; return <button key={j} type="button" className={s.fix} data-fix={k} aria-pressed={shown === t} style={{ "--i": k } as React.CSSProperties} onClick={() => setPicked(t)}><del>{t.was}</del>{t.now && <ins>{t.now}</ins>}</button>; })}
          {note && <span className={s.praise}> {note}</span>}
        </p>; })}</div>
        <RedPen paper={paper} marks={marks} />
      </div>
      <div className={s.follow}><div className={s.slip} role="status" data-hint={!picked || undefined}>
        <p className={s.swap}><del>{shown.was}</del> {shown.now ? <ins>{shown.now}</ins> : <span>leave it out</span>}</p><p>{shown.why}</p><p lang="vi">{shown.vi}</p>
        {!picked && <p className={s.hint}>Pick any red correction to see the reason.</p>}
      </div></div>
    </div>
    <div className={s.bands}>
      <h3>Example result</h3>
      <dl>{BANDS.map(([name, band]) => <div key={name}><dt>{name}</dt><dd>{band}</dd></div>)}<div className={s.overall}><dt>Overall</dt><dd>5.5</dd></div></dl>
      <p><b>What to fix next:</b> write at least 250 words, then check the ending of every verb.</p>
      <p>The essay, the corrections and these bands are only an example.</p>
    </div>
  </section>;
}
