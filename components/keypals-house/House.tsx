"use client";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { SiteBar, SiteEnd, door } from "@/components/frame/Frame";
import { WORK } from "@/lib/lab/content";
import { Cat, HOMES } from "./cat";
import { place, project, rect } from "./geometry";
import { PixelCat } from "./PixelCat";
import { KEYS, PIECES, VIEWS, type Pair, type RoomId } from "./scenes";
import { useKeySound } from "./useKeySound";
import s from "./House.module.css";

const IMG = "/images/keypals", DIR = `${IMG}/house`, VID = "/videos/keypals", SITE = "https://keypals.app/en/";
const NAME = "KEYPALS".split("");
const COATS = [
  { id: "cam", name: "Orange" }, { id: "den", name: "Black" }, { id: "ragblue", name: "Blue ragdoll" }, { id: "tamthe", name: "Calico" },
  { id: "xam", name: "Grey" }, { id: "tuxedo", name: "Tuxedo" }, { id: "ragflame", name: "Flame ragdoll" }, { id: "ragseal", name: "Seal ragdoll" },
  { id: "sua", name: "Milk" }, { id: "trang", name: "White" }, { id: "vang", name: "Golden" }, { id: "xiem", name: "Siamese" },
];
const BOARDS = [
  { pack: "thock", name: "Thock", label: "Cream keycaps on a wooden keyboard" }, { pack: "kalimba", name: "Kalimba", label: "Keycaps printed with pink paw prints" },
  { pack: "rain", name: "Rain", label: "Grey and white keycaps with a yellow escape key" }, { pack: "bit8", name: "8-bit", label: "Chocolate-coloured keycaps" },
];
const ROOMS = [{ file: "play", name: "Sunset" }, { file: "play-nordic", name: "Nordic" }, { file: "play-pastel", name: "Pastel" }, { file: "play-lofi", name: "Rainy" }];

type Key = { letter: string; code: string };
type Shared = {
  cat: RefObject<Cat | null>;
  onKey: (id: RoomId, run: (k: Key) => void) => void;
  setPack: (name: string) => void;
  pack: RefObject<string>;
  play: ReturnType<typeof useKeySound>;
};

const both = <T,>(f: (v: "desk" | "phone") => T): Pair<T> => ({ desk: f("desk"), phone: f("phone") });
const spot = (id: RoomId, desk: [number, number, number, number, number], phone: [number, number, number, number, number]) =>
  place(both(v => { const [x, y, z, w, h] = v === "desk" ? desk : phone; return rect(VIEWS[id][v], x, y, z, w, h); }));
const tap = (el: Element | null | undefined, ms = 130) => {
  if (!(el instanceof HTMLElement)) return;
  el.dataset.down = "true"; clearTimeout(Number(el.dataset.t)); 
  requestAnimationFrame(() => { clearTimeout(Number(el.dataset.t)); el.dataset.t = String(setTimeout(() => { delete el.dataset.down; }, ms)); });
};

function Picture({ file, first }: { file: string; first?: boolean }) {
  const { desk } = VIEWS[file.split("-")[0] as RoomId];
  return <picture>
    <source media="(max-width: 820px)" srcSet={`${DIR}/${file}-phone.webp`} />
    <img className={s.scene} src={`${DIR}/${file}-s.webp`} srcSet={`${DIR}/${file}-s.webp 1440w, ${DIR}/${file}.webp 2400w`} sizes="100vw" width={desk.w} height={desk.h} alt="" loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} draggable={false} />
  </picture>;
}

function Room({ id, label, children, style }: { id: RoomId; label: string; children: ReactNode; style?: CSSProperties }) {
  const { desk, phone } = VIEWS[id], a = HOMES[id];
  const hatch = { "--hatch": `${project(desk, a.desk.x, a.desk.y, a.desk.z).left}%`, "--phatch": `${project(phone, a.phone.x, a.phone.y, a.phone.z).left}%`, "--ratio": `${desk.w}/${desk.h}`, "--pratio": `${phone.w}/${phone.h}` } as CSSProperties;
  return <section id={id} className={s.room} data-room={id} aria-label={label} style={hatch}>
    {id !== "living" && <div className={s.slab} aria-hidden="true"><i /></div>}
    <div className={s.stage} data-stage={id} style={style}>{children}</div>
  </section>;
}

