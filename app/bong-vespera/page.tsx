import type { Metadata } from "next";
import { Grenze, Grenze_Gotisch } from "next/font/google";
import { Bong } from "@/components/noir/Bong";

const display = Grenze_Gotisch({ subsets: ["latin", "vietnamese"], variable: "--f-display" });
const text = Grenze({ subsets: ["latin", "vietnamese"], weight: ["400", "600", "800"], variable: "--f-text" });

const title = "Bóng Vespera · AI ad campaign · Pham Ngoc Thanh (Tatsuki)";
const description = "A fictional mobile RPG ad campaign made in six hours with four AI models. Pham Ngoc Thanh (Tatsuki).";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/bong-vespera" },
  openGraph: { type: "article", url: "/bong-vespera", title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default function Page() { return <div className={`${display.variable} ${text.variable}`}><Bong /></div>; }
