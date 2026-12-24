"use client";
import { useEffect, useRef } from "react";
import { Caption, FRAMES, Layer, Mist } from "./art";
import { place, ramp, shotAt, through, type Shot } from "./camera";
import s from "../Bong.module.css";

const STEPS = 5;
const SAY: Record<string, [number, number, number, number]> = { "say-story": [-9, -8, .4, .6], "say-gate": [.62, .8, 1.35, 1.55], "say-enter": [1.95, 2.15, 2.7, 2.9], "say-path": [3.5, 3.75, 9, 10] };
const STOP: Record<string, number> = { "say-story": .1, "say-gate": 1, "say-enter": 2.4, "say-path": 4.2 };
const PATH: Shot[] = [{ u: 3.1, x: .53, y: .58, z: 1 }, { u: 5.8, x: .55, y: .635, z: 2 }];
const ENTER: Shot[] = [{ u: 1.2, x: .51, y: .76, z: 1 }, { u: 2.1, x: .51, y: .76, z: 1.04 }, { u: 3.4, x: .513, y: .72, z: 2.1 }];

/** The first three frames as one walk. One screen that stays put while scrolling moves the camera. */
export function Walk() {
  const wrap = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = wrap.current, st = stage.current;
    if (!el || !st) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const parts = Object.fromEntries([...st.querySelectorAll<HTMLElement>("[data-part]")].map(p => [p.dataset.part!, p]));
    let w = 0, h = 0, pin = 0, now = NaN, raf = 0, last = 0;
    const move = (id: string, shot: Shot, depth = 1) => { const p = place(shot, w, h, depth); parts[id].style.transform = `translate3d(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px,0) scale(${p.scale.toFixed(4)})`; };
    const show = (id: string, v: number) => { const p = parts[id].style; p.opacity = v.toFixed(3); p.visibility = v > 0 || SAY[id] ? "visible" : "hidden"; };
    const draw = (u: number) => {
      const gate = shotAt([{ u: -.8, x: .5, y: .2, z: 1 }, { u: .75, x: .5, y: .6, z: 1.1 }, { u: 1.95, x: .514, y: .66, z: through(w, h) }], u);
      move("gate", gate); move("door", gate);
      show("gate", u > 2 ? 0 : 1); show("door", 1 - ramp(u, .75, 1.35));
      const enter = shotAt(ENTER, u), gone = ramp(u, 1.9, 3.15);
      move("enter", enter); move("man", enter);
      show("enter", u > .7 && u < 3.15 ? 1 : 0); show("man", u > .7 ? 1 - ramp(u, 2.95, 3.4) : 0);
      const walk = u * 17;
      parts.walker.style.transform = `translate3d(${(Math.sin(walk) * .5).toFixed(2)}%,${(-gone * 12 - Math.abs(Math.sin(walk)) * .35).toFixed(2)}%,0) scale(${(1 - gone * .56).toFixed(4)})`;
      const path = shotAt(PATH, u);
      move("path", path); move("near", path, 1.7);
      show("path", u >= 3.15 ? 1 : 0); show("near", u >= 3.15 ? 1 : 0);
      show("fog", ramp(u, 2.7, 3.1) * (1 - ramp(u, 3.16, 3.6)));
      show("dawn", 1 - ramp(u, -.5, .45)); show("dusk", ramp(u, 4.3, 5));
      for (const id in SAY) { const [a, b, c, d] = SAY[id], v = ramp(u, a, b) * (1 - ramp(u, c, d)); show(id, v); parts[id].style.pointerEvents = v > .5 ? "" : "none"; }
      st.dataset.at = Object.keys(SAY).find(id => u < SAY[id][3]);
    };
    const unit = () => (el.offsetHeight - h) / STEPS;
    const goal = () => (pin - el.getBoundingClientRect().top) / unit();
    const tick = (t: number) => {
      raf = 0;
      const to = goal(), dt = Math.min(64, t - last || 16); last = t;
      now = Number.isNaN(now) || Math.abs(to - now) > 1.5 ? to : now + (to - now) * (1 - Math.exp(-dt / 70));
      if (Math.abs(to - now) < .0006) now = to;
      draw(now);
      if (now !== to) raf = requestAnimationFrame(tick);
    };
    const near = () => { const r = el.getBoundingClientRect(); return r.top < innerHeight * 1.5 && r.bottom > -innerHeight * .5; };
    const wake = () => { if (!raf && w && near()) raf = requestAnimationFrame(tick); };
    const fit = () => { w = st.clientWidth; h = st.clientHeight; pin = parseFloat(getComputedStyle(st).top); now = NaN; if (!raf) raf = requestAnimationFrame(tick); };
    const size = new ResizeObserver(() => { if (!still.matches) fit(); });
    const focus = (e: FocusEvent) => {
      const id = (e.target as HTMLElement).closest<HTMLElement>("[data-part]")?.dataset.part;
      if (still.matches || !id || !(id in STOP) || +parts[id].style.opacity > .5) return;
      scrollTo({ top: scrollY + el.getBoundingClientRect().top - pin + STOP[id] * unit(), behavior: "instant" });
    };
    const change = () => {
      cancelAnimationFrame(raf); raf = 0;
      if (still.matches) { w = 0; for (const id in parts) parts[id].removeAttribute("style"); }
      else fit();
    };
    size.observe(st); addEventListener("scroll", wake, { passive: true }); el.addEventListener("focusin", focus); still.addEventListener("change", change);
    return () => { cancelAnimationFrame(raf); size.disconnect(); removeEventListener("scroll", wake); el.removeEventListener("focusin", focus); still.removeEventListener("change", change); };
  }, []);

  return <section ref={wrap} id="story" className={s.walk}>
    <div ref={stage} className={s.stage}>
      <div className={s.scene} data-scene="path">
        <div className={s.plate} data-part="path"><Layer name="path" alt={FRAMES.path.alt} /></div>
        <div className={s.plate} data-part="near"><Layer name="guard-left" box={[0, 44, 34, 56]} /><Layer name="guard-right" box={[78, 56, 22, 44]} /></div>
        <div className={s.say} data-part="say-path"><Caption id="path" /></div>
      </div>
      <div className={s.scene} data-scene="enter">
        <div className={s.plate} data-part="enter"><Layer name="enter" alt={FRAMES.enter.alt} /></div>
        <div className={s.fog} data-part="fog" aria-hidden="true" />
        <div className={s.plate} data-part="man"><div className={s.walker} data-part="walker"><Layer name="wanderer" box={[38, 62, 25, 33]} /></div></div>
        <Mist />
        <div className={s.say} data-part="say-enter"><Caption id="enter" /></div>
      </div>
      <div className={s.scene} data-scene="gate">
        <div className={s.plate} data-part="door"><Layer name="door" box={[36, 50, 31, 34]} /></div>
        <div className={s.plate} data-part="gate"><Layer name="gate" alt={FRAMES.gate.alt} /></div>
        <div className={s.say} data-part="say-gate"><Caption id="gate" /></div>
        <div className={s.say} data-part="say-story"><div className={s.caption}><h2>The story</h2><p>A wanderer enters a forgotten valley where the ruins whisper names, including the wanderer’s own.</p></div></div>
      </div>
      <span className={s.dawn} data-part="dawn" /><span className={s.dusk} data-part="dusk" />
    </div>
  </section>;
}