function Living({ cat, onKey, play }: Shared) {
  const caps = useRef<HTMLDivElement>(null);
  const hit = useCallback((i: number) => {
    const el = caps.current?.children[i]; if (!el || !cat.current) return;
    tap(el); void play("kalimba", i);
    const narrow = matchMedia("(max-width: 820px)").matches;
    cat.current.hop(narrow ? (i < 3 ? (i - 1) * 1.2 : Math.max(-1.2, Math.min(1.2, (i - 4.5) * 1.2))) : (i - 3) * 1.56);
  }, [cat, play]);
  useEffect(() => {
    onKey("living", ({ letter }) => {
      const i = NAME.indexOf(letter.toUpperCase());
      if (i >= 0) return hit(i);
      const under = matchMedia("(max-width: 820px)").matches ? Math.round(cat.current!.x / 1.2) + 1 : Math.round(cat.current!.x / 1.56) + 3;
      tap(caps.current?.children[under]); void play("kalimba", under); cat.current!.type();
    });
  }, [cat, hit, onKey, play]);
  const still = place(both(v => { const h = HOMES.living[v], a = project(VIEWS.living[v], h.x, h.y, h.z), w = a.unit * 2.41, r = VIEWS.living[v].w / VIEWS.living[v].h; return [a.left - w / 2, a.top - w * r * .886, w, w * r]; }));
  return <Room id="living" label="Keypals" style={door("keypals")}>
    <Picture file="living" first />
    <div className={`${s.words} ${s.hero}`}>
      <h1 className={s.sr}>Keypals</h1>
      <p>A 3D cat that lives on your desktop and plays a sound for every key you press.</p>
      <a className={s.btn} href={SITE} target="_blank" rel="noreferrer">Visit keypals.app</a>
    </div>
    <div ref={caps} role="group" aria-label="Keycaps that spell Keypals">{NAME.map((c, i) => <button key={c} type="button" className={`${s.piece} ${s.cap}`} style={place(PIECES.living[`cap-${c}`])} aria-label={c} onPointerDown={e => { if (e.pointerType === "mouse") hit(i); }} onClick={e => { if (e.detail === 0 || (e.nativeEvent as PointerEvent).pointerType !== "mouse") hit(i); }}>
      <picture><source media="(max-width: 820px)" srcSet={`${DIR}/living-phone--cap-${c}.webp`} /><img src={`${DIR}/living--cap-${c}.webp`} alt="" draggable={false} /></picture>
    </button>)}</div>
    <picture><source media="(max-width: 820px)" srcSet={`${DIR}/living-phone--lip0.webp`} /><img className={s.piece} style={place(PIECES.living.lip0)} src={`${DIR}/living--lip0.webp`} alt="" data-lip="0" draggable={false} /></picture>
    <img className={`${s.piece} ${s.onlyPhone}`} style={place({ desk: [0, 0, 0, 0], phone: PIECES.living.lip1.phone })} src={`${DIR}/living-phone--lip1.webp`} alt="" loading="lazy" draggable={false} />
    <img className={s.piece} style={still} src={`${DIR}/cat-still.webp`} alt="An orange 3D cat sitting on the keycaps" data-still draggable={false} />
  </Room>;
}

function Hall({ cat, onKey, play, pack }: Shared) {
  const [coat, setCoat] = useState(0);
  const now = useRef(0);
  const wear = useCallback((i: number) => {
    now.current = i; setCoat(i); void play(pack.current); void cat.current?.setCoat(COATS[i].id);
    cat.current?.preload(COATS[(i + 1) % COATS.length].id);
  }, [cat, pack, play]);
  useEffect(() => { onKey("hall", () => wear((now.current + 1) % COATS.length)); }, [onKey, wear]);
  return <Room id="hall" label="Coats">
    <Picture file="hall" />
    <div className={`${s.words} ${s.hallWords}`}><h2>Press a key. Get a cat.</h2><p>Type, or pick one from the wall.</p></div>
    <div role="group" aria-label="Coats">{COATS.map((c, i) => <button key={c.id} type="button" className={`${s.piece} ${s.frame}`} style={place(PIECES.hall[`frame-${c.id}`])} aria-pressed={i === coat} aria-label={`${c.name} coat`} onPointerEnter={() => cat.current?.preload(c.id)} onClick={() => wear(i)}>
      <picture><source media="(max-width: 820px)" srcSet={`${DIR}/hall-phone--frame-${c.id}.webp`} /><img src={`${DIR}/hall--frame-${c.id}.webp`} alt="" loading="lazy" draggable={false} /></picture>
    </button>)}</div>
    <span className={s.sr} aria-live="polite">{COATS[coat].name} coat</span>
  </Room>;
}

