"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { DECK, NARROW, WIDE } from "./cards";
import { Stars } from "./Opening";
import s from "./Messtar.module.css";

const CARDS = "/images/messtar/cards";
const START = DECK.findIndex(c => c.id === "m18");
const DEAL = 1050;
const useLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Tarot() {
  const [drawn, setDrawn] = useState({ i: START, blind: false });
  const [prev, setPrev] = useState<number | null>(null);
  const [focus, setFocus] = useState(START);
  const [stage, setStage] = useState<"deck" | "deal" | "ready">("ready");
  const root = useRef<HTMLElement>(null), fan = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null), ghost = useRef<HTMLImageElement>(null);
  const slots = useRef<(HTMLButtonElement | null)[]>([]);

  const pick = (i: number, blind = false) => {
    if (i === drawn.i || stage !== "ready") return;
    setPrev(drawn.i); setDrawn({ i, blind }); setFocus(i);
  };
  const random = () => {
    let i = drawn.i;
    while (i === drawn.i) i = Math.floor(Math.random() * DECK.length);
    pick(i, true);
  };

  useLayout(() => {
    if (calm() || root.current!.getBoundingClientRect().top < innerHeight * .8) return;
    setStage("deck");
    let timer = 0;
    const check = () => {
      if (fan.current!.parentElement!.getBoundingClientRect().top > innerHeight * .74) return;
      removeEventListener("scroll", check);
      setStage("deal");
      timer = window.setTimeout(() => setStage("ready"), DEAL);
    };
    addEventListener("scroll", check, { passive: true });
    return () => { removeEventListener("scroll", check); clearTimeout(timer); };
  }, []);

  /** The drawn card starts where it lay in the fan, and the last one goes back to its place. */
  const settled = useRef("");
  useLayout(() => {
    const now = `${stage === "ready"}${drawn.i}`, first = settled.current;
    settled.current = now;
    if (stage !== "ready" || !first || first === now || calm()) { if (stage === "ready") setPrev(null); return; }
    const big = card.current!, to = big.getBoundingClientRect();
    const spot = (i: number) => {
      const b = slots.current[i]!, r = b.getBoundingClientRect();
      const turn = getComputedStyle(b).getPropertyValue("--r");
      return `translate(${r.left + r.width / 2 - to.left - to.width / 2}px,${r.top + r.height / 2 - to.top - to.height / 2}px) rotate(${turn}) scale(${b.offsetWidth / big.offsetWidth})`;
    };
    const run = [big.animate([{ transform: spot(drawn.i) }, { transform: "none" }], { duration: 620, easing: "cubic-bezier(.32,.72,0,1)" })];
    if (prev !== null && ghost.current) {
      const back = ghost.current.animate([{ transform: "none" }, { transform: spot(prev) }], { duration: 420, easing: "cubic-bezier(.32,.72,0,1)", fill: "forwards" });
      back.onfinish = () => setPrev(null);
      run.push(back);
    }
    return () => run.forEach(a => a.cancel());
  }, [drawn, stage]);

  /** Sliding a finger across the fan lifts the card under it. Letting go draws it. */
  useEffect(() => {
    const el = fan.current!;
    let x0 = 0, sliding = false, up: HTMLElement | null = null;
    const lift = (n: HTMLElement | null) => { if (n === up) return; if (up) delete up.dataset.up; up = n; if (n) n.dataset.up = ""; };
    const under = (e: PointerEvent) => (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>("[data-card]") ?? null;
    const down = (e: PointerEvent) => { if (e.pointerType === "mouse") return; x0 = e.clientX; sliding = false; lift(under(e)); };
    const move = (e: PointerEvent) => { if (!up || e.pointerType === "mouse") return; if (Math.abs(e.clientX - x0) > 8) sliding = true; const n = under(e); if (sliding && n) lift(n); };
    const end = () => { const n = up; lift(null); if (sliding && n) n.dispatchEvent(new CustomEvent("slide-pick", { bubbles: true })); sliding = false; };
    const off = () => { sliding = false; lift(null); };
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); el.addEventListener("pointerup", end); el.addEventListener("pointercancel", off);
    return () => { el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", end); el.removeEventListener("pointercancel", off); };
  }, []);
  useEffect(() => {
    const el = fan.current!, on = (e: Event) => pick(Number((e.target as HTMLElement).dataset.card));
    el.addEventListener("slide-pick", on);
    return () => el.removeEventListener("slide-pick", on);
  });

  const keys = (e: React.KeyboardEvent) => {
    const to = { ArrowRight: focus + 1, ArrowDown: focus + 1, ArrowLeft: focus - 1, ArrowUp: focus - 1, Home: 0, End: DECK.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const i = (to + DECK.length) % DECK.length;
    setFocus(i); slots.current[i]!.focus();
  };

  const c = DECK[drawn.i];
  return <section id="cards" ref={root} className={s.tarot} aria-labelledby="cards-title">
    <Stars />
    <div className={s.tarotCopy}>
      <h2 id="cards-title">All 78 tarot cards</h2>
      <p>I directed the artwork for all 78 cards, made with AI.</p>
    </div>
    <div className={s.stage} data-stage={stage}>
      <div ref={fan} className={s.fan} role="group" aria-label="The deck. Arrow keys move, Enter draws a card." onKeyDown={keys}>
        {DECK.map((k, i) => <button key={k.id} ref={n => { slots.current[i] = n; }} type="button" data-card={i} tabIndex={i === focus ? 0 : -1} aria-label={k.name} aria-pressed={i === drawn.i}
          className={s.slot} data-out={(stage === "ready" && i === drawn.i) || i === prev || undefined} onClick={() => pick(i)}
          style={{ "--x": WIDE[i].x, "--y": WIDE[i].y, "--wr": `${WIDE[i].r}deg`, "--nx": NARROW[i].x, "--ny": NARROW[i].y, "--nr": `${NARROW[i].r}deg`, "--i": i } as React.CSSProperties}>
          <img src={`${CARDS}/${k.id}-180.webp`} alt="" width="180" height="309" loading="lazy" decoding="async" draggable={false} />
        </button>)}
      </div>
      {prev !== null && <img ref={ghost} className={s.ghost} src={`${CARDS}/${DECK[prev].id}-180.webp`} alt="" width="180" height="309" draggable={false} />}
      <div ref={card} className={s.drawn}>
        <div key={drawn.i} className={s.turn} data-blind={drawn.blind || undefined}>
          <img className={s.face} src={`${CARDS}/${c.id}-480.webp`} alt={`${c.name}, tarot card`} width="480" height="823" loading="lazy" draggable={false} style={{ backgroundImage: stage === "ready" ? `url(${CARDS}/${c.id}-180.webp)` : undefined }} />
          <img className={s.back} src="/images/messtar/card-back.webp" alt="" width="400" height="686" loading="lazy" draggable={false} />
        </div>
      </div>
      <div className={s.name}>
        <p aria-live="polite">{c.name}</p>
        <button type="button" className={s.btn} onClick={random}>Draw a card</button>
      </div>
    </div>
  </section>;
}
