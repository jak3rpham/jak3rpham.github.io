"use client";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type FocusEvent, type KeyboardEvent, type PointerEvent } from "react";
import { SiteBar, SiteEnd, door } from "@/components/frame/Frame";
import { WebGLLogo3D } from "@/components/WebGLLogo3D";
import { NUMBERS, WORK } from "@/lib/lab/content";
import { createCamera, MAX, monthAt, WIDE, type Camera } from "./camera";
import { at, FILTERS, FIRST, H, IMG, isVideo, kindName, LINE, MONTH, MONTHS, PIECES, tall, TOOL, WALL, type Piece } from "./data";
import { Chart, Opened, Play } from "./Opened";
import s from "./Wall.module.css";

const SITE = "https://terra-plat.vn";
const box = (x: number, y: number, w: number, h?: number) => ({ "--x": x, "--y": y, "--w": w, ...(h ? { "--h": h } : {}) }) as CSSProperties;
const sizes = (p: Piece, z = 1) => `${WIDE} ${Math.ceil(p.wide / H * 90 * z)}vh, ${Math.ceil(p.pw / 10)}vw`;
const tilt = (p: Piece) => ["post", "reel", "article"].includes(p.kind) ? ((p.x * 7 + p.y * 3) % 5 - 2) * .55 : 0;
const path = LINE.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join("");

function Hung({ p, dim, open }: { p: Piece; dim: boolean; open: (id: string, el: HTMLElement) => void }) {
  const style = { ...box(p.x, p.y, p.wide), "--px": p.px, "--py": p.py, "--pw": p.pw, "--r": `${tilt(p)}deg`, aspectRatio: p.ar } as CSSProperties;
  return <button type="button" id={p.id} data-kind={p.kind} data-dim={dim || undefined} className={s.piece} style={style} aria-label={p.kind === "tool" ? undefined : `${kindName(p)}: ${p.t}`} onClick={e => open(p.id, e.currentTarget)}>
    {p.kind === "tool"
      ? <><b>{p.t}</b><span>{TOOL[p.id].short}</span></>
      : <><img src={`${IMG}/${p.id}-s.webp`} srcSet={`${IMG}/${p.id}-s.webp ${p.sw}w, ${IMG}/${p.id}.webp ${p.w}w`} sizes={sizes(p)} alt="" width={p.w} height={p.h} loading="lazy" decoding="async" draggable={false} />{isVideo(p) && <Play />}</>}
  </button>;
}

