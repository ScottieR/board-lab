import { describe, expect, it } from "vitest";
import {
  ALL_SPECIES, BEDS, BED_BY_ID, BED_R, BOOK, FAMILIES, FAMILY_IDS, GLYPHS, NEIGHBOURS, OOPS_IDS, PAD, POTION_IDS, RARE_IDS, ROLE_OF_GLYPH, SEEDS, SEED_IDS, SPECIES, H, W,
  blend, guestPlace, likesBed, motifNote, rareFor, releaseZone, seedPlaces, speciesFor, speciesId, spriteId, thirstOf, tonightsGuests,
} from "./data";
import {
  BRIM_S, LOCK_MOVE, LOCK_S, POUR_REACH, SIP_S, SULK_S,
  addPotion, addWater, canMove, clearance, clockRuns, dotArc, dotPositions, guestLeaves, hushHold, hushStep, isMoving, isSulking, lightAt, nearestBed, newBed, newBeds,
  paceOf, phaseAt, plant, pourTick, rareCandidate, seatRare, sipPotion, sipWater, stageOf, tickBed, trackStill, transplant, wishFor,
  type Bed, type Rules, type Still,
} from "./logic";
import { tuning } from "./tuning";

const RULES: Rules = { thirstiest: 4, oops: 4, toy: false };
const bed = (id: keyof typeof BED_BY_ID): Bed => newBed(BED_BY_ID[id]);
/** Plant and water a seed until it blooms (in the right light). */
function bloomed(id: keyof typeof BED_BY_ID, seed: keyof typeof SEEDS, welcomeSprite = true): Bed {
  const b = bed(id);
  plant(b, seed);
  for (let i = 0; i < thirstOf(seed, RULES.thirstiest); i++) addWater(b, RULES);
  if (welcomeSprite) guestLeaves(b);
  return b;
}

