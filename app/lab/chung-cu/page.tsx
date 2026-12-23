import { Pattaya, Phudu, Signika, Yeseva_One } from "next/font/google";
import { ChungCu } from "@/components/lab/chungcu/ChungCu";
const sign = Phudu({ subsets: ["latin", "vietnamese"], variable: "--f-sign" });
const text = Signika({ subsets: ["latin", "vietnamese"], variable: "--f-text" });
const script = Pattaya({ subsets: ["latin"], weight: "400", variable: "--f-script" });
const gold = Yeseva_One({ subsets: ["latin"], weight: "400", variable: "--f-gold" });
export default function Page() { return <div className={`${sign.variable} ${text.variable} ${script.variable} ${gold.variable}`}><ChungCu lab /></div>; }
