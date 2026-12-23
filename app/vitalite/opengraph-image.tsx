import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/ogCard";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Vitalité, a storefront for a Saigon streetwear label";

export default function Image() {
  return ogCard({
    eyebrow: "Online shop",
    title: "Vitalité",
    accent: "on screen",
    subtitle: "I designed and built this online shop for a Saigon streetwear label.",
    stats: [["Solo", "Design and build"], ["WooCommerce", "Built on"]],
  });
}
