import type { Metadata } from "next";
import f from "./fonts.module.css";
import { preloadFonts } from "@/lib/preloadFonts";
import { Messtar } from "@/components/messtar-sky/Messtar";


const title = "Messtar, an astrology app · Pham Ngoc Thanh";
const description =
  "An astrology app by Pham Ngoc Thanh, covering Western astrology, Tử Vi, numerology, tarot, I Ching and the lunar calendar.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/messtar" },
  openGraph: { type: "article", url: "/messtar", title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default function Page() {
  preloadFonts(["alegreya-sans-400-vietnamese", "alegreya-sans-400-latin", "alegreya-sans-500-vietnamese", "alegreya-sans-500-latin", "alegreya-sans-700-vietnamese", "alegreya-sans-700-latin", "alegreya-sans-800-vietnamese", "alegreya-sans-800-latin", "old-standard-tt-400-vietnamese", "old-standard-tt-400-latin"]);
  return <div className={f.fonts}><Messtar /></div>;
}
