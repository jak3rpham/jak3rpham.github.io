"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { SiteBar, SiteEnd, door } from "@/components/frame/Frame";
import { useSeen } from "@/components/lab/hooks";
import { WORK } from "@/lib/lab/content";
import s from "./Vitalite.module.css";

const DEMO = "/vitalite/demo/", THEME = `${DEMO}theme/`;
const CLOTHES = [
  { id: "moments-hoodie", name: "The Moments Boxy Hoodie", colours: [["grey", "Grey", "#b9babc"], ["pure-white", "White", "#fff"]] },
  { id: "pink-graffiti", name: "Pink Graffiti", colours: [["black", "Black", "#111"], ["white", "White", "#fff"]] },
  { id: "graffiti-blue", name: "Iconic", colours: [["black", "Black", "#111"], ["white", "White", "#fff"]] },
  { id: "porsche", name: "Need Money For Porsche", colours: [["black", "Black", "#111"], ["white", "White", "#fff"]] },
];
const PAGES = [["shop.html", "Shop"], ["product.html", "Product"], ["cart.html", "Cart"], ["size-guide.html", "Size guide"]];
const PHOTOS = [[
  { n: 5, w: 1400, h: 933, alt: "A woman seen from behind in the black Iconic T-shirt with a blue flower print" },
  { n: 3, w: 933, h: 1400, alt: "A man in sunglasses and the grey hoodie" },
], [
  { n: 1, w: 1050, h: 1400, alt: "A woman in the grey hoodie on a bench outside a blue shopfront" },
  { n: 4, w: 1120, h: 1400, alt: "A woman with headphones in the white Pink Graffiti T-shirt" },
  { n: 2, w: 1050, h: 1400, alt: "A woman in the black Pink Graffiti T-shirt crouching by a glass door" },
]];
const STEPS = 24;
const FRAMES = Array.from({ length: STEPS }, (_, i) => `${DEMO}wp-content/uploads/seq/0823/${String(1 + Math.round(i * 95 / (STEPS - 1))).padStart(3, "0")}.webp`);

function Garment({ item, back, onTurn }: { item: (typeof CLOTHES)[number]; back: boolean; onTurn: () => void }) {
  const [colour, setColour] = useState(0);
  const file = `${THEME}products/${item.id}-${item.colours[colour][0]}`;
  return <li className={s.garment}>
    <button type="button" className={s.card} data-back={back} onClick={onTurn} aria-label={`${item.name}, ${item.colours[colour][1].toLowerCase()}, ${back ? "back" : "front"}. Turn around`}>
      <span className={s.sides}>{["front", "back"].map(side => <img key={side} src={`${file}-${side}.webp`} alt="" width="1000" height="1000" loading="lazy" />)}</span>
    </button>
    <h3>{item.name}</h3>
    <div className={s.dots} role="group" aria-label={`${item.name} colour`}>{item.colours.map(([id, name, hex], i) => <button key={id} type="button" aria-label={name} title={name} aria-pressed={i === colour} onClick={() => setColour(i)}><i style={{ background: hex }} /></button>)}</div>
  </li>;
}

function Clothes() {
  const [back, setBack] = useState(() => CLOTHES.map(() => false));
  const all = back.every(Boolean);
  return <section id="clothes" className={s.clothes}>
    <div className={s.railHead}><h2>The clothes</h2><button type="button" className={s.btn} onClick={() => setBack(back.map(() => !all))}>{all ? "Show front" : "Show back"}</button></div>
    <ul data-in className={s.rail}>{CLOTHES.map((item, i) => <Garment key={item.id} item={item} back={back[i]} onTurn={() => setBack(b => b.map((v, j) => (j === i ? !v : v)))} />)}</ul>
  </section>;
}

