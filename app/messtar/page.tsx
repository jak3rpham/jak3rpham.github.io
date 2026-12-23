import type { Metadata } from "next";
import { Alegreya_Sans, Old_Standard_TT } from "next/font/google";
import { Messtar } from "@/components/desk/Messtar";

const text = Alegreya_Sans({ weight: ["400", "500", "700", "800"], subsets: ["latin", "vietnamese"], variable: "--f-text" });
const display = Old_Standard_TT({ weight: "400", subsets: ["latin", "vietnamese"], variable: "--f-display" });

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

export default function Page() { return <div className={`${text.variable} ${display.variable}`}><Messtar /></div>; }
