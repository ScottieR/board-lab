// Board space: the device reports contacts in display pixels on a 1920x1080
// landscape surface (Y-down, top-left origin). Games draw in board space and
// this helper letterboxes it into whatever window we're in, so the same code
// runs on the Board (where the window *is* 1920x1080) and in a desktop browser.

export const BOARD_W = 1920;
export const BOARD_H = 1080;

/** Physical size of the Board's display, for rough real-world sizing. */
export const BOARD_DIAGONAL_IN = 23.8;
/** ~92.6 px per inch on a 23.8" 1080p panel. */
export const PX_PER_INCH = Math.hypot(BOARD_W, BOARD_H) / BOARD_DIAGONAL_IN;

export interface Space {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  /** Board px -> canvas px multiplier. */
  scale: number;
  offsetX: number;
  offsetY: number;
  /** Convert a pointer position (clientX/Y) into board coordinates. */
  toBoard(clientX: number, clientY: number): { x: number; y: number };
  /** Convert board coordinates into a page position (clientX/Y). */
  toClient(x: number, y: number): { x: number; y: number };
  /**
   * Keep a strip of the window (CSS px, at the bottom) free of the board — the
   * Piece Simulator parks its piece tray there. Always 0 on the device.
   */
  setBottomInset(cssPx: number): void;
  /** Reset the transform so drawing calls use board coordinates. */
  begin(): void;
}

export function createSpace(canvas: HTMLCanvasElement): Space {
  const ctx = canvas.getContext("2d")!;
  let left = 0;
  let top = 0;
  let insetBottom = 0;
  const space: Space = {
    canvas,
    ctx,
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    toBoard(clientX, clientY) {
      const dpr = window.devicePixelRatio || 1;
      return {
        x: ((clientX - left) * dpr - space.offsetX) / space.scale,
        y: ((clientY - top) * dpr - space.offsetY) / space.scale,
      };
    },
    toClient(x, y) {
      const dpr = window.devicePixelRatio || 1;
      return {
        x: (x * space.scale + space.offsetX) / dpr + left,
        y: (y * space.scale + space.offsetY) / dpr + top,
      };
    },
    setBottomInset(cssPx) {
      const next = Math.max(0, Math.round(cssPx));
      if (next === insetBottom) return;
      insetBottom = next;
      resize();
    },
    begin() {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(space.scale, 0, 0, space.scale, space.offsetX, space.offsetY);
    },
  };

  const resize = (): void => {
    const dpr = window.devicePixelRatio || 1;
    // Size from the canvas's own box (it fills the page), so this also works
    // when the page is embedded and isn't exactly the window.
    const rect = canvas.getBoundingClientRect();
    left = rect.left;
    top = rect.top;
    const w = Math.round((rect.width || window.innerWidth) * dpr);
    const h = Math.round((rect.height || window.innerHeight) * dpr);
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    // Never let the inset squeeze the board to nothing on a tiny window.
    const usableH = Math.max(h * 0.4, h - insetBottom * dpr);
    space.scale = Math.min(w / BOARD_W, usableH / BOARD_H);
    space.offsetX = (w - BOARD_W * space.scale) / 2;
    space.offsetY = (usableH - BOARD_H * space.scale) / 2;
  };
  resize();
  window.addEventListener("resize", resize);
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(resize).observe(canvas);
  return space;
}
