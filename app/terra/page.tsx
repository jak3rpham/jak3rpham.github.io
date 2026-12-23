import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { Terra } from "@/components/desk/Terra";

const text = Archivo({ subsets: ["latin", "vietnamese"], axes: ["wdth"], variable: "--f-text" });

const title = "terra · Marketing for an HR and payroll company · Pham Ngoc Thanh";
const description = "Web pages, publishing tools, search traffic, social posts and videos for terra, an HR and payroll company in Vietnam. Sep 2024 to Jun 2026, in a team of three.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/terra" },
  openGraph: { type: "article", url: "/terra", title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default function Page() { return <div className={text.variable} style={{ "--f-display": "var(--f-text)" } as React.CSSProperties}><Terra /></div>; }
