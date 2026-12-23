"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";

export function Loop({ src, poster, label, once = false, className, style }: { src: string; poster: string; label: string; once?: boolean; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLVideoElement>(null);
  const held = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !reduced.matches && !held.current && !(once && video.ended)) void video.play().catch(() => {});
      else video.pause();
    }, { threshold: 0.2 });
    observer.observe(video);
    return () => { observer.disconnect(); video.pause(); };
  }, [once]);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    held.current = !video.paused;
    if (video.paused) void video.play().catch(() => {});
    else video.pause();
  };

  return (
    <button type="button" className={className} style={style} onClick={toggle} aria-label={`${playing ? "Pause" : "Play"}: ${label}`}>
      <video ref={ref} src={src} poster={poster} muted playsInline loop={!once} preload="metadata" aria-hidden="true" tabIndex={-1} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
    </button>
  );
}
