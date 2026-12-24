import { describe, expect, it } from "vitest";
import { place, shotAt, through } from "./camera";

const views = [[1440, 840], [1920, 1020], [390, 784], [768, 964], [320, 640]];

describe("valley camera", () => {
  it("never shows an edge of the picture", () => {
    for (const [w, h] of views) for (const x of [0, .5, 1]) for (const y of [0, .3, 1]) for (const z of [1, 1.7, 4]) {
      const p = place({ u: 0, x, y, z }, w, h), pw = Math.max(w, h * 2 / 3);
      expect(p.x).toBeLessThanOrEqual(.001); expect(p.y).toBeLessThanOrEqual(.001);
      expect(p.x + pw * p.scale).toBeGreaterThanOrEqual(w - .001);
      expect(p.y + pw * 1.5 * p.scale).toBeGreaterThanOrEqual(h - .001);
    }
  });
  it("ends inside the gate opening", () => {
    for (const [w, h] of views) {
      const p = place({ u: 0, x: .514, y: .66, z: through(w, h) }, w, h), pw = Math.max(w, h * 2 / 3) * p.scale;
      expect(p.x + .385 * pw).toBeLessThan(0); expect(p.x + .643 * pw).toBeGreaterThan(w);
      expect(p.y + .524 * pw * 1.5).toBeLessThan(0); expect(p.y + .8 * pw * 1.5).toBeGreaterThan(h);
    }
  });
  it("holds the first and last shot outside the range", () => {
    const shots = [{ u: 1, x: 0, y: 0, z: 1 }, { u: 2, x: 1, y: 1, z: 4 }];
    expect(shotAt(shots, 0)).toBe(shots[0]); expect(shotAt(shots, 9)).toBe(shots[1]);
    expect(shotAt(shots, 1.5).z).toBeCloseTo(2);
  });
});
