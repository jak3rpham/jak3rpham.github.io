import type { Metadata } from "next";
import f from "./fonts.module.css";
import { preloadFonts } from "@/lib/preloadFonts";
import { House } from "@/components/keypals-house/House";

const title = "Keypals case study · A 3D desktop cat with a sound for every key · Pham Ngoc Thanh";
const description =
  "A desktop app for Windows with a 3D cat, an interactive 3D keyboard and a sound for every key. Designed, built and launched in December 2026.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/keypals" },
  openGraph: { type: "article", url: "/keypals", title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default function Page() {
  preloadFonts(["national-park-200-800-latin", "bagel-fat-one-400-latin-559d"]);
  return <div className={f.fonts}><House /></div>;
}
