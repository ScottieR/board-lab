# Board Lab Studio

The kids' game-design app: **https://claude.ai/artifact/4CYBNsKnZ5kMYu29mcfqKm** (private to Scottie; share
from the page's Share menu). Source: `studio/index.html` — republish with the Artifact tool to the same URL.

- Pick who's designing (reading level adapts: TK gets picture choices and read-aloud).
- Chat with **Hoot** (Claude, via the page's `sample` capability). Hoot asks one question at a time and fills
  the live game card: name, pitch, core verb, how to play/win, littlest player's role, toy mode, round twist,
  pieces with 3D-print topper ideas, tuning knobs, and a mini preview of the Board table.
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
