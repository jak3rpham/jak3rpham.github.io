import type { Metadata } from "next";
import { Bagel_Fat_One, National_Park } from "next/font/google";
import { Keypals } from "@/components/desk/Keypals";

const text = National_Park({ subsets: ["latin"], variable: "--f-text" });
const display = Bagel_Fat_One({ weight: "400", subsets: ["latin"], variable: "--f-display" });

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

export default function Page() { return <div className={`${text.variable} ${display.variable}`}><Keypals /></div>; }
