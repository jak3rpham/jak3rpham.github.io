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
    subtitle: "An astrology app I built, covering six traditions.",
    stats: [["6", "Traditions"], ["130", "Checks vs NASA JPL"], ["78", "Tarot cards"], ["2", "Languages"]],
  });
}
