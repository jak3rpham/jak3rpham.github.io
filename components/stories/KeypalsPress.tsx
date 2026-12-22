"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import k from "./Keypals.module.css";

const coats = [
  { id: "cam", name: "Orange", bg: "#8fa582" },
  { id: "den", name: "Black", bg: "#e9b44c" },
  { id: "ragblue", name: "Blue ragdoll", bg: "#d97a4a" },
  { id: "tamthe", name: "Calico", bg: "#7f9db5" },
  { id: "xam", name: "Grey", bg: "#f3e3cf" },
  { id: "tuxedo", name: "Tuxedo", bg: "#eebfae" },
  { id: "ragflame", name: "Flame ragdoll", bg: "#8fa582" },
  { id: "ragseal", name: "Seal ragdoll", bg: "#e9b44c" },
  { id: "sua", name: "Milk", bg: "#d97a4a" },
  { id: "trang", name: "White", bg: "#7f9db5" },
  { id: "vang", name: "Golden", bg: "#eebfae" },
  { id: "xiem", name: "Siamese", bg: "#8fa582" },
];
const packs = [
  { id: "kalimba", name: "Kalimba" },
  { id: "rain", name: "Rain" },
  { id: "bit8", name: "8-bit" },
];
const STEPS = [0.89, 1, 1.12, 1.33, 1.5];

export function KeypalsPress() {
  const section = useRef<HTMLElement>(null);
  const cat = useRef<HTMLButtonElement>(null);
  const audio = useRef<AudioContext | null>(null);
  const buffers = useRef(new Map<string, Promise<AudioBuffer[]>>());
  const count = useRef(0);
  const [coat, setCoat] = useState(0);
  const [letter, setLetter] = useState("K");
  const [pack, setPack] = useState("kalimba");

  const play = useCallback(async (id: string) => {
    try {
      const ctx = (audio.current ??= new AudioContext());
      if (ctx.state === "suspended") await ctx.resume();
      if (!buffers.current.has(id)) {
        buffers.current.set(id, Promise.all([1, 2, 3].map(async n => ctx.decodeAudioData(await (await fetch(`/audio/keypals/${id}-${n}.m4a`)).arrayBuffer()))));
      }
      const samples = await buffers.current.get(id)!;
      const n = count.current;
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = samples[n % samples.length];
      source.playbackRate.value = STEPS[(n * 2) % STEPS.length];
      gain.gain.value = 0.7;
      source.connect(gain).connect(ctx.destination);
      source.start();
    } catch {
      buffers.current.delete(id);
    }
  }, []);

  const press = useCallback((key: string | null, id: string) => {
    count.current += 1;
    if (key) setLetter(key.toUpperCase());
    setCoat(c => (c + 1) % coats.length);
    void play(id);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cat.current?.animate(
        [{ transform: "scale(1.03,.95)" }, { transform: "scale(1)" }],
        { duration: 240, easing: "cubic-bezier(.23,1,.32,1)" },
      );
    }
  }, [play]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !/^[a-z0-9]$/i.test(e.key)) return;
      const box = section.current?.getBoundingClientRect();
      if (!box || box.top > window.innerHeight * 0.6 || box.bottom < window.innerHeight * 0.4) return;
      press(e.key, pack);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press, pack]);

  useEffect(() => () => { void audio.current?.close(); }, []);

  return (
    <section ref={section} data-zone="light" id="press" className={k.press} style={{ backgroundColor: coats[coat].bg }}>
      <div className={k.pressCopy}>
        <h2>Press a key.<br />Get a cat.</h2>
        <p>Use your keyboard, or tap the cat. It makes a sound.</p>
        <kbd className={k.keycap}>{letter}</kbd>
        <div className={k.packs} role="group" aria-label="Key sound">
          {packs.map(p => <button key={p.id} type="button" aria-pressed={pack === p.id} onClick={() => { setPack(p.id); void play(p.id); }}>{p.name}</button>)}
        </div>
      </div>
      <button ref={cat} type="button" className={k.cat} onClick={() => press(null, pack)} aria-label="Change the cat's coat and play a sound">
        {coats.map((c, i) => <img key={c.id} src={`/images/keypals/coat-${c.id}.webp`} alt="" data-on={i === coat} width="864" height="1072" loading="lazy" />)}
      </button>
      <span className={k.srOnly} aria-live="polite">{coats[coat].name} coat</span>
    </section>
  );
}
