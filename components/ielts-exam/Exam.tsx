import { SiteBar, SiteEnd } from "@/components/frame/Frame";
import { WORK } from "@/lib/lab/content";
import { Question } from "./Question";
import { Sheet } from "./Sheet";
import s from "./Exam.module.css";

export function Exam() {
  return <><SiteBar project={WORK.ielts} />
    <main id="content" tabIndex={-1} className={s.exam}><div className={s.form}>
      <Sheet />
      <Question />
    </div></main>
    <SiteEnd project="ielts" /></>;
}
