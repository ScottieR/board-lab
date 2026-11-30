import type { GameRecipe } from "../engine/types";
import nightLights from "./night-lights";

// Night Lights — Camera: the same garden, but finding is two steps. Your beam
// *spots* a critter (its eyes shine in the dark), then you click your lantern
// to snap its photo into the album, which you keep from round to round.
//
// The click comes from a printed button piece when custom pieces are ON, or a
// finger tap beside your lantern when OFF. The littlest player can tap a
// spotted critter directly. Compare with plain Night Lights (auto-find) to
// see what the click adds: timing, a choice of when to shoot, a keepsake.
export default {
  ...nightLights,
  id: "night-lights-camera",
  title: "Night Lights: Camera",
  pitch: "Shine your lantern to spot the critters, then click to snap their photo for the album!",
  pieces: [{ glyphs: "any", role: "lantern", name: "Camera lantern" }],
  rules: nightLights.rules.map((r) =>
    r.verb === "find" ? { ...r, confirm: "click", label: "photos" }
    : r.verb === "prompt" ? { ...r, text: "Spot a critter with your lantern, then click to snap it!" }
    : r,
  ),
} satisfies GameRecipe;
