import { SiteBar, SiteEnd } from "@/components/frame/Frame";
import { WORK } from "@/lib/lab/content";
import { Opening } from "./Opening";
import { Tarot } from "./Tarot";
import s from "./Messtar.module.css";

export function Messtar() {
  return <><SiteBar project={WORK.messtar} />
    <main id="content" tabIndex={-1} className={s.page}>
      <Opening />
      <Tarot />
    </main>
    <SiteEnd project="messtar" /></>;
}
