import type { Metadata } from "next";
import { MesstarStory } from "@/components/stories/MesstarStory";

const title = "Messtar case study · Six astrology traditions, one checked reading · Pham Ngoc Thanh";
const description =
  "An astrology app where code computes the chart, AI writes the reading, and a checker rejects any sentence the facts do not support. Positions tested against NASA JPL Horizons.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/messtar" },
  openGraph: { type: "article", url: "/messtar", title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default function Page() { return <MesstarStory />; }
