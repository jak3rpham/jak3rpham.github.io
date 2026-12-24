import { preload } from "react-dom";
import { REEL } from "@/lib/reel";
import f from "./home-fonts.module.css";
import { preloadFonts } from "@/lib/preloadFonts";
import { ChungCu } from "@/components/lab/chungcu/ChungCu";
export default function Home() {
  preload(REEL.screenPoster, { as: "image", fetchPriority: "high" });
  preloadFonts(["phudu-300-900-vietnamese", "phudu-300-900-latin", "signika-300-700-vietnamese", "signika-300-700-latin", "sign-bagel-fat-one-400-latin-559d"]);
  return <div className={f.fonts}><ChungCu /></div>;
}
