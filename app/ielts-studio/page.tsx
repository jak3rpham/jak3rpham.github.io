import type { Metadata } from "next";
import { Fraunces, Hanken_Grotesk, Patrick_Hand } from "next/font/google";
import { Ielts } from "@/components/desk/Ielts";

const text = Hanken_Grotesk({ subsets: ["latin"], variable: "--f-text" });
const display = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--f-display" });
const pen = Patrick_Hand({ weight: "400", subsets: ["latin"], variable: "--f-pen" });

const title = "IELTS Studio · An IELTS practice site with AI-graded writing · Pham Ngoc Thanh";
const description =
  "An IELTS practice site I built to study with and to teach from. It has 23 question types, mock tests, and AI grading for Writing Task 1 and Task 2.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/ielts-studio" },
  openGraph: { type: "article", url: "/ielts-studio", title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default function Page() { return <div className={`${text.variable} ${display.variable} ${pen.variable}`}><Ielts /></div>; }
