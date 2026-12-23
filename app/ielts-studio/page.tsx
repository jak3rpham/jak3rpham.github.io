import type { Metadata } from "next";
import f from "./fonts.module.css";
import { preloadFonts } from "@/lib/preloadFonts";
import { Ielts } from "@/components/desk/Ielts";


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

export default function Page() {
  preloadFonts(["hanken-grotesk-100-900-latin", "fraunces-100-900-italic-latin", "fraunces-100-900-latin", "patrick-hand-400-latin"]);
  return <div className={f.fonts}><Ielts /></div>;
}
