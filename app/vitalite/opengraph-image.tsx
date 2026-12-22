import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/ogCard";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Vitalité, a storefront for a Saigon streetwear label";

export default function Image() {
  return ogCard({
    eyebrow: "Case study · Fashion e-commerce",
    title: "Vitalité",
    accent: "on screen",
    subtitle: "A WordPress and WooCommerce storefront with a custom theme, designed and built solo.",
    stats: [["Solo", "Design and build"], ["Custom", "WooCommerce theme"]],
  });
}
