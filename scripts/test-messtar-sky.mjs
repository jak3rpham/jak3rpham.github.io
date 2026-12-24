// node scripts/test-messtar-sky.mjs [path to astronomy.js]   Dates and numbers on the Messtar page. The path adds a comparison with astronomy-engine.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { HEXAGRAMS } from "../components/messtar-sky/hexagrams.ts";
import { birthSky, DAY, isDate, letterValues, lifePath, planetAt, reduce, SIGNS } from "../components/messtar-sky/sky.ts";

const zone = (y, m, hours) => (day, hour) => Date.UTC(y, m - 1, day, hour) - hours * 3600e3;
const born = (y, m, d, tz = 0) => birthSky(y, m, d, zone(y, m, tz));

// Sun signs. In 2024 the Sun entered Aries on 20 March 03:06 UTC, Cancer on 20 June 20:51, Libra on 22 September 12:44, Capricorn on 21 December 09:21.
for (const [y, m, d, want] of [[2024, 3, 19, "Pisces"], [2024, 3, 20, "Pisces/Aries"], [2024, 3, 21, "Aries"], [2024, 6, 20, "Gemini/Cancer"], [2024, 6, 21, "Cancer"], [2024, 9, 21, "Virgo"], [2024, 9, 22, "Virgo/Libra"], [2024, 9, 23, "Libra"], [2024, 12, 20, "Sagittarius"], [2024, 12, 21, "Sagittarius/Capricorn"], [2024, 12, 22, "Capricorn"], [1996, 3, 14, "Pisces"], [2000, 1, 1, "Capricorn"]]) assert.equal(born(y, m, d).signs.join("/"), want, `${y}-${m}-${d}`);
// The same instant falls on the next day in Vietnam.
assert.equal(born(2024, 6, 21, 7).signs.join("/"), "Gemini/Cancer");
// Known moons: total lunar eclipses are full, total solar eclipses are new.
for (const [y, m, d] of [[2000, 1, 21], [2018, 7, 27], [2022, 5, 16], [2025, 3, 14]]) assert.equal(born(y, m, d).phase, "Full moon");
for (const [y, m, d] of [[1999, 8, 11], [2017, 8, 21], [2024, 4, 8]]) assert.equal(born(y, m, d).phase, "New moon");
assert.equal(lifePath(1996, 3, 14), 33); assert.equal(lifePath(2000, 1, 1), 4); assert.equal(lifePath(1990, 12, 25), 11); assert.equal(lifePath(2009, 9, 9), 11); assert.equal(reduce(44), 8);
assert.deepEqual(letterValues("Minh An").map(l => l.n), [4, 9, 5, 8, 1, 5]); assert.equal(letterValues("Đặng").map(l => l.c).join(""), "DANG"); assert.equal(letterValues("jsz9 -").map(l => l.n).join(), "1,1,8");
assert(isDate(2024, 2, 29)); assert(!isDate(2023, 2, 29)); assert(!isDate(2024, 4, 31)); assert(!isDate(1899, 1, 1)); assert(!isDate(NaN, 1, 1));
assert.equal(new Set(Object.values(HEXAGRAMS).map(h => h[0])).size, 64);
assert.equal(HEXAGRAMS["111111"][0], 1); assert.equal(HEXAGRAMS["000000"][0], 2); assert.equal(HEXAGRAMS["111000"][2], "Peace"); assert.equal(HEXAGRAMS["101010"][2], "After Completion");
console.log("known dates ok");

if (process.argv[2]) {
  const A = createRequire(import.meta.url)(process.argv[2]);
  const real = (id, t) => { if (id === "sun") return A.SunPosition(t).elon; const v = A.GeoVector(id[0].toUpperCase() + id.slice(1), t, true); return A.SphereFromVector(A.RotateVector(A.Rotation_EQJ_ECT(t), v)).lon; };
  const gap = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
  for (const id of ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn"]) {
    let worst = 0;
    for (let t = Date.UTC(1900, 0, 1); t < Date.UTC(2050, 0, 1); t += 9.37 * DAY) worst = Math.max(worst, gap(planetAt(id, t), real(id, new Date(t))));
    console.log(id, "largest difference", worst.toFixed(3), "degrees");
    assert(worst < .5);
  }
  let days = 0; const odd = [];
  for (const tz of [0, 7]) for (let t = Date.UTC(1900, 0, 1); t < Date.UTC(2031, 0, 1); t += DAY) {
    const u = new Date(t), [y, m, d] = [u.getUTCFullYear(), u.getUTCMonth() + 1, u.getUTCDate()], at = zone(y, m, tz);
    const sign = (ms) => SIGNS[Math.floor(A.SunPosition(new Date(ms)).elon / 30) % 12];
    const want = [...new Set([sign(at(d, 0)), sign(at(d + 1, 0) - 1000)])].join("/"), got = born(y, m, d, tz).signs.join("/");
    days++; if (got !== want) odd.push(`${y}-${m}-${d} +${tz}: ${got}, engine ${want}`);
  }
  console.log(`${days} days compared, ${odd.length} differ`, odd.join("; "));
}
