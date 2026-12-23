import type { Metadata } from "next";
import f from "./fonts.module.css";
import { preloadFonts } from "@/lib/preloadFonts";
import { Vitalite } from "@/components/chungcu/Vitalite";


const title = "Vitalité case study · Online shop for a Saigon streetwear label · Pham Ngoc Thanh";
const description = "An online shop for a Saigon streetwear label, designed and built with WordPress and WooCommerce. Includes a demo you can click through.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/vitalite" },
  openGraph: { type: "article", url: "/vitalite", title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default function Page() {
  preloadFonts(["archivo-100-900-wdth-vietnamese-dbc5", "archivo-100-900-wdth-latin-9289", "saira-stencil-one-400-vietnamese", "saira-stencil-one-400-latin"]);
  return <div className={f.fonts}><Vitalite /></div>;
}
