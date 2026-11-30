# Compelling Dynamics for Tweens, Teens and Mixed Families

**Purpose:** Concrete games and reusable patterns for Hoot (the Board Lab design assistant), aimed at the 8 to 14 range plus parents playing with them. This is a companion to `../FUN_RESEARCH.md`, which already covers the theory (MDA, Lazzaro, Koster, flow, Meier, juice) and the young-kid classics. This brief does not repeat that material. Its focus is **why specific games make players say "one more" and want a rematch**, and how to get that pull without dark patterns.
**Compiled:** 2026-11-30. Sources are linked inline and paraphrased. Points marked *(unverified)* come from general design knowledge, not from a source fetched for this brief.

---

## Part 1: The games (26)

Each entry gives the **loop**, the **hooks** that create pull, how it handles **mixed skill**, and its **criticisms**.

### Digital

**1. Tetris (1984).** *Loop:* rotate and place a falling piece, clear lines, speed up. *Hooks:* constant small decisions, an unfinished stack you want to tidy, and rising speed that makes the end feel like your own fault. Pajitnov cut the pieces from pentominoes (12 shapes) to tetrominoes (7) to keep them manageable once gravity is added ([Strong Museum](https://www.museumofplay.org/blog/russian-born-tetris-illustrates-good-design/)). *Mixed skill:* everyone can play and the ceiling is huge. Modern versus modes send "garbage" lines to an opponent. *Criticism:* solo by default, and the escalation is relentless.

**2. Super Mario Bros. to Odyssey.** *Loop:* run, jump, reach the flag. In Odyssey, collect Moons in open sandboxes. *Hooks:* tight game feel, secrets hidden off the main path, and many small rewards in Odyssey. Odyssey's two-player mode makes the second player Cappy, who has a simpler role *(unverified)*. *Mixed skill:* an assist role for the younger player. *Criticism:* Odyssey's Moons are so plentiful that some feel cheap *(unverified)*.

**3. Mario Kart.** *Loop:* 3-lap races grouped into cups. *Hooks:* drifting and boosting give a real skill ceiling, and items create surprises. Items scale with your place, and the Blue Shell targets the leader. Director Kosuke Yabuki said the team tested races without it and something felt missing. He admits it is unfair ("Sometimes life isn't fair") and says the aim is to limit frustration so annoyed players still come back ([Game Developer](https://gamedeveloper.com/design/-sometimes-life-isn-t-fair-i-mario-kart-i-director-defends-blue-shell-game-design)). *Mixed skill:* rubber-banding items, plus auto-steer and auto-accelerate assists in MK8 *(unverified)*. *Criticism:* skilled players feel punished, and the rubber-banding is visible.

**4. Super Smash Bros.** *Loop:* knock opponents off the stage. Damage percentage builds up and makes launches go further. *Hooks:* the percentage counter is a readable risk gauge, there are many characters to master, items, and handicap settings. *Mixed skill:* button-mashing works at the low end, while competitive play has a deep technical layer *(unverified)*. *Criticism:* chaotic for new players, and stock elimination makes eliminated players wait.

**5. Mario Party.** *Loop:* roll a die and move around a board, then play a minigame after each round. Stars win. *Hooks:* minigames give a short burst of skill, events and Bonus Stars cause swings, and the room shares big reactions. Kotaku staff [debated whether it is "evil"](https://kotaku.com/we-debate-whether-super-mario-party-is-actually-evil-a-1829608270). One writer said it "epitomizes Nintendo's love of evening the odds even when they don't need to be evened." Another argued that shared misery is what bonds the table. *Mixed skill:* luck dominates. *Criticism:* low agency, because you cannot choose to earn the pity stars, and a skilled player can lose to one end-of-game bonus. **Lesson:** a comeback should be something players can play for, not something handed out at random.

**6. Pokémon (Red/Green onward).** *Loop:* explore, catch, train, battle in a type triangle (fire beats grass beats water beats fire). *Hooks:* collection, a team that becomes yours, readable counters, and a social layer. Some creatures were exclusive to each version to encourage buying the Link Cable and trading ([VGC](https://www.videogameschronicle.com/news/pokemon-red-and-blue-almost-had-65000-different-versions-instead-of-2)). *Mixed skill:* kids play on type matchups while competitive players use hidden stats. *Criticism:* the two-version model is partly a sales tactic, and grinding is required.

**7. Minecraft.** *Loop:* gather, craft, build, survive the night. Creative mode removes survival. *Hooks:* self-expression, systems that combine (redstone), the nightly threat, and shared worlds. *Mixed skill:* different modes in the same world, and every player chooses their own goals. *Criticism:* gives little direction, and many players need YouTube to learn recipes *(unverified)*.

**8. Roblox.** *Loop:* hop between user-made experiences. *Hooks:* user-generated content (UGC) means endless novelty, friends play together, and kids can make games. *Criticism:* microtransactions (Robux), child-safety problems, and copycat games tuned for engagement *(unverified, widely reported)*. **Lesson for Board:** UGC is powerful for kids, but only with a curated audience such as family and trusted friends.

**9. Animal Crossing: New Horizons.** *Loop:* gather, pay off loans, decorate the island, visit villagers. *Hooks:* a real-time clock, daily small rewards, decorating as self-expression, and visiting each other's islands. *Mixed skill:* no failure state at all. *Criticism:* the real-time clock creates a pull to log in daily. It is soft, but it is still a daily pull *(unverified)*.

**10. Zelda: Breath of the Wild.** *Loop:* explore, find a goal, solve it your own way. *Hooks:* Nintendo's GDC 2017 talk described "multiplicative" design, where interacting physics and chemistry rules give many solutions, such as cutting a tree to make a bridge ([Engadget](https://www.engadget.com/2017/03/12/breath-of-the-wild-gdc-talk/)). Players are given situations, not single-answer puzzles. *Criticism:* breakable weapons, and the open world can feel thin to some players.

**11. Portal.** *Loop:* a series of test chambers, each teaching one idea and then testing it. *Hooks:* the "aha" moment, short chambers, and humor. Valve playtested from the very first room and simplified anything that confused players, for example replacing a shimmering force field with glass. Their advice: "Sit down and watch people play your game" ([Game Developer](https://www.gamedeveloper.com/game-platforms/best-of-gdc-the-secrets-of-i-portal-i-s-huge-success); [postmortem PDF](https://cdn.fastly.steamstatic.com/apps/valve/2008/GDC2008_PortalPostMortem.pdf)). *Lesson:* teach with the level, not with text.

**12. Among Us.** *Loop:* do tasks silently. A body or a button triggers a meeting, then talk, then vote someone out. *Hooks:* a hidden traitor, alibis, and the drama of the vote. PC Gamer calls it ["a board game in disguise"](https://pcgamer.com/among-us-works-because-its-a-board-game-in-disguise) because norms like "ghosts stay quiet" are enforced by players, not by code. *Mixed skill:* crewmate tasks are trivial, and the skill is social. *Criticism:* eliminated players have less to do (ghost tasks soften this), and the game can turn into accusing whoever is youngest.

**13. Fortnite.** *Loop:* drop in, loot, fight while the storm circle shrinks, about 20 minutes per match. Building is a second skill layer. *Hooks:* the shrinking circle forces fights, loot varies every match, and expressive cosmetics. *Criticism:* battle passes create FOMO, cosmetic shops rotate on timers, and the high building skill ceiling is brutal for newcomers *(unverified)*. Zero Build mode was a response to the newcomer problem *(unverified)*.

**14. Rocket League.** *Loop:* 5-minute car-soccer matches. *Hooks:* real physics. Boost was implemented as a real force, so jump plus boost became aerial play that nobody designed directly. The designer contrasted it with a grappling hook, which led to repetitive moves, while boost rewards mastery and produces earned "wow" moments ([Game Developer deep dive](https://gamedeveloper.com/design/game-design-deep-dive-rocket-jumping-in-i-rocket-league-i-)). *Mixed skill:* anyone can bump the ball, and the ceiling is effectively unlimited. *Criticism:* the jump between skill tiers is steep, and loot crates were later removed *(unverified)*.

**15. Slay the Spire.** *Loop:* climb a branching map, fight with a deck, and draft one of three cards after each fight. *Hooks:* synergies that build into a combo, and readable enemy intents. Mega Crit balanced it with data: how often a card is picked when offered and how often it appears in winning decks. The Dual Wield fix briefly enabled infinite combos ([Game Developer](https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder)). The team noted that as a single-player game, it doesn't need balance between players, so it can lean toward fun. *Criticism:* long runs, and an early bad draft can doom a run.

**16. Balatro.** *Loop:* play poker hands to beat score targets, then buy Jokers that change the rules. *Hooks:* score multipliers stack into explosive totals, and players find combos the designer never planned. LocalThunk cited Big Two and *Luck Be a Landlord*, kept every Joker description to a few lines, and cut Jokers that were overpowered or that players ignored. He worries that easy dominant combos stop exploration ([Game Informer](https://www.gameinformer.com/interview/2024/03/21/balatro-was-almost-called-joker-poker-and-other-details-from-its-creator)). *Criticism:* the casino look raised age-rating questions, though no real money is involved *(unverified)*.

**17. Vampire Survivors.** *Loop:* move only, weapons fire automatically, level up and choose an upgrade, survive about 30 minutes. *Hooks:* the screen fills with power, weapons combine into evolutions, and gold unlocks things between runs. poncle expected nobody would play it for more than two hours ([GamesRadar](https://www.gamesradar.com/games/roguelike/on-steam-alone-i-probably-have-3-000-hours-nobody-loves-vampire-survivors-more-than-its-creator-who-once-thought-nobody-would-play-it-for-more-than-two-hours-and-ironically-says-short-games-rule)). It launched at about $3, "priced in a fair way" ([PC Gamer](https://pcgamer.com/vampire-survivors-saved-its-creator-from-working-on-mobile-gambling-games)). *Note:* it borrows slot-machine juice (coin showers, chest reels) but sells no randomness for money. That is the line we want to stay on.

**18. Plants vs. Zombies.** *Loop:* place defenders in lanes, collect sun, survive waves. *Hooks:* one new plant per level, readable counters, and a calm build-up before each wave. *Mixed skill:* very gentle onboarding *(unverified)*. *Criticism:* the sequel moved to free-to-play energy timers *(unverified)*. That is a cautionary tale.

**19. Wii Sports.** *Loop:* bowling or tennis using real-world motions. *Hooks:* no learning curve because the motion is the sport. Nintendo added bowling specifically for people who rarely play sports. Testers in their 50s and 60s excelled, and one player understood the bowling curve with no explanation ([Iwata Asks](https://iwataasks.nintendo.com/interviews/wii/wii_sports/0/2)). *Lesson:* real-world motion skill lets parents and grandparents compete on equal terms.

**20. Overcooked.** *Loop:* a co-op kitchen with orders under a timer, on levels that change during play. *Hooks:* the chaos produces shouting and laughter, and the "primary lesson" is communication ([PC Gamer](https://pcgamer.com/how-overcookeds-tiny-team-took-over-our-living-rooms)). *Criticism:* it can cause real arguments, and one weak link stalls the team.

**21. Jackbox.** *Loop:* answer prompts on your phone, show answers on the shared TV, then vote. *Hooks:* the players write the content, so it is personal and funny. Everyone answers at once on a timer, so nobody waits, and the audience can vote too ([Jason Shen](https://www.jasonshen.com/the-product-genius-behind-jackbox-games/)). *Criticism:* reading and writing levels exclude young kids.

### Tabletop

**22. Catan.** *Loop:* roll dice, everyone collects resources, trade, build. *Hooks:* all players produce on every roll, so nobody tunes out, and trading means constant table talk. Geoff Engelstein notes that only the active player may trade, which cuts talk time. The 4:1 bank trade stops a trade embargo from freezing someone out. The robber and the 7-roll discard pull back lucky hoarders, and the game is "about building up, not tearing down" ([GameTek](https://gametek.substack.com/p/catan-scan)). *Criticism:* dice droughts, kingmaking, and a colonial theme.

**23. Ticket to Ride (SdJ 2004).** *Loop:* draw colored cards or claim a route, while working on secret destination tickets. *Hooks:* unfinished tickets cost points, blocking creates tension, and the end is a scramble. Reviewers describe it as teachable in minutes but deep enough for experienced players ([Opinionated Gamers](https://opinionatedgamers.com/2015/11/03/sdj-re-reviews-26-zug-um-zug-a-k-a-ticket-to-ride/)). *Criticism:* weak at 2 players, and some blocking happens by accident.

**24. Codenames.** *Loop:* a spymaster gives one-word clues, and teammates guess words on a grid while avoiding the assassin. *Hooks:* a teammate's mind becomes the puzzle, and there is a risk dial ("clue for 3 or play safe"). Chvátil says the game "tailors itself to the personality of the group" ([Tabletop Gaming](https://www.tabletopgaming.co.uk/?p=4157)). *Mixed skill:* teams of mixed ages, and a parent can take the spymaster role. *Criticism:* vocabulary limits younger kids, and spymasters can take a long time.

**25. Short card games: Uno, Love Letter, Sushi Go!, Exploding Kittens.** Love Letter uses 16 known cards, so each card played narrows the possibilities. Rounds are so short that being knocked out costs about a minute, and Meeple Like Us found it teachable in 30 seconds while noting many turns are forced ([review](https://www.meeplelikeus.co.uk/love-letter-2012/)). Sushi Go! teaches drafting: pick one card and pass the rest *(unverified)*. Uno's Draw 4 and Exploding Kittens' Nope, Attack and Defuse cards are take-that with a cushion, since a Defuse card saves you *(unverified)*. *Criticism:* elimination, and turns that play themselves.

**26. Modern family euros and classics: Kingdomino (SdJ 2017), Carcassonne, Azul, Splendor, King of Tokyo, Wingspan, Dixit, chess, Connect Four, poker and Liar's Dice.**
- **Kingdomino** pairs a draft with turn order. A better tile means you pick later next round ([SdJ coverage](https://tabletopgaming.co.uk/news/kingdomino-is-the-winner-of-the-2017-spiel-des-jahres); mechanism *unverified* from that page).
- **Carcassonne** and **Azul** are about placing tiles. Azul's hate-drafting, where you take tiles to deny or dump them on an opponent, is take-that with no explicit attack *(unverified)*.
- **Splendor** and **Wingspan** are engine builders, where early purchases make later turns stronger. Hargrave's design talk covers layering concepts and creating a satisfying ending ([Board Game Design Lab](https://boardgamedesignlab.com/how-to-design-an-engine-building-game-with-elizabeth-hargrave/)).
- **King of Tokyo** is push-your-luck Yahtzee with king-of-the-hill. Staying in Tokyo scores points but you cannot heal *(unverified)*.
- **Dixit** rewards clues that are neither too obvious nor too obscure, because the storyteller scores only if some players guess the card, not all of them *(unverified)*.
- **Chess** has a pure skill ceiling and needs handicaps for mixed ages. **Connect Four** is solved: the first player can force a win *(unverified)*, but it still works across ages.
- **Liar's Dice and poker** are about bluffing and reading probability.

**Monopoly** is the cautionary tale. It descends from Lizzie Magie's *The Landlord's Game* (1903), which was designed to *show* how monopolies crush tenants ([Public Domain Review](https://publicdomainreview.org/collection/the-landlords-game)). It has a runaway leader, long elimination, few decisions after the early property buying, and house rules (Free Parking money) that make games even longer *(unverified, widely held)*.

---

## Part 2: Patterns (32)

Format: **Name**: description. *Examples.* **Board:** how it maps to the touchscreen table with physical pieces. **Ethical line:** compelling vs. exploitative.

### A. "One more" engines

1. **One-More-Run**: a self-contained run of 3 to 15 minutes where death or the ending immediately offers a fresh, different start. *Balatro, Vampire Survivors.* **Board:** a run ends with a snapshot of the table, then "Restart" happens by putting your hero piece back on the start pad. **Line:** runs end cleanly and the game suggests a natural stopping point (for example, "3 runs = a session"). Never use timers that punish stopping.
2. **Unfinished-Business (the Zeigarnik itch)**: an incomplete structure begs to be finished. *Tetris, Ticket to Ride tickets.* **Board:** half-built routes glow, and a ticket card piece shows its progress. **Line:** this itch happens inside the session. It should never carry over as "come back tomorrow or lose it."
3. **Short Rounds That Chain**: a 1-to-3-minute round with a running score across a best-of match. *Love Letter, Mario Kart cups, Rocket League.* **Board:** a best-of-3 tracker shown along the table edge. **Line:** the match has a defined end, not an endless queue.
4. **Meta-Progression Unlocks**: runs earn new options (characters, cards), not raw power. *Vampire Survivors, Slay the Spire's characters and Ascension levels.* **Board:** unlocks arrive as new physical piece roles ("your ghost piece can now be the Witch"). **Line:** unlocks add *variety*. They must not grind away the challenge, and they are never sold.
5. **Escalating Pressure**: the world gets faster or tighter until something breaks. *Tetris speed, Fortnite storm, PvZ final wave.* **Board:** a shrinking safe zone drawn around the pieces. **Line:** the pressure must end the game. It should not stretch play time.

### B. Combos and building

6. **Combo Discovery**: small rules on separate items multiply into a combo that players feel they discovered. *Balatro, Slay the Spire, BotW.* **Board:** pieces placed next to each other trigger synergies, and the first time a combo fires, its name is revealed. **Line:** watch for one dominant combo (LocalThunk's worry). Use pick-rate and win-rate data like Mega Crit to find and fix it.
7. **Engine Building**: early investments make later turns snowball. *Splendor, Wingspan, Catan.* **Board:** tableau pieces in front of each player light up as they "fire" in a chain. **Line:** keep the end short and visible so the leader's snowball doesn't drag on.
8. **Drafting**: pick one and pass the rest, so every choice also shapes what others get. *Sushi Go!, Kingdomino, Slay the Spire's card reward.* **Board:** a shared "river" of offers in the center. You drag one, and the rest slide to the next player. **Line:** clean by design.
9. **Systemic Sandbox + Goals**: consistent rules (fire burns, water conducts) plus open-ended objectives. *BotW, Minecraft.* **Board:** element pieces (a fire token, a water token) that interact wherever they are placed, plus a goal card. **Line:** clean. Give a clear goal so the sandbox doesn't become aimless.
10. **Expression & Building**: the thing you made is part of the reward. *Minecraft, Animal Crossing, Kingdomino.* **Board:** the final layout of each kingdom is saved as a postcard. **Line:** self-expression should never be gated behind purchases.

### C. Risk and chance

11. **Push-Your-Luck**: keep going for more, or bank it. *King of Tokyo, Codenames' "clue for 3."* **Board:** a big Bank pad that you tap with a hand, while the "risk meter" swells as you hover. **Line:** use only in-game currency, and don't reuse slot-machine near-miss tricks.
12. **Input Randomness over Output Randomness**: randomize the setup, then let skill decide the result. *Catan's board, Slay the Spire's map.* **Board:** a shuffled terrain layout, with deterministic outcomes once pieces are placed. **Line:** this makes losses feel fair. It is a good default for 10-year-olds who hate "it was luck."
13. **Readable Probability**: show the odds without making players do math. *Catan's number tokens with pips and red 6/8, Slay the Spire's enemy intents.* **Board:** a glow whose size matches the odds under each spot. **Line:** honest odds. Never fake them.
14. **Juicy Variable Reward (with no wallet)**: celebratory randomness inside the game, such as chest reels and combo explosions. *Vampire Survivors, Balatro.* **Board:** a chest piece that "opens" with lights when lifted. **Line:** the hard line is no real money, no tradeable chance, and no paid rerolls. Loot-box mechanics stay out.

### D. Competition that stays kind

15. **Rubber-Banding (earned)**: trailing players get stronger tools, ideally ones they have to use well. *Mario Kart items by place, Jackbox comebacks.* **Board:** the piece in last place gets a bonus pad or a special token. **Line:** make the catch-up something players can *play for* (Mario Party's random pity stars are the counterexample), and tell everyone the rule openly.
16. **Leader Tax**: the game itself spreads the hits so the table doesn't gang up. *Blue Shell, Catan's robber and 7-discard.* **Board:** a "storm" piece that the game moves toward the leader. **Line:** be transparent. A tax that is limited and predictable feels fair, while a surprise tax that erases a lead feels like cheating.
17. **Take-That with Soft Landings**: direct attacks that come with a cushion, a defense or a fast recovery. *Uno Draw 4, Exploding Kittens' Defuse, Azul's hate-drafting.* **Board:** a shield token that you place to block, and attacks appear as an animation, not a wipe. **Line:** never a lock-out, and no more than one hit to the same player in a row.
18. **No-Elimination or Fast-Elimination**: either nobody leaves, or leaving costs about a minute. *Catan, Love Letter.* **Board:** knocked-out players become a "ghost" with a mini-role, such as moving the hazard. **Line:** a 5-year-old waiting 10 minutes is a design bug.
19. **Skill Ceiling, Low Floor**: anyone can do something useful on day one, with mastery that goes deep. *Rocket League, Tetris, Smash.* **Board:** a basic move (slide a piece) plus an advanced one (a spin-flick using rotation tracking). **Line:** clean. This is the main thing that keeps the 10-year-old interested.
20. **Handicaps & Asymmetric Starts**: everyone plays in the same match, with different settings. *Smash handicaps, chess odds, Mario Kart assists.* **Board:** each player's seat has their own difficulty, such as a bigger hit zone or more time. **Line:** handicaps should be visible and agreed by the players. Secretly throwing a game for a kid is a parent's choice, not something to build in.
21. **Rivalry & Rematch Ritual**: a remembered record that makes the next game matter. *Mario Kart grand prix, Rocket League's "Rematch?" vote.* **Board:** a family head-to-head scoreboard ("Jack 7, Dad 6"), with a rematch that is one tap away and swaps seats. **Line:** records show matches won, not streaks lost. Don't nag with "Dad beat you, come back!"

### E. Hidden info and social

22. **Hidden Role / Social Deduction**: one or more traitors hidden among the team. *Among Us, Werewolf.* **Board:** private role reveal by covering a corner of the table with a hand (hand-touch tracking). The meeting is a timer in the middle of the table. **Line:** keep it light. Add a "no ganging up on the youngest" rule, and sometimes give the role to a kid on purpose.
23. **Bluffing & Reading**: claims that might be lies, with stakes. *Liar's Dice, poker, Love Letter.* **Board:** a face-down piece whose identity only the table knows, revealed when it is lifted. **Line:** bluff inside the game only. Use no real money and keep the stakes low.
24. **Deduction from a Known Pool**: a small known set, where each reveal narrows the options. *Love Letter, Clue.* **Board:** a "possibilities" tracker that kids can tick off. **Line:** clean.
25. **Teammate-as-Puzzle**: the challenge is reading a partner's mind. *Codenames, Dixit.* **Board:** a parent and child team up, and the clue-giver sees a private view under their cupped hand. **Line:** clean. It is a great way to mix ages.
26. **Simultaneous Turns**: everyone acts at once, so there is no downtime. *Jackbox, Sushi Go!, Catan production.* **Board:** all players place pieces at the same time, then "Reveal." **Line:** clean.

### F. Co-op and table energy

27. **Co-op Chaos**: shared stress, too much to do, and communication as the skill. *Overcooked.* **Board:** order tickets at every edge, and pieces need to move between stations. **Line:** add a calm mode, since frustration between siblings is real.
28. **Asymmetric Roles**: different jobs with different difficulty in one game. *Odyssey's Cappy, Codenames' spymaster, Among Us crew vs. impostor.* **Board:** a "pilot" (the 10-year-old's complex piece) plus a "helper" (the 5-year-old's simple tap job). **Line:** every role needs a moment where it is the hero.
29. **Spectator Fun**: watching is fun, and the audience can influence the game. *Jackbox audience, Mario Kart chaos, Rocket League replays.* **Board:** instant replay of the best moment on the big screen, and spectators can drop "cheer" tokens. **Line:** clean.
30. **Physical Skill Equalizer**: real-world motion, where adults have no built-in advantage. *Wii Sports.* **Board:** flicking, sliding and spinning tracked pieces. **Line:** clean.

### G. Teaching and creation

31. **Teach-by-Level**: each stage introduces one idea, then tests it, with no text. *Portal, PvZ.* **Board:** Hoot plays as tutor, and the first round has only one new piece type. **Line:** clean. Follow Valve's advice and watch real kids play.
32. **Player-Made Content**: players write the content or the levels. *Jackbox, Roblox, Minecraft, Mario Maker.* **Board:** kids design boards and rules with Hoot and share them with family. **Line:** share with a trusted circle only, with no public marketplace and no payment for creators.

---

## Hoot cheat-sheet: making it "can't stop" for the 10-year-old (ethically)

- Start from **Skill Ceiling, Low Floor (19)** plus **Short Rounds That Chain (3)**. Then add **one** amplifier: Combo Discovery (6), Push-Your-Luck (11) or Drafting (8).
- Protect the younger kids with **Asymmetric Roles (28)**, **Handicaps (20)** or **Earned Rubber-Banding (15)**. Never use random pity points.
- End matches with a **Rematch Ritual (21)** and a **Spectator replay (29)**. That combination is where "one more" lives at a family table.
- **Red flags to refuse:** paying for randomness, daily login rewards or streaks, timers that punish stopping, lockouts that make a kid wait, and power that can be bought. A Board game should feel like Balatro's pull (a fair, self-contained puzzle that you choose to replay), not like a slot machine.
