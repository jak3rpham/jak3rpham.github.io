"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { Fraunces } from "next/font/google";
import { onScrollFrame } from "@/lib/scrollTicker";
import { Story, Action } from "./StoryKit";
import { MesstarChecker, MesstarTraditions } from "./MesstarPanels";
import m from "./Messtar.module.css";

const fraunces = Fraunces({ subsets: ["latin", "vietnamese"], weight: ["400", "500"], variable: "--font-messtar" });
const IMG = "/images/messtar";
const APP = "https://messtar.vercel.app";
const cards = [
  ["m00", "The Fool"], ["m18", "The Moon"], ["m07", "The Chariot"], ["m09", "The Hermit"],
  ["m19", "The Sun"], ["m02", "The High Priestess"], ["m10", "Wheel of Fortune"], ["m16", "The Tower"],
];

export function MesstarStory() {
  const rings = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    return onScrollFrame((y, h) => {
      if (rings.current) rings.current.style.transform = reduced.matches ? "none" : `translateY(${Math.min(y, h) * 0.16}px)`;
    });
  }, []);

  return <Story next="messtar">
    <div className={`${m.messtar} ${fraunces.variable}`}>
      <section data-zone="dark" id="hero" className={m.hero}>
        <img className={m.starmap} src={`${IMG}/starmap.webp`} alt="" width="1200" height="675" />
        <div className={m.heroCopy}>
          <Link href="/" className={m.back}>← Selected work</Link>
          <h1>Messtar</h1>
          <p>One birth moment, read through six traditions. Every sentence has to point back to a computed fact.</p>
          <Action href={APP}>Open Messtar</Action>
        </div>
        <div className={m.heroArt}>
          <img ref={rings} className={m.armillary} src={`${IMG}/armillary.webp`} alt="Engraved golden armillary sphere from the Messtar app" fetchPriority="high" />
          <img className={m.phone} src={`${IMG}/today.webp`} alt="Messtar's Today screen with the lunar date, a daily verse and a tarot card" width="640" height="1391" />
        </div>
      </section>

      <MesstarTraditions />

      <section data-zone="dark" id="rule" className={m.rule}>
        <h2>The code computes. The AI only writes.</h2>
        <p>Gemini never looks up or calculates anything. It receives a list of facts, and a checker reads what it wrote. Try three sentences.</p>
        <MesstarChecker />
      </section>

      <section data-zone="dark" id="accuracy" className={m.accuracy}>
        <figure className={m.moon}>
          <img src={`${IMG}/full-moon.webp`} alt="Engraving of a full moon" loading="lazy" />
          <span className={m.gap} aria-hidden="true" />
          <figcaption>The bright line is the largest error, drawn to the same scale as the Moon.</figcaption>
        </figure>
        <div>
          <h2>Checked against NASA.</h2>
          <p>Ten bodies at 13 moments, compared with JPL Horizons. The largest gap across all 130 checks was 16.5 arcseconds, less than a hundredth of the Moon&apos;s width in the sky.</p>
        </div>
      </section>

      <section data-zone="dark" id="daily" className={m.daily}>
        <div className={m.dailyCopy}>
          <h2>A new reading every midnight.</h2>
          <p>At 00:00 in Vietnam the app computes the day, writes a reading and checks it. A failed reading gets one correction. If it fails again, the app shows the plain facts instead.</p>
          <p>Guests can use it without an account. Their birth data stays on their own device.</p>
        </div>
        <div className={m.dailyScreens}>
          <img src={`${IMG}/reading.webp`} alt="A daily reading in Messtar with the points it is based on" width="640" height="1391" loading="lazy" />
          <img src={`${IMG}/placements.webp`} alt="Planet placements by sign and house in Messtar" width="640" height="1391" loading="lazy" />
        </div>
      </section>

      <section data-zone="dark" id="artwork" className={m.artwork}>
        <h2>One engraved world</h2>
        <p>I directed the AI-generated artwork as a single set: 78 tarot cards and a library of ornaments in the same gold line.</p>
        <div className={m.deck}>
          <div className={m.deckTrack}>
            {[0, 1].map(copy => <div key={copy} className={m.deckRun} aria-hidden={copy === 1}>{cards.map(([id, name]) => <img key={id} src={`${IMG}/card-${id}.webp`} alt={copy ? "" : `${name} tarot card`} width="400" height="686" loading="lazy" />)}</div>)}
          </div>
        </div>
        <div className={m.end}><Action href={APP}>Open Messtar</Action></div>
      </section>
    </div>
  </Story>;
}
