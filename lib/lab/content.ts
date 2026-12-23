import { HOME_PRIORITY } from "@/lib/videoData";

export type Work = {
  id: string;
  name: string;
  kind: string;
  year: string;
  line: string;
  href: string;
  cta: string;
};

export const WORK: Record<string, Work> = {
  terra: { id: "terra", name: "terra", kind: "B2B growth", year: "2024-2026", line: "22 months connecting growth strategy, content, design and AI-assisted workflows for a B2B HR & payroll business, in a team of three.", href: "/terra", cta: "Inside the terra work" },
  keypals: { id: "keypals", name: "Keypals", kind: "Desktop app", year: "2026", line: "A 3D cat that lives on your desktop and plays a sound for every key you press.", href: "/keypals.html", cta: "Explore Keypals" },
  nhaminh: { id: "nhaminh", name: "Nhà Mình", kind: "Family care app", year: "2026", line: "An AI-assisted care experience designed around Vietnamese parents and the children looking out for them.", href: "/nha-minh", cta: "Explore Nhà Mình" },
  messtar: { id: "messtar", name: "Messtar", kind: "Astrology app", year: "", line: "Six astrology traditions in one app. The code computes the chart, the AI writes the reading, and a checker rejects anything the facts do not support.", href: "/messtar.html", cta: "Explore Messtar" },
  vitalite: { id: "vitalite", name: "Vitalité", kind: "Fashion e-commerce", year: "", line: "A digital storefront for a Saigon streetwear label.", href: "/vitalite.html", cta: "Explore Vitalité" },
  ielts: { id: "ielts", name: "IELTS Studio", kind: "Learning platform", year: "2026", line: "An IELTS practice platform with AI-assisted feedback and a personal learning path.", href: "/ielts-studio", cta: "Explore IELTS Studio" },
  uphub: { id: "uphub", name: "UpHub", kind: "Business website", year: "2025", line: "A business website that brings the company, its services and enquiries into one place.", href: "https://uphub.vn", cta: "Visit UpHub" },
  badminton: { id: "badminton", name: "Badminton Club", kind: "Club app", year: "2026", line: "A club management app that makes organising badminton sessions easier.", href: "https://badminton-app-weld.vercel.app/", cta: "Open the app" },
  aru: { id: "aru", name: "Aru Otoko", kind: "AI music video", year: "2026", line: "A story shaped through image, rhythm and intention. AI generates the frames. I direct what they become.", href: "/aru-otoko", cta: "Behind the film" },
  bong: { id: "bong", name: "Bóng Vespera", kind: "AI campaign", year: "2026", line: "Art direction, image-making and motion. One visual idea carried all the way through.", href: "/bong-vespera", cta: "Explore the process" },
};

export const FILMS = HOME_PRIORITY;
export const ARU_YT = "erqSvIsXUpI";

export const NUMBERS = [
  { n: "12×", t: "organic growth" },
  { n: "31.4M", t: "search impressions" },
  { n: "978", t: "keywords in the top 10" },
  { n: "55 → 90", t: "site health score" },
];
export const CHART = "M0,162.2 L37.5,155.7 L75,148.4 L112.5,136.3 L150,131.7 L187.5,140.4 L225,144.5 L262.5,135.5 L300,63.5 L337.5,35 L375,108.7 L412.5,104.5 L450,57.5 L487.5,32.3 L525,100.1 L562.5,12 L600,128.2";
export const CHART_NOTE = "Monthly organic clicks, Search Console, Dec 2024 to Apr 2026. 449,965 total, peak 66.3K in Mar 2026.";

export const ABOUT = [
  "I work across growth, products and creative. My role is to connect the idea, the tools and the people, using AI to turn a wider range of ideas into finished work.",
  "Sometimes that means a growth workflow. Sometimes a useful product. Sometimes a film. The common thread is knowing what to make, and caring how it turns out.",
];
export const FACTS = [
  { k: "Based in", v: "Ho Chi Minh City" },
  { k: "Education", v: "UEH ISB, International Business, 2025" },
  { k: "Languages", v: "Vietnamese, English (IELTS 7.0)" },
];
export const CONTACT = {
  email: "pnthanh.work@gmail.com",
  phone: "+84 398 81 2349",
  links: [
    { t: "LinkedIn", href: "https://linkedin.com/in/jkpham03/" },
    { t: "Facebook", href: "https://facebook.com/phamth.jaker/" },
    { t: "Instagram", href: "https://instagram.com/tatsuki.ddd/" },
  ],
};
export const ext = (href: string) => (href.startsWith("https") ? { target: "_blank", rel: "noreferrer" } : {});