describe("Fairy Garden data", () => {
  it("has 35 creatures: 4 sprites, 24 species, 4 Oops, 3 rares, each with a name", () => {
    expect(ALL_SPECIES.length).toBe(35);
    expect(new Set(ALL_SPECIES).size).toBe(35);
    expect(Object.keys(SPECIES).sort()).toEqual([...ALL_SPECIES].sort());
    const kinds = ALL_SPECIES.map((id) => SPECIES[id].kind);
    expect(kinds.filter((k) => k === "sprite").length).toBe(4);
    expect(kinds.filter((k) => k === "species").length).toBe(24);
    expect(kinds.filter((k) => k === "oops").length).toBe(OOPS_IDS.length);
    expect(kinds.filter((k) => k === "rare").length).toBe(RARE_IDS.length);
    expect(new Set(ALL_SPECIES.map((id) => SPECIES[id].name)).size).toBe(35);
  });
  it("keeps the kid-facing names from the design", () => {
    expect(SPECIES["snoozle-glowcap"].name).toBe("Nightlight Snoozle");
    expect(SPECIES["dragonlet-snorefern"].name).toBe("Snore Dragonlet");
    expect(SPECIES["hopper-glowcap"].name).toBe("Glow Toad");
    expect(SPECIES["grumbold"].name).toContain("Grumbold");
    expect(SEED_IDS.map((s) => SEEDS[s].name)).toEqual(["Tootlebell", "Puffpom", "Glowcap", "Snorefern"]);
  });
  it("blends potions like paint, in either order, and every pair makes exactly one family", () => {
    expect(blend("red", "red")).toBe("pixie");
    expect(blend("yellow", "yellow")).toBe("bumble");
    expect(blend("blue", "blue")).toBe("moth");
    expect(blend("red", "yellow")).toBe("dragonlet");
    expect(blend("yellow", "red")).toBe("dragonlet");
    expect(blend("yellow", "blue")).toBe("hopper");
    expect(blend("blue", "red")).toBe("snoozle");
    const seen = new Set<string>();
    for (const a of POTION_IDS) for (const b of POTION_IDS) seen.add(blend(a, b));
    expect(seen.size).toBe(FAMILY_IDS.length);
  });
  it("lets Jack make Dream Jam alone, and needs Yellow's holder for every other blend", () => {
    for (const f of FAMILY_IDS) {
      const r = FAMILIES[f].recipe;
      if (r[0] === r[1] || f === "snoozle") continue;
      expect(r.includes("yellow"), f).toBe(true);
    }
    expect([...FAMILIES.snoozle.recipe].sort()).toEqual(["blue", "red"]);
  });
  it("potion decides the family, seed decides the character", () => {
    expect(speciesFor("glowcap", "red", "blue")).toBe("snoozle-glowcap");
    expect(speciesFor("tootlebell", "yellow", "yellow")).toBe("bumble-tootlebell");
    for (const f of FAMILY_IDS) for (const s of SEED_IDS) expect(SPECIES[speciesId(f, s)]).toMatchObject({ family: f, seed: s });
  });
  it("makes Snoozles, Glowcap guests and rares shy, and never a seed sprite", () => {
    expect(SPECIES["snoozle-tootlebell"].shy).toBe(true);
    expect(SPECIES["pixie-glowcap"].shy).toBe(true);
    expect(SPECIES["pixie-tootlebell"].shy).toBe(false);
    for (const r of RARE_IDS) expect(SPECIES[r].shy).toBe(true);
    for (const s of SEED_IDS) expect(SPECIES[spriteId(s)].shy).toBe(false);
    for (const o of OOPS_IDS) expect(SPECIES[o].shy).toBe(false);
  });
  it("scales thirst from the thirstiest-plant knob and never below one drop", () => {
    expect(SEED_IDS.map((s) => thirstOf(s, 4))).toEqual([3, 4, 2, 3]);
    expect(Math.max(...SEED_IDS.map((s) => thirstOf(s, 6)))).toBe(6);
    for (const s of SEED_IDS) expect(thirstOf(s, 2)).toBeGreaterThanOrEqual(1);
  });
  it("resolves each plant's motif on the right count and hiccups on one too many", () => {
    for (const s of SEED_IDS) {
      const thirst = thirstOf(s, 4);
      expect(motifNote(s, thirst, thirst)).toBe(2);
      expect(motifNote(s, thirst + 1, thirst)).not.toBe(2);
      for (let n = 1; n < thirst; n++) expect(motifNote(s, n, thirst)).toBeLessThan(2);
    }
  });
  it("maps the six roles to simulator pieces 1-6", () => {
    expect(Object.values(GLYPHS).sort()).toEqual([1, 2, 3, 4, 5, 6]);
    for (const [role, glyph] of Object.entries(GLYPHS)) expect(ROLE_OF_GLYPH[glyph]).toBe(role);
  });
});

