import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/ogCard";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "IELTS Studio, an IELTS practice site with AI-graded writing";

export default function Image() {
  return ogCard({
    eyebrow: "Learning platform · 2026",
    title: "IELTS",
    accent: "Studio",
    subtitle: "An IELTS practice site I built to study with and to teach from.",
    stats: [
      ["23", "Question types"],
      ["2", "Mock tests"],
      ["13", "Grammar lessons"],
      ["14", "Vocabulary topics"],
    ],
  });
}