function Desk({ cat, onKey, play, pack, setPack }: Shared) {
  const [board, setBoard] = useState(1);
  const down = useRef<HTMLDivElement>(null);
  const press = useCallback((code: string) => {
    const key = KEYS[code] ?? KEYS.Space, host = down.current; if (!host) return;
    let el = host.querySelector<HTMLElement>(`[data-key="${code}"]`);
    if (!el) {
      const [x, y, w, h] = key; el = document.createElement("i"); el.dataset.key = code;
      Object.assign(el.style, { left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, backgroundSize: `${1e4 / w}% ${1e4 / h}%`, backgroundPosition: `${(x / (100 - w)) * 100}% ${(y / (100 - h)) * 100}%` });
      host.append(el); void el.offsetWidth;
    }
    tap(el); void play(pack.current); cat.current?.type();
  }, [cat, pack, play]);
  useEffect(() => { onKey("desk", ({ code }) => press(code)); }, [onKey, press]);
  const nearest = (e: React.PointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * 100, y = ((e.clientY - b.top) / b.height) * 100;
    const [code] = Object.entries(KEYS).reduce<[string, number]>((best, [k, [l, t, w, h]]) => {
      const d = Math.hypot(Math.max(l - x, 0, x - l - w), Math.max(t - y, 0, y - t - h) / 3); return d < best[1] ? [k, d] : best;
    }, ["Space", 1e9]);
    press(code);
  };
  return <Room id="desk" label="Keyboard">
    <Picture file="desk" />
    <div className={`${s.words} ${s.deskWords}`}><h2>Change the board, change the sound.</h2><p>Every keycap and switch part changes what you hear.</p></div>
    <div className={s.boards} role="group" aria-label="Keyboards">{BOARDS.map((b, i) => <button key={b.pack} type="button" aria-pressed={i === board} aria-label={`${b.name}: ${b.label}`} onClick={() => { setBoard(i); setPack(b.pack); void play(b.pack); cat.current?.type(); }}>
      <img src={`${DIR}/board-${i}-thumb.webp`} width="360" height="113" alt="" loading="lazy" /><span>{b.name}</span>
    </button>)}</div>
    <div className={s.board} data-board={board} onPointerDown={nearest} role="img" aria-label={BOARDS[board].label}>
      <img src={`${DIR}/board-${board}-up.webp`} width="1800" height="567" alt="" loading="lazy" draggable={false} />
      <div ref={down} className={s.down} style={{ "--down": `url(${DIR}/board-${board}-down.webp)` } as CSSProperties} />
    </div>
  </Room>;
}

function Play({ cat, onKey, play, pack, toy }: Shared & { toy: RefObject<HTMLButtonElement | null> }) {
  const [room, setRoom] = useState(0);
  const [seen, setSeen] = useState<number[]>([0]);
  useEffect(() => { onKey("play", () => { void play(pack.current); cat.current?.type(); }); }, [cat, onKey, pack, play]);
  const move = (e: React.PointerEvent) => { if (!(e.target as Element).closest("[data-rooms]")) cat.current?.tease(e.clientX, e.clientY); };
  const steps: Record<string, [number, number]> = { ArrowLeft: [-.7, 0], ArrowRight: [.7, 0], ArrowUp: [0, .7], ArrowDown: [0, -.7] };
  return <Room id="play" label="Playroom">
    <div className={s.playroom} onPointerMove={move} onPointerDown={move}>
      {seen.map(i => <div key={i} className={s.swap} data-on={i === room}><Picture file={ROOMS[i].file} /></div>)}
      <div className={`${s.words} ${s.playWords}`} data-night={room === 3 || undefined}>
        <h2>Four rooms, six pieces of furniture, one cat.</h2><p>Move the feather around. The cat will climb after it.</p>
        <div className={s.pick} role="group" aria-label="Rooms" data-rooms>{ROOMS.map((r, i) => <button key={r.file} type="button" aria-pressed={i === room} onClick={() => { setSeen(v => (v.includes(i) ? v : [...v, i])); setRoom(i); void play(pack.current); }}>{r.name}</button>)}</div>
      </div>
    </div>
    <div className={s.toys}><button ref={toy} type="button" className={s.toy} aria-label="Feather toy. Move it with the arrow keys." onKeyDown={e => { const d = steps[e.key]; if (d) { e.preventDefault(); cat.current?.nudge(...d); } }}><img src={`${DIR}/feather.webp`} width="320" height="320" alt="" loading="lazy" draggable={false} /></button></div>
  </Room>;
}

