import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/ogCard";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Messtar, six astrology traditions with checked AI readings";

export default function Image() {
  return ogCard({
    eyebrow: "Case study · Product build",
    title: "Messtar",
    accent: "checked readings",
    subtitle: "The code computes the chart. The AI only writes. A checker rejects what the facts do not support.",
    stats: [["6", "Traditions"], ["130", "Checks vs NASA JPL"], ["78", "Tarot cards"], ["2", "Languages"]],
  });
}
