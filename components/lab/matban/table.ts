import { WORK, type Work } from "@/lib/lab/content";

export type Rect = { x: number; y: number; w: number; h: number };
export type Piece = Rect & { id: string; src: string; alt: string; r?: number; cut?: boolean; round?: number; top?: boolean; work?: Work; clip?: string };
export const TABLE = { w: 4700, h: 3060 };

const m = "/images/messtar/", k = "/images/keypals/", a = "/images/aru-otoko/", v = "/images/vng-demo/";
export const PIECES: Piece[] = [
  { id: "terra", work: WORK.terra, src: "/images/terra-outsourcing-preview.webp", alt: "terra outsourcing landing page", x: 420, y: 170, w: 500, h: 900, r: -2, top: true },
  { id: "terra-post", work: WORK.terra, src: "/images/terra-social/02-law-update-econtract-vi.webp", alt: "terra e-contract post", x: 960, y: 830, w: 440, h: 248, r: 3 },
  { id: "terra-press", work: WORK.terra, src: "/images/visuals/publishing-machine.webp", alt: "A press turning loose pages into bound books", x: 1640, y: 640, w: 520, h: 347, r: -3 },

  { id: "keypals", work: WORK.keypals, src: `${k}hero-poster.webp`, alt: "A striped cat sitting on a mechanical keyboard", clip: "/videos/keypals/hero.mp4", x: 3480, y: 190, w: 820, h: 461, r: 2 },
  { id: "coat-1", work: WORK.keypals, src: `${k}coat-cam.webp`, alt: "Keypals ginger coat", x: 3390, y: 600, w: 210, h: 260, r: -7 },
  { id: "coat-2", work: WORK.keypals, src: `${k}coat-tuxedo.webp`, alt: "Keypals tuxedo coat", x: 3590, y: 640, w: 210, h: 260, r: 4 },
  { id: "nha", work: WORK.nhaminh, src: "/images/nha-minh/12-hai-man-hinh.png", alt: "Nhà Mình, the parent app beside the family dashboard", x: 2440, y: 210, w: 760, h: 475, r: -1.5 },
  { id: "nha-phone", work: WORK.nhaminh, src: "/images/nha-minh/07-app-bame-hom-nay.png", alt: "Today screen in the Nhà Mình parent app", x: 3110, y: 330, w: 220, h: 476, r: 5, round: 24 },
  { id: "sphere", work: WORK.messtar, src: `${m}armillary.webp`, alt: "Golden armillary sphere from the Messtar artwork", x: 4030, y: 850, w: 480, h: 631, cut: true },
  { id: "tarot-1", work: WORK.messtar, src: `${m}card-m18.webp`, alt: "The Moon tarot card from Messtar", x: 3530, y: 1010, w: 200, h: 343, r: -11 },
  { id: "tarot-2", work: WORK.messtar, src: `${m}card-m19.webp`, alt: "The Sun tarot card from Messtar", x: 3680, y: 990, w: 200, h: 343, r: 2 },
  { id: "chart", work: WORK.messtar, src: `${m}chart.webp`, alt: "Natal chart screen in Messtar", x: 3860, y: 1040, w: 230, h: 500, r: 6, round: 24 },
  { id: "vita", work: WORK.vitalite, src: "/images/vitalite/hero.webp", alt: "Vitalité hoodie campaign, a model in sunglasses", x: 3500, y: 1700, w: 900, h: 506, r: -2 },
  { id: "vita-shop", work: WORK.vitalite, src: "/images/vitalite/shop-mobile.webp", alt: "Vitalité shop on a phone", x: 4270, y: 1900, w: 220, h: 476, r: 7, round: 24 },
  { id: "ielts", work: WORK.ielts, src: "/images/ielts-preview.webp", alt: "IELTS Studio screen", x: 3420, y: 2370, w: 520, h: 293, r: 2 },
  { id: "uphub", work: WORK.uphub, src: "/images/uphub.webp", alt: "UpHub website", x: 3980, y: 2480, w: 480, h: 270, r: -3 },
  { id: "badminton", work: WORK.badminton, src: "/images/badminton-preview.webp", alt: "Badminton Club app with sample players", x: 3620, y: 2700, w: 400, h: 256, r: -1 },

  { id: "bong", work: WORK.bong, src: `${v}final/ad-mockup-final.webp`, alt: "Bóng Vespera campaign poster", x: 300, y: 1960, w: 480, h: 720, r: -3 },
  { id: "bong-kf", work: WORK.bong, src: `${v}stills/kf4-the-kneeling-moment.webp`, alt: "Bóng Vespera still, a stone face in moss", x: 720, y: 2330, w: 260, h: 390, r: 5 },
  { id: "aru", work: WORK.aru, src: `${a}poster/poster-horizontal.webp`, alt: "Aru Otoko, a man in a dark coat above a city at dusk", x: 1060, y: 1960, w: 900, h: 502, r: 1.5 },
  { id: "aru-1", work: WORK.aru, src: `${a}stills/s07-closeup.webp`, alt: "Aru Otoko close-up", x: 1070, y: 2510, w: 380, h: 212, r: -2 },
  { id: "aru-2", work: WORK.aru, src: `${a}stills/s01-back.webp`, alt: "Aru Otoko, walking away in the rain", x: 1480, y: 2530, w: 380, h: 212, r: 2 },
  { id: "aru-3", work: WORK.aru, src: `${a}stills/s06-vending.webp`, alt: "Aru Otoko, a crowd around a vending machine", x: 1250, y: 2740, w: 380, h: 212, r: 1 },
];

export const START: Rect = { x: 1990, y: 1240, w: 780, h: 520 };
export const PLACES: { id: string; label: string; area: Rect; lead: Rect }[] = [
  { id: "start", label: "Start", area: START, lead: START },
  { id: "growth", label: "Growth", area: { x: 360, y: 90, w: 1860, h: 1030 }, lead: { x: 950, y: 150, w: 620, h: 640 } },
  { id: "products", label: "Products", area: { x: 2400, y: 90, w: 2160, h: 1500 }, lead: { x: 3460, y: 90, w: 860, h: 600 } },
  { id: "films", label: "Films", area: { x: 250, y: 1800, w: 2780, h: 1200 }, lead: { x: 1040, y: 1810, w: 940, h: 680 } },
  { id: "about", label: "About", area: { x: 740, y: 1200, w: 1180, h: 560 }, lead: { x: 745, y: 1200, w: 730, h: 560 } },
  { id: "contact", label: "Contact", area: { x: 2420, y: 2290, w: 1280, h: 600 }, lead: { x: 2745, y: 2290, w: 630, h: 580 } },
];
export const TITLES: { t: string; x: number; y: number }[] = [
  { t: "Nhà Mình", x: 2440, y: 90 }, { t: "Keypals", x: 3490, y: 70 }, { t: "Messtar", x: 3500, y: 1400 },
  { t: "Vitalité", x: 3500, y: 1590 }, { t: "Aru Otoko", x: 1060, y: 1840 }, { t: "Bóng Vespera", x: 300, y: 1830 },
];
