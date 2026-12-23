import { Archivo, Bagel_Fat_One, Fraunces, Grenze_Gotisch, Mali, Old_Standard_TT, Phudu, Signika } from "next/font/google";
import { ChungCu } from "@/components/lab/chungcu/ChungCu";
const sign = Phudu({ subsets: ["latin", "vietnamese"], variable: "--f-sign" });
const text = Signika({ subsets: ["latin", "vietnamese"], variable: "--f-text" });
const cat = Bagel_Fat_One({ subsets: ["latin"], weight: "400", variable: "--f-cat" });
const gold = Old_Standard_TT({ subsets: ["latin"], weight: "400", variable: "--f-gold", preload: false });
const hand = Mali({ subsets: ["latin", "vietnamese"], weight: "700", variable: "--f-hand", preload: false });
const wide = Archivo({ subsets: ["latin", "vietnamese"], axes: ["wdth"], variable: "--f-wide", preload: false });
const exam = Fraunces({ subsets: ["latin"], axes: ["opsz"], variable: "--f-exam", preload: false });
const gothic = Grenze_Gotisch({ subsets: ["latin", "vietnamese"], variable: "--f-gothic", preload: false });
const fonts = [sign, text, cat, gold, hand, wide, exam, gothic].map(f => f.variable).join(" ");
export default function Home() { return <div className={fonts}><ChungCu /></div>; }
