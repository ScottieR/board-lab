import {
  BoardContactPhase,
  BoardContactType,
  type BoardContact,
} from "@board.fun/web-sdk";
import { features, setCustomPieces } from "./features";
import { createSimUi, type SimGame } from "./sim-ui";
import type { Space } from "./space";

// Desktop Piece Simulator
// -----------------------
// Board input only exists on the device, so this fakes it in a browser with
// the exact same per-frame snapshot shape the SDK delivers. Games never know
// the difference.
//
// Controls (shown in the on-screen help, toggle with ?):
//   1-9        drop a Piece with that glyphId under the mouse
//   drag       move a Piece (it reports isTouched=true while held)
//   drag its arrow   press the arrow (nose) on a Piece and drag it around to turn the Piece
//   wheel      rotate the Piece under the mouse (Shift = fine)
//   H          toggle "hand resting on" the Piece under the mouse
//   K (hold)   click the Piece under the mouse — as a printed button press when
//              custom pieces are ON, or as a finger tap beside it when OFF
//   P          turn custom (printed mechanical) pieces ON/OFF
//   right-click / Backspace   lift the Piece under the mouse
//   click empty space         finger touch
//   C          clear the table
//
// Touch (so the games can be played on an iPad — see sim-ui.ts for the tray):
//   tray chip            put that piece on the table / lift it again
//   one finger on piece  drag it (drop it on the tray to lift it)
//   + a second finger    twist the held piece (angle of finger 2 around it)
//   finger on the table  finger contact (several at once are fine); with
//                        custom pieces OFF a tap right beside a piece clicks it
//   short tap on a piece with custom pieces ON: presses its printed button

const PIECE_RADIUS = 84; // board px; matches the SDK sample's piece disc
const NOSE_GRAB = 46; // board px: how close to the arrow tip counts as grabbing the arrow

interface SimPiece {
  contactId: number;
  glyphId: number;
  x: number;
  y: number;
  orientation: number;
  held: boolean; // toggled with H
  dragging: boolean;
  pressing: boolean; // printed button pressed (K held, or a touch tap)
  pressUntil: number; // touch tap: release the button at this time (ms); 0 = K decides
  isNew: boolean;
  dirty: boolean;
}

export interface Simulator {
  /** Draw the simulator's ghost of each Piece (call after the game draws). */
  drawOverlay(ctx: CanvasRenderingContext2D): void;
  /** Fill the menu's game list. `onPick` is called with the chosen game id. */
  setGames(games: ReadonlyArray<SimGame>, current: string, onPick: (id: string) => void): void;
}

const TAP_MS = 250; // a touch shorter than this that barely moved is a tap
const TAP_MOVE = 12; // board px
const PRESS_MIN_MS = 80; // long enough for the input layer to see a button press
const TRAY_DROP_Y = 890; // where a piece from the tray lands (board px, near the tray)

interface SimFinger {
  contactId: number;
  x: number;
  y: number;
  isNew: boolean;
  dirty: boolean;
  /** A synthesized quick tap: ends by itself at this time (ms). */
  until?: number;
}

/** What each active pointer (mouse, finger, pen) is doing. */
type Pointer = { t0: number; x0: number; y0: number; moved: number } & (
  | { kind: "drag"; piece: SimPiece; dx: number; dy: number }
  | { kind: "rotate"; piece: SimPiece; off: number }
  | { kind: "twist"; piece: SimPiece; last: number | null; turned: number; x: number; y: number }
  | { kind: "finger"; finger: SimFinger }
);

