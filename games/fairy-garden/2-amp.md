# Fairy Garden — creativity amp (stage 2, round 1)

The design is sound and kind. Its weak spot is the payoff: the brief's whole promise is "magical things
attract creatures you collect", and right now the creature arrives by **a finger tap beside a bloom**. That
plays the same with a mouse (codex rule 5), and it gives Brooks, who owns the best job at the table, no piece.
Most of what follows moves the magic into the arrival.

Everything below works with official pieces only (no new glyphs), and every click or press has the finger-tap
fallback.

## The magic moment — "The Hush"

A shy guest will not come out while the garden is busy. The whole family has to freeze.

- **0 s** Jack's last drop of Dream Jam lands on the Glowcap. The bloom turns violet and starts to rustle. A
  shy-guest silhouette on the list blinks.
- **2 s** Brooks slides the **Welcome Lantern** (her piece) up beside the bloom. The music drops to one soft
  held note. A tiny "shhh" ripples outward from the lantern across the whole table.
- **3 s** Every piece that is still moving or turning gets a jittery ring. Dad is still watering. Two eyes
  appear in the petals, see his can wobble, and duck back with a squeak. Everyone hisses "DAD!"
- **5 s** All five other pieces are still. Hands hover. The crickets stop one by one.
- **7 s** The eyes come back. A Nightlight Snoozle climbs out, yawns, looks at each seat in turn (it turns to
  face each long edge), then floats to the lantern.
- **9 s** It hops in. The lantern lights up from underneath in the creature's colour: the screen glows
  through the translucent jar, so the real object on the table is now lit and has something moving inside it.
  Chime. Everybody breathes out.
- **12 s** Brooks drives the glowing lantern across the garden to the Fairy Book at her edge, with the
  creature's light trailing behind, and **lifts** it. The Snoozle tumbles out onto its page and the outline
  fills in.

Retold at dinner as: "Dad scared the fairy" and "it was IN my jar."

Why only Board: six physical objects that must all be motionless at once, a real jar that lights up, and a
five-year-old physically carrying the prize across the table.

## Upgrade ideas

### 1. The Hush [social] [surprise] [table]
**What:** shy and rare guests only emerge when every piece on the table has been still for ~2 s. Any movement
makes the creature duck back with a squeak (funny, never a fail; it tries again at once). Plain fairies skip
this and come straight out, so the Hush happens two or three times a night, not eight.
**Signal:** all glyphs stationary (no position or rotation change above jitter). Optional later upgrade:
`isTouched` false on every piece ("hands off!"), once touched-through-shell is tested.
**Cost:** S. **Risk:** rotation jitter at rest reads as movement, so use a generous dead-band (~5°, ~6 px).
Reuses the designer's "shyness" knob: 0 = never, 1 = rares only, 2 = longer hold.

### 2. The Welcome Lantern — Brooks's piece [piece] [surprise]
**What:** the sixth piece. A fat translucent jar. Set it beside a rustling bloom and the creature hops in;
slide it to the book; lift to release. It replaces "tap beside the bloom" as the main way to welcome, and the
tap stays as the fallback. This answers the piece-designer question: **the sixth piece should be this, not a
seed pouch.** Planting by finger drag is already fine.
**Signal:** place near bloom (adjacency), position while carried, lift (Ended) over the book. The glow is
drawn under the jar, which must overhang the base (mechanism 5: windows only work outside the base footprint).
**Cost:** M (S in software; works on day one with a bare Base and a drawn halo). **Risk:** lift latency and
persistence settings are untested; if Ended is slow, release on "lantern inside the book zone for 0.5 s".
A jar this size is well over the small-parts cylinder.

### 3. Wish bubbles: Brooks knows the secret [piece] [social]
**What:** when the lantern sits near any plant, that plant "dreams" a picture bubble of what it wants (a
colour blob for the potion, dots for water) turned toward Brooks's seat. Without the lantern, clues stay as
vague as the designer intended. So the five-year-old becomes the one who tells Jack "it wants PURPLE", which
is the best anti-quarterbacking device available: the information lives with the youngest.
**Signal:** lantern position and adjacency; bubble drawn outside the footprint, oriented to her edge.
**Cost:** S. **Risk:** it could make Jack's deduction too easy. Gate it: the bubble shows only *one* of the
two ingredients, chosen at random.

### 4. Lights-out twilight [table] [surprise]
**What:** when round 3 starts, the table asks, on both long edges, "Turn off the big light?" The palette
drops to deep blue. Every welcomed creature becomes a light source, the bottles glow in their potion colours,
and the lantern is the brightest thing in the room. This is the codex's before-and-after (rule 32) done with
the actual room.
**Signal:** none needed; the screen shining up through translucent toppers does the work.
**Cost:** S (one prompt, one palette shift, glow radii). **Risk:** a child who dislikes the dark, or adults
who then cannot read thirst dots. Keep it optional, keep dots self-lit, and never dim below "can see faces".

