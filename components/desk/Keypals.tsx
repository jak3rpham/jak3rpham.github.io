"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { SiteBar, SiteEnd } from "@/components/frame/Frame";
import { Loop } from "@/components/stories/Loop";
import { WORK } from "@/lib/lab/content";
import { Loose } from "./Loose";
import { useKeySound } from "./useKeySound";
import s from "./Keypals.module.css";

const IMG = "/images/keypals", VID = "/videos/keypals", SITE = "https://keypals.app/en/";
const NAME = "KEYPALS".split("");
const COATS = [
  { id: "cam", name: "Orange", bg: "#8fa582" }, { id: "den", name: "Black", bg: "#e9b44c" },
  { id: "ragblue", name: "Blue ragdoll", bg: "#d97a4a" }, { id: "tamthe", name: "Calico", bg: "#7f9db5" },
  { id: "xam", name: "Grey", bg: "#f3e3cf" }, { id: "tuxedo", name: "Tuxedo", bg: "#eebfae" },
  { id: "ragflame", name: "Flame ragdoll", bg: "#8fa582" }, { id: "ragseal", name: "Seal ragdoll", bg: "#e9b44c" },
  { id: "sua", name: "Milk", bg: "#d97a4a" }, { id: "trang", name: "White", bg: "#7f9db5" },
  { id: "vang", name: "Golden", bg: "#eebfae" }, { id: "xiem", name: "Siamese", bg: "#8fa582" },
];
const PACKS = [{ id: "kalimba", name: "Kalimba" }, { id: "rain", name: "Rain" }, { id: "bit8", name: "8-bit" }];
const BOARDS = ["Cream keycaps on a wooden keyboard", "Keycaps printed with pink paw prints", "Grey and white keycaps with a yellow escape key", "Chocolate-coloured keycaps"];
const TILT = [-5, 3, -2, 6, -4, 2, 5, -3, 4, -6, 2, -3];

const inView = (el: HTMLElement | null) => {
  const b = el?.getBoundingClientRect();
  return !!b && b.top < innerHeight * .6 && b.bottom > innerHeight * .4;
};
const typed = (e: KeyboardEvent) => !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && /^[a-z0-9]$/i.test(e.key);

function Name({ play }: { play: ReturnType<typeof useKeySound> }) {
  const caps = useRef<HTMLDivElement>(null);
  const [down, setDown] = useState<number | null>(null);
  const hit = useCallback((i: number) => { setDown(i); void play("kalimba", i); setTimeout(() => setDown(d => (d === i ? null : d)), 130); }, [play]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const i = NAME.indexOf(e.key.toUpperCase());
      if (typed(e) && i >= 0 && inView(caps.current)) hit(i);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hit]);
  return <div ref={caps} className={s.caps} aria-hidden="true">
    {NAME.map((c, i) => <button key={c + i} type="button" tabIndex={-1} className={s.cap} data-down={down === i || undefined} onPointerDown={e => { if (e.pointerType === "mouse") hit(i); }} onClick={e => { if ((e.nativeEvent as PointerEvent).pointerType !== "mouse") hit(i); }}><span>{c}</span></button>)}
  </div>;
}

function Mat({ play }: { play: ReturnType<typeof useKeySound> }) {
  const mat = useRef<HTMLElement>(null), cat = useRef<HTMLButtonElement>(null);
  const [coat, setCoat] = useState(0);
  const [letter, setLetter] = useState("K");
  const [pack, setPack] = useState("kalimba");
  const wear = useCallback((next: (c: number) => number, key?: string) => {
    if (key) setLetter(key.toUpperCase());
    setCoat(next); void play(pack);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) cat.current?.animate([{ transform: "scale(1.03,.95)" }, { transform: "scale(1)" }], { duration: 240, easing: "cubic-bezier(.23,1,.32,1)" });
  }, [pack, play]);
  const following = useCallback((c: number) => (c + 1) % COATS.length, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (typed(e) && inView(mat.current)) wear(following, e.key); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [wear, following]);
  return <section id="press" className={s.press}>
    <section ref={mat} className={s.mat} style={{ backgroundColor: COATS[coat].bg }} aria-label="Try the cat">
      <div className={s.matCopy}>
        <h2>Press a key. Get a cat.</h2>
        <p>Use your keyboard, tap the cat, or pick a photo off the desk.</p>
        <kbd className={s.cap}><span>{letter}</span></kbd>
        <div className={s.packs} role="group" aria-label="Key sound">{PACKS.map(p => <button key={p.id} type="button" aria-pressed={pack === p.id} onClick={() => { setPack(p.id); void play(p.id); }}>{p.name}</button>)}</div>
      </div>
      <button ref={cat} type="button" className={s.cat} onClick={() => wear(following)} aria-label="Change the cat's coat and play a sound">
        {COATS.map((c, i) => <img key={c.id} src={`${IMG}/coat-${c.id}.webp`} alt="" data-on={i === coat} width="864" height="1072" loading="lazy" />)}
      </button>
      <span className={s.sr} aria-live="polite">{COATS[coat].name} coat</span>
    </section>
    <div className={s.photos} role="group" aria-label="Coats">{COATS.map((c, i) => <Loose key={c.id} className={s.photo} style={{ rotate: `${TILT[i]}deg` }}>
      <button type="button" aria-pressed={i === coat} aria-label={`${c.name} coat`} onClick={() => wear(() => i)}><img src={`${IMG}/coat-${c.id}.webp`} alt="" width="864" height="1072" loading="lazy" draggable={false} /></button>
    </Loose>)}</div>
  </section>;
}

