import type { Metadata } from "next";
import { Archivo, Saira_Stencil_One } from "next/font/google";
import { Vitalite } from "@/components/chungcu/Vitalite";

const text = Archivo({ subsets: ["latin", "vietnamese"], variable: "--f-text" });
const sign = Saira_Stencil_One({ weight: "400", subsets: ["latin", "vietnamese"], variable: "--f-sign" });

const title = "Vitalité case study · Online shop for a Saigon streetwear label · Pham Ngoc Thanh";
const description = "An online shop for a Saigon streetwear label, designed and built with WordPress and WooCommerce. Includes a demo you can click through.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/vitalite" },
  openGraph: { type: "article", url: "/vitalite", title, description },
  twitter: { card: "summary_large_image", title, description },
};

export default function Page() { return <div className={`${text.variable} ${sign.variable}`}><Vitalite /></div>; }
