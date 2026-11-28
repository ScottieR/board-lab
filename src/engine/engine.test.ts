import { describe, expect, it } from "vitest";
import fizzLab from "../recipes/fizz-lab";
import { ARCHETYPES } from "./archetypes";
import { seatOf } from "./seats";
import { VERB_LIST } from "./verbs";
import { angleDelta, seeded } from "./verbs/util";
import { reachable } from "./verbs/mix";

// Pure-logic tests for the engine. Games written by the creation loop add
// their own *.test.ts next to their code (stage 7).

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

describe("Fizz Lab recipe", () => {
  const mix = fizzLab.rules.find((r) => r.verb === "mix") as unknown as {
    combos: [string, string, string][];
    elements: Record<string, unknown>;
    base: Record<string, string>;
    goals: string[];
  };

  it("can discover every result from the 8 starting elements", () => {
    const all = reachable(mix.combos, Object.values(mix.base));
    for (const [, , r] of mix.combos) expect(all.has(r), r).toBe(true);
  });
  it("has art for every element it mentions", () => {
    for (const c of mix.combos) for (const id of c) expect(mix.elements[id], id).toBeDefined();
  });
  it("only asks for things that can be made", () => {
    const results = new Set(mix.combos.map((c) => c[2]));
    for (const g of mix.goals) expect(results.has(g), g).toBe(true);
  });
  it("has no duplicate pair (every pair makes exactly one thing)", () => {
    const seen = new Set<string>();
    for (const [a, b] of mix.combos) {
      const k = [a, b].sort().join("+");
      expect(seen.has(k), k).toBe(false);
      seen.add(k);
    }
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
