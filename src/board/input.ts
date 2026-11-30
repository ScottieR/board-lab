import { Board, BoardContactPhase, type BoardContact } from "@board.fun/web-sdk";
import { features } from "./features";
import { startSimulator, type Simulator } from "./sim";
import type { Space } from "./space";

// One input source for every game: real Board contacts on the device, the
// desktop Piece Simulator everywhere else. On top of the raw per-frame
// snapshot it computes the edge events games actually want — including
// CLICKS on pieces — so nobody hand-rolls contactId diffing again.
//
// Where a click comes from (see docs/CLICKY_PIECES.md):
//  - customPieces ON  → a printed button piece: pressing its keyboard switch
//    connects the hand to the piece, so Board's "hand touching" flips on for
//    exactly as long as the button is held. Press+release = click.
//  - customPieces OFF → fallback with plain pieces: a finger tap on or right
//    next to the piece (within TAP_REACH px). Same events, same timing rules.
// Turning a piece also produces detent "ticks" (one per features.detentDeg),
// which a printed clicky collar makes feel like real clicks.

export interface PieceClick {
  contact: BoardContact; // the piece that was clicked
  count: number; // 1 = single, 2 = double, ... (consecutive within DOUBLE_S)
  via: "button" | "tap";
}
export interface PieceHold {
  contact: BoardContact;
  seconds: number;
  via: "button" | "tap";
}
export interface PieceTick {
  contact: BoardContact;
  steps: number; // +1 clockwise click, -1 counter-clockwise
}

export interface InputFrame {
  /** Every active contact this frame (Ended contacts removed). */
  contacts: BoardContact[];
  /** Pieces (glyphId > 0) only. */
  pieces: BoardContact[];
  /** Fingers (glyphId === 0) only. */
  fingers: BoardContact[];
  placed: BoardContact[]; // piece set down on the board
  lifted: BoardContact[]; // piece picked up off the board
  grabbed: BoardContact[]; // hand touched a resting piece
  released: BoardContact[]; // hand let go of a piece
  taps: BoardContact[]; // finger down
  presses: PieceClick[]; // button went down on a piece (count = 1)
  clicks: PieceClick[]; // short press released
  holds: PieceHold[]; // a press passed HOLD_S (fires once, while still held)
  holdEnds: PieceHold[]; // a long press was released (seconds = how long)
  ticks: PieceTick[]; // detent steps from turning a piece
  /** glyphIds currently pressed */
  pressing: number[];
}

/** One-shot fields; the game loop clears these after each update. */
export const EDGE_KEYS = ["placed", "lifted", "grabbed", "released", "taps", "presses", "clicks", "holds", "holdEnds", "ticks"] as const;

export const TAP_REACH = 135; // px from piece centre that counts as tapping it
const HOLD_S = 0.45;
const DOUBLE_S = 0.35;
const TAP_SLOP = 40; // a finger that moves further is a drag, not a click

export interface InputSource {
  latest: InputFrame;
  simulator: Simulator | null;
  onFrame(cb: (f: InputFrame) => void): void;
}

export const emptyFrame = (): InputFrame => ({
  contacts: [], pieces: [], fingers: [],
  placed: [], lifted: [], grabbed: [], released: [], taps: [],
  presses: [], clicks: [], holds: [], holdEnds: [], ticks: [], pressing: [],
});

interface Press {
  glyph: number;
  start: number;
  via: "button" | "tap";
  held: boolean;
  x0: number;
  y0: number;
}