function Workshop() {
  const [cut, setCut] = useState(52);
  return <Room id="work" label="How it was made">
    <Picture file="work" />
    <div className={s.easel} style={{ ...spot("work", [-2.9, 3.45, -3.5, 5.2, 4], [0, 4.2, -3.5, 4.3, 3.4]), "--cut": `${cut}%` } as CSSProperties}>
      <img src={`${DIR}/make-wire.webp`} width="900" height="900" alt="The cat model as a wire mesh" loading="lazy" draggable={false} />
      <img className={s.fur} src={`${DIR}/make-fur.webp`} width="900" height="900" alt="The same cat with fur and colour" loading="lazy" draggable={false} />
      <span aria-hidden="true" />
      <input type="range" min="0" max="100" value={cut} onChange={e => setCut(+e.target.value)} aria-label="Wipe between the mesh and the finished cat" />
    </div>
    <div className={`${s.words} ${s.workWords}`}>
      <h2>Built and launched in December 2026.</h2>
      <dl><div><dt>The cat</dt><dd>Made in Blender by script, with 17 coats and 30 animations.</dd></div>
        <div><dt>The sound</dt><dd>An audio engine in Rust, with four background loops.</dd></div>
        <div><dt>The shop</dt><dd>The core app is free. The full version is a one-time purchase.</dd></div></dl>
    </div>
  </Room>;
}

function Study({ cat, onKey, play, pack }: Shared) {
  const [text, setText] = useState("");
  const [look, setLook] = useState(0);
  const paws = useRef<HTMLSpanElement>(null), side = useRef(0), rest = useRef(0);
  const paw = useCallback(() => {
    const el = paws.current; if (!el) return;
    side.current = side.current === 1 ? 2 : 1; el.style.setProperty("--paw", String(side.current));
    clearTimeout(rest.current); rest.current = window.setTimeout(() => el.style.setProperty("--paw", "0"), 900);
  }, []);
  const type = () => { void play(pack.current); cat.current?.type(); paw(); };
  useEffect(() => { onKey("study", ({ letter }) => { setText(t => (t + letter).slice(-400)); void play(pack.current); cat.current?.type(); paw(); }); }, [cat, onKey, pack, paw, play]);
  return <Room id="study" label="Desktop cats">
    <Picture file="study" />
    <div className={`${s.words} ${s.studyWords}`}><h2>Two more cats, outside the window.</h2><p>One sits in the corner of the screen and types when you type. The other is made of pixels and walks along the taskbar.</p></div>
    <div className={s.screen} style={spot("study", [-1.35, 3, -.4, 7, 4.05], [0, 3.95, -.4, 4.3, 4.6])}>
      <label className={s.sr} htmlFor="note">Type a note</label>
      <textarea id="note" value={text} placeholder="Type something here" spellCheck={false} maxLength={400} onChange={e => { if (e.target.value.length !== text.length) type(); setText(e.target.value); }} />
      <button type="button" className={s.typist} aria-label="Give the typing cat something else to wear" onClick={() => { setLook(l => (l + 1) % 4); type(); }}><span ref={paws} style={{ "--look": look } as CSSProperties} /></button>
      <div className={s.taskbar} data-taskbar aria-hidden="true" />
      <PixelCat onPet={() => void play(pack.current)} />
    </div>
  </Room>;
}

function Cinema({ cat, onKey, play, pack }: Shared) {
  const [on, setOn] = useState(false);
  const film = useRef<HTMLVideoElement>(null);
  useEffect(() => { onKey("tv", () => { if (film.current?.paused) void play(pack.current); cat.current?.type(); }); }, [cat, onKey, pack, play]);
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => { if (!e.isIntersecting) film.current?.pause(); });
    seen.observe(film.current!); return () => seen.disconnect();
  }, []);
  const watch = (v: boolean) => { setOn(v); cat.current?.watch(v); };
  return <Room id="tv" label="Launch film">
    <Picture file="tv" />
    <div className={s.dim} data-on={on} />
    <div className={`${s.words} ${s.tvWords}`}><h2>The launch film</h2></div>
    <video ref={film} className={s.film} style={spot("tv", [.9, 3.3, -3.54, 7.4, 4.1625], [0, 4.35, -3.54, 4.35, 2.447])} controls playsInline preload="none" poster={`${IMG}/film-poster.webp`} aria-label="Keypals launch film, 42 seconds" onPlay={() => watch(true)} onPause={() => watch(false)} onEnded={() => watch(false)}>
      <source src={`${VID}/keypals-film-1080.webm`} type="video/webm" /><source src={`${VID}/keypals-film-720.mp4`} type="video/mp4" />
    </video>
  </Room>;
}

