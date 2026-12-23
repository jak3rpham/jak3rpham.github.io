import { CONTACT, VIDEO, WORK, type Work } from "@/lib/lab/content";
import s from "./Frame.module.css";
import "./doors.css";

const HOME = "/#roof";
// Must be inline in <head>: Chrome checks this before a separate stylesheet is applied.
const DOORS = "@media (prefers-reduced-motion: no-preference){@view-transition{navigation:auto}}";

// Coming back to /#keypals: name that window before Chrome captures the page, then let go of it.
const RETURN = `addEventListener("pagereveal",e=>{const id=location.hash.slice(1),el=e.viewTransition&&id&&document.getElementById(id),d=el&&(el.matches("[data-door]")?el:el.querySelector("[data-door]"));if(!d||!d.style.getPropertyValue("--door"))return;d.style.viewTransitionName="door-"+id;const off=()=>{d.style.viewTransitionName=""};e.viewTransition.finished.then(off,off)})`;

const LINKS = [
  { href: "/#work", t: "All work" },
  { href: "/video", t: "Films" },
  { href: "/#about", t: "About" },
  { href: "/#contact", t: "Contact" },
];

/** Same bar, same place, on every page. A project page's "All work" returns to its own window in the building. */
export function SiteBar({ project }: { project?: Work }) {
  return <header className={s.bar}>
    <style href="doors" precedence="high">{DOORS}</style>
    {!project && <><link rel="expect" href="#contact" {...{ blocking: "render" }} /><script dangerouslySetInnerHTML={{ __html: RETURN }} /></>}
    <a className={s.name} href={HOME}>Tatsuki</a>
    <nav aria-label="Main">{LINKS.map((l, i) => <a key={l.t} href={i === 0 && project ? `/#${project.id}` : l.href}>{i === 0 && project ? <><span className={s.back} aria-hidden="true">↑</span>{l.t}</> : l.t}</a>)}</nav>
  </header>;
}

/** The image on a project page that its home window opens into. */
export const door = (id: string) => ({ viewTransitionName: `door-${id}`, viewTransitionClass: "door" }) as React.CSSProperties;

const NEXT: Record<string, { work: Work; image: string }> = {
  aru: { work: WORK.bong, image: "/images/vng-demo/stills/kf3-path-of-guardians.webp" },
  bong: { work: VIDEO, image: "/videos/reel/hero-loop-poster.webp" },
  video: { work: WORK.keypals, image: "/images/keypals/hero-poster.webp" },
  keypals: { work: WORK.messtar, image: "/images/messtar/preview.webp" },
  messtar: { work: WORK.nhaminh, image: "/images/nha-minh/12-hai-man-hinh.png" },
  nhaminh: { work: WORK.vitalite, image: "/images/vitalite/hero.webp" },
  vitalite: { work: WORK.terra, image: "/images/terra-outsourcing-preview.webp" },
  terra: { work: WORK.ielts, image: "/images/ielts-preview.webp" },
  ielts: { work: WORK.aru, image: "/images/aru-otoko/poster/poster-horizontal.webp" },
};

export function SiteEnd({ project }: { project: keyof typeof NEXT }) {
  const { work, image } = NEXT[project];
  return <footer className={s.end}>
    <a className={s.next} href={work.href}>
      <span className={s.shot}><img src={image} alt="" loading="lazy" /></span>
      <span className={s.text}><b>Next: {work.name}</b><span>{work.line}</span></span>
    </a>
    <p className={s.contact}><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>{CONTACT.links.map(l => <a key={l.t} href={l.href} target="_blank" rel="noreferrer">{l.t}</a>)}</p>
  </footer>;
}
