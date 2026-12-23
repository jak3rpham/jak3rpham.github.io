import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/ogCard";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Bóng Vespera, a fictional mobile RPG ad campaign";

export default function Image() {
  return ogCard({
    eyebrow: "AI ad campaign",
    title: "BÓNG",
    accent: "VESPERA",
    subtitle: "A fictional mobile RPG ad campaign I made in six hours with four AI models.",
    stats: [
      ["6h", "Total time"],
      ["4", "AI models"],
    ],
  });
}