export function startInput(space: Space): InputSource {
  const listeners: ((f: InputFrame) => void)[] = [];
  const prevTouched = new Map<number, boolean>();
  const presses = new Map<number, Press>(); // key: piece contactId (button) or finger contactId (tap)
  const lastClick = new Map<number, { t: number; count: number }>(); // by glyph
  const angle = new Map<number, number>(); // contactId -> accumulated degrees since last tick

  const handle = (snapshot: ReadonlyArray<BoardContact>): void => {
    const now = performance.now() / 1000;
    const f = emptyFrame();
    const seen = new Set<number>();
    const byGlyph = new Map<number, BoardContact>();

    for (const c of snapshot) {
      const isPiece = c.glyphId > 0;
      const gone = c.phase === BoardContactPhase.Ended || c.phase === BoardContactPhase.Canceled;
      const known = prevTouched.has(c.contactId);
      if (gone) {
        if (isPiece) f.lifted.push(c);
        prevTouched.delete(c.contactId);
        angle.delete(c.contactId);
        continue;
      }
      seen.add(c.contactId);
      f.contacts.push(c);
      (isPiece ? f.pieces : f.fingers).push(c);
      if (isPiece) byGlyph.set(c.glyphId, c);
      if (!known) {
        if (isPiece) f.placed.push(c);
        else f.taps.push(c);
      } else if (isPiece) {
        const was = prevTouched.get(c.contactId)!;
        if (c.isTouched && !was) f.grabbed.push(c);
        if (!c.isTouched && was) f.released.push(c);
      }
      prevTouched.set(c.contactId, c.isTouched);
    }
    for (const id of [...prevTouched.keys()]) if (!seen.has(id)) prevTouched.delete(id);

    // ---- detent ticks from turning
    for (const c of f.pieces) {
      const prev = angle.get(c.contactId);
      if (prev === undefined) { angle.set(c.contactId, c.orientation); continue; }
      let d = ((c.orientation - prev + 540) % 360) - 180;
      const step = features.detentDeg;
      if (Math.abs(d) >= step) {
        const steps = Math.trunc(d / step);
        f.ticks.push({ contact: c, steps });
        angle.set(c.contactId, (prev + steps * step + 360) % 360);
      }
    }

    // ---- presses → clicks / holds
    const begin = (key: number, piece: BoardContact, via: Press["via"], x0: number, y0: number): void => {
      presses.set(key, { glyph: piece.glyphId, start: now, via, held: false, x0, y0 });
      f.presses.push({ contact: piece, count: 1, via });
    };
    const end = (key: number, cancel: boolean): void => {
      const p = presses.get(key);
      if (!p) return;
      presses.delete(key);
      const piece = byGlyph.get(p.glyph);
      if (!piece || cancel) return;
      const dur = now - p.start;
      if (p.held) { f.holdEnds.push({ contact: piece, seconds: dur, via: p.via }); return; }
      const last = lastClick.get(p.glyph);
      const count = last && now - last.t < DOUBLE_S ? last.count + 1 : 1;
      lastClick.set(p.glyph, { t: now, count });
      f.clicks.push({ contact: piece, count, via: p.via });
    };

    if (features.customPieces) {
      for (const c of f.grabbed) begin(c.contactId, c, "button", c.x, c.y);
      for (const c of f.released) end(c.contactId, false);
      for (const c of f.lifted) end(c.contactId, true);
    } else {
      // Fallback: finger tap on/next to a piece.
      for (const t of f.taps) {
        let best: BoardContact | undefined;
        let bestD = TAP_REACH;
        for (const p of f.pieces) {
          const d = Math.hypot(p.x - t.x, p.y - t.y);
          if (d < bestD) { bestD = d; best = p; }
        }
        if (best) begin(t.contactId, best, "tap", t.x, t.y);
      }
      for (const [key, p] of presses) {
        if (p.via !== "tap") continue;
        const finger = f.fingers.find((x) => x.contactId === key);
        if (!finger) end(key, false);
        else if (Math.hypot(finger.x - p.x0, finger.y - p.y0) > TAP_SLOP) end(key, true);
      }
    }
    for (const p of presses.values()) {
      if (!p.held && now - p.start >= HOLD_S) {
        p.held = true;
        const piece = byGlyph.get(p.glyph);
        if (piece) f.holds.push({ contact: piece, seconds: now - p.start, via: p.via });
      }
      f.pressing.push(p.glyph);
    }

    source.latest = f;
    for (const l of listeners) l(f);
  };

  const source: InputSource = {
    latest: emptyFrame(),
    simulator: null,
    onFrame(cb) {
      listeners.push(cb);
    },
  };

  if (Board.isOnDevice) {
    Board.input.subscribe(handle);
  } else {
    source.simulator = startSimulator(space, handle);
  }
  return source;
}
