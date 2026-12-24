import { SiteBar, SiteEnd } from "@/components/frame/Frame";
import { WORK } from "@/lib/lab/content";
import { Opening } from "./Opening";
import { Tarot } from "./Tarot";
import { Western } from "./Western";
import { TuVi } from "./TuVi";
import { Numerology } from "./Numerology";
import { IChing } from "./IChing";
import { Lunar } from "./Lunar";
import { Birth } from "./Birth";
import { Checker } from "./Checker";
import { Accuracy } from "./Accuracy";
import { Screens } from "./Screens";
import s from "./Messtar.module.css";

export function Messtar() {
  return <><SiteBar project={WORK.messtar} />
    <main id="content" tabIndex={-1} className={s.page}>
      <Opening />
      <Tarot />
      <Western />
      <TuVi />
      <Numerology />
      <IChing />
      <Lunar />
      <Birth />
      <Checker />
      <Accuracy />
      <Screens />
    </main>
    <SiteEnd project="messtar" /></>;
}
