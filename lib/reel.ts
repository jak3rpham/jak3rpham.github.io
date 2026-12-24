export type VideoSource = { src: string; type: string };
const AV1 = 'video/mp4; codecs="av01.0.08M.10"', H264 = "video/mp4";

/** The 2026 reel: a caption-free loop behind the hero, the full cut with sound for the player.
 *  AV1 first; browsers without it (older Safari, most iPhones) take the H.264 file. */
export const REEL = {
  loop: [{ src: "/videos/reel/hero-loop.av1.mp4", type: AV1 }, { src: "/videos/reel/hero-loop.mp4", type: H264 }] as VideoSource[],
  loopPoster: "/videos/reel/hero-loop-poster.webp",
  full: [{ src: "/videos/reel/tatsuki-reel-2026.av1.mp4", type: AV1 }, { src: "/videos/reel/tatsuki-reel-2026.mp4", type: H264 }] as VideoSource[],
  /** Sized for the homepage screen and the Films player. */
  screenPoster: "/images/home/reel.webp",
  playerPoster: "/images/home/reel-full.webp",
  fullPoster: "/videos/reel/tatsuki-reel-2026-poster.webp",
  length: "0:45",
};
