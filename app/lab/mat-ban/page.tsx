import { Host_Grotesk } from "next/font/google";
import { MatBan } from "@/components/lab/matban/MatBan";
const text = Host_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--f-text" });
export default function Page() { return <div className={text.variable}><MatBan /></div>; }