### 5. Your bottle has a shadow [piece] [table]
**What:** every piece casts an on-screen shadow away from the sun. Shadows are short in the morning and long
at twilight, so the clock is readable from any seat without a HUD. In round 1 a shade-loving seed will grow
in the shadow of a parked can, so players shade a plant *with their piece* instead of dragging it to the tree.
At lights-out the shadows flip into coloured light pools under the bottles.
**Signal:** piece position only.
**Cost:** M. **Risk:** a piece parked as a parasol is a piece not pouring. That is a real trade-off, and a
good one for Jack, but watch that it does not stall Hastings.

### 6. Hitchhikers [piece] [surprise]
**What:** a welcomed creature sometimes does not stay in the book. It rides on the halo of whichever piece
grew it, facing the piece's nose, for the rest of the night, and changes that piece a little: a Puddle Frog
makes every drop go "ribbit" and occasionally adds a free drop; a Bumble follows your bottle and hums in
tune with your pours; a Snoozle falls asleep on your can and you have to pour gently (slow turns) or it
wakes and grumbles. Pieces become characters with passengers (codex rule 9), and Jack gets a small engine
to build.
**Signal:** piece identity, position, rotation speed.
**Cost:** M. **Risk:** perks must stay cosmetic or tiny, or the counting lesson gets muddied. Never let a
passenger change the number of drops a plant needs.

### 7. Sip-back and a tune per plant [piece]
**What:** two fixes for the mushy-tick risk. (a) Turning the can backwards within a second **slurps one
drop back** with a straw noise, so an accidental over-pour is recoverable and a deliberate one is still
available. (b) Each plant's drops play its own little motif, and the exact right count lands on the note
that resolves it. One drop too many adds a hiccup note. Kids will hear "done" before they count it.
**Signal:** detent ticks, sign of rotation.
**Cost:** S. **Risk:** sip-back could erase the oops creatures, so it only works before the puddle forms.

### 8. Bad manners: the silly twist [surprise] [social]
**What:** each plant misbehaves in its own way when it gets the wrong thing. This is the signature silly
twist the design asks for.
- **Tootlebell** toots like a tuba, in tune, once per extra drop. Kids will over-water it on purpose.
- **Puffpom** sneezes and its fluff lands on every piece's halo. Wiggle your piece to shake it off.
- **Glowcap** gets hiccups, and each hiccup flashes its light across the garden.
- **Snorefern** falls asleep and snores until someone taps it awake.
The Oops creatures get their own wing of the book with a wonky frame, drawn so it is plainly the wing worth
filling.
**Signal:** tick counts; piece wiggle (small fast rotation or position change); finger tap.
**Cost:** S–M. **Risk:** if misbehaving is more fun than growing, nights run long. That is acceptable in toy
mode; in the main game cap it at one tantrum per plant.

### 9. The Rain Dance [piece] [social] [table]
**What:** the big cooperative move, once per night. Put every can and bottle in a ring around one bed, noses
in, and everyone turns together. The table draws a ring linking them, it fills as the turning syncs up, and
a rainbow rain falls on the whole garden: every plant gets one free drop and the night's rarest guest shows
up. It is the assembled machine of this game, built out of the family.
**Signal:** multiple pieces, adjacency in a ring, simultaneous rotation, many hands.
**Cost:** M. **Risk:** five hands in one spot cover pieces and tracking drops when a piece is covered. Use a
wide ring (about 12 cm radius) and require only a few ticks each within a 3 s window, not sustained spinning.

