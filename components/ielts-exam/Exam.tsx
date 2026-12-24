import { SiteBar, SiteEnd } from "@/components/frame/Frame";
import { WORK } from "@/lib/lab/content";
import { Built } from "./Built";
import { Contents } from "./Contents";
import { Essay } from "./Essay";
import { Form } from "./Form";
import { Questions } from "./Questions";
import { Sheet } from "./Sheet";
import s from "./Exam.module.css";

export function Exam() {
  return <><SiteBar project={WORK.ielts} />
    <main id="content" tabIndex={-1} className={s.exam}><Form>
      <Sheet />
      <Questions />
      <Essay />
      <Contents />
      <Built />
    </Form></main>
    <SiteEnd project="ielts" /></>;
}
