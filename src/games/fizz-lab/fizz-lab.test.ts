import { describe, expect, it } from "vitest";
import { BASE, COMBOS, ELEMENTS, GOALS, RESULTS, STARTERS, react, reachableFrom, recipeFor } from "./elements";
import { isQuiet, pickNudge, type BenchBeaker } from "./nudge";
import { tuning } from "./tuning";

describe("Fizz Lab elements", () => {
  it("can discover every result from the 8 starting elements", () => {
    const all = reachableFrom(STARTERS);
    for (const [, , r] of COMBOS) expect(all.has(r), r).toBe(true);
    expect(all.size).toBe(STARTERS.length + RESULTS.length);
  });
  it("can't reach everything if a starter is missing (the check really checks)", () => {
    const all = reachableFrom(STARTERS.filter((s) => s !== "sparkle"));
    expect(all.has("rainbow")).toBe(false);
    expect(all.has("steam")).toBe(true);
  });
  it("has art for every element it mentions", () => {
    for (const c of COMBOS) for (const id of c) expect(ELEMENTS[id], id).toBeDefined();
    for (const id of STARTERS) expect(ELEMENTS[id], id).toBeDefined();
  });
  it("gives pieces 1–8 a different starting element each", () => {
    expect(Object.keys(BASE)).toEqual(["1", "2", "3", "4", "5", "6", "7", "8"]);
    expect(new Set(Object.values(BASE)).size).toBe(8);
  });
  it("has no duplicate pair (every pair makes exactly one thing)", () => {
    const seen = new Set<string>();
    for (const [a, b] of COMBOS) {
      const k = [a, b].sort().join("+");
      expect(seen.has(k), k).toBe(false);
      seen.add(k);
    }
  });
  it("makes each discovery exactly one way, and never a starter", () => {
    expect(RESULTS.length).toBe(COMBOS.length);
    expect(RESULTS.length).toBe(25);
    for (const r of RESULTS) expect(STARTERS.includes(r), r).toBe(false);
  });
  it("only asks for things that can be made", () => {
    const all = reachableFrom(STARTERS);
    for (const g of GOALS) {
      expect(RESULTS.includes(g), g).toBe(true);
      expect(all.has(g), g).toBe(true);
      expect(recipeFor(g), g).toBeDefined();
    }
  });
  it("reacts the same either way round, and fizzles for unknown pairs", () => {
    expect(react("water", "fire")).toBe("steam");
    expect(react("fire", "water")).toBe("steam");
    expect(react("water", "water")).toBeUndefined();
    expect(react("rock", "sugar")).toBeUndefined();
    expect(recipeFor("cloud")).toEqual(["steam", "air"]);
  });
});

describe("Fizz Lab tuning", () => {
  it("keeps every knob inside its own min/max, with a label", () => {
    for (const [name, k] of Object.entries(tuning)) {
      expect(k.min, name).toBeLessThan(k.max);
      expect(k.value, name).toBeGreaterThanOrEqual(k.min);
      expect(k.value, name).toBeLessThanOrEqual(k.max);
      expect(k.label.length, name).toBeGreaterThan(8);
    }
  });
  it("nudges before the Professor's written hint", () => {
    expect(tuning.nudgeAfter.value).toBeLessThan(tuning.hintAfter.value);
  });
});

describe("Fizz Lab idle nudge", () => {
  const beaker = (glyph: number, content: string, x: number, y = 500): BenchBeaker => ({ glyph, content, x, y });

  it("waits for the quiet time", () => {
    expect(isQuiet(19.9, 0, 20)).toBe(false);
    expect(isQuiet(20, 0, 20)).toBe(true);
    expect(isQuiet(30, 15, 20)).toBe(false);
  });
  it("needs two beakers that react", () => {
    expect(pickNudge([], new Set())).toBeUndefined();
    expect(pickNudge([beaker(1, "water", 100)], new Set())).toBeUndefined();
    expect(pickNudge([beaker(3, "rock", 100), beaker(7, "sugar", 300)], new Set())).toBeUndefined();
  });
  it("points at a pair that reacts and says what they'd make", () => {
    const n = pickNudge([beaker(1, "water", 100), beaker(3, "rock", 900), beaker(7, "sugar", 300)], new Set());
    expect([n?.a.glyph, n?.b.glyph]).toEqual([1, 3]);
    expect(n?.result).toBe("mud");
    expect(n?.isNew).toBe(true);
  });
  it("prefers something new over something closer", () => {
    const bench = [beaker(1, "water", 100), beaker(2, "fire", 200), beaker(3, "rock", 1500)];
    expect(pickNudge(bench, new Set())?.result).toBe("steam"); // nearest pair first
    const n = pickNudge(bench, new Set(["steam"]));
    expect(n?.isNew).toBe(true);
    expect(n?.result).toBe("lava"); // fire+rock (1300 apart) beats water+rock (1400)
  });
  it("still nudges a known pair when nothing new is on the table", () => {
    const n = pickNudge([beaker(1, "water", 100), beaker(2, "fire", 200)], new Set(["steam"]));
    expect(n?.result).toBe("steam");
    expect(n?.isNew).toBe(false);
  });
  it("uses what the beakers hold now, not what they started with", () => {
    const n = pickNudge([beaker(1, "steam", 100), beaker(4, "air", 300)], new Set(["steam"]));
    expect(n?.result).toBe("cloud");
  });
});
