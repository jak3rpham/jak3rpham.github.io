import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/ogCard";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Pham Ngoc Thanh (Tatsuki), growth, product and video";

export default function Image() {
  return ogCard({
    eyebrow: "Pham Ngoc Thanh · Tatsuki · Ho Chi Minh City",
    title: "Ideas into",
    accent: "actual things.",
    subtitle: "I direct AI, connect disciplines, and make things happen.",
    stats: [
      ["12×", "Organic growth"],
      ["978", "Keywords top 10"],
      ["31.4M", "Impressions"],
    ],
  });
}
