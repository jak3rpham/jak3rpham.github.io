"use client";
import { REEL } from "../home/HeroReel";
import { usePlayInView } from "./hooks";

export function ReelLoop({ className, active = true }: { className?: string; active?: boolean }) {
  const ref = usePlayInView<HTMLVideoElement>(active);
  return <video ref={ref} className={className} muted loop playsInline preload="metadata" poster={REEL.loopPoster} aria-hidden="true" tabIndex={-1}>
    {REEL.loop.map(v => <source key={v.src} src={v.src} type={v.type} />)}
  </video>;
}
export function Clip({ src, poster, className, once = false, active = true }: { src: string; poster: string; className?: string; once?: boolean; active?: boolean }) {
  const ref = usePlayInView<HTMLVideoElement>(active);
  return <video ref={ref} className={className} muted loop={!once} playsInline preload="none" poster={poster} src={src} aria-hidden="true" tabIndex={-1} />;
}