### 10. The parade is a band [social] [keepsake]
**What:** each creature family has an instrument, and each seed sets its voice. The moonrise parade is a
marching band made of exactly the creatures you welcomed tonight, so every night's tune is different, and a
thin night still sounds sweet. As the band passes each seat, that player can turn their piece to conduct
(faster or slower). Then the table says "lift your pieces!" and under every one is a creature that slept
there all night. Lift-to-reveal as the last beat before "Another night?"
**Signal:** rotation speed for conducting; simultaneous lift for the reveal.
**Cost:** S–M (loops tuned to the style card's root note). **Risk:** layering 8 loops can turn to mud; cap
at four voices at once and rotate them.

### 11. Signed nights, and creatures the kids made [keepsake]
**What:** after the parade, each player signs tonight's book page with a finger doodle. The page keeps the
time-lapse, the guest list and the signatures. When the Studio drawing canvas ships, each child draws one
**legendary** that joins the rare list, credited "drawn by Hastings". When a potion family's row is complete
(four creatures), the game unlocks a printable figurine of that family to paint, which can ride on the
lantern's lid.
**Signal:** finger drawing; no pieces.
**Cost:** S for signatures; M for drawn legendaries (depends on the Studio); M for figurines (piece
designer). **Risk:** recorded voices would be even better (the creature says hello in Brooks's voice), but
I found nothing in our docs confirming the console exposes a microphone to web games. Treat voice as
unverified and do not design around it.

## Names and personalities (answering the designer)

The scheme is built so Jack can deduce it: **the potion decides the creature family, the seed decides its
character.** Six families by four seeds is the designer's 24. Primary-colour potions blend the way paint
does, which is a second honest bit of learning and reads at a glance through translucent bottles.

**Seeds**
| Seed | Likes | Character |
|---|---|---|
| Tootlebell | sun | a brass trumpet flower; loud, proud, musical |
| Puffpom | sun | a dandelion pom; ticklish and sneezy |
| Glowcap | shade | a small lit mushroom; shy, peeks before it commits |
| Snorefern | shade | a curled fern that uncurls as it drinks; always half asleep |

**Potions**
| Potion | Colour | Brings |
|---|---|---|
| Giggle Juice | red | Pixies: gigglers, cannot hold still |
| Sunshine Syrup | yellow | Bumbles: round, fuzzy bee-fairies |
| Moondew | blue | Moths: soft-winged, drawn to any glow |
| Marmalade Fizz | red + yellow | Dragonlets: thumb-sized, hiccup sparks |
| Frog Tea | yellow + blue | Hoppers: toad folk in leaf hats |
| Dream Jam | red + blue | Snoozles: sleepy cloud-sheep |

**The 24**
| | Tootlebell | Puffpom | Glowcap | Snorefern |
|---|---|---|---|---|
| Pixie | Trumpet Pixie | Fluff Pixie | Lantern Pixie | Yawn Pixie |
| Bumble | Tuba Bumble | Pompom Bumble | Honeyglow Bumble | Drowsy Bumble |
| Moth | Whistle Moth | Wish Moth | Moonbeam Moth | Blanket Moth |
| Dragonlet | Kazoo Dragonlet | Popcorn Dragonlet | Candle Dragonlet | Snore Dragonlet (smoke rings) |
| Hopper | Bagpipe Hopper | Puffball Hopper | Glow Toad | Nap Hopper |
| Snoozle | Lullaby Snoozle | Pillow Snoozle | Nightlight Snoozle | Deep-Sleep Snoozle (never wakes; rides the parade on a leaf) |

**Oops creatures:** Puddle Frog (over-watering, kept from the design); Grumbold the Sulk Gnome (a plant left
in the wrong light; he arrives to complain and points where it should go); Kaboomlet, a soot sprite (all
three base potions on one bloom); Whiffle the stink sprite (potion poured on bare soil grows a Stinkweed).

**Neighbour rares:** the Hummingbird Queen (two magical sun plants side by side); Mooncat (two magical shade
plants); Glimmerfox (one sun and one shade plant, both magical, sharing a border); Old Mossback (see the
wild card).

**What makes welcoming worth a gasp:** not the tap. It is the two seconds of the whole table holding still,
the eyes that appear first, the creature looking at each person, and the real jar lighting up.

## Top 3 picks

1. **The Hush (#1)** — the cheapest idea here and the one that creates the story. It is pure software.
2. **The Welcome Lantern (#2, with #3 riding on it)** — gives Brooks a piece, turns collecting into
   carrying, and puts the secret knowledge in the youngest hands.
3. **Lights-out twilight (#4)** — one prompt and a palette shift for the most memorable frame of the night.

## Wild card

**Old Mossback.** Once the garden holds four magical plants, a very old tortoise with a flower bed on his
shell sets off across the table, slowly, from one short edge to the other. He walks in a straight line and
he is polite: if a can or bottle is in his way he stops, waits, and taps a foot until somebody **picks the
piece up and moves it**. His shell is a seventh bed that moves. Plant on it, water it while he walks (your
can has to follow him), and whatever blooms on his back before he reaches the far edge brings the rarest
guest in the book. Signals: piece positions as obstacles, lift and place, adjacency to a moving target.
Cost M–L. Risk: a moving target may be too hard for counting drops, so his plant should need only two.

## Things I'd push back on in the design

- **Piece sets cannot be mixed.** The research says only one Piece Set model is active at a time, and the
  public combined models are Chop Chop + Mushka and Thrasos + Arcade. There is no Arcade + Bases model. So
  all the game's pieces must come from one set: six Bases (2 cans, 3 bottles, 1 lantern, nothing spare) or
  eight Arcade pieces (two spare, but ship and robot shapes are harder to dress as cans). The design's piece
  list should say which. This also settles the collar question: design it for whichever set is chosen.
- **Welcoming by tap wastes the climax,** as above.
- **"Two bottles touch, twist" is ambiguous.** Which bottle ends up holding the blend, and what does the
  other one hold afterwards? Simpler and more legible: blend *in the flower*. Pour red on the bloom, then
  yellow, and the cup swirls to orange. No new state on the pieces, and the mixing happens where everyone is
  already looking.
- **The clock and the mood disagree a little.** "Co-op against the sunset" is Overcooked's shape; the brief
  reads as cozy. The parade happening anyway softens it, which is right. I would go further and never show a
  countdown: let shadow length (#5) be the only clock.
- **Jack holds three of the five pieces.** In practice a parent will take one, but then roles are no longer
  locked the way section 9 describes. Worth stating who holds what at four players and at five.
