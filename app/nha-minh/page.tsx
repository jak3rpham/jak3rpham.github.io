import type { Metadata } from "next";
import { Be_Vietnam_Pro, Mali } from "next/font/google";
import { NhaMinh } from "@/components/chungcu/NhaMinh";

const sign = Mali({ weight: "700", subsets: ["latin", "vietnamese"], variable: "--f-sign" });
const text = Be_Vietnam_Pro({ weight: ["400", "600", "800"], subsets: ["latin", "vietnamese"], variable: "--f-text" });

const title = "Nhà Mình case study · A family app for parents’ medicine · Pham Ngoc Thanh";
const description = "A family app for keeping track of parents’ medicine. Designed by Pham Ngoc Thanh and built with AI for AI Riser Vietnam 2026.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/nha-minh" },
  openGraph: { type: "article", url: "/nha-minh", title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default function Page() { return <div className={`${sign.variable} ${text.variable}`}><NhaMinh /></div>; }
