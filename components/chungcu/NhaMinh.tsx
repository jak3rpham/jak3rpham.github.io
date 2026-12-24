"use client";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { SiteBar, SiteEnd, door } from "@/components/frame/Frame";
import { VideoLightbox } from "@/components/VideoLightbox";
import { WORK } from "@/lib/lab/content";
import { Day } from "./NhaMinhDay";
import s from "./NhaMinh.module.css";

const IMG = "/images/nha-minh", ART = `${IMG}/home`;
const APP = "https://ai-riser-namdosan-fa737.web.app", CODE = "https://github.com/jak3rpham/ai-riser-namdosan";

type Shot = { name: string; w: number; h: number; alt: string };
const SHOTS = {
  today: { name: "parent-today", w: 780, h: 1688, alt: "Today screen with one Amlodipine tablet and a large button" },
  cabinet: { name: "parent-cabinet", w: 340, h: 680, alt: "Medicine cabinet screen listing Amlodipine, Atorvastatin and Panadol Extra" },
  chat: { name: "parent-chau-bi", w: 780, h: 1688, alt: "Chat with Cháu Bi and a button for speaking" },
  speak: { name: "parent-speak", w: 780, h: 1688, alt: "Speaking screen with one large microphone button" },
  scan: { name: "scan-dialog", w: 640, h: 360, alt: "Prescription scan window with buttons to type it in or upload a photo" },
  profiles: { name: "family-profiles", w: 1450, h: 232, alt: "Family health profiles, with a switch between Ba Mười and Mẹ Lan" },
  people: { name: "family-people", w: 650, h: 104, alt: "Switch between Ba Mười and Mẹ Lan" },
  food: { name: "food-warning", w: 1950, h: 640, alt: "Warning to avoid grapefruit with Amlodipine, with orange, tangerine or water instead" },
  foods: { name: "clip-05-warnings-tight", w: 700, h: 420, alt: "Warnings to avoid grapefruit with Amlodipine and with Atorvastatin" },
  google: { name: "clip-07-google", w: 1260, h: 578, alt: "A hospital appointment, the day’s schedule and a checklist" },
  calendar: { name: "google-calendar", w: 680, h: 444, alt: "A hospital appointment and the day’s schedule from Google Calendar" },
  tasks: { name: "google-tasks", w: 506, h: 388, alt: "A checklist from Google Tasks and directions to the hospital" },
  call: { name: "call-dialog", w: 480, h: 416, alt: "Choice between calling Ba Mười in the app and calling his mobile" },
} satisfies Record<string, Shot>;

const FOOD = [
  { id: "grapefruit", t: "Grapefruit", ok: false, say: "The app warns against grapefruit with Amlodipine and Atorvastatin." },
  { id: "orange", t: "Oranges", ok: true, say: "The app suggests oranges as a replacement for grapefruit." },
  { id: "tangerine", t: "Tangerines", ok: true, say: "The app suggests tangerines as a replacement for grapefruit." },
  { id: "water", t: "Water", ok: true, say: "The app suggests water in place of grapefruit juice with Amlodipine." },
];

function Room({ art, w, h, label, text, floor, children, className = "" }: { art: string; w: number; h: number; label: string; text: string; floor: "tile" | "wood" | "none"; children: ReactNode; className?: string }) {
  return <figure className={`${s.room} ${s[floor]} ${className}`}>
    <div className={s.inside}>
      <img className={s.art} src={`${ART}/${art}.svg`} width={w} height={h} alt="" loading="lazy" />
      {children}
    </div>
    <figcaption><h3>{label}</h3><p>{text}</p></figcaption>
  </figure>;
}

function Table() {
  const [on, setOn] = useState<number | null>(null);
  return <div className={s.table}>
    <p className={s.verdict} data-ok={on === null ? undefined : FOOD[on].ok} role="status">{on === null ? "Pick something from the table." : FOOD[on].say}</p>
    <div className={s.foods} role="group" aria-label="Food on the table">
      {FOOD.map((f, i) => <button key={f.id} type="button" aria-pressed={on === i} onClick={() => setOn(i)}><img src={`${ART}/${f.id}.svg`} width="130" height="116" alt="" loading="lazy" /><span>{f.t}</span></button>)}
    </div>
  </div>;
}