describe("Fairy Garden layout", () => {
  it("has three sun beds and three shade beds, all on the table with room to park beside them", () => {
    expect(BEDS.filter((b) => b.sun).length).toBe(3);
    expect(BEDS.filter((b) => !b.sun).length).toBe(3);
    for (const a of BEDS) {
      expect(a.x - BED_R).toBeGreaterThan(120);
      expect(a.x + BED_R).toBeLessThan(W - 120);
      for (const b of BEDS) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(2 * BED_R + 100);
    }
  });
  it("has sun-sun, shade-shade and one sun-shade pair of neighbours, each with its own rare", () => {
    const kinds = new Set(NEIGHBOURS.map(([a, b]) => rareFor(BED_BY_ID[a].sun, BED_BY_ID[b].sun)));
    expect([...kinds].sort()).toEqual([...RARE_IDS].sort());
    expect(rareFor(true, false)).toBe("glimmerfox");
    expect(NEIGHBOURS.filter(([a, b]) => BED_BY_ID[a].sun !== BED_BY_ID[b].sun)).toEqual([["S2", "H1"]]);
  });
  it("offers every seed at both short edges", () => {
    const places = seedPlaces();
    expect(places.length).toBe(8);
    for (const s of SEED_IDS) expect(places.filter((p) => p.seed === s).map((p) => p.far).sort()).toEqual([false, true]);
    for (const p of places) expect(p.x < 120 || p.x > W - 120).toBe(true);
  });
  it("releases only on a book or its lily pad, on either long edge", () => {
    expect(releaseZone(PAD.x, PAD.y)).toBe(1);
    expect(releaseZone(BOOK.x + 300, BOOK.y + 60)).toBe(1);
    expect(releaseZone(W - PAD.x, H - PAD.y)).toBe(2);
    expect(releaseZone(W - BOOK.x - 300, H - BOOK.y - 60)).toBe(2);
    expect(releaseZone(W / 2, H / 2)).toBe(0);
    for (const b of BEDS) expect(releaseZone(b.x, b.y)).toBe(0);
    // Parked beside a bed (225 px out) the lantern is outside the zone on most sides. S3 and H2 sit
    // next to a lily pad, so the side facing the pad IS the pad; every bed keeps at least 8 of 12 sides free.
    for (const b of BEDS) {
      let free = 0;
      for (let a = 0; a < 360; a += 30) if (!releaseZone(b.x + 225 * Math.cos((a * Math.PI) / 180), b.y + 225 * Math.sin((a * Math.PI) / 180))) free++;
      expect(free, b.id).toBeGreaterThanOrEqual(8);
    }
  });
  it("puts all eight guest places on the book page", () => {
    for (let i = 0; i < 8; i++) {
      const p = guestPlace(i);
      expect(p.x).toBeGreaterThan(BOOK.x + 20);
      expect(p.x).toBeLessThan(BOOK.x + BOOK.w - 20);
      expect(p.y).toBeGreaterThan(BOOK.y);
      expect(p.y).toBeLessThan(H - 14);
    }
  });
  it("keeps thirst dots clear of parked pieces, beds, books and the pond", () => {
    for (const b of BEDS) {
      const centre = dotArc(b, 4, []);
      for (const d of dotPositions(b, 4, centre)) expect(clearance(d.x, d.y, 15, [], b.id), b.id).toBeGreaterThanOrEqual(0);
    }
    // a can parked right where S2's dots would be: they slide round the arc, at least 120 px from it
    const s2 = BED_BY_ID.S2;
    const before = dotPositions(s2, 4, dotArc(s2, 4, []));
    const can = { x: before[1].x + 40, y: before[1].y - 40 };
    const after = dotArc(s2, 4, [can]);
    for (const d of dotPositions(s2, 4, after)) expect(Math.hypot(d.x - can.x, d.y - can.y)).toBeGreaterThanOrEqual(120);
  });
  it("leaves the dots where they are while that place stays clear", () => {
    const s1 = BED_BY_ID.S1;
    const here = dotArc(s1, 3, []);
    expect(dotArc(s1, 3, [{ x: 1500, y: 900 }], here)).toBe(here);
    expect(dotArc(s1, 3, [], 123)).toBe(dotArc(s1, 3, [], 123));
  });
});

describe("Fairy Garden: tonight's guests", () => {
  it("deals eight different guests every night: two sprites, five potion guests, a rare last", () => {
    for (let night = 1; night <= 40; night++) {
      const g = tonightsGuests(night);
      expect(g.length, `night ${night}`).toBe(8);
      expect(new Set(g).size, `night ${night}`).toBe(8);
      for (const id of g) expect(SPECIES[id], id).toBeDefined();
      expect(g.filter((id) => SPECIES[id].kind === "sprite").length).toBe(2);
      expect(g.filter((id) => SPECIES[id].kind === "species").length).toBe(5);
      expect(SPECIES[g[7]].kind).toBe("rare");
      expect(g.some((id) => SPECIES[id].kind === "species" && SPECIES[id].shy)).toBe(true);
      expect(g.some((id) => SPECIES[id].family && FAMILIES[SPECIES[id].family!].recipe[0] !== FAMILIES[SPECIES[id].family!].recipe[1])).toBe(true);
    }
  });
  it("is the same list every time for the same night, and changes between nights", () => {
    expect(tonightsGuests(5)).toEqual(tonightsGuests(5));
    expect(tonightsGuests(2)).not.toEqual(tonightsGuests(3));
    expect(tonightsGuests(1)).toContain("snoozle-glowcap");
  });
  it("never asks for an Oops creature", () => {
    for (let night = 1; night <= 40; night++) for (const id of tonightsGuests(night)) expect(SPECIES[id].kind).not.toBe("oops");
  });
});

