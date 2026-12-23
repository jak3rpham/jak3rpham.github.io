import type { Metadata } from "next";
import { Barlow_Condensed, League_Gothic } from "next/font/google";
import { Video } from "@/components/noir/Video";

const display = League_Gothic({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--f-display" });
const text = Barlow_Condensed({ subsets: ["latin", "vietnamese"], weight: ["400", "600", "800"], variable: "--f-text" });

const title = "Films by Pham Ngoc Thanh (Tatsuki)";
const description = "Commercials, music videos, event videos and shorts I've worked on, mostly as the editor.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/video" },
  openGraph: { type: "article", url: "/video", title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default function Page() { return <div className={`${display.variable} ${text.variable}`}><Video /></div>; }
