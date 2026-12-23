const MAJORS = ["The Fool", "The Magician", "The High Priestess", "The Empress", "The Emperor", "The Hierophant", "The Lovers", "The Chariot", "Strength", "The Hermit", "Wheel of Fortune", "Justice", "The Hanged Man", "Death", "Temperance", "The Devil", "The Tower", "The Star", "The Moon", "The Sun", "Judgement", "The World"];
const RANKS = ["Ace", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Page", "Knight", "Queen", "King"];
const SUITS = [["w", "Wands"], ["c", "Cups"], ["s", "Swords"], ["p", "Pentacles"]];
const two = (n: number) => String(n).padStart(2, "0");

export type Card = { id: string; name: string };
export const DECK: Card[] = [
  ...MAJORS.map((name, i) => ({ id: `m${two(i)}`, name })),
  ...SUITS.flatMap(([k, suit]) => RANKS.map((r, i) => ({ id: `${k}${two(i + 1)}`, name: `${r} of ${suit}` }))),
];

export type Spot = { x: number; y: number; r: number };
const round = (n: number) => Math.round(n * 100) / 100;
const onArc = (radius: number, cy: number, deg: number): Spot => {
  const a = (deg * Math.PI) / 180;
  return { x: round(radius * Math.sin(a)), y: round(cy - radius * Math.cos(a)), r: round(deg) };
};
const spread = (n: number, from: number, to: number) => Array.from({ length: n }, (_, i) => from + ((to - from) * i) / (n - 1));

/** Centre of every card. x from the middle, y from the top, in units of 1/1440 of the stage. Inner arcs leave the middle free for the drawn card. */
export const WIDE: Spot[] = [
  ...spread(34, -58.5, 58.5).map(d => onArc(840, 934, d)),
  ...[...spread(13, -67, -21), ...spread(13, 21, 67)].map(d => onArc(654, 934, d)),
  ...[...spread(9, -77, -32), ...spread(9, 32, 77)].map(d => onArc(468, 934, d)),
];

/** Six shallow rows of thirteen, in units of 1/390. */
export const NARROW: Spot[] = Array.from({ length: 6 }, (_, row) => spread(13, -15.2, 15.2).map(d => onArc(620, 672 + row * 49, d))).flat();
