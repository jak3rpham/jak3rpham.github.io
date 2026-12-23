"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { REEL } from "@/components/home/HeroReel";
import { VideoLightbox } from "@/components/VideoLightbox";
import { ABOUT, ARU_YT, CHART, CHART_NOTE, CONTACT, FACTS, FILMS, NUMBERS, WORK, ext, type Work } from "@/lib/lab/content";
import { thumb } from "@/lib/videoData";
import { LabSwitch } from "../LabSwitch";
import { Clip, ReelLoop } from "../ReelLoop";
import { PIECES, PLACES, START, TABLE, TITLES, type Rect } from "./table";
import s from "./MatBan.module.css";

const at = (r: Rect & { r?: number }): React.CSSProperties => ({ left: r.x, top: r.y, width: r.w, height: r.h, rotate: r.r ? `${r.r}deg` : undefined });
const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);
const ease = (t: number) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function MatBan() {
  const view = useRef<HTMLDivElement>(null), table = useRef<HTMLDivElement>(null), lens = useRef<HTMLSpanElement>(null);
  const cam = useRef({ x: TABLE.w / 2, y: TABLE.h / 2, z: .3 });
  const raf = useRef(0);
  const [pick, setPick] = useState<Work | null>(null);
  const [place, setPlace] = useState("start");
  const [reel, setReel] = useState(false);
  const [film, setFilm] = useState<{ yt: string; title: string } | null>(null);

  const paint = useCallback(() => {
    const el = view.current, t = table.current;
    if (!el || !t) return;
    const c = cam.current, W = el.clientWidth, H = el.clientHeight;
    c.z = clamp(c.z, Math.min(W / TABLE.w, H / TABLE.h) * .96, 1.6);
    c.x = clamp(c.x, 0, TABLE.w); c.y = clamp(c.y, 0, TABLE.h);
    t.style.transform = `translate(${W / 2 - c.x * c.z}px,${H / 2 - c.y * c.z}px) scale(${c.z})`;
    if (lens.current) {
      const k = 190 / TABLE.w;
      lens.current.style.transform = `translate(${(c.x - W / 2 / c.z) * k}px,${(c.y - H / 2 / c.z) * k}px)`;
      lens.current.style.width = `${(W / c.z) * k}px`; lens.current.style.height = `${(H / c.z) * k}px`;
    }
  }, []);

  const fly = useCallback((to: { x: number; y: number; z: number }, ms = 850) => {
    cancelAnimationFrame(raf.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { cam.current = { ...to }; paint(); return; }
    const from = { ...cam.current }, t0 = performance.now();
    const step = (now: number) => {
      const p = clamp((now - t0) / ms, 0, 1), e = ease(p);
      const z = from.z * Math.pow(to.z / from.z, e);
      cam.current = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, z };
      paint();
      if (p < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, [paint]);

  const frame = useCallback((r: Rect, max = 1.05) => {
    const W = view.current!.clientWidth, H = view.current!.clientHeight, small = W < 760;
    const z = Math.min((W - (small ? 28 : 150)) / r.w, (H - (small ? 230 : 210)) / r.h, max);
    return { x: r.x + r.w / 2, y: r.y + r.h / 2 + (small ? 20 / z : 0), z };
  }, []);

  const goTo = (id: string) => {
    const p = PLACES.find(q => q.id === id)!;
    setPlace(id); setPick(null);
    fly(frame(view.current!.clientWidth < 760 ? p.lead : p.area));
  };
  const everything = () => { setPlace(""); setPick(null); fly({ x: TABLE.w / 2, y: TABLE.h / 2, z: .01 + Math.min(view.current!.clientWidth / TABLE.w, view.current!.clientHeight / TABLE.h) * .96 }); };
  const zoom = (k: number) => fly({ ...cam.current, z: clamp(cam.current.z * k, .15, 1.6) }, 260);
  const select = (r: Rect, w?: Work) => { setPlace(""); setPick(w ?? null); fly(frame(r, 1.25), 700); };

  useEffect(() => {
    const el = view.current!;
    const pts = new Map<number, { x: number; y: number }>();
    let moved = 0, vx = 0, vy = 0, last = 0, gap = 0;
    paint();
    const intro = window.setTimeout(() => fly(frame(START), 1500), 350);

    const down = (e: PointerEvent) => {
      if ((e.target as Element).closest("[data-fixed]")) return;
      cancelAnimationFrame(raf.current); clearTimeout(intro);
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) { moved = 0; vx = vy = 0; last = e.timeStamp; }
      if (pts.size === 2) { const [a, b] = [...pts.values()]; gap = Math.hypot(a.x - b.x, a.y - b.y); }
    };
    const move = (e: PointerEvent) => {
      const p = pts.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y, c = cam.current;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) {
        const [a, b] = [...pts.values()], g = Math.hypot(a.x - b.x, a.y - b.y);
        if (gap) c.z *= g / gap;
        gap = g; c.x -= dx / 2 / c.z; c.y -= dy / 2 / c.z; moved = 99;
      } else {
        moved += Math.abs(dx) + Math.abs(dy);
        if (moved < 6) return;
        if (!el.hasPointerCapture(e.pointerId)) { el.setPointerCapture(e.pointerId); el.dataset.drag = "true"; }
        const dt = Math.max(e.timeStamp - last, 1);
        last = e.timeStamp;
        vx = .7 * vx + .3 * (dx / dt); vy = .7 * vy + .3 * (dy / dt);
        c.x -= dx / c.z; c.y -= dy / c.z;
      }
      paint();
    };
    const up = (e: PointerEvent) => {
      if (!pts.delete(e.pointerId)) return;
      delete el.dataset.drag; gap = 0;
      if (pts.size || moved < 6 || e.timeStamp - last > 60 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      let t = performance.now();
      const glide = (now: number) => {
        const dt = now - t; t = now;
        cam.current.x -= vx * dt / cam.current.z; cam.current.y -= vy * dt / cam.current.z;
        const k = Math.pow(.995, dt); vx *= k; vy *= k;
        paint();
        if (Math.hypot(vx, vy) > .02) raf.current = requestAnimationFrame(glide);
      };
      raf.current = requestAnimationFrame(glide);
    };
    const click = (e: MouseEvent) => { if (moved >= 6) { e.preventDefault(); e.stopPropagation(); moved = 0; } };
    const wheel = (e: WheelEvent) => {
      if ((e.target as Element).closest("[data-fixed]")) return;
      e.preventDefault(); cancelAnimationFrame(raf.current); clearTimeout(intro);
      const c = cam.current, unit = e.deltaMode ? 30 : 1;
      if (e.ctrlKey || e.metaKey) {
        const px = e.clientX - el.clientWidth / 2, py = e.clientY - el.clientHeight / 2, z0 = c.z;
        c.z = clamp(c.z * Math.exp(-e.deltaY * unit * .0035), .15, 1.6);
        c.x += px / z0 - px / c.z; c.y += py / z0 - py / c.z;
      } else {
        c.x += (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * unit / c.z;
        c.y += (e.shiftKey ? 0 : e.deltaY) * unit / c.z;
      }
      paint();
    };
    const key = (e: KeyboardEvent) => {
      const d: Record<string, [number, number]> = { ArrowLeft: [-160, 0], ArrowRight: [160, 0], ArrowUp: [0, -160], ArrowDown: [0, 160] };
      if (e.key === "Escape") setPick(null);
      if (!d[e.key] || document.querySelector("iframe,video[controls]")) return;
      e.preventDefault();
      const c = cam.current;
      fly({ x: c.x + d[e.key][0] / c.z, y: c.y + d[e.key][1] / c.z, z: c.z }, 180);
    };
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    el.addEventListener("click", click, true); el.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("keydown", key); window.addEventListener("resize", paint);
    return () => {
      clearTimeout(intro); cancelAnimationFrame(raf.current);
      el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click, true); el.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", key); window.removeEventListener("resize", paint);
    };
  }, [fly, frame, paint]);

  const focus = (r: Rect, w?: Work) => (e: React.FocusEvent) => { if (e.target.matches(":focus-visible")) select(r, w); };

  return <main ref={view} className={s.view}>
    <div ref={table} className={s.table} style={{ width: TABLE.w, height: TABLE.h }}>
      <section className={s.start} style={at(START)}><h1>Ideas into actual things.</h1><p>I direct AI, connect disciplines, and make things happen. Drag anywhere to look around.</p>
        <div><button className={s.btn} onClick={() => goTo("products")}>Explore selected work</button><button className={`${s.btn} ${s.plain}`} onClick={() => setReel(true)}>Watch the reel</button></div></section>
      <button className={`${s.piece} ${s.reel}`} style={at({ x: 2830, y: 1010, w: 580, h: 326, r: 3 })} onClick={() => setReel(true)} aria-label="Watch the reel"><ReelLoop /></button>

      {TITLES.map(t => <h2 key={t.t} className={s.label} style={{ left: t.x, top: t.y }}>{t.t}</h2>)}
      {PIECES.map(p => <a key={p.id} href={p.work!.href} {...ext(p.work!.href)} draggable={false} aria-label={p.alt} className={`${s.piece} ${p.cut ? s.cut : ""}`} style={{ ...at(p), borderRadius: p.round }}
        onClick={e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); select(p, p.work); }} onFocus={focus(p, p.work)}>
        {p.clip ? <Clip src={p.clip} poster={p.src} once /> : <img src={p.src} alt="" draggable={false} loading="lazy" className={p.top ? s.top : undefined} style={{ borderRadius: p.round }} />}</a>)}

      <section className={s.growth} style={at({ x: 960, y: 140, w: 620, h: 640 })}><h2>terra</h2><p>{WORK.terra.line}</p><dl>{NUMBERS.map(n => <div key={n.t}><dd>{n.n}</dd><dt>{n.t}</dt></div>)}</dl></section>
      <figure className={s.sheet} style={at({ x: 1610, y: 200, w: 600, h: 370, r: 2 })}><svg viewBox="0 0 600 180" preserveAspectRatio="none" role="img" aria-label="Monthly organic clicks for terra, rising from Dec 2024 to Apr 2026"><path d={CHART} fill="none" stroke="currentColor" strokeWidth="7" vectorEffect="non-scaling-stroke" /></svg><figcaption>{CHART_NOTE}</figcaption></figure>

      <button className={s.playFilm} style={{ left: 1750, top: 2390 }} onClick={() => setFilm({ yt: ARU_YT, title: "Aru Otoko" })}>Play the film</button>
      <h2 className={s.label} style={{ left: 2030, top: 1880 }}>Video & brand</h2>
      {FILMS.map((f, i) => { const r = { x: 2030 + (i % 2) * 350 + (i > 3 ? -20 : 0), y: 2020 + Math.floor(i / 2) * 235, w: 330, h: 186, r: [-2, 1.5, 1, -1.5, -1, 2][i] }; return <button key={f.yt} className={s.piece} style={at(r)} onClick={() => setFilm({ yt: f.yt, title: f.title })} aria-label={`Play ${f.title}`}><img src={thumb(f.yt)} alt="" draggable={false} loading="lazy" /></button>; })}
      <a className={s.more} style={{ left: 2030, top: 2740 }} href="/video">All films</a>

      <figure className={`${s.piece} ${s.portrait}`} style={at({ x: 1530, y: 1240, w: 370, h: 480, r: -4 })}><img src="/images/hero-portrait.webp" alt="Pham Ngoc Thanh, also known as Tatsuki" draggable={false} /></figure>
      <section className={s.about} style={at({ x: 760, y: 1220, w: 700, h: 540 })}><h2>Hi, I’m Thanh. Call me Tatsuki.</h2>{ABOUT.map(t => <p key={t}>{t}</p>)}<dl>{FACTS.map(f => <div key={f.k}><dt>{f.k}</dt><dd>{f.v}</dd></div>)}</dl></section>
      <section className={s.contact} style={at({ x: 2780, y: 2330, w: 560, h: 500, r: -2 })}><h2>Send me a note.</h2><a className={s.btn} href={`mailto:${CONTACT.email}`}>Send an email</a><ul><li><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li><li><a href="tel:+84398812349">{CONTACT.phone}</a></li></ul><p>{CONTACT.links.map(l => <a key={l.t} href={l.href} {...ext(l.href)}>{l.t}</a>)}</p></section>
    </div>

    <header className={s.bar} data-fixed><b>Tatsuki</b><nav aria-label="Places on the desk">{PLACES.map(p => <button key={p.id} aria-pressed={place === p.id} onClick={() => goTo(p.id)}>{p.label}</button>)}</nav></header>
    <div className={s.tools} data-fixed>
      <button className={s.map} aria-label="Map of the desk, select a spot to go there" onClick={e => { const b = e.currentTarget.getBoundingClientRect(); setPlace(""); fly({ x: (e.clientX - b.left) / b.width * TABLE.w, y: (e.clientY - b.top) / b.height * TABLE.h, z: Math.max(cam.current.z, .6) }); }}>
        {PIECES.map(p => <i key={p.id} style={{ left: `${p.x / TABLE.w * 100}%`, top: `${p.y / TABLE.h * 100}%`, width: `${p.w / TABLE.w * 100}%`, height: `${p.h / TABLE.h * 100}%` }} />)}<span ref={lens} /></button>
      <div><button onClick={() => zoom(1 / 1.4)} aria-label="Zoom out">-</button><button onClick={everything}>See everything</button><button onClick={() => zoom(1.4)} aria-label="Zoom in">+</button></div>
    </div>
    {pick && <aside key={pick.id} className={s.info} data-fixed aria-live="polite"><h3>{pick.name}</h3><p>{pick.line}</p><div><a className={s.btn} href={pick.href} {...ext(pick.href)}>{pick.cta}</a><button onClick={() => setPick(null)}>Close</button></div></aside>}
    <VideoLightbox sources={reel ? REEL.full : null} poster={REEL.fullPoster} title="Tatsuki reel 2026" onClose={() => setReel(false)} />
    <VideoLightbox videoId={film?.yt ?? null} title={film?.title} onClose={() => setFilm(null)} />
    <LabSwitch on="c" />
  </main>;
}
