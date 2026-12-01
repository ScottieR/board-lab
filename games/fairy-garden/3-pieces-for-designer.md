# Fairy Garden — what the pieces need from the design (stage 3 → stage 1)

The six-Base plan works and no mechanic has to be cut. Seven things must change or be pinned down.

## Required changes

1. **Pick the bed by where the piece stands, not where the spout points.** Each drop is a 45° turn, so by
   drop 3 the spout points sideways and by drop 5 it points backwards. Lock the target bed when the first
   tick of a pour happens (nearest bed to the piece, or to the spout tip at that moment) and keep it until
   the piece moves away or 2 s pass with no tick. Draw the water arcing to the locked bed whichever way the
   nose now faces.
2. **Count ticks from where the turn started, never from screen angles.** A tick is 45° of travel since the
   last tick, with the sip-back rule on reversal. The optional click saucer can sit at any angle, so its
   clicks will not line up with north/south on screen. Do not draw a fixed 8-stop dial under the piece
   unless it re-zeroes when the piece is set down.
3. **A piece that vanishes is not a piece that moved.** In the Hush every hand is off the table, which is
   when an untouched piece is most likely to drop out of tracking (untested). A missing can or bottle counts
   as still. Only a position or angle change beyond the dead-band counts as a wobble.
4. **The lantern releases a creature only inside the book zone.** Lifted or lost anywhere else, the creature
   stays in the lantern (or waits at the bloom) and nothing is lost. Keep "rest in the book zone 0.5 s" as
   the primary release and lift as the faster extra, until lift latency is measured.
5. **Do not use the lantern's rotation or anyone's "hand touching".** The lantern has no nose the game can
   trust and its touch path is optional. The Hush's later "hands off" upgrade needs taped pieces and a
   hardware test first.
6. **Only the lantern lights up.** Cans and bottles cover the screen with an opaque foot and do not overhang
   it, so screen light cannot shine through them. At lights-out, draw each bottle's colour as a pool on the
   screen around it (beyond 80 px from its centre) instead of expecting the bottle to glow.
7. **Draw the creature in the jar as colour and motion, not a picture.** Printed clear plastic is frosted;
   it will show a glow, not a sprite. Fill the ring from 69 to 95 px from the lantern's centre with the
   creature's colour and something that moves (a bright blob circling), and put the recognisable creature
   in a halo outside 105 px, on the side facing Brooks.

## Layout numbers
- Keep thirst dots, cups and wish bubbles at least 120 px from where a piece's centre will be; cans hide up
  to 150 px ahead (spout) and 127 px behind (handle).
- Water leaves Can A 135 px ahead of its centre and Can B 127 px ahead: start the drop there for the first
  tick.
- Beds need room for a can or bottle (and a 112 px saucer) to park beside them without covering the plant,
  and for the lantern (102 px) to park beside the same bloom at the same time.

## Things that are fine as designed
- 45° ticks, sip-back, two-drop cups, role-locked tools, the seat table, the tap-beside-the-bloom fallback.
- Hush dead-band of about 5° and 6 px: keep it as a knob; the saucer, if it works, makes rest steadier.
