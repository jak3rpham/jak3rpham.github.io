import { Archivo } from "next/font/google";
import { MucLuc } from "@/components/lab/mucluc/MucLuc";
const text = Archivo({ subsets: ["latin", "vietnamese"], axes: ["wdth"], variable: "--f-text" });
export default function Page() { return <div className={text.variable}><MucLuc /></div>; }
