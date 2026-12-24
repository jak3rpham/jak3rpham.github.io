import type { Metadata } from "next";
import f from "./fonts.module.css";
import { preloadFonts } from "@/lib/preloadFonts";
import { Bong } from "@/components/noir/Bong";


const title = "Bóng Vespera · AI ad campaign · Pham Ngoc Thanh (Tatsuki)";
const description = "A fictional mobile RPG ad campaign made in six hours with four AI models. Pham Ngoc Thanh (Tatsuki).";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/bong-vespera" },
  openGraph: { type: "article", url: "/bong-vespera", title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default function Page() {
  preloadFonts(["grenze-gotisch-100-900-vietnamese", "grenze-gotisch-100-900-latin", "grenze-400-vietnamese", "grenze-400-latin"]);
  return <div className={f.fonts}><Bong /></div>;
}
