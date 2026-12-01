# Board Lab Studio

The kids' game-design app: **https://claude.ai/artifact/4CYBNsKnZ5kMYu29mcfqKm** (private to Scottie; share
from the page's Share menu). Source: `studio/index.html` — republish with the Artifact tool to the same URL.

- Pick who's designing (reading level adapts: TK gets picture choices and read-aloud).
- Chat with **Hoot** (Claude, via the page's `sample` capability). Hoot asks one question at a time and fills
  the live game card: name, pitch, core verb, how to play/win, littlest player's role, toy mode, round twist,
  pieces with 3D-print topper ideas, tuning knobs, and a mini preview of the Board table.
- Hoot works through the five choices from `docs/GAME_DYNAMICS.md` (verb, hook, equalizer, learning, ending), adapted
  to each kid (competitive amplifiers for Jack, learning-through-play for Hastings, co-op and pretend for Brooks), and
  names the great games it borrows from. These show on the box's rules leaflet.
- **Clicky pieces** toggle on the box: greyed out (coming soon). Hoot designs clicks that work today as a tap beside
  the piece and notes the printed-button upgrade.
- **✨ Make it amazing** runs a creativity-amp pass (stage 2 in miniature) on a stronger model.
- **🔨 Build it!** sets the design's `status` to `queued` in the page database.
- **Game shelf** lists every saved design with its status and post-playtest suggestions.

## Database contract (collection `designs`)

| field | written by | meaning |
|---|---|---|
| `title`, `pitch`, `who`, `designerName`, `design`, `turns` | Studio | the kid's design and the last 30 chat turns |
| `status` | Studio → `queued`; loop → `building` / `designed` / `ready` | where it is |
| `summary`, `pieces` | loop (Gate A) | kid-readable summary of the full design |
| `play`, `stls` | loop (ship) | how to play it + printable files |
| `suggestion` | playtest-coach (stage 9) | "make it more fun?" idea shown on the shelf |

The `create-game` skill reads queued rows with the ArtifactData tool (`query` where `status == "queued"`).

## Before Build (added Dec 2026)
The game card shows a "Before the workshop builds it" checklist: rules chosen, look picked, **pieces designed**, preview played.
- **Pick a look** (`design.look`, `design.palette`): three looks from Hoot; the preview and the build use the pick.
- **Design the pieces** (`design.pieces[i].look3d`): per piece a card with category (Pawn/Action/Reaction), a side and top sketch, what shows on the table, what Board senses, print notes, reuse in other games, and automatic checks against `pieces/measurements.json`-style limits (fit over the base, height, nose for turning, grip for hold, no collars on Arcade pieces, bare glyph). Sizes are placeholders until we measure the real pieces.
- **Play a preview** (website only): Claude writes a quick sketch that runs on the player in a sandboxed iframe.
