import { preload } from "react-dom";

export function preloadFonts(names: string[]) {
  for (const n of names) preload(`/fonts/${n}.woff2`, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
}
