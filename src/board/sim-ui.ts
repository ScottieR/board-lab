import type { Space } from "./space";

// The Piece Simulator's on-screen controls (browser only, never on the Board):
//   - a piece tray along the bottom edge: tap a chip to put that piece on the
//     table, tap it again (or drag the piece onto the tray) to lift it;
//   - a menu button in the top-left corner: switch game, custom pieces, clear;
//   - the "custom pieces" badge and the keyboard help.
// Everything is plain DOM over the canvas; the styles live in index.html. The
// overlays only take pointer input inside their own boxes, and the board is
// letterboxed above the tray so the tray never covers the game.

export const TRAY_GLYPHS = [1, 2, 3, 4, 5, 6, 7, 8];

export interface SimGame {
  id: string;
  title: string;
}

export interface SimUiHandlers {
  /** A tray chip was tapped. */
  onChip(glyph: number): void;
  onCustomPieces(on: boolean): void;
  onClear(): void;
  onPickGame(id: string): void;
}

export interface SimUi {
  /** Which glyphs are on the table right now (lights their chips). */
  setOnTable(glyphs: ReadonlySet<number>): void;
  setCustomPieces(on: boolean): void;
  setGames(games: ReadonlyArray<SimGame>, current: string): void;
  /** Is this page position over the tray? (Dropping a piece there lifts it.) */
  overTray(clientX: number, clientY: number): boolean;
  /** Highlight the tray while a dragged piece hovers over it. */
  setTrayHot(hot: boolean): void;
  toggleHelp(): void;
  /** The player used a finger: switch to the touch layout even on a laptop. */
  noteTouch(): void;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
};

