import type { Metadata } from "next";
import f from "./fonts.module.css";
import { preloadFonts } from "@/lib/preloadFonts";
import { Terra } from "@/components/desk/Terra";


const title = "terra · Marketing for an HR and payroll company · Pham Ngoc Thanh";
const description = "Web pages, publishing tools, search traffic, social posts and videos for terra, an HR and payroll company in Vietnam. Sep 2024 to Jun 2026, in a team of three.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/terra" },
  openGraph: { type: "article", url: "/terra", title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default function Page() {
  preloadFonts(["archivo-100-900-wdth-vietnamese", "archivo-100-900-wdth-latin"]);
  return <div className={f.fonts} style={{ "--f-display": "var(--f-text)" } as React.CSSProperties}><Terra /></div>;
}
