import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/ogCard";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Films by Pham Ngoc Thanh (Tatsuki)";

export default function Image() {
  return ogCard({
    eyebrow: "Pham Ngoc Thanh (Tatsuki)",
    title: "Films",
    subtitle: "Commercials, music videos, event videos and shorts I've worked on, mostly as the editor.",
    stats: [],
  });
}
