import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/ogCard";

export const dynamic = "force-static";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "terra, marketing for an HR and payroll company in Vietnam";

export default function Image() {
  return ogCard({
    eyebrow: "Digital Marketing Executive, Sep 2024 to Jun 2026",
    title: "terra",
    accent: "marketing",
    subtitle: "Marketing for an HR and payroll company in Vietnam, in a team of three.",
    stats: [
      ["12×", "Organic growth"],
      ["978", "Keywords top 10"],
      ["31.4M", "Impressions"],
      ["55 to 90", "Site health"],
    ],
  });
}
