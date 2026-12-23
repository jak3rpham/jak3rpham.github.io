import { CONTACT, WORK, type Work } from "@/lib/lab/content";
import s from "./Frame.module.css";
import "./doors.css";

const HOME = "/#roof";
// Must be inline in <head>: Chrome checks this before a separate stylesheet is applied.
const DOORS = "@media (prefers-reduced-motion: no-preference){@view-transition{navigation:auto}}";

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
    <a className={s.name} href={HOME}>Tatsuki</a>
    <nav aria-label="Main">{LINKS.map((l, i) => <a key={l.t} href={i === 0 && project ? `/#${project.id}` : l.href}>{i === 0 && project ? <><span className={s.back} aria-hidden="true">↑</span>{l.t}</> : l.t}</a>)}</nav>
  </header>;
}

const NEXT: Record<string, { work: Work; image: string }> = {
  aru: { work: WORK.bong, image: "/images/vng-demo/stills/kf3-path-of-guardians.webp" },
  keypals: { work: WORK.messtar, image: "/images/messtar/preview.webp" },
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
