import { describe, expect, it } from "vitest";
import { ARCHETYPES } from "./archetypes";
import { seatOf } from "./seats";
import { VERB_LIST } from "./verbs";
import { angleDelta, seeded } from "./verbs/util";
import { reachable } from "./verbs/mix";

// Pure-logic tests for the engine. Games add their own *.test.ts next to their
// code (stage 7) — see src/games/fizz-lab/fizz-lab.test.ts.

describe("angleDelta", () => {
  it("takes the short way round", () => {
    expect(angleDelta(350, 10)).toBe(20);
    expect(angleDelta(10, 350)).toBe(-20);
    expect(angleDelta(0, 180)).toBe(-180);
  });
});

describe("seatOf", () => {
  it("finds the nearest side of the table", () => {
    expect(seatOf(960, 1070)).toBe(0); // bottom
    expect(seatOf(1910, 540)).toBe(1); // right
    expect(seatOf(960, 10)).toBe(2); // top
    expect(seatOf(10, 540)).toBe(3); // left
  });
});

describe("seeded rng", () => {
  it("is repeatable for the same seed", () => {
    const a = seeded(42);
    const b = seeded(42);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });
});

describe("reachable", () => {
  const combos: [string, string, string][] = [["a", "b", "c"], ["c", "a", "d"], ["x", "y", "z"]];
  it("follows chains of reactions from the starting set", () => {
    expect([...reachable(combos, ["a", "b"])].sort()).toEqual(["a", "b", "c", "d"]);
  });
  it("does not invent things it can't make", () => {
    expect(reachable(combos, ["a"]).has("c")).toBe(false);
  });
});

describe("catalog integrity", () => {
  const verbIds = new Set(VERB_LIST.map((v) => v.id));
  it("every archetype only uses known verbs", () => {
    for (const a of ARCHETYPES) for (const v of a.verbs) expect(verbIds.has(v), `${a.id}: ${v}`).toBe(true);
  });
  it("every archetype gives the littlest player a role and a toy mode", () => {
    for (const a of ARCHETYPES) {
      expect(a.littlestRole.length, a.id).toBeGreaterThan(10);
      expect(a.toyMode.length, a.id).toBeGreaterThan(5);
    }
  });
});