describe("Fairy Garden: planting and water", () => {
  it("plants only in an empty bed", () => {
    const b = bed("S1");
    expect(plant(b, "tootlebell")).toBe(true);
    expect(plant(b, "puffpom")).toBe(false);
    expect(b.seed).toBe("tootlebell");
  });
  it("blooms on exactly the right count, and the first bloom brings the seed sprite with no potion", () => {
    const b = bed("S2");
    plant(b, "puffpom");
    expect(addWater(b, RULES)).toBe("grew");
    expect(addWater(b, RULES)).toBe("grew");
    expect(addWater(b, RULES)).toBe("grew");
    expect(b.bloomed).toBe(false);
    expect(addWater(b, RULES)).toBe("bloom");
    expect(b.bloomed).toBe(true);
    expect(b.guest).toEqual({ species: "sprite-puffpom", shy: false, twins: false });
  });
  it("shows a growth step per drop and the bloom only when bloomed", () => {
    expect(stageOf(0, 4, false)).toBe(0);
    expect([1, 2, 3, 4].map((w) => stageOf(w, 4, false))).toEqual([1, 2, 2, 3]);
    expect(stageOf(2, 2, false)).toBe(3);
    expect(stageOf(4, 4, true)).toBe(4);
    for (let thirst = 1; thirst <= 6; thirst++) for (let w = 0; w <= thirst; w++) expect(stageOf(w, thirst, false)).toBeLessThan(4);
  });
  it("water on bare soil is just mud", () => {
    expect(addWater(bed("S3"), RULES)).toBe("mud");
  });
  it("sips a drop back before the bloom, but not after", () => {
    const b = bed("S1");
    plant(b, "tootlebell");
    addWater(b, RULES);
    addWater(b, RULES);
    expect(sipWater(b)).toBe("sip");
    expect(b.water).toBe(1);
    addWater(b, RULES);
    addWater(b, RULES);
    expect(b.bloomed).toBe(true);
    expect(sipWater(b)).toBe("none");
    expect(b.water).toBe(3);
  });
  it("one drop too many brims for a moment: sip it back in time and no puddle forms", () => {
    const b = bloomed("S1", "tootlebell");
    expect(addWater(b, RULES)).toBe("brim");
    expect(tickBed(b, BRIM_S * 0.5, RULES)).toEqual([]);
    expect(sipWater(b)).toBe("unbrim");
    expect(tickBed(b, BRIM_S * 2, RULES)).toEqual([]);
    expect(b.guest).toBeNull();
  });
  it("an over-watered plant gets a Puddle Frog, once", () => {
    const b = bloomed("S1", "tootlebell");
    addWater(b, RULES);
    expect(tickBed(b, BRIM_S + 0.01, RULES)).toEqual(["puddle"]);
    expect(b.guest?.species).toBe("puddle-frog");
    guestLeaves(b);
    expect(addWater(b, RULES)).toBe("splash"); // a tantrum, not a second frog
  });
  it("a plant in the wrong light sulks instead of blooming, and blooms once it is moved", () => {
    const shade = bed("H1");
    plant(shade, "tootlebell");
    expect(isSulking(shade, RULES)).toBe(true);
    expect(likesBed("tootlebell", shade.sun)).toBe(false);
    addWater(shade, RULES);
    addWater(shade, RULES);
    expect(addWater(shade, RULES)).toBe("full-sulk");
    expect(shade.bloomed).toBe(false);
    const sun = bed("S3");
    expect(transplant(shade, sun)).toBe(true);
    expect(shade.seed).toBeNull();
    expect(sun.water).toBe(3);
    expect(tickBed(sun, 0.016, RULES)).toEqual(["bloom"]);
    expect(sun.guest?.species).toBe("sprite-tootlebell");
  });
  it("Grumbold comes to complain about a plant left sulking, once", () => {
    const b = bed("H2");
    plant(b, "puffpom");
    for (let i = 0; i < 4; i++) addWater(b, RULES);
    expect(tickBed(b, SULK_S - 1, RULES)).toEqual([]);
    expect(tickBed(b, 1.1, RULES)).toEqual(["grumbold"]);
    expect(b.guest?.species).toBe("grumbold");
    guestLeaves(b);
    expect(tickBed(b, SULK_S * 2, RULES)).toEqual([]);
  });
  it("can't dig up a plant while something is rustling in it, or move it onto another plant", () => {
    const a = bloomed("S1", "tootlebell", false);
    expect(canMove(a)).toBe(false);
    expect(transplant(a, bed("S3"))).toBe(false);
    guestLeaves(a);
    const full = bed("S2");
    plant(full, "puffpom");
    expect(transplant(a, full)).toBe(false);
    expect(transplant(a, bed("S3"))).toBe(true);
  });
  it("in the toy garden everything grows anywhere", () => {
    const toy: Rules = { ...RULES, toy: true };
    const b = bed("H1");
    plant(b, "tootlebell");
    expect(isSulking(b, toy)).toBe(false);
    addWater(b, toy);
    addWater(b, toy);
    expect(addWater(b, toy)).toBe("bloom");
  });
});

