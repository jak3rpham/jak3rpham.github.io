"use client";
import { useRef, type CSSProperties, type ReactNode } from "react";

let top = 1;

/** A thing lying on the desk: a mouse can push it around, a tap still clicks what is inside. */
export function Loose({ className, style, children }: { className?: string; style?: CSSProperties; children: ReactNode }) {
  const at = useRef({ x: 0, y: 0 });
  const drag = useRef<{ px: number; py: number; vx: number; vy: number; t: number; moved: boolean } | null>(null);
  const skipClick = useRef(false);
  const put = (el: HTMLElement) => { el.style.translate = `${at.current.x}px ${at.current.y}px`; };

  const end = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current, el = e.currentTarget;
    drag.current = null;
    if (!d?.moved) return;
    delete el.dataset.drag;
    skipClick.current = true;
    setTimeout(() => { skipClick.current = false; }, 0);
    if (e.timeStamp - d.t > 60 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const from = el.style.translate;
    const k = Math.min(110, 120 / Math.max(Math.hypot(d.vx, d.vy), .01));
    at.current.x += d.vx * k; at.current.y += d.vy * k;
    put(el);
    el.animate([{ translate: from }, { translate: el.style.translate }], { duration: 420, easing: "cubic-bezier(.23,1,.32,1)" });
  };

  return <div className={className} style={style}
    onPointerDown={e => {
      if (e.pointerType === "touch" || e.button) return;
      drag.current = { px: e.clientX, py: e.clientY, vx: 0, vy: 0, t: e.timeStamp, moved: false };
    }}
    onPointerMove={e => {
      const d = drag.current, el = e.currentTarget;
      if (!d) return;
      const dx = e.clientX - d.px, dy = e.clientY - d.py;
      if (!d.moved) {
        if (Math.hypot(dx, dy) < 6) return;
        d.moved = true; el.dataset.drag = "true"; el.style.zIndex = String(++top); el.setPointerCapture(e.pointerId);
      }
      const dt = Math.max(e.timeStamp - d.t, 1);
      d.vx = .6 * d.vx + .4 * dx / dt; d.vy = .6 * d.vy + .4 * dy / dt;
      d.px = e.clientX; d.py = e.clientY; d.t = e.timeStamp;
      at.current.x += dx; at.current.y += dy;
      put(el);
    }}
    onPointerUp={end} onPointerCancel={end}
    onClickCapture={e => { if (skipClick.current) { e.preventDefault(); e.stopPropagation(); } }}
    onDragStart={e => e.preventDefault()}>{children}</div>;
}