export function startSimulator(
  space: Space,
  onFrame: (contacts: ReadonlyArray<BoardContact>) => void,
): Simulator {
  let nextId = 1000;
  const pieces: SimPiece[] = [];
  const ended: BoardContact[] = [];
  const fingers: SimFinger[] = [];
  const pointers = new Map<number, Pointer>();
  let kFinger: SimFinger | null = null; // fallback click: a finger tapping beside the piece
  let kPiece: SimPiece | null = null;
  let mouse = { x: BOARD_CENTER.x, y: BOARD_CENTER.y };
  let pickGame: (id: string) => void = () => {};

  /** The piece whose arrow (nose) is under this point, if any. Checked before the body, so pressing the arrow turns instead of drags. */
  const noseHit = (x: number, y: number): SimPiece | undefined => {
    for (let i = pieces.length - 1; i >= 0; i--) {
      const p = pieces[i], a = (p.orientation * Math.PI) / 180, r = PIECE_RADIUS - 4;
      if (Math.hypot(p.x + Math.cos(a) * r - x, p.y + Math.sin(a) * r - y) <= NOSE_GRAB) return p;
    }
    return undefined;
  };

  const hit = (x: number, y: number): SimPiece | undefined => {
    for (let i = pieces.length - 1; i >= 0; i--) {
      const p = pieces[i];
      if (Math.hypot(p.x - x, p.y - y) <= PIECE_RADIUS) return p;
    }
    return undefined;
  };

  const toContact = (p: SimPiece, phase: BoardContactPhase): BoardContact =>
    ({
      contactId: p.contactId,
      type: BoardContactType.Glyph,
      glyphId: p.glyphId,
      x: p.x,
      y: p.y,
      orientation: p.orientation,
      phase,
      // A printed shell insulates the hand, so with custom pieces ON only the
      // button (K / tap) or a resting hand (H) reaches the piece; dragging doesn't.
      isTouched: p.held || p.pressing || (!features.customPieces && p.dragging),
    }) as BoardContact;

  const fingerContact = (fg: SimFinger, phase: BoardContactPhase): BoardContact =>
    ({ contactId: fg.contactId, type: BoardContactType.Finger, glyphId: 0, x: fg.x, y: fg.y, orientation: 0, phase,
      isTouched: phase !== BoardContactPhase.Ended }) as BoardContact;

  const syncTray = (): void => ui.setOnTable(new Set(pieces.map((p) => p.glyphId)));

  const addPiece = (glyphId: number, x: number, y: number): SimPiece => {
    const p: SimPiece = {
      contactId: nextId++, glyphId, x, y, orientation: 0,
      held: false, dragging: false, pressing: false, pressUntil: 0, isNew: true, dirty: true,
    };
    pieces.push(p);
    syncTray();
    return p;
  };

  const lift = (p: SimPiece): void => {
    const i = pieces.indexOf(p);
    if (i < 0) return;
    pieces.splice(i, 1);
    ended.push(toContact(p, BoardContactPhase.Ended));
    // Any pointer still on it has nothing left to move.
    for (const [id, ptr] of pointers) if (ptr.kind !== "finger" && ptr.piece === p) pointers.delete(id);
    if (kPiece === p) kPiece = null;
    syncTray();
  };

  const endFinger = (fg: SimFinger): void => {
    const i = fingers.indexOf(fg);
    if (i < 0) return;
    fingers.splice(i, 1);
    ended.push(fingerContact(fg, BoardContactPhase.Ended));
  };

  const setCustom = (on: boolean): void => {
    setCustomPieces(on);
    ui.setCustomPieces(on);
  };

  /** Tray chip: put that piece on the table near the tray, or lift it. */
  const toggleFromTray = (glyphId: number): void => {
    const onTable = pieces.filter((p) => p.glyphId === glyphId);
    if (onTable.length) {
      onTable.forEach(lift);
      return;
    }
    // Each chip has its own spot along the tray side, so pieces never stack;
    // if something is already parked there, step up the table until it's free.
    const x = BOARD_CENTER.x + (glyphId - 4.5) * 210;
    let y = TRAY_DROP_Y;
    for (let i = 0; i < 4 && pieces.some((p) => Math.hypot(p.x - x, p.y - y) < PIECE_RADIUS * 2); i++) y -= PIECE_RADIUS * 2 + 20;
    addPiece(glyphId, x, y);
  };

  const ui = createSimUi(space, {
    onChip: toggleFromTray,
    onCustomPieces: setCustom,
    onClear: () => [...pieces].forEach(lift),
    onPickGame: (id) => pickGame(id),
  });
  ui.setCustomPieces(features.customPieces);

  const dragOf = (p: SimPiece): boolean => [...pointers.values()].some((q) => q.kind === "drag" && q.piece === p);
  const twistOf = (p: SimPiece): boolean => [...pointers.values()].some((q) => q.kind === "twist" && q.piece === p);
  const angleTo = (p: SimPiece, x: number, y: number): number | null =>
    Math.hypot(x - p.x, y - p.y) < 24 ? null : (Math.atan2(y - p.y, x - p.x) * 180) / Math.PI;

  const canvas = space.canvas;
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  canvas.addEventListener("pointerdown", (e) => {
    const b = space.toBoard(e.clientX, e.clientY);
    const touch = e.pointerType !== "mouse";
    if (touch) ui.noteTouch();
    mouse = b;
    const nose = e.button === 2 ? undefined : noseHit(b.x, b.y);
    const p = hit(b.x, b.y);
    if (e.button === 2) {
      if (p) lift(p);
      return;
    }
    const base = { t0: performance.now(), x0: b.x, y0: b.y, moved: 0 };
    // A second finger twists a piece that's already being held: the same piece
    // if it lands on it, otherwise the most recently grabbed one. (A second
    // finger on a *different* piece just drags that one — two kids, two pieces.)
    let twist: SimPiece | undefined;
    if (touch && (!p || dragOf(p))) {
      if (p) twist = twistOf(p) ? undefined : p;
      else {
        for (const q of pointers.values()) if (q.kind === "drag" && !twistOf(q.piece)) twist = q.piece;
      }
    }
    if (nose && !dragOf(nose) && ![...pointers.values()].some((q) => q.kind === "rotate" && q.piece === nose)) {
      // Pressing the arrow: turn the piece by dragging the arrow around it (a hand turning it in place).
      const a0 = angleTo(nose, b.x, b.y);
      pointers.set(e.pointerId, { ...base, kind: "rotate", piece: nose, off: (a0 ?? nose.orientation) - nose.orientation });
      nose.dragging = true; nose.dirty = true;
      pieces.splice(pieces.indexOf(nose), 1); pieces.push(nose);
    } else if (p && !dragOf(p)) {
      pointers.set(e.pointerId, { ...base, kind: "drag", piece: p, dx: p.x - b.x, dy: p.y - b.y });
      p.dragging = true;
      p.dirty = true;
      // bring to front
      pieces.splice(pieces.indexOf(p), 1);
      pieces.push(p);
    } else if (twist) {
      pointers.set(e.pointerId, { ...base, kind: "twist", piece: twist, last: angleTo(twist, b.x, b.y), turned: 0, x: b.x, y: b.y });
    } else {
      const finger: SimFinger = { contactId: nextId++, x: b.x, y: b.y, isNew: true, dirty: true };
      fingers.push(finger);
      pointers.set(e.pointerId, { ...base, kind: "finger", finger });
    }
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      /* the pointer already ended */
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    const b = space.toBoard(e.clientX, e.clientY);
    if (e.pointerType === "mouse") mouse = b;
    const ptr = pointers.get(e.pointerId);
    if (!ptr) return;
    ptr.moved = Math.max(ptr.moved, Math.hypot(b.x - ptr.x0, b.y - ptr.y0));
    if (ptr.kind === "drag") {
      ptr.piece.x = b.x + ptr.dx;
      ptr.piece.y = b.y + ptr.dy;
      ptr.piece.dirty = true;
      ui.setTrayHot(ui.overTray(e.clientX, e.clientY));
    } else if (ptr.kind === "rotate") {
      const a = angleTo(ptr.piece, b.x, b.y);
      if (a !== null) { ptr.piece.orientation = (((a - ptr.off) % 360) + 360) % 360; ptr.piece.dirty = true; }
    } else if (ptr.kind === "twist") {
      ptr.x = b.x;
      ptr.y = b.y;
      const a = angleTo(ptr.piece, b.x, b.y);
      if (a !== null && ptr.last !== null) {
        const d = ((a - ptr.last + 540) % 360) - 180;
        ptr.turned += d;
        ptr.piece.orientation = (((ptr.piece.orientation + d) % 360) + 360) % 360;
        ptr.piece.dirty = true;
      }
      if (a !== null) ptr.last = a;
    } else {
      ptr.finger.x = b.x;
      ptr.finger.y = b.y;
      ptr.finger.dirty = true;
    }
  });

  const release = (e: PointerEvent, cancelled: boolean): void => {
    const ptr = pointers.get(e.pointerId);
    if (!ptr) return;
    pointers.delete(e.pointerId);
    const now = performance.now();
    const quick = !cancelled && e.pointerType !== "mouse" && now - ptr.t0 <= TAP_MS && ptr.moved < TAP_MOVE;
    if (ptr.kind === "drag") {
      const p = ptr.piece;
      p.dragging = false;
      p.dirty = true;
      ui.setTrayHot(false);
      // Letting go of a piece lets go of its twist, too.
      for (const [id, q] of pointers) if (q.kind === "twist" && q.piece === p) pointers.delete(id);
      if (!cancelled && ui.overTray(e.clientX, e.clientY)) {
        lift(p); // dropped on the tray: back in the box
      } else if (quick && features.customPieces) {
        // A short tap straight on a printed piece presses its button.
        p.pressing = true;
        p.pressUntil = now + Math.max(PRESS_MIN_MS, now - ptr.t0);
      }
    } else if (ptr.kind === "rotate") {
      ptr.piece.dragging = false; ptr.piece.dirty = true;
    } else if (ptr.kind === "twist") {
      // The second finger only tapped (no twist): that's a finger tap on the
      // table — e.g. holding a lantern and tapping beside it to click.
      if (quick && Math.abs(ptr.turned) < 3) {
        fingers.push({ contactId: nextId++, x: ptr.x, y: ptr.y, isNew: true, dirty: true, until: now + PRESS_MIN_MS });
      }
    } else if (ptr.finger.isNew) {
      // Down and up inside one frame: the game hasn't seen this finger yet. Let
      // it be reported once (Began) and end on the next frame, like a real tap.
      ptr.finger.until = now;
    } else {
      endFinger(ptr.finger);
    }
  };
  canvas.addEventListener("pointerup", (e) => release(e, false));
  canvas.addEventListener("pointercancel", (e) => release(e, true));

  canvas.addEventListener(
    "wheel",
    (e) => {
      let p = hit(mouse.x, mouse.y);
      for (const q of pointers.values()) if (q.kind === "drag") p = q.piece;
      if (!p) return;
      e.preventDefault();
      const step = e.shiftKey ? 3 : 15;
      p.orientation = (((p.orientation + Math.sign(e.deltaY) * step) % 360) + 360) % 360;
      p.dirty = true;
    },
    { passive: false },
  );

  window.addEventListener("keydown", (e) => {
    if (e.key >= "1" && e.key <= "9") {
      addPiece(Number(e.key), mouse.x, mouse.y);
    } else if (e.key === "h" || e.key === "H") {
      const p = hit(mouse.x, mouse.y);
      if (p) {
        p.held = !p.held;
        p.dirty = true;
      }
    } else if (e.key === "Backspace" || e.key === "Delete") {
      const p = hit(mouse.x, mouse.y);
      if (p) lift(p);
    } else if ((e.key === "k" || e.key === "K") && !e.repeat) {
      const p = hit(mouse.x, mouse.y);
      if (!p) return;
      kPiece = p;
      if (features.customPieces) {
        p.pressing = true;
        p.pressUntil = 0;
        p.dirty = true;
      } else {
        kFinger = { contactId: nextId++, x: p.x + PIECE_RADIUS * 0.9, y: p.y, isNew: true, dirty: true };
      }
    } else if (e.key === "p" || e.key === "P") {
      setCustom(!features.customPieces);
    } else if (e.key === "c" || e.key === "C") {
      [...pieces].forEach(lift);
    } else if (e.key === "?") {
      ui.toggleHelp();
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.key !== "k" && e.key !== "K") return;
    if (kPiece) { kPiece.pressing = false; kPiece.dirty = true; kPiece = null; }
    if (kFinger) { ended.push(fingerContact(kFinger, BoardContactPhase.Ended)); kFinger = null; }
  });

  // Emit one snapshot per animation frame, like the device (~60fps).
  const tick = (): void => {
    const now = performance.now();
    // Timed taps run out: release the printed button, lift the quick finger.
    for (const p of pieces) {
      if (p.pressing && p.pressUntil && now >= p.pressUntil) {
        p.pressing = false;
        p.pressUntil = 0;
        p.dirty = true;
      }
    }
    for (const fg of [...fingers]) if (fg.until && !fg.isNew && now >= fg.until) endFinger(fg);
    const frame: BoardContact[] = [...ended];
    ended.length = 0;
    for (const p of pieces) {
      const phase = p.isNew
        ? BoardContactPhase.Began
        : p.dirty
          ? BoardContactPhase.Moved
          : BoardContactPhase.Stationary;
      frame.push(toContact(p, phase));
      p.isNew = false;
      p.dirty = false;
    }
    if (kFinger) {
      frame.push(fingerContact(kFinger, kFinger.isNew ? BoardContactPhase.Began : BoardContactPhase.Stationary));
      kFinger.isNew = false;
    }
    for (const fg of fingers) {
      const phase = fg.isNew ? BoardContactPhase.Began : fg.dirty ? BoardContactPhase.Moved : BoardContactPhase.Stationary;
      frame.push(fingerContact(fg, phase));
      fg.isNew = false;
      fg.dirty = false;
    }
    onFrame(frame);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  return {
    setGames(games, current, onPick) {
      pickGame = onPick;
      ui.setGames(games, current);
    },
    drawOverlay(ctx) {
      for (const p of pieces) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.orientation * Math.PI) / 180);
        ctx.beginPath();
        ctx.arc(0, 0, PIECE_RADIUS, 0, Math.PI * 2);
        ctx.strokeStyle = p.pressing ? "rgba(255,216,77,1)" : p.held || p.dragging ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.45)";
        ctx.lineWidth = p.held || p.dragging ? 5 : 3;
        ctx.setLineDash([10, 8]);
        ctx.stroke();
        ctx.setLineDash([]);
        // grab handle behind the arrow: press it and drag to turn the piece
        ctx.beginPath(); ctx.arc(PIECE_RADIUS - 4, 0, 26, 0, Math.PI * 2); ctx.fillStyle = p.dragging ? "rgba(255,216,77,0.35)" : "rgba(255,255,255,0.14)"; ctx.fill();
        // facing notch
        ctx.beginPath();
        ctx.moveTo(PIECE_RADIUS - 18, -12);
        ctx.lineTo(PIECE_RADIUS + 6, 0);
        ctx.lineTo(PIECE_RADIUS - 18, 12);
        ctx.fillStyle = "rgba(255,255,255,0.8)";
        ctx.fill();
        ctx.rotate(-(p.orientation * Math.PI) / 180);
        ctx.fillStyle = "rgba(255,255,255,0.75)";
        ctx.font = "bold 20px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`#${p.glyphId}`, 0, PIECE_RADIUS + 22);
        ctx.restore();
      }
    },
  };
}

const BOARD_CENTER = { x: 960, y: 540 };