describe("Fairy Garden: potions", () => {
  it("a cup holds exactly two drops and resolves on the second, in any order", () => {
    for (const [a, b] of [["red", "blue"], ["blue", "red"]] as const) {
      const bd = bloomed("H1", "glowcap");
      expect(addPotion(bd, a, RULES)).toBe("half");
      expect(bd.guest).toBeNull();
      expect(addPotion(bd, b, RULES)).toBe("resolved");
      expect(bd.guest).toEqual({ species: "snoozle-glowcap", shy: true, twins: false });
    }
  });
  it("a third drop is a Kaboomlet", () => {
    const b = bloomed("S1", "tootlebell");
    addPotion(b, "red", RULES);
    addPotion(b, "red", RULES);
    expect(addPotion(b, "yellow", RULES)).toBe("kaboom");
    expect(b.guest?.species).toBe("kaboomlet");
    expect(addPotion(b, "yellow", RULES)).toBe("fizzle");
  });
  it("potion on bare soil grows a Stinkweed with a Whiffle, and the bed clears when it leaves", () => {
    const b = bed("S3");
    expect(addPotion(b, "blue", RULES)).toBe("whiffle");
    expect(b.stink).toBe(true);
    expect(plant(b, "puffpom")).toBe(false);
    expect(guestLeaves(b)?.species).toBe("whiffle");
    expect(b.stink).toBe(false);
    expect(plant(b, "puffpom")).toBe(true);
  });
  it("potion on a plant that hasn't bloomed, or while the seed sprite is still waiting, just fizzles", () => {
    const b = bed("S1");
    plant(b, "tootlebell");
    expect(addPotion(b, "red", RULES)).toBe("fizzle");
    const waiting = bloomed("S1", "tootlebell", false);
    expect(addPotion(waiting, "red", RULES)).toBe("fizzle");
    expect(waiting.cup).toEqual([]);
  });
  it("turning a bottle back takes the first drop out again", () => {
    const b = bloomed("S1", "tootlebell");
    addPotion(b, "red", RULES);
    expect(sipPotion(b)).toBe(true);
    expect(b.cup).toEqual([]);
    expect(sipPotion(b)).toBe(false);
  });
  it("a bloom that brought a potion guest is magical, keeps a tint, and its cup is free again", () => {
    const b = bloomed("S1", "tootlebell");
    expect(b.magical).toBe(false);
    addPotion(b, "red", RULES);
    addPotion(b, "red", RULES);
    guestLeaves(b);
    expect(b.magical).toBe(true);
    expect(b.tint).toBe(FAMILIES.pixie.color);
    expect(b.cup).toEqual([]);
    expect(addPotion(b, "yellow", RULES)).toBe("half");
  });
  it("the Oops knob switches Oops creatures off without switching the game off", () => {
    const none: Rules = { ...RULES, oops: 0 };
    expect(addPotion(bed("S3"), "red", none)).toBe("fizzle");
    const b = bloomed("S1", "tootlebell");
    expect(addWater(b, none)).toBe("splash");
    addPotion(b, "red", none);
    addPotion(b, "red", none);
    expect(addPotion(b, "red", none)).toBe("fizzle");
    expect(b.guest?.species).toBe("pixie-tootlebell");
  });
  it("two magical neighbours attract their rare, once", () => {
    const beds = newBeds();
    const make = (id: string, seed: keyof typeof SEEDS): void => {
      const b = beds.find((x) => x.id === id)!;
      plant(b, seed);
      for (let i = 0; i < 4; i++) addWater(b, RULES);
      guestLeaves(b);
      addPotion(b, "blue", RULES);
      addPotion(b, "blue", RULES);
      guestLeaves(b);
    };
    make("H1", "glowcap");
    expect(rareCandidate(beds, new Set())).toBeNull();
    make("H2", "snorefern");
    const c = rareCandidate(beds, new Set())!;
    expect(c.species).toBe("mooncat");
    seatRare(beds.find((b) => b.id === c.bed)!, c.species);
    expect(rareCandidate(beds, new Set())).toBeNull(); // already waiting
    expect(rareCandidate(beds, new Set(["mooncat"]))).toBeNull(); // already welcomed
  });
});

