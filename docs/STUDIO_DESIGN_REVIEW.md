# Studio design review (v2 "workbench", Nov 30)

Verdict: it works, and it looks generated. What's wrong, most damaging first.

1. **No focal point.** Chat, a form-like "game card", a tool row, tabs and a shelf all
   share the screen at the same weight. A kid can't tell what the one thing to do is.
2. **The kid's own drawing isn't the hero.** The most personal thing on the page sits in
   a small panel beside a chat log. It should be the page.
3. **Fake materials.** Wood grain, pegboard and paper are CSS gradients. Skeuomorphism
   only works when the materials are beautiful; these read as brown rectangles.
4. **Procedural art as box covers.** Stripes/rings/"motifs" generated from a palette are
   the signature of AI slop. Covers should be the kid's drawing or real illustration.
5. **Three loud typefaces** competing, plus all-caps labels everywhere.
6. **Muddy palette.** Browns and creams with five accent colours; nothing is allowed to
   be the accent, so nothing is.
7. **It's a chatbot next to a form.** Hoot's answers land in a scrolling transcript the
   youngest can't read. Hoot should respond *on the drawing* and offer 2–3 picture choices.
8. **Emoji and text-only choices** where a 5-year-old needs pictures.
9. **Status and checklists are grown-up chrome** ("queued", chips) shown to kids.

Principles for the rebuild: one hero (the drawing or the Board); Hoot talks on the page,
one question at a time, with picture answers; one display face + one text face; one
accent; no faked textures; nothing a non-reader needs is text-only.

Three directions are rendered in `studio/frames/` for Scottie to pick from:
A sketchbook, B poster, C 2.5D diorama (sketch becomes the Board in front of you).