export function createSimUi(space: Space, handlers: SimUiHandlers): SimUi {
  const root = document.documentElement;
  let custom = false;
  let touch = false;
  let helpHidden = false;

  // ---- piece tray ---------------------------------------------------------
  const tray = el("div", "sim-tray");
  tray.setAttribute("role", "toolbar");
  tray.setAttribute("aria-label", "Pieces");
  const chips = new Map<number, HTMLButtonElement>();
  for (const glyph of TRAY_GLYPHS) {
    const chip = el("button", "sim-chip", String(glyph));
    chip.type = "button";
    chip.setAttribute("aria-label", `Piece ${glyph}`);
    chip.setAttribute("aria-pressed", "false");
    // pointerdown, not click: instant for small fingers, and no 300 ms wait.
    chip.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      handlers.onChip(glyph);
    });
    chip.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        e.stopPropagation();
        handlers.onChip(glyph);
      }
    });
    chips.set(glyph, chip);
    tray.appendChild(chip);
  }
  document.body.appendChild(tray);

  // ---- badge + keyboard help ----------------------------------------------
  const badge = el("div", "sim-badge");
  document.body.appendChild(badge);

  const help = el("div", "sim-help");
  help.innerHTML = `<b>Piece Simulator</b> (desktop only · <kbd>?</kbd> to hide)<br>
    <kbd>1</kbd>–<kbd>9</kbd> drop Piece with that glyph id &nbsp;·&nbsp; drag to move<br>
    drag the arrow to turn &nbsp;·&nbsp; wheel rotate (<kbd>Shift</kbd> fine) &nbsp;·&nbsp; <kbd>H</kbd> hand on/off<br>
    hold <kbd>K</kbd> click the piece &nbsp;·&nbsp; <kbd>P</kbd> custom pieces on/off<br>
    right-click / <kbd>⌫</kbd> lift &nbsp;·&nbsp; click empty = finger &nbsp;·&nbsp; <kbd>C</kbd> clear`;
  document.body.appendChild(help);

  // ---- menu ---------------------------------------------------------------
  const menuBtn = el("button", "sim-menu-btn");
  menuBtn.type = "button";
  menuBtn.setAttribute("aria-label", "Menu");
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.innerHTML = "<span></span><span></span><span></span>";
  document.body.appendChild(menuBtn);

  const panel = el("div", "sim-panel");
  panel.hidden = true;
  const gamesTitle = el("div", "sim-panel-title", "Games");
  const gamesList = el("div", "sim-panel-games");
  const customBtn = el("button", "sim-panel-row sim-panel-toggle");
  customBtn.type = "button";
  customBtn.setAttribute("role", "switch");
  const customLabel = el("span", "sim-panel-label");
  const customKnob = el("span", "sim-switch");
  customBtn.append(customLabel, customKnob);
  const clearBtn = el("button", "sim-panel-row", "Clear table");
  clearBtn.type = "button";
  const tips = el("div", "sim-panel-tips");
  panel.append(gamesTitle, gamesList, el("div", "sim-panel-rule"), customBtn, clearBtn, tips);
  document.body.appendChild(panel);

  const setOpen = (open: boolean): void => {
    panel.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.classList.toggle("is-open", open);
  };
  menuBtn.addEventListener("click", () => setOpen(panel.hidden));
  customBtn.addEventListener("click", () => handlers.onCustomPieces(!custom));
  clearBtn.addEventListener("click", () => {
    handlers.onClear();
    setOpen(false);
  });
  // Touching the table closes the menu (and still plays, so nothing feels stuck).
  space.canvas.addEventListener("pointerdown", () => setOpen(false));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });

  // ---- text that depends on mode ------------------------------------------
  const renderText = (): void => {
    badge.textContent = touch
      ? `Custom pieces: ${custom ? "ON" : "OFF"}`
      : `Custom pieces: ${custom ? "ON — K presses the printed button" : "OFF — K taps beside the piece"}`;
    customLabel.textContent = "Custom pieces";
    customBtn.setAttribute("aria-checked", String(custom));
    tips.textContent = custom
      ? "Drag a piece to move it. Press its arrow and drag around to turn it. Tap a piece to press its button."
      : "Drag a piece to move it. Press its arrow and drag around to turn it. Tap right beside a piece to click it.";
    help.hidden = touch || helpHidden;
    root.classList.toggle("sim-touch", touch);
  };

  // "Primary input is touch": hide the keyboard help, shorten the badge.
  const coarse = typeof matchMedia === "function" ? matchMedia("(pointer: coarse)") : null;
  touch = coarse?.matches ?? false;
  coarse?.addEventListener?.("change", (e) => {
    touch = e.matches;
    renderText();
  });
  renderText();

  // ---- keep the board clear of the tray ------------------------------------
  const measure = (): void => {
    const top = tray.getBoundingClientRect().top;
    const inset = Math.max(0, window.innerHeight - top + 6);
    root.style.setProperty("--sim-tray-h", `${Math.round(inset)}px`);
    space.setBottomInset(inset);
  };
  measure();
  window.addEventListener("resize", measure);
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(measure).observe(tray);

  return {
    setOnTable(glyphs) {
      for (const [glyph, chip] of chips) {
        const on = glyphs.has(glyph);
        chip.classList.toggle("is-on", on);
        chip.setAttribute("aria-pressed", String(on));
      }
    },
    setCustomPieces(on) {
      custom = on;
      renderText();
    },
    setGames(games, current) {
      gamesList.replaceChildren(
        ...games.map((g) => {
          const b = el("button", "sim-panel-row sim-panel-game", g.title);
          b.type = "button";
          b.dataset.game = g.id;
          if (g.id === current) {
            b.classList.add("is-current");
            b.setAttribute("aria-current", "true");
          }
          b.addEventListener("click", () => {
            handlers.onPickGame(g.id);
            setOpen(false);
          });
          return b;
        }),
      );
      const hasGames = games.length > 0;
      gamesTitle.hidden = !hasGames;
      gamesList.hidden = !hasGames;
    },
    overTray(clientX, clientY) {
      const r = tray.getBoundingClientRect();
      return clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
    },
    setTrayHot(hot) {
      tray.classList.toggle("is-hot", hot);
    },
    toggleHelp() {
      helpHidden = !helpHidden;
      renderText();
    },
    noteTouch() {
      if (touch) return;
      touch = true;
      renderText();
    },
  };
}