describe("Fairy Garden: pouring", () => {
  const S2 = BED_BY_ID.S2;
  const parked = { x: S2.x, y: S2.y + 225 };
  it("locks to the bed nearest where the piece stands", () => {
    const { pour, action, fresh } = pourTick(undefined, parked, 1, 10);
    expect(pour.bed).toBe("S2");
    expect(action).toBe("pour");
    expect(fresh).toBe(true);
    expect(nearestBed(parked.x, parked.y, BEDS, POUR_REACH)?.id).toBe("S2");
  });
  it("pours onto the moss when no bed is in reach", () => {
    expect(pourTick(undefined, { x: 960, y: 200 }, 1, 0).pour.bed).toBeNull();
  });
  it("keeps the lock while turning, whichever way the nose points, and counts drops", () => {
    let p = pourTick(undefined, parked, 1, 0).pour;
    for (let i = 1; i <= 4; i++) {
      const r = pourTick(p, parked, 1, i * 0.4);
      expect(r.action).toBe("pour");
      expect(r.fresh).toBe(false);
      p = r.pour;
    }
    expect(p.bed).toBe("S2");
    expect(p.drops).toBe(5);
  });
  it("lets go when the piece slides away or two seconds pass with no tick", () => {
    const p = pourTick(undefined, parked, 1, 0).pour;
    const nearS3 = { x: 380, y: 750 - 225 };
    expect(pourTick(p, { x: parked.x + LOCK_MOVE - 5, y: parked.y }, 1, 0.5).fresh).toBe(false);
    const moved = pourTick(p, nearS3, 1, 0.5);
    expect(moved.fresh).toBe(true);
    expect(moved.pour.bed).not.toBe("S2");
    expect(pourTick(p, parked, 1, LOCK_S + 0.1).fresh).toBe(true);
  });
  it("turning back within a second sips, later it simply pours the other way", () => {
    const p = pourTick(undefined, parked, 1, 0).pour;
    const back = pourTick(p, parked, -1, SIP_S * 0.5);
    expect(back.action).toBe("sip");
    expect(back.pour.drops).toBe(0);
    const late = pourTick(p, parked, -1, SIP_S + 0.5);
    expect(late.action).toBe("pour");
    expect(late.pour.dir).toBe(-1);
  });
  it("works turning either way round from the start", () => {
    const p = pourTick(undefined, parked, -1, 0);
    expect(p.action).toBe("pour");
    expect(pourTick(p.pour, parked, -1, 0.3).action).toBe("pour");
    expect(pourTick(p.pour, parked, 1, 0.3).action).toBe("sip");
  });
  it("settles a near-tie between two beds for the one that can use the pour", () => {
    // the style frame's blue bottle stands between H1 and H3
    const at = { x: 1450, y: 545 };
    expect(pourTick(undefined, at, 1, 0).pour.bed).toBe("H3");
    expect(pourTick(undefined, at, 1, 0, BEDS, (b) => b.id === "H1").pour.bed).toBe("H1");
    // but never for a bed that is clearly further away
    expect(pourTick(undefined, { x: 1540, y: 750 + 215 }, 1, 0, BEDS, (b) => b.id === "H1").pour.bed).toBe("H3");
  });
});

