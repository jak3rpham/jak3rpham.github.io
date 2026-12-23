import type { Metadata } from "next";
import f from "./fonts.module.css";
import { preloadFonts } from "@/lib/preloadFonts";
import { Video } from "@/components/noir/Video";


const title = "Films by Pham Ngoc Thanh (Tatsuki)";
const description = "Commercials, music videos, event videos and shorts I've worked on, mostly as the editor.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/video" },
  openGraph: { type: "article", url: "/video", title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default function Page() {
  preloadFonts(["league-gothic-400-wdth-vietnamese", "league-gothic-400-wdth-latin", "barlow-condensed-400-vietnamese", "barlow-condensed-400-latin", "barlow-condensed-600-vietnamese", "barlow-condensed-600-latin", "barlow-condensed-800-vietnamese", "barlow-condensed-800-latin"]);
  return <div className={f.fonts}><Video /></div>;
}