export function Terra() {
  const stage = useRef<HTMLElement>(null), world = useRef<HTMLDivElement>(null), strip = useRef<HTMLDivElement>(null), cam = useRef<Camera | null>(null);
  const [shown, setShown] = useState<string | null>(null), [filter, setFilter] = useState(-1), [zoom, setZoom] = useState(1), [here, setHere] = useState("");
  const match = (p: Piece) => filter < 0 || FILTERS[filter].kinds.includes(p.kind);

  useEffect(() => {
    const st = stage.current!, wo = world.current!, bar = strip.current!, media = matchMedia(WIDE);
    const imgs = PIECES.map(p => [p, document.getElementById(p.id)?.querySelector("img")] as const);
    const mark = (x: number, w: number) => { bar.style.setProperty("--at", String(x / WALL)); bar.style.setProperty("--span", String(w / WALL)); };
    const name = (x: number) => { const m = monthAt(x, MONTH); setHere(m < 0 || m > 21 ? "" : MONTHS[m]); };
    let known = 1;
    const c = createCamera(st, wo, v => {
      mark(v.x, v.w); name(v.x + v.w / 2);
      for (const [p, i] of imgs) if (i && i.loading === "lazy" && p.x < v.x + v.w * 1.7 && p.x + p.wide > v.x - v.w * .7) i.loading = "eager";
      if (v.x + v.w > LINE[3][0]) st.dataset.drawn = "";
    }, v => {
      setZoom(v.z); if (Math.abs(v.z - known) < .15) return; known = v.z;
      for (const [p, i] of imgs) if (i) i.sizes = sizes(p, v.z);
    });
    cam.current = c;
    const zones = [...wo.querySelectorAll<HTMLElement>("[data-m]")];
    let raf = 0;
    const scroll = () => { raf = raf || requestAnimationFrame(() => {
      raf = 0; if (c.on) return;
      const mid = innerHeight * .45; let x = 0;
      for (const z of zones) { const r = z.getBoundingClientRect(), m = +z.dataset.m!; if (r.top > mid || !r.height) continue; const k = Math.min(1, (mid - r.top) / r.height); x = m === -2 ? 976 + 720 * k : m < 0 ? 1700 + 960 * k : m > 21 ? FIRST + 22 * MONTH + k * (WALL - FIRST - 22 * MONTH) : FIRST + (m + Math.min(.99, k)) * MONTH; }
      mark(Math.max(0, x - 60), 120); name(x);
    }); };
    const mode = () => { c.enable(media.matches); scroll(); };
    mode(); media.addEventListener("change", mode); addEventListener("scroll", scroll, { passive: true });
    return () => { c.destroy(); cam.current = null; media.removeEventListener("change", mode); removeEventListener("scroll", scroll); cancelAnimationFrame(raf); };
  }, []);

  const where = (el: Element) => { const c = cam.current!, a = el.getBoundingClientRect(), b = stage.current!.getBoundingClientRect(), v = c.view, k = v.h / b.height; return { x: v.x + (a.left - b.left) * k, y: v.y + (a.top - b.top) * k, w: a.width * k, h: a.height * k }; };
  const focus = (e: FocusEvent) => { const c = cam.current; if (c?.on && e.target !== stage.current && e.target.matches(":focus-visible")) c.show(where(e.target)); };
  const keys = (e: KeyboardEvent) => {
    const c = cam.current; if (!c?.on || e.ctrlKey || e.metaKey || e.altKey) return;
    const move: Record<string, () => void> = { ArrowLeft: () => c.by(-.3, 0), ArrowRight: () => c.by(.3, 0), Home: () => c.go({ ...c.view, x: 0 }, false), End: () => c.go({ ...c.view, x: WALL }, false), "+": () => c.zoom(1.4, false), "=": () => c.zoom(1.4, false), "-": () => c.zoom(1 / 1.4, false), ...(c.view.z > 1.01 ? { ArrowUp: () => c.by(0, -.3), ArrowDown: () => c.by(0, .3) } : {}) };
    if (move[e.key]) { e.preventDefault(); move[e.key](); }
  };
  const jump = (e: PointerEvent<HTMLDivElement>, smooth: boolean) => {
    const r = e.currentTarget.getBoundingClientRect(), x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * WALL, c = cam.current;
    if (c?.on) return c.centre(x, smooth);
    const m = x < 1700 ? -2 : Math.max(-1, Math.min(22, monthAt(x, MONTH))), zones = [...world.current!.querySelectorAll<HTMLElement>("[data-m]")];
    const z = x < 940 ? stage.current! : zones.find(z => +z.dataset.m! >= m)!;
    window.scrollTo({ top: z.getBoundingClientRect().top + scrollY - 70 });
  };
  const pick = (i: number) => {
    setFilter(i); const c = cam.current; if (i < 0 || !c?.on) return;
    const v = c.view, set = PIECES.filter(p => FILTERS[i].kinds.includes(p.kind)), mid = (p: Piece) => p.x + p.wide / 2;
    if (set.some(p => mid(p) > v.x && mid(p) < v.x + v.w)) return;
    c.centre(mid(set.sort((a, b) => Math.abs(mid(a) - v.x - v.w / 2) - Math.abs(mid(b) - v.x - v.w / 2))[0]));
  };
  const from = useRef<DOMRect | null>(null);
  const open = (id: string, el: HTMLElement) => { from.current = el.matches(":focus-visible") ? null : el.getBoundingClientRect(); setShown(id); };
  const closed = useCallback((id: string) => {
    setShown(null); const el = document.getElementById(id), c = cam.current; if (!el) return;
    el.focus({ preventScroll: !!c?.on });
    if (c?.on) { const p = PIECES.find(p => p.id === id); if (p) c.show({ x: p.x, y: p.y, w: p.wide, h: p.wide / p.ar }); }
  }, []);
  const zone = (m: number, title: string) => <section key={m} className={s.zone} data-m={m} data-empty={!tall(m) || undefined} aria-label={title} style={{ "--tall": tall(m) } as CSSProperties}>
    {m >= 0 && m < 22 && <h2 className={s.month} style={box(FIRST + m * MONTH, 1392, MONTH)}>{title}</h2>}
    {m === -2 && <h2 className={s.head} style={box(976, 30, 700)}>Videos I edited</h2>}
    {m === -1 && <h2 className={s.head} style={box(1702, 30, 940)}>Tools and a page I built</h2>}
    {m === 22 && <h2 className={s.head} style={box(FIRST + 22 * MONTH + 20, 30, 640)}>More videos</h2>}
    <div className={s.hang}>{at(m).map(p => <Hung key={p.id} p={p} dim={!match(p)} open={open} />)}</div>
  </section>;

  return <><SiteBar project={WORK.terra} />
    <main id="content" tabIndex={-1} className={s.wall}>
      <link rel="expect" href="#publisher" {...{ blocking: "render" }} />
      <section ref={stage} className={s.stage} style={door("terra")} tabIndex={0} aria-label="Wall of work, Sep 2024 to Jun 2026. Arrow keys move it, plus and minus zoom." onKeyDown={keys} onFocus={focus}>
        <div ref={world} className={s.world} style={{ "--wall": WALL } as CSSProperties}>
          <div className={s.poster} style={box(36, 36, 900, 1428)}>
            <div className={s.logo}><WebGLLogo3D className="h-full w-full" /></div>
            <h1>terra</h1>
            <p className={s.lead}>Marketing for an HR and payroll company in Vietnam, in a team of three.</p>
            <p>Digital Marketing Executive, Sep 2024 to Jun 2026</p>
            <p>The web pages, tools, post visuals and video edits are mine. Articles, brochures, webinars and banners are the team’s work.</p>
            <a className={s.btn} href={SITE} target="_blank" rel="noreferrer">Visit terra-plat.vn</a>
          </div>
          <svg className={s.string} viewBox={`0 0 ${WALL} ${H}`} aria-hidden="true">
            <path className={s.under} d={`${path}L${LINE[16][0]} 1375L${LINE[0][0]} 1375Z`} />
          </svg>
          {zone(-2, "Videos I edited")}
          {zone(-1, "Tools and a page I built")}
          {MONTHS.map((t, m) => at(m).length || m === 6 ? [
            zone(m, t),
            m === 5 && <div key="search" className={s.search}>
              <button type="button" id="chart" className={s.chartBtn} style={box(FIRST + 5.45 * MONTH, 30, 900, 250)} onClick={e => open("chart", e.currentTarget)}>
                <b>Search traffic</b><span>Monthly clicks from Google, Dec 2024 to Apr 2026</span><Chart />
              </button>
              <dl style={box(FIRST + 5.13 * MONTH, 325, 945, 505)}>{NUMBERS.map(x => <div key={x.t}><dd>{x.n.replace("→", "to")}</dd><dt>{x.t}</dt></div>)}</dl>
              <p className={s.peak} style={box(FIRST + 19.06 * MONTH, 40, 460, 310)}>Peak in March 2026: 2,137 clicks a day, up from 175. Traffic dropped in April.</p>
            </div>,
          ] : null)}
          {zone(22, "More videos")}
          <svg className={`${s.string} ${s.over}`} viewBox={`0 0 ${WALL} ${H}`} aria-hidden="true">
            <path className={s.shade} d={path} /><path className={s.thread} d={path} pathLength={1} />
            {LINE.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === 15 ? 24 : 13} />)}
          </svg>
        </div>
      </section>
      <div className={s.controls}>
        <div className={s.filters} role="group" aria-label="Show one kind of work">
          <button type="button" aria-pressed={filter < 0} onClick={() => pick(-1)}>All</button>
          {FILTERS.map((f, i) => <button key={f.t} type="button" aria-pressed={filter === i} onClick={() => pick(i)}>{f.t}</button>)}
        </div>
        <div ref={strip} className={s.strip} aria-hidden="true"
          onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); jump(e, true); }}
          onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId) && (e.movementX || e.pointerType === "touch")) jump(e, false); }}>
          <svg viewBox={`0 0 ${WALL} ${H}`} preserveAspectRatio="none">
            <rect className={s.home} x="36" y="36" width="900" height="1428" />
            {PIECES.map(p => <rect key={p.id} data-dim={!match(p) || undefined} data-kind={p.kind} x={p.x} y={p.y} width={p.wide} height={p.wide / p.ar} />)}
            <path d={path} vectorEffect="non-scaling-stroke" />
          </svg>
          <i />
        </div>
        <output className={s.here}>{here || <span className={s.hint}>Drag the wall</span>}</output>
        <div className={s.zoom} role="group" aria-label="Zoom">
          <button type="button" aria-label="Zoom out" disabled={zoom <= 1.01} onClick={() => cam.current?.zoom(1 / 1.6)}>−</button>
          <button type="button" aria-label="Zoom in" disabled={zoom >= MAX - .01} onClick={() => cam.current?.zoom(1.6)}>+</button>
        </div>
      </div>
    </main>
    <SiteEnd project="terra" />
    <Opened id={shown} ids={["chart", ...PIECES.filter(match).map(p => p.id)]} from={from} show={setShown} closed={closed} /></>;
}