describe("Fairy Garden: the Hush", () => {
  const dead = [tuning.hushDeadPx.value, tuning.hushDeadDeg.value] as const;
  it("ignores resting jitter inside the dead-band", () => {
    let s: Still | undefined;
    for (let i = 0; i < 120; i++) {
      const r = trackStill(s, { x: 500 + Math.sin(i) * 2, y: 500 + Math.cos(i * 1.3) * 2, a: 90 + Math.sin(i * 0.7) * 2 }, i / 60, ...dead);
      expect(r.wobbled).toBe(false);
      s = r.still;
    }
    expect(isMoving(s, 2)).toBe(false);
  });
  it("catches a slide, a turn, and a slow creep", () => {
    const s0 = trackStill(undefined, { x: 500, y: 500, a: 0 }, 0, ...dead).still;
    expect(trackStill(s0, { x: 510, y: 500, a: 0 }, 1, ...dead).wobbled).toBe(true);
    expect(trackStill(s0, { x: 500, y: 500, a: 8 }, 1, ...dead).wobbled).toBe(true);
    expect(trackStill(s0, { x: 500, y: 500, a: 356 }, 1, ...dead).wobbled).toBe(false); // 4 degrees, across zero
    let s: Still | undefined = s0;
    let wobbles = 0;
    for (let i = 1; i <= 60; i++) {
      const r = trackStill(s, { x: 500 + i * 0.5, y: 500, a: 0 }, i / 60, ...dead); // half a pixel a frame
      if (r.wobbled) wobbles++;
      s = r.still;
    }
    expect(wobbles).toBeGreaterThan(0);
  });
  it("never reads the lantern's rotation", () => {
    const s0 = trackStill(undefined, { x: 500, y: 500, a: 0 }, 0, ...dead, false).still;
    expect(trackStill(s0, { x: 500, y: 500, a: 170 }, 1, ...dead, false).wobbled).toBe(false);
    expect(trackStill(s0, { x: 520, y: 500, a: 0 }, 1, ...dead, false).wobbled).toBe(true);
  });
  it("a piece keeps its jittery ring for a moment after it moves, then settles", () => {
    const s0 = trackStill(undefined, { x: 0, y: 0, a: 0 }, 0, ...dead).still;
    const s1 = trackStill(s0, { x: 30, y: 0, a: 0 }, 1, ...dead).still;
    expect(isMoving(s1, 1.1)).toBe(true);
    expect(isMoving(s1, 2)).toBe(false);
    expect(isMoving(undefined, 0)).toBe(false); // vanished is still
  });
  it("counts only while everything is still, and any wobble restarts it at once", () => {
    let p = 0;
    for (let i = 0; i < 60; i++) p = hushStep(p, false, false, 1 / 60, 2).progress;
    expect(p).toBeCloseTo(1, 5);
    const wob = hushStep(p, true, true, 1 / 60, 2);
    expect(wob).toEqual({ progress: 0, ducked: true, done: false });
    expect(hushStep(0, false, true, 1 / 60, 2).progress).toBe(0); // still settling
    expect(hushStep(1.99, false, false, 0.02, 2).done).toBe(true);
  });
  it("doesn't squeak about a wobble before the creature has even peeked", () => {
    expect(hushStep(0.1, true, true, 1 / 60, 2).ducked).toBe(false);
  });
  it("follows the shyness knob, and guests are less shy when the table is behind", () => {
    expect(hushHold(false, 1, 2, false)).toBe(0);
    expect(hushHold(true, 0, 2, false)).toBe(0);
    expect(hushHold(true, 1, 2, false)).toBe(2);
    expect(hushHold(true, 2, 2, false)).toBe(3);
    expect(hushHold(true, 1, 2, true)).toBe(1);
  });
});

