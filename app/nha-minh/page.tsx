import type { Metadata } from "next";
import f from "./fonts.module.css";
import { preloadFonts } from "@/lib/preloadFonts";
import { NhaMinh } from "@/components/chungcu/NhaMinh";


const title = "Nhà Mình case study · A family app for parents’ medicine · Pham Ngoc Thanh";
const description = "A family app for keeping track of parents’ medicine. Designed by Pham Ngoc Thanh and built with AI for AI Riser Vietnam 2026.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/nha-minh" },
  openGraph: { type: "article", url: "/nha-minh", title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default function Page() {
  preloadFonts(["mali-700-vietnamese", "mali-700-latin", "be-vietnam-pro-400-vietnamese", "be-vietnam-pro-400-latin", "be-vietnam-pro-600-vietnamese", "be-vietnam-pro-600-latin", "be-vietnam-pro-800-vietnamese", "be-vietnam-pro-800-latin"]);
  return <div className={f.fonts}><NhaMinh /></div>;
}
