"use client";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import s from "../Bong.module.css";

export const ART = "/images/vng-demo";
const CUT = `${ART}/valley`;

export type Whole = { src: string; alt: string };
export const POSTER: Whole = { src: `${ART}/final/ad-mockup-final.webp`, alt: "Bóng Vespera poster: a traveller in a wide hat faces a giant fallen statue in a misty green valley" };

export const FRAMES = {
  gate: { src: `${ART}/stills/kf1-the-gate-at-dawn.webp`, title: "The Gate at Dawn", note: "The first try came out as a Japanese torii.", alt: "A weathered three-tiered gate under storm clouds, hills and fog beyond the arch" },
  enter: { src: `${ART}/stills/kf2-the-wanderer-enters.webp`, title: "The Wanderer Enters", note: "", alt: "A figure in a teal robe and wide hat walks through a gate into thick fog" },
  path: { src: `${ART}/stills/kf3-path-of-guardians.webp`, title: "Path of Guardians", note: "", alt: "The wanderer far down a stone path lined with mossy seated statues" },
  face: { src: `${ART}/stills/kf4-the-kneeling-moment.webp`, title: "The Kneeling Moment", note: "", alt: "A gloved hand touches a stone face held in roots and moss, a red leaf below" },
  ruin: { src: `${ART}/stills/kf5-after-the-recognition.webp`, title: "After the Recognition", note: "The first two tries came out as demons.", alt: "The wanderer stands beside a fallen stone head, two statues and red lights in the fog" },
};
export type FrameId = keyof typeof FRAMES;

/** One layer of a scene. `box` places a cut-out inside the full picture: left, top, width, height in percent. */
export function Layer({ name, box, alt = "", eager }: { name: string; box?: [number, number, number, number]; alt?: string; eager?: boolean }) {
  return <picture>
    <source media="(max-width:760px)" srcSet={`${CUT}/${name}-s.webp`} />
    <img src={`${CUT}/${name}.webp`} alt={alt} width="1664" height="2496" loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async"
      style={box && { left: `${box[0]}%`, top: `${box[1]}%`, width: `${box[2]}%`, height: `${box[3]}%` }} />
  </picture>;
}

export function Mist({ className = "" }: { className?: string }) {
  return <span className={`${s.mist} ${className}`} aria-hidden="true" />;
}

const FALL = [[8, 0, 17, 44], [27, -9, 23, 26], [49, -4, 20, 34], [66, -15, 26, 22], [84, -7, 18, 38], [93, -19, 24, 28]];
export function Leaves() {
  return <span className={s.leaves} aria-hidden="true">{FALL.map(([x, d, t, w]) => <img key={x} src={`${CUT}/leaf.webp`} alt="" width={w} height={w} loading="lazy" style={{ left: `${x}%`, animationDelay: `${d}s`, animationDuration: `${t}s` }} />)}</span>;
}

/** Sets data-on while the element is on screen, so its drifting layers rest when it is not. */
export function useOn<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute("data-on", e.isIntersecting), { rootMargin: "10% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

const Open = createContext<(w: Whole) => void>(() => {});

export function WholePicture({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState<Whole | null>(null);
  const box = useRef<HTMLDialogElement>(null);
  const open = (w: Whole) => { setShown(w); box.current?.showModal(); };
  return <Open value={open}>
    {children}
    <dialog ref={box} className={s.whole} aria-label="Whole picture" onClick={() => box.current?.close()} onClose={() => setShown(null)}>
      {shown && <img src={shown.src} alt={shown.alt} width="1664" height="2496" />}
      <button type="button" className={s.btn}>Close</button>
    </dialog>
  </Open>;
}

export function OpenButton({ picture, name, children }: { picture: Whole; name: string; children: string }) {
  const open = useContext(Open);
  return <button type="button" className={s.open} aria-label={`${children}: ${name}`} onClick={() => open(picture)}>{children}</button>;
}

export function Caption({ id, className = "" }: { id: FrameId; className?: string }) {
  const f = FRAMES[id];
  return <div className={`${s.caption} ${className}`}><h3>{f.title}</h3>{f.note && <p>{f.note}</p>}<OpenButton picture={f} name={f.title}>See the whole picture</OpenButton></div>;
}
