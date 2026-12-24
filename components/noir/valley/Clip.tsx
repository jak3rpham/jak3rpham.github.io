"use client";
import { useEffect, useRef, useState } from "react";
import { ART } from "./art";
import s from "../Bong.module.css";

export function Clip({ file, label, children, className }: { file: string; label: string; children: string; className: string }) {
  const video = useRef<HTMLVideoElement>(null), held = useRef(false);
  const [playing, setPlaying] = useState(false), [near, setNear] = useState(false);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const save = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (save || matchMedia("(prefers-reduced-motion: reduce)").matches) held.current = true;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) v.pause();
      else if (!held.current) void v.play().catch(() => {});
    }, { threshold: .3 });
    io.observe(v);
    const soon = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); soon.disconnect(); } }, { rootMargin: "150% 0px" });
    soon.observe(v);
    return () => { io.disconnect(); soon.disconnect(); };
  }, []);
  const toggle = () => {
    const v = video.current;
    if (!v) return;
    held.current = !v.paused;
    if (v.paused) void v.play().catch(() => {}); else v.pause();
  };
  return <figure className={className}>
    <span className={s.framed}><video ref={video} src={`${ART}/motion/${file}.mp4`} poster={near ? `${ART}/motion/${file}.webp` : undefined} width="720" height="960" muted loop playsInline preload="none" aria-label={label} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} /></span>
    <figcaption className={s.clipText}>
      <p>{children}</p>
      <button type="button" className={s.btn} onClick={toggle} aria-label={`${playing ? "Pause" : "Play"}: ${label}`}>{playing ? "Pause" : "Play"}</button>
    </figcaption>
  </figure>;
}
