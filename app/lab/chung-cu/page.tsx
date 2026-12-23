import { Be_Vietnam_Pro, Bungee, Pacifico, Yeseva_One } from "next/font/google";
import { ChungCu } from "@/components/lab/chungcu/ChungCu";
const sign = Bungee({ subsets: ["latin", "vietnamese"], weight: "400", variable: "--f-sign" });
const text = Be_Vietnam_Pro({ subsets: ["latin", "vietnamese"], weight: ["400", "600", "800"], variable: "--f-text" });
const script = Pacifico({ subsets: ["latin"], weight: "400", variable: "--f-script" });
const gold = Yeseva_One({ subsets: ["latin"], weight: "400", variable: "--f-gold" });
export default function Page() { return <div className={`${sign.variable} ${text.variable} ${script.variable} ${gold.variable}`}><ChungCu lab /></div>; }
