"use client";
import Link from "next/link";
import { Story, Action } from "./StoryKit";
import { Loop } from "./Loop";
import { KeypalsPress } from "./KeypalsPress";
import k from "./Keypals.module.css";

const IMG = "/images/keypals";
const VID = "/videos/keypals";
const SITE = "https://keypals.app/en/";

const boards = [
  "Cream keycaps on a wooden keyboard",
  "Keycaps printed with pink paw prints",
  "Grey and white keycaps with a yellow escape key",
  "Chocolate-coloured keycaps",
];

export function KeypalsStory() {
  return <Story next="keypals" initial="light">
    <div className={k.keypals}>
      <section data-zone="light" id="hero" className={k.hero}>
        <Loop once className={k.heroFilm} src={`${VID}/hero.mp4`} poster={`${IMG}/hero-poster.webp`} label="a 3D cat climbs onto a keyboard" />
        <div className={k.heroCopy}>
          <Link href="/" className={k.back}>← Selected work</Link>
          <h1>Keypals</h1>
          <p>A 3D cat that lives on your desktop and plays a sound for every key you press.</p>
          <Action href={SITE}>Visit keypals.app</Action>
        </div>
      </section>

      <KeypalsPress />

      <section data-zone="light" id="keyboard" className={k.keyboard}>
        <div className={k.keyboardCopy}>
          <h2>Change the board, change the sound.</h2>
          <p>The keycaps and the switch parts are modelled in 3D, and each one changes what you hear. Ten presets set up the whole board in one click.</p>
        </div>
        <Loop className={k.swap} src={`${VID}/swap.mp4`} poster={`${IMG}/swap-poster.webp`} label="keycaps lift off and a new set drops in" />
      </section>
      <div className={k.boards}>
        {boards.map((label, i) => <Loop key={label} className={k.board} src={`${VID}/board-${i + 1}.mp4`} poster={`${IMG}/board-${i + 1}-poster.webp`} label={label} />)}
      </div>

      <section data-zone="light" id="desktop" className={k.desktop}>
        <Loop className={k.typing} src={`${VID}/typing.mp4`} poster={`${IMG}/typing-poster.webp`} label="an orange cat types on a small keyboard and changes accessories" />
        <div className={k.desktopCopy}>
          <h2>Two more cats, outside the window.</h2>
          <p>One sits in the corner of the screen and types when you type. The other is made of pixels and walks along the taskbar.</p>
        </div>
        <div className={k.walkway} aria-hidden="true"><span className={k.walker} /></div>
      </section>

      <section data-zone="light" id="room" className={k.room}>
        <h2>Four rooms, six pieces of furniture, one cat.</h2>
        <Loop className={k.roomFilm} src={`${VID}/rooms.mp4`} poster={`${IMG}/rooms-poster.webp`} label="the cat follows a feather toy while the room changes from day to night" />
      </section>

      <section data-zone="light" id="making" className={k.making}>
        <h2>Built and launched in December 2026.</h2>
        <div className={k.makingGrid}>
          <div className={k.makingFilm}><Loop src={`${VID}/coats.mp4`} poster={`${IMG}/coats-poster.webp`} label="the same cat in four different coats" /></div>
          <div>
            <h3>The cat</h3>
            <p>Modelled and rigged in Blender by script, with 17 coats and 30 animations.</p>
          </div>
          <div>
            <h3>The sound</h3>
            <p>A small audio engine written in Rust plays each key and mixes it with four background loops.</p>
          </div>
          <div>
            <h3>The shop</h3>
            <p>The core app is free. The full version is a one-time purchase, and its licence is checked offline.</p>
          </div>
        </div>
      </section>

      <section data-zone="light" id="film" className={k.film}>
        <h2>The launch film</h2>
        <video controls playsInline preload="none" poster={`${IMG}/film-poster.webp`} aria-label="Keypals launch film, 42 seconds">
          <source src={`${VID}/keypals-film-1080.webm`} type="video/webm" />
          <source src={`${VID}/keypals-film-720.mp4`} type="video/mp4" />
        </video>
      </section>

      <section data-zone="dark" id="privacy" className={k.night}>
        <Loop className={k.nightFilm} src={`${VID}/night.mp4`} poster={`${IMG}/night-poster.webp`} label="the cat sleeps in its room on a rainy night" />
        <div className={k.nightCopy}>
          <h2>It hears your keys. It never reads your words.</h2>
          <p>Keypals only knows what kind of key was pressed. It works offline and there is no account to create.</p>
          <Action href={SITE}>Visit keypals.app</Action>
        </div>
      </section>
    </div>
  </Story>;
}
