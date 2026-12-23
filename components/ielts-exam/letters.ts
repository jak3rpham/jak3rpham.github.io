export type Cell = [col: number, row: number];

const G: Record<string, string> = {
  A: "111 101 111 101 101", B: "110 101 110 101 110", C: "111 100 100 100 111", D: "110 101 101 101 110", E: "111 100 110 100 111",
  F: "111 100 110 100 100", G: "111 100 101 101 111", H: "101 101 111 101 101", I: "1 1 1 1 1", J: "001 001 001 101 111",
  K: "101 101 110 101 101", L: "100 100 100 100 111", M: "10001 11011 10101 10001 10001", N: "1001 1101 1011 1001 1001", O: "111 101 101 101 111",
  P: "111 101 111 100 100", Q: "111 101 101 111 001", R: "110 101 110 101 101", S: "111 100 111 001 111", T: "111 010 010 010 010",
  U: "101 101 101 101 111", V: "101 101 101 101 010", W: "10001 10001 10101 11011 10001", X: "101 101 010 101 101", Y: "101 101 111 010 010", Z: "111 001 010 100 111",
  "0": "111 101 101 101 111", "2": "111 001 111 100 111", "6": "111 100 111 101 111",
};
const BOLD = [
  "1111 0110 0110 0110 0110 0110 1111",
  "111111 110000 110000 111110 110000 110000 111111",
  "110000 110000 110000 110000 110000 110000 111111",
  "111111 001100 001100 001100 001100 001100 001100",
  "111111 110000 110000 111111 000011 000011 111111",
];

/** Bubbles for one glyph, column by column inside each stroke so the pencil moves naturally. */
const cellsOf = (rows: string[], x: number, y: number) => rows.flatMap((r, j) => {
  const line = [...r].flatMap((b, i): Cell[] => (b === "1" ? [[x + i, y + j]] : []));
  return j % 2 ? line.reverse() : line;
});
const stretch = (rows: string[], h: number) => {
  const mid = (h - 3) / 2;
  return h <= 5 ? rows : [rows[0], ...Array(mid).fill(rows[1]), rows[2], ...Array(mid).fill(rows[3]), rows[4]];
};

export const clean = (name: string) => name.normalize("NFD").replace(/[đĐ]/g, "d").toUpperCase().replace(/[^A-Z ]/g, "").trim();

export function ielts(cols: number): Cell[] {
  if (cols > 30) { let x = 2; return BOLD.flatMap(g => { const rows = g.split(" "), c = cellsOf(rows, x, 1); x += rows[0].length + 1; return c; }); }
  return place("IELTS", 1, 2, 9);
}

export function place(line: string, x: number, top: number, h: number): Cell[] {
  return [...line].flatMap(ch => {
    if (ch === " ") { x += 2; return []; }
    const rows = stretch(G[ch].split(" "), h), c = cellsOf(rows, x, top);
    x += rows[0].length + 1; return c;
  });
}

const width = (s: string) => [...s].reduce((w, ch) => w + (ch === " " ? 2 : G[ch].indexOf(" ") + 1), -1);

/** A name where IELTS was. Long names go on to a second line: beside the red block on a wide sheet, below on a phone. */
export function nameCells(name: string, cols: number): Cell[] {
  const wide = cols > 30, lines = [""], room = () => (wide ? (lines.length > 1 ? 17 : 32) : 17);
  for (const word of name.split(/ +/)) {
    const last = lines.length - 1, joined = lines[last] ? `${lines[last]} ${word}` : word;
    if (width(joined) <= room()) { lines[last] = joined; continue; }
    if (lines[last]) lines.push("");
    for (const ch of word) { if (width(lines[lines.length - 1] + ch) > room()) lines.push(""); lines[lines.length - 1] += ch; }
  }
  if (wide) return [...place(lines[0], 2, 1, 7), ...place(lines[1] ?? "", 18, 9, 5)];
  if (lines.length === 1) return place(lines[0], 1, 2, 9);
  const top = lines.length > 2 ? 0 : 2;
  return lines.slice(0, 3).flatMap((l, i) => place(l, 1, top + i * 6, 5));
}