describe("Fairy Garden: the day", () => {
  it("runs morning, afternoon, twilight, then the parade", () => {
    expect(phaseAt(0, 240)).toBe("morning");
    expect(phaseAt(239, 240)).toBe("morning");
    expect(phaseAt(240, 240)).toBe("afternoon");
    expect(phaseAt(500, 240)).toBe("twilight");
    expect(phaseAt(720, 240)).toBe("parade");
  });
  it("waits while any bloom rustles or the lantern is carrying, and never runs in the toy garden", () => {
    const beds = newBeds();
    expect(clockRuns(beds, false, false)).toBe(true);
    expect(clockRuns(beds, true, false)).toBe(false);
    expect(clockRuns(beds, false, true)).toBe(false);
    plant(beds[0], "tootlebell");
    for (let i = 0; i < 3; i++) addWater(beds[0], RULES);
    expect(clockRuns(beds, false, false)).toBe(false);
  });
  it("tells the time with light only: the sun crosses, shadows lengthen, then it is dark", () => {
    const at = (t: number): ReturnType<typeof lightAt> => lightAt(t * 240, 240);
    expect(at(0).dark).toBe(0);
    expect(at(1.9).dark).toBe(0);
    expect(at(2.5).dark).toBe(1);
    expect(at(0.1).shadow).toBeLessThan(at(1.9).shadow);
    expect(at(0.2).sun).toBeLessThan(at(1.5).sun);
    for (let t = 0; t <= 3.2; t += 0.1) {
      const l = at(t);
      for (const v of [l.sun, l.dark, l.warm]) {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
      }
    }
  });
  it("judges the pace when a round starts (the catch-up nobody sees)", () => {
    expect(paceOf("morning", 0)).toBe("even");
    expect(paceOf("afternoon", 0)).toBe("behind");
    expect(paceOf("afternoon", 1)).toBe("even");
    expect(paceOf("twilight", 2)).toBe("behind");
    expect(paceOf("twilight", 5)).toBe("ahead");
  });
});

describe("Fairy Garden: wish bubbles", () => {
  const wanted = ["sprite-tootlebell", "snoozle-glowcap", "pixie-tootlebell"];
  it("shows one thing: water left, the light it wants, or one potion", () => {
    expect(wishFor(bed("S3"), RULES, wanted, 0)).toBeNull();
    const thirsty = bed("S1");
    plant(thirsty, "tootlebell");
    addWater(thirsty, RULES);
    expect(wishFor(thirsty, RULES, wanted, 0)).toEqual({ kind: "water", drops: 2 });
    const sulky = bed("S1");
    plant(sulky, "glowcap");
    expect(wishFor(sulky, RULES, wanted, 0)).toEqual({ kind: "light", want: "shade" });
  });
  it("gives only one of a blend's two ingredients, and the other one once the first is in", () => {
    const b = bloomed("H1", "glowcap");
    const first = wishFor(b, RULES, wanted, 0)!;
    const second = wishFor(b, RULES, wanted, 1)!;
    expect(first.kind).toBe("potion");
    expect(new Set([first, second].map((w) => (w.kind === "potion" ? w.potion : ""))).size).toBe(2);
    addPotion(b, "red", RULES);
    expect(wishFor(b, RULES, wanted, 0)).toEqual({ kind: "potion", potion: "blue" });
  });
  it("is simply happy when nobody on the list wants this plant", () => {
    expect(wishFor(bloomed("S2", "puffpom"), RULES, wanted, 0)).toEqual({ kind: "happy" });
  });
});

describe("Fairy Garden tuning", () => {
  it("keeps every knob inside its own min/max, with a label", () => {
    for (const [name, k] of Object.entries(tuning)) {
      expect(k.min, name).toBeLessThan(k.max);
      expect(k.value, name).toBeGreaterThanOrEqual(k.min);
      expect(k.value, name).toBeLessThanOrEqual(k.max);
      expect(k.label.length, name).toBeGreaterThan(10);
    }
  });
  it("has the design's knobs at the design's defaults", () => {
    expect(tuning.dayLength.value).toBe(4);
    expect(tuning.thirstiest.value).toBe(4);
    expect(tuning.guestsNeeded.value).toBe(6);
    expect(tuning.shyness.value).toBe(1);
    expect(tuning.oopsInBook.value).toBe(4);
    expect(tuning.lightsOut.value).toBe(1);
    expect(tuning.hushDeadPx.value).toBe(6);
    expect(tuning.hushDeadDeg.value).toBe(5);
  });
  it("a night can be won: tonight's list is no longer than the beds and potions can make", () => {
    expect(tuning.guestsNeeded.max).toBeLessThanOrEqual(tonightsGuests(1).length);
  });
});
