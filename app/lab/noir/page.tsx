import { Courier_Prime, Dela_Gothic_One } from "next/font/google";
import { Noir } from "@/components/lab/noir/Noir";
const display = Dela_Gothic_One({ subsets: ["latin"], weight: "400", variable: "--f-display" });
const text = Courier_Prime({ subsets: ["latin"], weight: ["400", "700"], variable: "--f-text" });
export default function Page() { return <div className={`${display.variable} ${text.variable}`}><Noir /></div>; }
