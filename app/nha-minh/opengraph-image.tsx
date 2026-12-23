import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/ogCard";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Nhà Mình, a family app for keeping track of parents’ medicine";

export default function Image() {
  return ogCard({
    eyebrow: "AI Riser Vietnam 2026",
    title: "Nhà",
    accent: "Mình",
    subtitle: "A family app for keeping track of parents’ medicine.",
    stats: [],
  });
}
