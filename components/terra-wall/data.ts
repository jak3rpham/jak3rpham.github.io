import { CHART } from "@/lib/lab/content";
import wall from "./pieces.json";

export type Kind = "page" | "post" | "film" | "reel" | "article" | "brochure" | "webinar" | "banner" | "graphic" | "tool";
export type Piece = {
  id: string; kind: Kind; m: number; t: string; ar: number; href?: string; vi?: number; w: number; h: number; sw: number;
  x: number; y: number; wide: number; px: number; py: number; pw: number;
};
const all = [...wall.pieces, ...wall.tools] as unknown as Piece[];

export const H = 1500;
export const WALL = wall.wall, FIRST = wall.first, MONTH = wall.month;
export const LINE = wall.line as [number, number][];
export const tall = (m: number) => (wall.tall as Record<string, number>)[m] ?? 0;
export const MONTHS = Array.from({ length: 22 }, (_, i) => new Date(Date.UTC(2024, 8 + i)).toLocaleString("en-GB", { month: "short", timeZone: "UTC" }).replace("Sept", "Sep") + ` ${2024 + Math.floor((8 + i) / 12)}`);
/** Pieces of one part of the wall: -2 videos and -1 tools before the months, 0 to 21 the months, 22 after them. */
export const at = (m: number) => all.filter(p => p.m === m).sort((a, b) => a.x + a.wide / 2 - b.x - b.wide / 2);
export const PIECES = Array.from({ length: 25 }, (_, i) => at(i - 2)).flat();
export { CHART };

export const IMG = "/images/terra-wall";
export const isVideo = (p: Piece) => p.kind === "film" || p.kind === "reel";

const KIND: Record<Kind, { name: string; text: string }> = {
  page: { name: "Web page", text: "I did the keywords, copy, layout and build." },
  post: { name: "Post", text: "I designed the visuals. Our Content Strategist planned the channel." },
  film: { name: "Video", text: "I edited this video." },
  reel: { name: "Video", text: "I edited this video." },
  article: { name: "Article", text: "An article on terra’s website, by the marketing team." },
  brochure: { name: "Brochure", text: "Made by the marketing team." },
  webinar: { name: "Webinar", text: "Made by the marketing team." },
  banner: { name: "Banner", text: "Made by the marketing team." },
  graphic: { name: "Graphic", text: "Made by the marketing team." },
  tool: { name: "Tool", text: "" },
};
export const TOOL: Record<string, { short: string; long?: string }> = {
  publisher: { short: "Puts a Word file on the website in one click. It used to take about an hour." },
  pagepub: { short: "Turns an HTML layout into a live WordPress page." },
  report: { short: "Search Console, GA4 and PageSpeed in one dashboard." },
  form: { short: "Sends the PDF to the reader and the lead to the CRM." },
  ads: { short: "I also set up ads and email flows.", long: "The ads ran on Facebook and Google, with A/B tests. The email flows were in Bizfly and started from the whitepaper form or a new lead in the CRM. Our Content Strategist wrote the emails." },
};
const POST_ALT: Record<string, string> = {
  "expat-post": "Infographic about one-time social insurance claims for expatriates leaving Vietnam",
  econtract: "Vietnamese infographic about electronic labour contracts from 1 July 2026",
  "womens-day": "Sign on an easel for International Women’s Day, surrounded by daisies",
  party: "Printed table card for the Employee Appreciation Party",
  "say-hi": "Fruit cups and a sign at the terra say hi event",
};
export const kindName = (p: Piece) => KIND[p.kind].name;
export const alt = (p: Piece) => POST_ALT[p.id] ?? (p.kind === "page" ? `${p.t} page on terra-plat.vn` : `${KIND[p.kind].name}: ${p.t}`);
export const text = (p: Piece) => p.kind === "tool" ? TOOL[p.id].long ?? TOOL[p.id].short : KIND[p.kind].text;
export function when(p: Piece) {
  if (p.m < 0 || p.m > 21) return "";
  const how = p.kind === "post" ? "Posted on LinkedIn" : p.kind === "page" ? "Published" : "Added to terra’s website";
  return `${how} in ${MONTHS[p.m]}.${p.vi ? " In Vietnamese." : ""}`;
}
export const linkText = (p: Piece) => p.kind === "post" ? "See it on LinkedIn" : p.href?.endsWith(".pdf") ? "Open the PDF" : p.kind === "article" ? "Read the article" : p.kind === "page" ? "Open the live page" : "See it on terra-plat.vn";

export const FILTERS: { t: string; kinds: Kind[] }[] = [
  { t: "Web pages", kinds: ["page"] },
  { t: "Tools", kinds: ["tool"] },
  { t: "Posts", kinds: ["post"] },
  { t: "Videos", kinds: ["film", "reel"] },
  { t: "Articles", kinds: ["article"] },
  { t: "Brochures", kinds: ["brochure"] },
  { t: "Webinars", kinds: ["webinar"] },
  { t: "Banners", kinds: ["banner", "graphic"] },
];