export function NhaMinh() {
  const [film, setFilm] = useState(false);
  const [talk, setTalk] = useState(false);
  const [big, setBig] = useState<Shot>(SHOTS.today);
  const box = useRef<HTMLDialogElement>(null);
  const shot = (k: keyof typeof SHOTS, className = "") => {
    const i = SHOTS[k];
    return <button type="button" className={`${s.shot} ${className}`} aria-label={`Enlarge: ${i.alt}`} onClick={() => { setBig(i); box.current?.showModal(); }}>
      <img src={`${IMG}/${i.name}.webp`} width={i.w} height={i.h} alt={i.alt} loading="lazy" />
    </button>;
  };
  return <><SiteBar project={WORK.nhaminh} />
    <main id="content" tabIndex={-1} className={s.page}>
      <Day doorStyle={door("nhaminh") as CSSProperties}>
        <h1 className={s.sign} lang="vi">Nhà Mình</h1>
        <div className={s.intro}>
          <p>A family app for keeping track of parents’ medicine. I designed it and built it with AI for AI Riser Vietnam 2026.</p>
          <div className={s.actions}>
            <button type="button" onClick={() => setFilm(true)}>Watch the film</button>
            <a href={APP} target="_blank" rel="noreferrer">Open the app</a>
            <a href={CODE} target="_blank" rel="noreferrer">Source code</a>
          </div>
        </div>
      </Day>

      <section id="apps" className={s.row}>
        <div className={s.left}>
          <h2>Parents’ app</h2>
          <Room art="kitchen" w={760} h={820} floor="tile" label="Today’s pills" text="One medicine at a time, with one large button.">{shot("today", s.phone)}</Room>
          <Room art="cabinet" w={760} h={800} floor="tile" label="Medicine cabinet" text="What each medicine is for and when to take it.">{shot("cabinet", `${s.phone} ${s.framed}`)}</Room>
          <Room art="veranda" w={760} h={820} floor="tile" className={s.open} label="Cháu Bi, the voice assistant" text="Parents can say how they feel or ask about a medicine.">
            <div className={`${s.phone} ${s.talk}`}>
              {shot(talk ? "speak" : "chat")}
              <button type="button" className={talk ? s.shut : s.speak} onClick={() => setTalk(!talk)} aria-label={talk ? "Back to the chat" : "Speak to Cháu Bi"} />
            </div>
          </Room>
        </div>
        <div className={s.alley} aria-hidden="true" />
        <div className={s.right}>
          <h2>Children’s app</h2>
          <Room art="desk" w={940} h={800} floor="none" className={s.scan} label="Prescription scan" text="AI reads the photo. A person checks each line before saving.">{shot("scan", s.card)}</Room>
          <Room art="hall" w={940} h={760} floor="wood" className={s.hall} label="Family profiles" text="Ba Mười and Mẹ Lan each have their own.">{shot("profiles", `${s.card} ${s.wide}`)}{shot("people", `${s.card} ${s.narrow}`)}</Room>
          <Room art="table" w={940} h={880} floor="wood" className={s.food} label="Medicine and food warnings" text="The app checks the prescription against foods to avoid.">{shot("food", `${s.card} ${s.wide}`)}{shot("foods", `${s.card} ${s.narrow}`)}<Table /></Room>
        </div>
      </section>

      <section id="evening" className={s.row}>
        <div className={s.left}>
          <div className={s.gate}>
            <img className={s.art} src={`${ART}/gate.svg`} width="760" height="820" alt="" loading="lazy" />
            <div className={s.board}>
              <h2>Health limits</h2>
              <p>The app does not diagnose or change a prescription.</p>
              <p>Scanned prescriptions need to be checked by a person.</p>
              <p>This is a demo, and a pharmacist has not reviewed the drug data.</p>
            </div>
          </div>
        </div>
        <div className={s.alley} aria-hidden="true" />
        <div className={s.right}>
          <Room art="balcony" w={940} h={820} floor="none" className={s.call} label="Calling Dad" text="In the app, or on his mobile.">{shot("call", s.card)}</Room>
        </div>
      </section>

      <section id="google" className={s.clinic}>
        <img className={s.scene} src={`${ART}/clinic.svg`} width="1600" height="760" alt="" loading="lazy" />
        <div className={s.billboard}>
          <div className={s.wide}>{shot("google", s.card)}</div>
          <div className={s.narrow}>{shot("calendar", s.card)}{shot("tasks", s.card)}</div>
          <div className={s.plate}><h2>Google Calendar and Tasks</h2><p>Hospital appointments, the day’s schedule and what to bring.</p></div>
        </div>
      </section>

      <section id="film" className={s.street}>
        <div className={s.cinema}>
          <button type="button" className={s.sheet} onClick={() => setFilm(true)} aria-label="Play the demo film, 1 minute 57">
            <img src={`${IMG}/film-poster.webp`} width="1280" height="720" alt="Pills, a glass of water and a phone on a table at night" loading="lazy" />
          </button>
          <div className={s.filmText}><h2>Demo film</h2><p>1:57, made with AI video</p></div>
        </div>
        <img className={s.scene} src={`${ART}/street.svg`} width="1600" height="420" alt="" loading="lazy" />
      </section>

      <dialog ref={box} className={s.big} aria-label={big.alt} onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <form method="dialog"><button type="submit">Close</button></form>
        <div tabIndex={0} role="group" aria-label="App screen">
          <img src={`${IMG}/${big.name}.webp`} width={big.w} height={big.h} alt={big.alt} loading="lazy" style={{ width: big.h > 1000 ? 390 : big.w > 1400 ? big.w / 2 : big.w }} />
        </div>
      </dialog>
      <VideoLightbox videoId={film ? "5CNx1tlCGSM" : null} title="Nhà Mình demo film" onClose={() => setFilm(false)} />
    </main>
    <SiteEnd project="nhaminh" /></>;
}