export function Keypals() {
  const play = useKeySound();
  return <><SiteBar project={WORK.keypals} />
    <main id="content" tabIndex={-1} className={s.desk}>
      <section id="hero" className={s.hero}>
        <Loop once className={s.heroFilm} style={{ viewTransitionName: "door-keypals" }} src={`${VID}/hero.mp4`} poster={`${IMG}/hero-poster.webp`} label="a 3D cat climbs onto a keyboard" />
        <div className={s.heroCopy}>
          <h1 className={s.sr}>Keypals</h1>
          <Name play={play} />
          <p>A 3D cat that lives on your desktop and plays a sound for every key you press.</p>
          <a className={s.btn} href={SITE} target="_blank" rel="noreferrer">Visit keypals.app</a>
        </div>
      </section>

      <Mat play={play} />

      <section id="keyboard" className={s.keyboard}>
        <div className={s.copy}>
          <h2>Change the board, change the sound.</h2>
          <p>The keycaps and the switch parts are modelled in 3D, and each one changes what you hear. Ten presets set up the whole board in one click.</p>
        </div>
        <Loop className={s.swap} src={`${VID}/swap.mp4`} poster={`${IMG}/swap-poster.webp`} label="keycaps lift off and a new set drops in" />
      </section>
      <div className={s.boards}>{BOARDS.map((label, i) => <Loose key={label} className={`${s.piece} ${s[`b${i + 1}`]}`}><Loop src={`${VID}/board-${i + 1}.mp4`} poster={`${IMG}/board-${i + 1}-poster.webp`} label={label} /></Loose>)}</div>

      <section id="desktop" className={s.two}>
        <Loose className={`${s.piece} ${s.typing}`}><Loop src={`${VID}/typing.mp4`} poster={`${IMG}/typing-poster.webp`} label="an orange cat types on a small keyboard and changes accessories" /></Loose>
        <div className={s.copy}>
          <h2>Two more cats, outside the window.</h2>
          <p>One sits in the corner of the screen and types when you type. The other is made of pixels and walks along the taskbar.</p>
        </div>
      </section>

      <section id="room" className={s.room}>
        <div className={s.walkway} aria-hidden="true"><span className={s.walker} /></div>
        <Loop className={s.roomFilm} src={`${VID}/rooms.mp4`} poster={`${IMG}/rooms-poster.webp`} label="the cat follows a feather toy while the room changes from day to night" />
        <h2>Four rooms, six pieces of furniture, one cat.</h2>
      </section>

      <section id="making" className={s.making}>
        <div className={s.sheet}>
          <h2>Built and launched in December 2026.</h2>
          <h3>The cat</h3><p>Modelled and rigged in Blender by script, with 17 coats and 30 animations.</p>
          <h3>The sound</h3><p>A small audio engine written in Rust plays each key and mixes it with four background loops.</p>
          <h3>The shop</h3><p>The core app is free. The full version is a one-time purchase, and its licence is checked offline.</p>
        </div>
        <Loose className={`${s.piece} ${s.coats}`}><Loop src={`${VID}/coats.mp4`} poster={`${IMG}/coats-poster.webp`} label="the same cat in four different coats" /></Loose>
      </section>

      <section id="film" className={s.film}>
        <h2>The launch film</h2>
        <video controls playsInline preload="none" poster={`${IMG}/film-poster.webp`} aria-label="Keypals launch film, 42 seconds">
          <source src={`${VID}/keypals-film-1080.webm`} type="video/webm" /><source src={`${VID}/keypals-film-720.mp4`} type="video/mp4" />
        </video>
      </section>

      <section id="privacy" className={s.night}>
        <Loop className={s.nightFilm} src={`${VID}/night.mp4`} poster={`${IMG}/night-poster.webp`} label="the cat asleep on a rug at night while it rains outside" />
        <div className={s.nightCopy}><h2>It hears your keys. It never reads your words.</h2><p>Keypals only knows what kind of key was pressed. It works offline and there is no account to create.</p></div>
      </section>
    </main>
    <SiteEnd project="keypals" /></>;
}
