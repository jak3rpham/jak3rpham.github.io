import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/ogCard";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Keypals, a 3D cat for your desktop";

export default function Image() {
  return ogCard({
    eyebrow: "Case study · Desktop app",
    title: "Keypals",
    accent: "a cat on your keys",
    subtitle: "A 3D cat that lives on your desktop and plays a sound for every key you press.",
    stats: [["17", "Cat coats"], ["30", "Animations"], ["10", "Sound presets"], ["0", "Accounts needed"]],
  });
}
