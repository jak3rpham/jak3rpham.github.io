import { FIRST, H, WALL } from "./data";

export const WIDE = "(min-width: 821px) and (min-height: 600px)";
export const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const MAX = 4;
const out = (t: number) => 1 - (1 - t) ** 4;
type View = { x: number; y: number; z: number };

/** Moves the wall inside its stage. x and y are wall units at the left top corner, z is the zoom. */
export function createCamera(stage: HTMLElement, world: HTMLElement, onMove: (v: View & { w: number; h: number }) => void, onRest: (v: View) => void) {
  let v: View = { x: 0, y: 0, z: 1 }, u = 1, sw = 1, sh = 1, raf = 0, rest = 0, on = false;
  const size = () => ({ w: sw / u / v.z, h: sh / u / v.z });
  const clamp = (n: View): View => {
    const z = Math.min(MAX, Math.max(1, n.z)), w = sw / u / z, h = sh / u / z;
    return { z, x: Math.min(Math.max(0, WALL - w), Math.max(0, n.x)), y: Math.min(Math.max(0, H - h), Math.max(0, n.y)) };
  };
  const paint = () => {
    if (!on) return;
    world.style.transform = `translate3d(${-v.x * u * v.z}px,${-v.y * u * v.z}px,0) scale(${v.z})`;
    onMove({ ...v, ...size() });
    clearTimeout(rest); rest = window.setTimeout(() => { delete world.dataset.moving; onRest(v); }, 160);
  };
  const set = (n: View) => { v = clamp(n); world.dataset.moving = ""; paint(); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const go = (n: View, smooth = true) => {
    stop(); const a = v, b = clamp(n);
    if (!smooth || still()) return set(b);
    const far = Math.abs(b.x - a.x) / size().w, time = Math.min(800, 280 + far * 180), t0 = performance.now();
    const step = (t: number) => { const k = out(Math.min(1, Math.max(0, (t - t0) / time))); set({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k }); if (t - t0 < time) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  };
  const zoomed = (z: number, px = sw / 2, py = sh / 2): View => {
    const to = Math.min(MAX, Math.max(1, z)), wx = v.x + px / u / v.z, wy = v.y + py / u / v.z;
    return { z: to, x: wx - px / u / to, y: wy - py / u / to };
  };
  const measure = () => { sw = stage.clientWidth; sh = stage.clientHeight; u = sh / H; if (on) set(v); };

  const touches = new Map<number, { x: number; y: number }>();
  let speed = { x: 0, y: 0 }, last = 0, moved = 0, dragged = false, gap = 0;
  const box = () => stage.getBoundingClientRect();
  const down = (e: PointerEvent) => {
    if (!on || e.button || (e.target as Element).closest("a")) return;
    stop(); touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touches.size === 1) { moved = 0; dragged = false; speed = { x: 0, y: 0 }; last = e.timeStamp; }
    if (touches.size === 2) { const [a, b] = [...touches.values()]; gap = Math.hypot(a.x - b.x, a.y - b.y); dragged = true; }
  };
  const move = (e: PointerEvent) => {
    const p = touches.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touches.size === 2) {
      const [a, b] = [...touches.values()], g = Math.hypot(a.x - b.x, a.y - b.y), r = box();
      set(zoomed(v.z * g / gap, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top)); gap = g; return;
    }
    moved += Math.abs(dx) + Math.abs(dy);
    if (!dragged && moved > 6) { dragged = true; stage.dataset.drag = ""; for (const id of touches.keys()) try { stage.setPointerCapture(id); } catch { /* the pointer already left */ } }
    if (!dragged) return;
    const k = u * v.z, before = v.y, dt = Math.max(1, e.timeStamp - last); last = e.timeStamp;
    set({ ...v, x: v.x - dx / k, y: v.y - dy / k });
    if (e.pointerType === "touch" && v.z > 1.01) { const over = -dy - (v.y - before) * k; if (Math.abs(over) > 1) window.scrollBy(0, over); }
    speed = { x: speed.x * .6 + dx / dt * .4, y: speed.y * .6 + dy / dt * .4 };
  };
  const up = (e: PointerEvent) => {
    if (!touches.delete(e.pointerId) || touches.size) return;
    delete stage.dataset.drag;
    if (!dragged || still() || e.type === "pointercancel" || e.timeStamp - last > 80) return;
    let t0 = performance.now();
    const glide = (t: number) => { const dt = Math.min(40, Math.max(0, t - t0)), k = u * v.z; t0 = t; set({ ...v, x: v.x - speed.x * dt / k, y: v.y - speed.y * dt / k }); const f = .995 ** dt; speed.x *= f; speed.y *= f; if (Math.hypot(speed.x, speed.y) > .02) raf = requestAnimationFrame(glide); };
    raf = requestAnimationFrame(glide);
  };
  const click = (e: MouseEvent) => { if (dragged && e.detail) { e.preventDefault(); e.stopPropagation(); dragged = false; } };
  const wheel = (e: WheelEvent) => {
    if (!on) return;
    const line = e.deltaMode ? 30 : 1, side = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
    if (e.ctrlKey) { e.preventDefault(); stop(); const r = box(); set(zoomed(v.z * Math.exp(-Math.max(-80, Math.min(80, e.deltaY * line)) * .006), e.clientX - r.left, e.clientY - r.top)); }
    else if (e.shiftKey || Math.abs(side) > Math.abs(e.deltaY)) { e.preventDefault(); stop(); set({ ...v, x: v.x + side * line / u / v.z }); }
  };
  const seen = new ResizeObserver(measure); seen.observe(stage);
  stage.addEventListener("pointerdown", down); stage.addEventListener("pointermove", move);
  stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
  stage.addEventListener("click", click, true); stage.addEventListener("wheel", wheel, { passive: false });

  return {
    enable(yes: boolean) { stop(); on = yes; stage.toggleAttribute("data-live", yes); stage.scrollLeft = 0; if (yes) { measure(); } else { world.style.transform = ""; delete world.dataset.moving; } },
    get on() { return on; }, get view() { return { ...v, ...size() }; },
    go, zoom: (f: number, smooth = true) => go(zoomed(v.z * f), smooth),
    by: (dx: number, dy: number) => { const s = size(); go({ ...v, x: v.x + dx * s.w, y: v.y + dy * s.h }, false); },
    centre: (x: number, smooth = true) => go({ ...v, x: x - size().w / 2 }, smooth),
    /** Brings a box into view, moving only as far as needed. */
    show(r: { x: number; y: number; w: number; h: number }, smooth = false) {
      const s = size(), pad = 40; let { x, y } = v;
      if (r.x < x + pad || r.x + r.w > x + s.w - pad) x = r.x + r.w / 2 - s.w / 2;
      if (r.h > s.h || r.y < y || r.y + r.h > y + s.h) y = r.h > s.h ? r.y - 10 : r.y + r.h / 2 - s.h / 2;
      if (x !== v.x || y !== v.y) go({ ...v, x, y }, smooth);
    },
    destroy() {
      stop(); clearTimeout(rest); seen.disconnect();
      stage.removeEventListener("pointerdown", down); stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerup", up); stage.removeEventListener("pointercancel", up);
      stage.removeEventListener("click", click, true); stage.removeEventListener("wheel", wheel);
    },
  };
}
export type Camera = ReturnType<typeof createCamera>;
export const monthAt = (x: number, step: number) => Math.floor((x - FIRST) / step);
