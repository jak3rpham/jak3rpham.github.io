export const SIGNS = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
export const DAY = 86400e3;
const RAD = Math.PI / 180;
const sin = (d: number) => Math.sin(d * RAD), cos = (d: number) => Math.cos(d * RAD);
export const turn = (d: number) => ((d % 360) + 360) % 360;
/** Julian centuries from J2000, terrestrial time (about a minute ahead of UTC). */
const century = (ms: number) => ((ms + 65e3) / DAY - 10957.5) / 36525;

/** Meeus, Astronomical Algorithms, ch. 25. Apparent longitude of date, good to 0.01 degrees. */
export function sunAt(ms: number) {
  const T = century(ms), M = 357.52911 + 35999.05029 * T - .0001537 * T * T;
  const C = (1.914602 - .004817 * T) * sin(M) + (.019993 - .000101 * T) * sin(2 * M) + .000289 * sin(3 * M);
  return turn(280.46646 + 36000.76983 * T + .0003032 * T * T + C - .00569 - .00478 * sin(125.04 - 1934.136 * T));
}

/** Main terms of the Moon's longitude, Meeus ch. 47: D, M, M', F, millionths of a degree. */
const MOON = [[0, 0, 1, 0, 6288774], [2, 0, -1, 0, 1274027], [2, 0, 0, 0, 658314], [0, 0, 2, 0, 213618], [0, 1, 0, 0, -185116], [0, 0, 0, 2, -114332], [2, 0, -2, 0, 58793], [2, -1, -1, 0, 57066], [2, 0, 1, 0, 53322], [2, -1, 0, 0, 45758], [0, 1, -1, 0, -40923], [1, 0, 0, 0, -34720], [0, 1, 1, 0, -30383], [2, 0, 0, -2, 15327], [0, 0, 1, 2, -12528], [0, 0, 1, -2, 10980], [4, 0, -1, 0, 10675], [0, 0, 3, 0, 10034], [4, 0, -2, 0, 8548], [2, 1, -1, 0, -7888], [2, 1, 0, 0, -6766], [1, 0, -1, 0, -5163], [1, 1, 0, 0, 4987], [2, -1, 1, 0, 4036]];
export function moonAt(ms: number) {
  const T = century(ms);
  const D = 297.8501921 + 445267.1114034 * T, M = 357.5291092 + 35999.0502909 * T, m = 134.9633964 + 477198.8675055 * T + .0087414 * T * T, F = 93.272095 + 483202.0175233 * T;
  const sum = MOON.reduce((a, [d, s, l, f, k]) => a + k * sin(d * D + s * M + l * m + f * F), 0);
  return turn(218.3164477 + 481267.88123421 * T - .0015786 * T * T + sum / 1e6 - .00478 * sin(125.04 - 1934.136 * T));
}

/** JPL approximate elements, 1800 to 2050: a, e, I, L, perihelion, node, each with its change per century. */
const ORBITS: Record<string, number[]> = {
  mercury: [.38709927, .20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593, .00000037, .00001906, -.00594749, 149472.67411175, .16047689, -.12534081],
  venus: [.72333566, .00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, .0000039, -.00004107, -.0007889, 58517.81538729, .00268329, -.27769418],
  earth: [1.00000261, .01671123, -.00001531, 100.46457166, 102.93768193, 0, .00000562, -.00004392, -.01294668, 35999.37244981, .32327364, 0],
  mars: [1.52371034, .0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, .00001847, .00007882, -.00813131, 19140.30268499, .44441088, -.29257343],
  jupiter: [5.202887, .04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -.00011607, -.00013253, -.00183714, 3034.74612775, .21252668, .20469106],
  saturn: [9.53667594, .05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -.0012506, -.00050991, .00193609, 1222.49362201, -.41897216, -.28867794],
};
function orbit(id: string, T: number) {
  const o = ORBITS[id], [a, e, I, L, p, n] = o.slice(0, 6).map((v, i) => v + o[i + 6] * T);
  const M = turn(L - p) * RAD;
  let E = M;
  for (let i = 0; i < 7; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E), w = p - n;
  return [(cos(w) * cos(n) - sin(w) * sin(n) * cos(I)) * x + (-sin(w) * cos(n) - cos(w) * sin(n) * cos(I)) * y, (cos(w) * sin(n) + sin(w) * cos(n) * cos(I)) * x + (-sin(w) * sin(n) + cos(w) * cos(n) * cos(I)) * y];
}
export function planetAt(id: string, ms: number) {
  if (id === "sun") return sunAt(ms);
  if (id === "moon") return moonAt(ms);
  const T = century(ms), [px, py] = orbit(id, T), [ex, ey] = orbit("earth", T);
  return turn(Math.atan2(py - ey, px - ex) / RAD + 1.39697 * T);
}

export const signOf = (lon: number) => SIGNS[Math.floor(turn(lon) / 30)];
const PHASES = ["New moon", "Waxing crescent", "First quarter", "Waxing gibbous", "Full moon", "Waning gibbous", "Last quarter", "Waning crescent"];
/** Angle from the Sun to the Moon: 0 new, 180 full. */
export const elongation = (ms: number) => turn(moonAt(ms) - sunAt(ms));
export const phaseName = (e: number) => PHASES[Math.floor(turn(e + 22.5) / 45)];

/** Digits of the date, added until one is left. 11, 22 and 33 stay as they are. */
export function reduce(n: number) {
  while (n > 9 && n !== 11 && n !== 22 && n !== 33) n = String(n).split("").reduce((a, d) => a + Number(d), 0);
  return n;
}
const pad = (n: number, w: number) => String(n).padStart(w, "0");
export const lifePath = (y: number, m: number, d: number) => reduce([...(pad(y, 4) + pad(m, 2) + pad(d, 2))].reduce((a, c) => a + Number(c), 0));

export const isDate = (y: number, m: number, d: number) => { const t = new Date(y, m - 1, d); return y >= 1900 && t.getFullYear() === y && t.getMonth() === m - 1 && t.getDate() === d; };
/** `at` turns a wall clock time into milliseconds, so a test can use any time zone. */
export function birthSky(y: number, m: number, d: number, at = (day: number, hour: number) => new Date(y, m - 1, day, hour).getTime()) {
  const signs = [...new Set([signOf(sunAt(at(d, 0))), signOf(sunAt(at(d + 1, 0) - 1000))])];
  const angle = elongation(at(d, 21));
  return { signs, angle, phase: phaseName(angle), path: lifePath(y, m, d) };
}

const LETTERS = "abcdefghijklmnopqrstuvwxyz";
/** Pythagorean values, a to i are 1 to 9 and then again. Vietnamese marks are dropped first. */
export const letterValues = (name: string) => [...name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase()].filter(c => LETTERS.includes(c)).map(c => ({ c: c.toUpperCase(), n: (LETTERS.indexOf(c) % 9) + 1 }));
