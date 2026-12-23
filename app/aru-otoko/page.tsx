import type { Metadata } from "next";
import f from "./fonts.module.css";
import { preloadFonts } from "@/lib/preloadFonts";
import { Aru } from "@/components/noir/Aru";


export const metadata: Metadata = {
  title: "ある男 · AI music video · Pham Ngoc Thanh (Tatsuki)",
  description:
    "Case study: a 33-second AI music video about a man worn down by the city's rush. Eleven fixed 5s generations, speed-ramped by hand to make the city move. Nano Banana 2 + Seedance, cut in CapCut. Pham Ngoc Thanh (Tatsuki).",
  alternates: { canonical: "/aru-otoko" },
  openGraph: { type: "article", url: "/aru-otoko", title: "ある男 · AI music video · Pham Ngoc Thanh (Tatsuki)", description: "Case study: a 33-second AI music video about a man worn down by the city's rush. Eleven fixed 5s generations, speed-ramped by hand to make the city move. Nano Banana 2 + Seedance, cut in CapCut. Pham Ngoc Thanh (Tatsuki)." },
  twitter: { card: "summary_large_image", title: "ある男 · AI music video · Pham Ngoc Thanh (Tatsuki)", description: "Case study: a 33-second AI music video about a man worn down by the city's rush. Eleven fixed 5s generations, speed-ramped by hand to make the city move. Nano Banana 2 + Seedance, cut in CapCut. Pham Ngoc Thanh (Tatsuki)." },
};

export default function Page() {
  preloadFonts(["reggae-one-400-latin-c3f5", "shippori-antique-400-latin-ba53"]);
  return <div className={f.fonts} style={{ fontSynthesis: "none" }}><Aru /></div>;
}
