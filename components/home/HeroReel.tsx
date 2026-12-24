"use client";
import { useEffect, useRef } from "react";
import { onVideoPlaybackChange } from "@/lib/videoPlayback";
import { REEL } from "@/lib/reel";
import s from "./PortfolioHome.module.css";

export function HeroReel() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData) return;
    let inView = false, covered = false;
    const sync = () => { if (inView && !covered && !reduce.matches) void video.play().catch(() => {}); else video.pause(); };
    const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); }, { threshold: .1 });
    observer.observe(video);
    // A player opened over the page (the full reel, any film) pauses the loop behind it.
    const stop = onVideoPlaybackChange(playing => { covered = playing; sync(); });
    return () => { observer.disconnect(); stop(); };
  }, []);
  return <video ref={ref} className={s.heroReel} muted loop playsInline preload="metadata" poster={REEL.loopPoster} aria-hidden="true" tabIndex={-1}>
    {REEL.loop.map(v => <source key={v.src} src={v.src} type={v.type} />)}
  </video>;
}
