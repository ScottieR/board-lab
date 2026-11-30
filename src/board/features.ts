// Feature switches for things that depend on hardware we don't have yet.
//
// customPieces — our own 3D-printed *mechanical* pieces (clicky buttons with
// keyboard switches, press-to-drop plungers, nib pokers). OFF by default until
// we've printed and tested them on the real Board. When OFF, every click falls
// back to a gesture that works with plain pieces: a finger tap on or right next
// to the piece. Games are written once and work both ways.
//
// Turn it on:  in the browser add ?custom-pieces=1 to the URL, or press P in
// the Piece Simulator; it's remembered in this browser. On the device it reads
// the same saved setting.

const KEY = "boardlab.customPieces";

function initial(): boolean {
  try {
    const q = new URLSearchParams(location.search).get("custom-pieces");
    if (q !== null) return q === "1" || q === "true" || q === "on";
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export const features = {
  customPieces: initial(),
  /** Degrees per click of a printed detent collar (8 clicks per turn). */
  detentDeg: 45,
};

export function setCustomPieces(on: boolean): void {
  features.customPieces = on;
  try {
    localStorage.setItem(KEY, on ? "1" : "0");
  } catch {
    /* not saved; still on for this session */
  }
}

(window as unknown as { __features?: typeof features }).__features = features;
