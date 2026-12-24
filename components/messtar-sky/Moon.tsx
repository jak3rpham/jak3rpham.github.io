import s from "./Scenes.module.css";

/** The dark part of a disc of radius 50, for an angle from the Sun of 0 to 360, seen from the north. */
export function shade(angle: number) {
  const a = ((angle % 360) + 360) % 360, waxing = a < 180, rx = Math.abs(50 * Math.cos((a * Math.PI) / 180)).toFixed(2);
  return `M0-50A50 50 0 0 ${waxing ? 0 : 1} 0 50A${rx} 50 0 0 ${a < 90 || (a >= 180 && a < 270) ? 0 : 1} 0-50Z`;
}

export function Moon({ angle, alt = "" }: { angle: number; alt?: string }) {
  return <span className={s.moon}>
    <img src="/images/messtar/sky/full-moon.webp" alt={alt} width="256" height="259" loading="lazy" decoding="async" draggable={false} />
    <svg viewBox="-50 -50 100 100" aria-hidden="true"><path d={shade(angle)} /></svg>
  </span>;
}