function Mirror() {
  const canvas = useRef<HTMLCanvasElement>(null), frames = useRef<HTMLImageElement[]>([]), want = useRef(0);
  const drag = useRef<{ x: number; at: number } | null>(null);
  const [at, setAt] = useState(0);
  const draw = () => {
    const ctx = canvas.current?.getContext("2d");
    const ready = frames.current.map((img, i) => ({ img, far: Math.abs(i - want.current) })).filter(f => f.img.complete && f.img.naturalWidth).sort((a, b) => a.far - b.far)[0];
    if (ctx && ready) ctx.drawImage(ready.img, 0, 0, ctx.canvas.width, ctx.canvas.height);
  };
  const load = () => {
    if (frames.current.length) return;
    frames.current = FRAMES.map((src, i) => { const img = new Image(); img.onload = () => { if (Math.abs(i - want.current) < 4) draw(); }; img.src = src; return img; });
  };
  const go = (n: number) => { want.current = Math.max(0, Math.min(STEPS - 1, Math.round(n))); setAt(want.current); load(); draw(); };
  const down = (e: PointerEvent<HTMLDivElement>) => { if (e.button) return; load(); drag.current = { x: e.clientX, at }; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent<HTMLDivElement>) => { if (drag.current) go(drag.current.at + (e.clientX - drag.current.x) / e.currentTarget.clientWidth * STEPS * 1.2); };
  const up = () => { drag.current = null; };
  return <section id="about-page" className={s.fitting}>
    <h2>About page</h2>
    <div className={s.mirror} onPointerEnter={load} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <img src={FRAMES[0]} alt="A man in the grey Vitalité hoodie standing in a concrete hall" width="2560" height="1440" loading="lazy" draggable={false} />
      <canvas ref={canvas} width="1600" height="900" aria-hidden="true" />
    </div>
    <div className={s.under}>
      <label className={s.turn}><span>Drag to turn</span><input type="range" min="0" max={STEPS - 1} value={at} onFocus={load} onChange={e => go(+e.target.value)} /></label>
      <p>The frames are AI-generated. <a href={`${DEMO}about.html`}>Open it</a></p>
    </div>
  </section>;
}

function Counter() {
  const screen = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0), [visit, setVisit] = useState(0);
  const [using, setUsing] = useState(false);
  useEffect(() => {
    const el = screen.current;
    if (!el) return;
    const ro = new ResizeObserver(() => { const w = el.clientWidth, k = w > 600 ? w / 1280 : 1; el.style.setProperty("--k", String(k)); });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return <section id="shop" className={s.counter}>
    <div className={s.counterHead}><h2>The shop</h2><p>Built with WordPress and WooCommerce.</p></div>
    <div className={s.top}>
      <div className={s.till}>
        <div className={s.tabs} role="group" aria-label="Shop pages">{PAGES.map(([file, name], i) => <button key={file} type="button" aria-pressed={i === page} onClick={() => { setPage(i); setVisit(visit + 1); }}>{name}</button>)}</div>
        <div ref={screen} className={s.screen} data-using={using}><iframe key={visit} src={DEMO + PAGES[page][0]} title={`Vitalité demo, ${PAGES[page][1].toLowerCase()} page`} loading="lazy" inert={!using} /></div>
      </div>
      <img className={s.phone} src="/images/vitalite/shop-mobile.webp" alt="The shop on a phone" width="780" height="1688" loading="lazy" />
    </div>
    <div className={s.desk}>
      <button type="button" className={s.btn} aria-pressed={using} onClick={() => setUsing(!using)}>{using ? "Stop using it" : "Use this page"}</button>
      <a href={DEMO + PAGES[page][0]}>Open full size</a>
      <p>This is a demo, so checkout doesn’t work.</p>
    </div>
  </section>;
}

export function Vitalite() {
  const root = useSeen<HTMLElement>();
  return <><SiteBar project={WORK.vitalite} />
    <main id="content" tabIndex={-1} ref={root} className={s.page}>
      <section id="hero" className={s.hero}>
        <div className={s.opening}><div className={s.view} style={door("vitalite")}><img src="/images/vitalite/hero.webp" alt="A man in sunglasses and the grey Vitalité hoodie in a concrete hall" width="1920" height="1080" fetchPriority="high" /></div></div>
        <div className={s.landing}>
          <h1><img src={`${THEME}assets/vitalite-wordmark-trim.png`} alt="Vitalité" width="697" height="137" /></h1>
          <p>I designed and built this online shop for a Saigon streetwear label.</p>
          <a className={s.btn} href={DEMO}>Open the demo</a>
        </div>
        <div className={s.stairs} aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <i key={i} />)}</div>
      </section>
      <Clothes />
      <Mirror />
      <Counter />
      <section id="photos" className={s.corridor}>
        <h2>Photos from Vitalité</h2>
        <div className={s.photos}>{PHOTOS.map(row => <div key={row[0].n}>{row.map(p => <img key={p.n} style={{ flexGrow: p.w / p.h }} src={`${THEME}assets/gallery/0${p.n}-model.webp`} alt={p.alt} width={p.w} height={p.h} loading="lazy" />)}</div>)}</div>
      </section>
    </main>
    <SiteEnd project="vitalite" /></>;
}