function Bedroom({ cat, onKey, play, pack }: Shared) {
  useEffect(() => { onKey("bed", () => { void play(pack.current, undefined, .28); cat.current?.type(); }); }, [cat, onKey, pack, play]);
  const panes = (cols: number, x: number, y: number, w: number, h: number, v: "desk" | "phone") => Array.from({ length: cols * 2 }, (_, i) => {
    const c = i % cols, r = Math.floor(i / cols), pw = w / cols, ph = h / 2;
    return rect(VIEWS.bed[v], x - w / 2 + pw * (c + .5), y + ph * (r + .5), -3.98, pw - .1, ph - .1);
  });
  return <Room id="bed" label="Bedroom">
    <Picture file="bed" />
    {panes(3, 2.3, 2.2, 4.6, 3.35, "desk").map((b, i) => <div key={i} className={`${s.piece} ${s.rain} ${s.onlyDesk}`} style={place({ desk: b, phone: b })} aria-hidden="true"><i /></div>)}
    {panes(2, 0, 2.7, 3.1, 3, "phone").map((b, i) => <div key={i} className={`${s.piece} ${s.rain} ${s.onlyPhone}`} style={place({ desk: b, phone: b })} aria-hidden="true"><i /></div>)}
    <div className={`${s.words} ${s.bedWords}`}><h2>It hears your keys. It never reads your words.</h2><p>Works offline. No account.</p></div>
    <picture><source media="(max-width: 820px)" srcSet={`${DIR}/bed-phone--rim.webp`} /><img className={`${s.piece} ${s.rim}`} style={place(PIECES.bed.rim)} src={`${DIR}/bed--rim.webp`} alt="" loading="lazy" draggable={false} /></picture>
  </Room>;
}

export function House() {
  const play = useKeySound();
  const house = useRef<HTMLElement>(null), actor = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), shadow = useRef<HTMLDivElement>(null), toy = useRef<HTMLButtonElement>(null);
  const cat = useRef<Cat | null>(null), pack = useRef("kalimba"), keys = useRef<Partial<Record<RoomId, (k: Key) => void>>>({});
  const onKey = useCallback((id: RoomId, run: (k: Key) => void) => { keys.current[id] = run; }, []);
  const setPack = useCallback((name: string) => { pack.current = name; }, []);
  useEffect(() => {
    const c = cat.current = new Cat({ house: house.current!, actor: actor.current!, canvas: canvas.current!, shadow: shadow.current!, toy: toy.current!, still: house.current!.querySelector("[data-still]") });
    const look = (e: PointerEvent) => c.look(e.clientX, e.clientY);
    const key = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || e.key === " " || (e.target as Element).closest?.("input,textarea,video,select")) return;
      const box = house.current!.getBoundingClientRect(); if (box.bottom < innerHeight * .3) return;
      const any = () => { void play(pack.current); c.type(); };
      (keys.current[c.room] ?? any)({ letter: e.key, code: e.code });
    };
    addEventListener("pointermove", look, { passive: true }); addEventListener("pointerdown", look, { passive: true }); addEventListener("keydown", key);
    return () => { removeEventListener("pointermove", look); removeEventListener("pointerdown", look); removeEventListener("keydown", key); c.destroy(); cat.current = null; };
  }, [play]);
  const all: Shared = { cat, onKey, setPack, pack, play };
  return <><SiteBar project={WORK.keypals} />
    <main id="content" tabIndex={-1} ref={house} className={s.house}>
      <Living {...all} /><Hall {...all} /><Desk {...all} /><Play {...all} toy={toy} /><Workshop /><Study {...all} /><Cinema {...all} /><Bedroom {...all} />
      <div ref={shadow} className={s.shadow} aria-hidden="true" />
      <div ref={actor} className={s.actor} data-cat><canvas ref={canvas} aria-hidden="true" /><button type="button" aria-label="Pet the cat" onClick={() => { void play(pack.current, undefined, cat.current?.room === "bed" ? .28 : .7); cat.current?.pet(); }} /></div>
    </main>
    <SiteEnd project="keypals" /></>;
}
