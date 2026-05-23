  
**PATCHES**

Game Design Document

v2.0 — Merged & Resolved

Android (Google Play) \+ iOS (App Store)

*React Native · Supabase · Firebase · AdMob · RevenueCat*

| Genre | Spatial Logic / Deduction Puzzle |
| :---- | :---- |
| **Platform** | Android \+ iOS |
| **Session Length** | 1–5 minutes |
| **Monetization** | Freemium \+ Pro unlock ($3.99) |

# **00 · Origin & Design Philosophy**

## **From Shikaku to Patches**

Patches is built on Shikaku (also called Rectangles), a Japanese logic puzzle where players divide a grid into non-overlapping rectangles. Each rectangle is anchored by a numbered clue equal to its area. The puzzle has exactly one solution.

| *The nine in the center of a grid has to grab nine cells around it — and it can only do that as a 3×3 square. That cascade forces all other placements and drives the core satisfaction of Shikaku.* |
| :---- |

### **The Problem: Small Grids, Trivial Solutions**

Pure Shikaku meets two of LinkedIn Games' three design goals (approachability and unique experience) but fails depth of logic: on small grids suitable for casual daily play, area clues alone over-constrain the grid. The result is trivial solutions that don't reward spatial thinking.

### **The Breakthrough: Replace, Don't Remove**

Removing clues without replacement leaves patches unconstrained — frustrating, not fun. The solution is replacing some area clues with shape clues (tall / wide / square) instead of simply removing them. This preserves a constraint without giving away size, creating a new deductive dimension:

| Clue Type | What It Tells You | Example |
| :---- | :---- | :---- |
| **Size clue (number)** | Tells you how much area. Leaves orientation open. | e.g. '9' could be 1×9, 3×3, or 9×1 |
| **Shape clue (icon)** | Tells you which way it goes. Leaves size open. | e.g. 'square' could be 2×2, 3×3, 4×4… |
| **Number \+ Shape** | Most constrained. Both area and orientation fixed. | Resolve these placements first |

| *Design principle: Don't add complexity — remove information selectively and let the player's brain fill the gap. When a puzzle feels too easy, ask what information can be taken away, not what rule can be added.* |
| :---- |

# **01 · Game Overview**

| Genre | Spatial Logic / Deduction Puzzle |
| :---- | :---- |
| **Platform** | Android (Google Play) \+ iOS (App Store) |
| **Session length** | 2–5 min (daily/weekly)  |  1–3 min (levels) |
| **Target audience** | Casual puzzle fans, ages 16+, fans of Wordle / Flow Free / Nonograms |
| **Monetization** | Freemium — free daily/weekly \+ ads; Pro unlock (\~$3.99) removes ads \+ unlocks packs |
| **Core loop** | Open app → play daily puzzle → check streak → play levels → return tomorrow |

# **02 · Core Rules**

* The grid is divided into non-overlapping rectangular regions called patches.

* Each patch contains exactly one clue cell.

* If the clue has a number, the patch must cover exactly that many cells.

* If the clue has a shape (tall / wide / square), the patch must match that orientation.

* Every cell on the board must be covered. No gaps, no overlaps.

* Each valid puzzle has exactly one solution.

# **03 · Clue Types & Shape System**

## **Four Clue Variants**

| Shape Type | Constraint |
| :---- | :---- |
| **Square** | Width \= height. e.g. area 4 must be 2×2; area 9 must be 3×3. |
| **Wide** | Width \> height. e.g. area 6 could be 1×6 or 2×3 but not 3×2. |
| **Tall** | Height \> width. e.g. area 6 could be 6×1 or 3×2 but not 2×3. |
| **Any shape** | No orientation constraint. Used in Expert puzzles ONLY — never in Beginner through Hard. |

## **Clue Encoding Rules**

* Number only — area is fixed, orientation open

* Shape only — orientation fixed, size must be deduced from remaining space

* Number \+ Shape — both area and orientation fixed; most constrained, resolve first

| *'Any' shape restriction: limiting 'Any' to Expert difficulty is a deliberate design decision. It prevents ambiguity in beginner puzzles while giving advanced players a harder deductive challenge.* |
| :---- |

# **04 · Game Structure — Three Pillars**

## **Pillar 1: Daily Puzzle**

* One new puzzle every day, same puzzle worldwide

* Resets at midnight local time

* Streak tracked — consecutive days solved

* Shareable emoji grid (spoiler-free) on solve

* Personal best time recorded per puzzle

### **Daily Difficulty Curve**

Unpredictable difficulty is a streak killer. Players build a ritual around the daily puzzle — if Tuesday destroys them after an easy Monday, they feel cheated, not challenged. The weekly schedule is fixed and predictable, communicated to players in the How to Play screen.

| Day | Difficulty & Rationale |
| :---- | :---- |
| **Monday** | Easy — re-entry after the weekend, welcoming |
| **Tuesday** | Easy-Medium — gentle ramp |
| **Wednesday** | Medium — midweek standard |
| **Thursday** | Medium — consistent, no surprise |
| **Friday** | Medium-Hard — reward for making it through the week |
| **Saturday** | Hard — players have time and feel like tackling something meaty |
| **Sunday** | Medium — rest day, cooldown before the weekly challenge resets Monday |

| *Sunday is intentionally Medium, not Hard. The weekly challenge resets Monday at 00:00 UTC — Sunday should feel like a cooldown, not a wall. Never schedule Hard on Sunday regardless of editorial preference.* |
| :---- |

### **Variance Cap**

No two consecutive daily puzzles can differ by more than one difficulty tier, regardless of the weekly schedule. The puzzle generation pipeline enforces this check before finalising the queue. A valid sequence: Easy → Easy-Medium → Medium. An invalid sequence: Easy → Hard (skips a tier — rejected).

## **Pillar 2: Weekly Challenge**

* One harder puzzle released every Monday, runs until Sunday midnight

* Global leaderboard — ranked by composite score (see Section 11). Lower score \= better rank.

* Leaderboard shows rank (e.g. \#142 of 8,400), friend ranks highlighted

* Weekly puzzles archived — playable after the week ends (no leaderboard score)

## **Pillar 3: Level Mode — Endless Progression**

Level Mode is not a finite pack system. It is an infinite progression: levels go from 1 to infinity, with difficulty scaling continuously as the player advances. Packs are a UI grouping layer only — they do not gate content beyond their unlock threshold. Once unlocked, the player progresses through levels in a single unbroken sequence.

* Levels numbered 1 → ∞ in a single continuous sequence

* Difficulty increases smoothly — not in hard jumps at pack boundaries

* UI groups levels into named packs (Beginner, Easy, Medium, Hard, Expert, Beyond) for navigation and orientation

* Beyond Expert: procedurally generated levels continue indefinitely, graded by solver step count

* 3-star rating per level based on hints used and mistakes — NOT time

* Levels unlock sequentially — 1 star minimum to unlock the next level

* Packs unlock by total stars earned — see thresholds below

### **Difficulty Scaling Rules**

| Range | Specification |
| :---- | :---- |
| **Levels 1–20 (Beginner)** | 4×4 and 5×5 grids. Number clues only. No shape clues. All patches have explicit area. Solver always finds the solution in ≤3 forced steps. |
| **Levels 21–40 (Easy)** | 5×5 and 6×6 grids. Introduces number \+ shape combos. At least 60% of patches have both clue types. |
| **Levels 41–60 (Medium)** | 6×6 and 7×7 grids. Mix of number-only, shape-only, and combined clues per density rules (Section 14). |
| **Levels 61–80 (Hard)** | 7×7 and 8×8 grids. More shape-only clues. Solver requires branching deduction — fewer forced steps. |
| **Levels 81–100 (Expert)** | 8×8 and 9×9 grids. 'Any' shape clues permitted. Minimum 10% anchor clues to prevent underconstrained boards. |
| **Levels 101+ (Beyond)** | 9×9 to 12×12 grids. Procedurally generated. Difficulty scored by solver step count, graded to maintain smooth escalation with no ceiling. |

| *Difficulty must not spike at pack boundaries. The transition from level 20 (end of Beginner) to level 21 (start of Easy) should feel like one natural step, not a gear change. The generator enforces a variance cap between consecutive levels — no level can be more than one solver-tier harder than the previous.* |
| :---- |

### **Star Unlock Thresholds**

| Pack | Unlock Condition |
| :---- | :---- |
| **Beginner (20 levels)** | Unlocked from start — max 60 stars available |
| **Easy (20 levels)** | Unlock at 25 total stars (\~1 star average on Beginner) |
| **Medium (20 levels)** | Unlock at 55 total stars — achievable without replaying (Beginner 60 max \+ Easy 60 max \= 120 total) |
| **Hard (20 levels)** | Unlock at 100 total stars |
| **Expert (20 levels)** | Unlock at 160 total stars |

| *Star math check: Previous thresholds (30/70/120/180) set Medium at 70 stars, but Beginner \+ Easy combined max is only 120 stars — leaving zero room for imperfect play before hitting a wall. Revised thresholds are achievable with roughly 1–2 star average per level without requiring any replays. Replaying for 3 stars is rewarded by faster unlocks, not gated progression.* |
| :---- |

### **Star Rating Logic**

| Rating | Condition |
| :---- | :---- |
| **3 stars** | Solved with no hints and no invalid placements |
| **2 stars** | Used 1 hint OR made placement mistakes |
| **1 star** | Used multiple hints or many mistakes — still counts as complete |
| **0 stars** | Not possible — 1 star minimum is always awarded on solve |

| *Stars reward clean, logical solving — not speed. This keeps the experience meditative rather than stressful. Time is recorded for personal reference only.* |
| :---- |

## **Replay System**

Any completed level can be replayed at any time — no cost, no limit. Only the best score is ever saved, so replaying can only improve stars, never lower them. Total star count and pack unlock thresholds update automatically when a star upgrade occurs.

### **Transform-on-Replay**

To prevent players from muscle-memorising drag directions from a previous attempt, the puzzle is spatially transformed on each replay. The underlying logic and difficulty are identical — only the orientation changes.

| Attempt | Transform |
| :---- | :---- |
| **First attempt** | Original orientation |
| **Replay 1** | Mirrored horizontally (left-right flip) |
| **Replay 2** | Mirrored vertically (top-bottom flip) |
| **Replay 3** | Rotated 90° (square grids only) |
| **Replay 4+** | Cycles through transforms randomly |

| *RESOLVED ISSUE — Transform \+ Shape Clue Remapping: When a puzzle containing 'tall' or 'wide' shape clues is rotated 90°, those shape constraints flip (tall becomes wide and vice versa). The transform engine MUST remap clue orientations accordingly. Non-square grids are excluded from rotation transforms — horizontal and vertical mirrors only. This prevents a silent logic bug.* |
| :---- |

# **05 · Hint System**

## **How Hints Work**

A hint highlights the next best patch to work on — it does not solve the patch for you. It points the player toward a constrained clue cell and dims all other cells briefly, giving a nudge without removing the deductive satisfaction.

## **Hint Limits**

| Tier | Hint Allowance |
| :---- | :---- |
| **Free tier (daily)** | 2 hints per puzzle per day |
| **Free tier (weekly)** | 1 hint per weekly challenge (penalises leaderboard time by \+30 sec) |
| **Free tier (levels)** | 3 hints per level |
| **Pro tier** | 5 hints per puzzle across all modes |
| **IAP hint pack** | 10 extra hints — consumable, stacks with daily limit |

## **Hint Replenishment**

* Daily hints reset at midnight with the new puzzle

* Level hints reset when the level is restarted

* Hints do not carry over across puzzles

| *Monetization clarity: Pro tier gives 5 hints/puzzle (vs 2 for free). IAP Hint Packs add 10 extra hints on top of the daily limit — they stack, not replace. These are distinct value propositions and must be clearly communicated in-app.* |
| :---- |

# **06 · Onboarding & Tutorial Flow**

## **Design Principle**

No text walls. The tutorial is an interactive 3×3 micro-puzzle that teaches one concept at a time. Completable in under 60 seconds. Skippable after step 2 for returning puzzle players.

## **Tutorial Flow — 4 Steps**

| Step | Description |
| :---- | :---- |
| **Step 1 — Draw a patch** | A single clue is highlighted. Arrows animate showing the drag gesture. Player draws their first rectangle. Success feedback plays. |
| **Step 2 — Area clue** | A number clue (e.g. 4\) appears. Player must draw a rectangle covering exactly 4 cells. Wrong size \= gentle red shake \+ retry. |
| **Step 3 — Shape clue** | A 'wide' shape clue appears. Player must draw a wider-than-tall rectangle. Tooltip explains tall / wide / square icons. |
| **Step 4 — Fill the board** | Remaining cells shown. Player completes the micro-puzzle. Win animation plays. Daily puzzle prompt shown immediately. |

## **First-Time Experience Rules**

* Tutorial triggers only on first app launch

* Tutorial progress saved — resumable if app is closed mid-flow

* After tutorial, daily puzzle is shown immediately — no extra navigation

* Hint button pulses on first use of a real puzzle to surface discoverability

# **07 · Controls & Player Interaction**

## **Mobile (Primary Platform)**

* Touch and drag to draw rectangle

* Lift finger to place or reject

* Tap a placed patch to remove it

* Undo button in top bar

## **Desktop / Tablet**

* Click and drag to draw a rectangle over cells

* Release to place — valid fills with patch color, invalid flashes red and rejects

* Tap a placed patch to remove it

* Undo button removes last placed patch

## **Validation Feedback**

| Interaction | Response |
| :---- | :---- |
| **Valid patch** | Fills with patch color immediately. Clue cell gets a check indicator. |
| **Wrong area** | Red flash, gentle shake, rectangle disappears. No penalty — retry freely. |
| **Wrong shape** | Same as wrong area — red flash and reject. |
| **Board complete** | Win animation triggers. Share card appears. Streak updates. |

Minimum touch target: 44×44pt on all interactive elements (WCAG AA compliant).

# **08 · Sound Design**

Audio should feel textile and tactile — soft fabric sounds, gentle stitching, warm tones. Nothing jarring. The soundscape reinforces the quilt metaphor of the game.

| Event | Sound Description |
| :---- | :---- |
| **Patch placement (valid)** | Soft fabric thud — like placing a cloth patch on a surface |
| **Patch rejection (invalid)** | Quiet muted tone — not alarming, just a gentle 'no' |
| **Patch removal / undo** | Soft reverse swoosh |
| **Board solve** | Warm ascending chime sequence — 3–4 notes, not a full fanfare |
| **Streak milestone** | Slightly richer chime variant for 7-day, 30-day streaks |
| **Hint used** | Subtle 'ping' — distinct from placement sounds |
| **Level pack unlocked** | Single warm bell tone |
| **Weekly leaderboard rank update** | Soft ascending two-note tone |

## **Audio Controls**

* Sound on/off toggle in settings

* Haptic feedback toggle separately (placement, rejection, solve)

* Sound OFF by default on first launch — player opts in

## **Haptic Feedback Specification**

Haptics are handled via the device's native vibration API. Three distinct patterns are used — do not substitute one for another.

| Event | Haptic Pattern |
| :---- | :---- |
| **Valid patch placement** | Short single tap — 30ms, light intensity |
| **Invalid patch rejection** | Double pulse — 40ms on, 30ms off, 40ms on — medium intensity |
| **Board solve (win)** | Long single vibration — 120ms, medium-high intensity |
| **Hint used** | Short single tap — 20ms, light intensity (same as placement but shorter) |
| **Streak milestone (7+)** | Triple pulse — 30ms on, 20ms off, repeating × 3, light intensity |

| *Haptics must be suppressible via the system 'silent' switch on iOS. On Android, respect the system vibration setting. Never fire haptics when the haptic toggle is off — even for the win state.* |
| :---- |

# **09 · Animation Specification**

## **Patch Placement**

* Duration: 120ms ease-out

* Cell background fills from the clue cell outward, not all at once

* Border between patch cells softens — rounded corners appear on patch boundary

## **Patch Rejection**

* Duration: 200ms

* Red overlay flashes on drawn cells, then fades

* Subtle horizontal shake — 3px left-right, 2 cycles

* Rectangle dissolves back to empty grid

## **Win / Solve Animation**

The board stitches together — a wave passes across all patches in sequence (left to right, top to bottom), each patch briefly brightening then settling. Duration: 800ms total. After the wave, a soft glow pulses once across the full grid. Share card slides up from the bottom.

## **Streak Milestones**

* 7-day: small confetti burst from the streak counter

* 30-day: full-screen brief confetti, distinct color palette

* 100-day: golden confetti \+ special badge animation

## **General Rules**

* All animations respect the system 'reduce motion' accessibility setting

* No looping animations in idle state — battery friendly

* Animations run at 60fps minimum on mid-range devices

# **10 · Streak System & Daily Engagement**

## **Streak Mechanics**

| Mechanic | Definition |
| :---- | :---- |
| **Streak increment** | Solving the daily puzzle before midnight local time |
| **Streak break** | Missing a day — resets to 0, no grace period (unless streak freeze used) |
| **Streak freeze (Pro)** | One streak freeze per week — skip one day without breaking |
| **Display** | Shown prominently on home screen and profile |

## **Streak Milestones & Rewards**

| Streak | Reward |
| :---- | :---- |
| **3 days** | Beginner badge |
| **7 days** | One bonus hint unlocked |
| **30 days** | Exclusive patch color theme |
| **100 days** | Gold streak badge \+ profile flair |
| **365 days** | Legendary badge — permanent profile display |

## **Offline Streak Resolution — RESOLVED**

| *Defined rule: If a player solves the daily puzzle while offline, the client timestamps the solve locally. On next internet connection, the client syncs to the server. The server trusts the client timestamp if it falls within the correct UTC calendar day for that puzzle. If the sync reveals the timestamp is a day old (player forgot to sync), the streak is preserved only if the timestamp is valid — no grace period beyond the calendar day. This must be communicated to the player in a one-time tooltip: 'Solve offline? Sync before midnight to secure your streak.'* |
| :---- |

## **Push Notification Strategy**

* Daily reminder at user-set time (default: 8am)

* Streak-at-risk notification: 'Your X-day streak ends in 2 hours'

* Weekly challenge reminder sent Monday morning

* Leaderboard update: 'You moved up to \#89 this week'

* All notifications opt-in — prompted after day 3

## **Ratings Prompt Trigger**

* Prompted after completing 3 consecutive daily puzzles without a miss

* Never prompted mid-puzzle or during win animation

* If dismissed: re-prompt after 30 days

# **11 · Leaderboard System**

## **Weekly Challenge Leaderboard**

| Attribute | Detail |
| :---- | :---- |
| **Scope** | Global leaderboard \+ friends sub-leaderboard |
| **Ranking metric** | Composite score — see formula below. Lower score \= better rank (golf scoring). |
| **Display** | Rank number, username, composite score, solve time, hints used, country flag |
| **Reset** | Every Monday at 00:00 UTC — intentional. Players in UTC+5:30 (IST) see the weekly reset at 5:30am Monday, which is by design. All timing is UTC-anchored for leaderboard fairness. |
| **Archive** | Past weeks browsable — shows your historical rank and score breakdown |
| **Username display** | Anonymous username by default (e.g. 'PatchMaster42'). Real name only shown if player opts in via profile settings. Backend must store display\_name separately from real\_name and default to display\_name. |

## **Composite Scoring Formula**

Pure time scoring rewards speedrunners and punishes careful thinkers — which is most of Patches' audience. The composite formula makes clean, thoughtful solving competitive against fast-but-sloppy play.

| *Score \= Base Time (seconds)  \+  (Hints Used × 45 seconds)  \+  (Invalid Placements × 10 seconds)  −  Efficiency Bonus (up to −30 seconds)Lower score \= better rank.* |
| :---- |

| Component | Definition |
| :---- | :---- |
| **Base time** | Elapsed seconds from puzzle open to valid solve. Pausing stops the clock. |
| **Hint penalty** | \+45 seconds per hint used. Raised from \+30 to make careful play more competitive. |
| **Invalid placement penalty** | \+10 seconds per invalid patch attempt. Small but cumulative — sloppy dragging costs rank. |
| **Efficiency bonus** | Up to −30 seconds. Awarded when the player places all patches in fewer total attempts than the puzzle's par count (set by the generator). Rewards solving clean on the first try per patch. |

### **Scoring Examples**

| Player Profile | Score Calculation |
| :---- | :---- |
| **Fast \+ 2 hints \+ 3 invalids** | 120s \+ 90s \+ 30s − 0s \= 240s final score |
| **Slow \+ 0 hints \+ 0 invalids \+ efficiency bonus** | 180s \+ 0s \+ 0s − 30s \= 150s final score — outranks the faster player |
| **Medium pace \+ 1 hint \+ 0 invalids** | 150s \+ 45s \+ 0s − 15s \= 180s final score |

## **Clean Solves Leaderboard Tab**

A separate tab within the weekly leaderboard shows only players who finished with zero hints and zero invalid placements, ranked by time only. This gives speedrunners and perfectionists their competitive space without those play styles dominating the main composite board.

* Clean Solves tab visible to all players

* A 'Clean' badge appears next to a player's name on the main board if they qualify

* Clean Solves ranking uses raw time only — no formula, no bonuses

## **Friends Leaderboard — RESOLVED**

| *Friends via invite link only at launch. Device contact access (opt-in) is deferred to v2 — on iOS, the permission prompt has high rejection rates and creates friction at a critical onboarding moment. Shareable invite link is lower-friction and sufficient for launch. Contact sync can be added in a later update once the player base is established.* |
| :---- |

## **Profile & Stats**

* Current streak — days in a row

* Longest streak — personal record

* Puzzles solved — total count, daily \+ weekly \+ levels

* Average solve time — daily puzzles only

* Stars earned — total and per pack

* Weekly best rank — highest weekly leaderboard composite score position ever achieved

* Clean solves count — total puzzles completed with zero hints and zero invalids

# **12 · Monetization**

## **Free Tier**

* Daily puzzle — always free, no ads during solve

* Weekly challenge — always free, no ads during solve

* Beginner level pack — always free

* 2 hints per day, 3 per level

* Banner ad on home screen and level select (never during solve)

* Interstitial ad after every 5 level completions

## **Pro Unlock — One-Time Purchase (\~$3.99)**

* Removes all ads permanently

* Unlocks all level packs (Easy through Expert)

* 5 hints per puzzle instead of 2

* 1 streak freeze per week

* Early access to new game modes (Overlap, Hex, Blind) when released

* Exclusive Pro patch color themes

## **In-App Purchases (IAP)**

| IAP Item | Price & Details |
| :---- | :---- |
| **Hint pack (10 hints)** | \~$0.99 — consumable, stacks with daily limit |
| **Extra level pack (single)** | \~$1.49 — alternative to full Pro unlock |
| **Streak freeze (3-pack)** | \~$0.99 — for free tier users only |

## **Ad Placement Rules**

* NEVER during an active puzzle solve

* NEVER immediately after a solve — do not break the win moment

* Banner: home screen, level select, leaderboard only

* Interstitial: between levels, never more than once per 5 completions

| *The solve experience is sacred — ads must never interrupt it. Players who are mid-puzzle are in a flow state. Breaking it creates uninstalls, not revenue.* |
| :---- |

# **13 · In-App Game Mode Variants (Future Roadmap)**

Rather than separate apps, variants unlock progressively inside Patches as players build stars. This keeps reviews consolidated, retention in one place, and gives long-term players a destination.

| Mode | Unlock & Description |
| :---- | :---- |
| **Patches: Overlap** | Unlock at 50 stars — patches can share one edge cell. Same clue system, new constraint. |
| **Patches: Hex** | Unlock at 120 stars — hexagonal grid. Completely different spatial logic. |
| **Patches: Blind** | Unlock at 200 stars — area numbers only, no shape clues. Harder Shikaku on larger grids. |
| **More coming soon** | Teaser card visible in Modes tab once Blind unlocks. |

## **Mode Tab Behavior**

* Modes tab hidden until player earns 30 stars — avoids overwhelming new players

* Each mode has its own 10–15 level starter pack

* Modes do not have a daily puzzle on launch — added if player base justifies it

* Pro unlock grants early access to each mode on launch day

# **14 · Puzzle Generation & Validation**

## **Generation Pipeline**

| Step | Description |
| :---- | :---- |
| **Step 1 — Partition** | Randomly divide the grid into valid non-overlapping rectangles |
| **Step 2 — Assign clues** | Place a numbered and/or shaped clue inside each rectangle |
| **Step 3 — Validate** | Run backtracking solver — confirm exactly one solution exists |
| **Step 4 — Grade** | Score by solver step count and assign difficulty tier |
| **Step 5 — Review** | Human editorial review for daily puzzles, weekly challenges, and levels 1–100. For Level 101+ (Beyond Expert), automated quality scoring only — editorial review does not scale to infinite generation. Quality gate: solver step count within target band, no degenerate shapes (e.g. 1×N strips exceeding 80% of grid width), variance cap vs previous level satisfied. |

## **Key Solver Heuristics**

* Prime number rule — clues of 2, 3, 5, 7 have very few valid placements; resolve first

* Corner/edge forcing — boundary cells have fewer expansion directions; process early

* Forced cells — if a cell can only belong to one clue's valid rectangle, placement is guaranteed

* Island prevention — never leave a group of cells too small for any remaining clue

| *The solver runs offline during generation — it is never shipped to the client. Solution validation on the client side is done by a lightweight local solver run at solve-time, comparing the player's final board state against recomputed valid solutions. The authoritative solution is never transmitted to prevent trivial cheating.* |
| :---- |

## **Clue Density Rules — RESOLVED**

Clue density must be specced before puzzle generation begins — it directly affects difficulty calibration and the solver's branching factor. Minimum guardrails per difficulty tier:

| Difficulty | Clue Density Rule |
| :---- | :---- |
| **Beginner** | 100% number clues. No shape-only clues. All patches have explicit area. Shape clues introduced only in Step 3 of the tutorial. |
| **Easy** | At least 60% of patches carry both number \+ shape. Remaining 40% may be number-only. No shape-only patches. |
| **Medium** | At least 40% both, up to 30% number-only, up to 30% shape-only. |
| **Hard** | At least 20% both, up to 40% number-only, up to 40% shape-only. 'Any' shape not used. |
| **Expert** | Free distribution. 'Any' shape clues permitted. At least 10% of patches must have both number \+ shape as anchors — ensures puzzle is not completely underconstrained. |

| *These are minimum rules for the generator — not targets. The solver validates uniqueness regardless. These guardrails prevent pathological outputs (e.g. a Beginner puzzle with shape-only clues, or an Expert puzzle with zero anchors).* |
| :---- |

# **15 · Data Model — Puzzle JSON**

Each puzzle is a JSON object. The client receives clues only. The solution is never sent to the client — validation happens via a client-side solver run at solve-time.

| *{ "id": 49, "date": "2026-05-15", "grid": { "rows": 5, "cols": 5 }, "clues": \[ { "row": 0, "col": 0, "area": 5, "shape": "tall" }, { "row": 0, "col": 2, "area": 3, "shape": "wide" }, { "row": 1, "col": 2, "area": 6, "shape": "any" }, { "row": 2, "col": 3, "area": 4, "shape": "tall" }, { "row": 3, "col": 0, "area": 2, "shape": "wide" }, { "row": 3, "col": 4, "area": 1, "shape": "square" } \], "difficulty": "easy" }* |
| :---- |

# **16 · Technical Architecture**

## **Resolved: React Native (not Godot)**

| *The v1 GDD specifies React Native. The v2 workflow doc specified Godot 4\. After review, React Native is the correct choice for this project: shared iOS \+ Android codebase, Canvas API is sufficient for a 2D puzzle grid, and no game-engine overhead is needed. Godot adds complexity (mobile export, GDNative bindings) that is not justified for a grid puzzle. This document is authoritative — use React Native.* |
| :---- |

| Layer | Technology |
| :---- | :---- |
| **Frontend** | React Native — shared iOS \+ Android codebase |
| **Grid rendering** | Canvas API — sufficient performance for puzzle grids up to 10×10 |
| **State management** | Zustand — game state, streak, hints, stars |
| **Local persistence** | AsyncStorage — streak, stars, in-progress puzzles |
| **Backend** | Supabase — puzzle delivery, leaderboard, weekly rankings, user accounts |
| **Puzzle engine** | Python / Node.js generator \+ backtracking solver — offline, never shipped to client |
| **Daily scheduler** | Server function serving today's puzzle ID keyed to UTC date |
| **Push notifications** | Firebase Cloud Messaging (Android) \+ APNs (iOS) |
| **Analytics** | Firebase Analytics — event-based |
| **Ads** | Google AdMob — banner \+ interstitial |
| **IAP** | RevenueCat — wraps Google Play Billing \+ StoreKit 2 (iOS) |
| **Offline mode** | Level packs fully cached locally — playable without internet |
| **Version control** | GitHub |
| **Design tool** | Figma |

## **Cloud Save — Phase 2 Scope**

| *Neither v1 nor v2 addressed what happens when a user reinstalls or switches phones. AsyncStorage is local-only — a reinstall wipes streak and star progress. Cloud save (Supabase user accounts \+ progress sync) is mandatory for retention but is deferred to Phase 2\. At launch, prompt users to create an account after completing 5 levels, framing it as 'save your progress across devices.'* |
| :---- |

## **Account Creation Skip Behavior**

When the account creation prompt appears after 5 levels, players can dismiss it. The defined behavior on skip:

* Progress stays local (AsyncStorage only) — no data is lost

* A second prompt fires after 15 levels — softer copy: 'Still playing without an account? Your progress is only saved on this device.'

* Third and final prompt after first daily streak of 3+ days — 'Protect your streak. Link an account.'

* After the third dismiss, no further prompts — a small persistent icon in the profile tab indicates unlinked state

* Account can be created at any time from Settings → Account

# **17 · Accessibility**

* Colorblind mode — patches use pattern fills (hatching, dots, stripes) in addition to color

* All interactive elements meet WCAG AA contrast ratio (4.5:1 minimum)

* Screen reader support — clue cells announce 'Area 5, tall shape' when focused

* Reduce motion — all animations respect system accessibility setting

* Minimum tap target: 44×44pt on all interactive elements

* Font size scales with system dynamic type setting

# **18 · Localization**

Shape labels (tall, wide, square) must be icon-primary with text secondary. The icon carries the meaning — the text is a label only. This means localization of shape names does not break the core UI.

| Priority | Languages |
| :---- | :---- |
| **Priority 1** | English, Hindi, Spanish, Portuguese (Brazil) |
| **Priority 2** | French, German, Japanese, Korean |
| **Priority 3** | Arabic (RTL support required), Indonesian, Turkish |

## **RTL Considerations**

* Arabic and Hebrew require full RTL layout mirroring

* Grid itself does not mirror — only UI chrome (buttons, labels, navigation)

* Puzzle numbering direction stays left-to-right regardless of locale

# **19 · Success Metrics & Analytics**

## **KPIs**

| KPI | Target |
| :---- | :---- |
| **D1 retention** | \> 40% — players who return the day after install |
| **D7 retention** | \> 20% |
| **DAU/MAU ratio** | \> 25% |
| **Average session length** | \< 5 minutes — in and out, not a time sink |
| **Solve rate (Beginner)** | \> 85% |
| **Pro conversion** | \> 5% of DAU within 14 days |
| **Streak 7+ day rate** | \> 15% of active players |
| **Crash rate** | \< 1% |
| **App store rating** | \> 4.5 stars |

## **Key Analytics Events**

* app\_open, tutorial\_start, tutorial\_complete, tutorial\_skip

* puzzle\_start, patch\_placed, patch\_invalid, patch\_removed

* hint\_used, puzzle\_solved, puzzle\_abandoned

* share\_clicked, streak\_extended, streak\_broken, streak\_freeze\_used

* level\_start, level\_complete, level\_star\_earned, pack\_unlocked

* weekly\_start, weekly\_solved, leaderboard\_viewed

* pro\_purchase\_started, pro\_purchase\_complete, iap\_purchase

* mode\_unlocked, mode\_started (Overlap, Hex, Blind)

# **20 · Development Roadmap**

## **Phase 1 — MVP (Month 1–2)**

* Core grid system and touch controls

* Puzzle validation engine (area \+ shape checking, overlap detection)

* Local level data — Beginner pack (20 levels)

* Save system (AsyncStorage)

* Tutorial flow (4-step micro-puzzle)

* Basic UI — game screen, win screen, settings

## **Phase 2 — Online (Month 3\)**

* Supabase backend — daily puzzle delivery, leaderboard, user accounts

* Daily puzzle system with timezone-safe scheduling and offline caching

* Weekly challenge \+ leaderboard

* Cloud save (link to Google/Apple account)

* Push notifications (Firebase \+ APNs)

| *Month 3 in the original v2 doc tried to combine daily challenge \+ backend \+ polish in one month. This is unrealistic. Online backend for daily puzzles with timezone safety, streak sync, and leaderboard is a full month of work on its own. Phase 2 is dedicated to online systems only.* |
| :---- |

## **Phase 3 — Monetization (Month 4\)**

* Google AdMob integration — banner \+ interstitial

* RevenueCat Pro unlock ($3.99) \+ IAP items

* Firebase Analytics — full event instrumentation

* Easy through Expert level packs

## **Phase 4 — Polish & Launch (Month 5\)**

* Animation polish — patch placement wave, win sequence, streak milestones

* Sound design integration

* Accessibility — colorblind mode, reduce motion, screen reader

* Localization — Priority 1 languages

* TestFlight \+ Google Internal Testing

* App store submission — screenshots, description, privacy policy

# **21 · App Store Requirements**

## **Google Play**

* Privacy policy URL

* 64-bit build

* Signed AAB (Android App Bundle)

* Screenshots (phone \+ tablet)

* Store description \+ feature graphic

* $25 one-time developer registration

## **Apple App Store**

* Apple Developer account ($99/year)

* Xcode build \+ signing

* Privacy policy URL

* Restore purchases button (mandatory)

* Proper permission descriptions (notifications)

* TestFlight beta before submission

# **22 · How to Play — In-App Reference**

This section defines the content for the in-app 'How to Play' screen, accessible from Settings and from a '?' button on the puzzle screen. It is a static reference — not interactive. The tutorial (Section 06\) teaches by doing; this section is for players who want to re-read the rules.

| *Design note: How to Play is icon-first. Every rule is paired with a small illustration or icon. Players scanning quickly should understand the rule from the visual alone.* |
| :---- |

## **The Goal**

Fill the entire grid with rectangular patches. Every cell must be covered. Patches cannot overlap. Each patch contains exactly one clue.

## **Clue Types — Quick Reference**

| Clue | What It Means |
| :---- | :---- |
| **Number clue  (e.g. 6\)** | Your patch must cover exactly 6 cells. It can be any shape — 1×6, 2×3, 3×2, 6×1 — as long as the area equals the number. |
| **Square clue  ( ☐ )** | Your patch must be a square. Width equals height. e.g. 2×2, 3×3, 4×4. |
| **Wide clue  ( ▬ )** | Your patch must be wider than it is tall. e.g. 1×4, 2×5. Never taller than wide. |
| **Tall clue  ( ▮ )** | Your patch must be taller than it is wide. e.g. 4×1, 5×2. Never wider than tall. |
| **Number \+ Shape** | Both rules apply. e.g. '6 \+ wide' means exactly 6 cells AND wider than tall — only 1×6 or 2×3. |
| **Any shape  ( ✦ )** | Expert only. No orientation constraint — any rectangle works as long as area matches the number. |

## **How to Draw a Patch**

| Step | Action |
| :---- | :---- |
| **1\. Find a clue cell** | Look for a cell with a number, shape icon, or both. That clue anchors the patch. |
| **2\. Touch and drag** | Press and drag to draw a rectangle. The patch must include the clue cell. |
| **3\. Release to place** | Lift your finger. Valid patch fills with color. Invalid patch flashes red and disappears — no penalty. |
| **4\. Remove a patch** | Tap any placed patch to remove it and try again. |
| **5\. Undo** | Tap the undo button in the top bar to remove the last placed patch. |

## **Solving Strategy — Tips**

* Start with the most constrained clues — a number \+ shape combo (e.g. '4 \+ square') has very few valid placements. Solve these first.

* Small primes (2, 3, 5, 7\) have fewer valid rectangle shapes than composite numbers. Use them as anchors.

* Corner and edge cells can only extend in limited directions — corner clues are almost always forced.

* If a group of empty cells is too small for any remaining clue, you have made a mistake — backtrack.

* Think about what cannot be true. If a 'wide' clue is in a narrow column, the patch must extend horizontally. Use that to constrain neighbouring clues.

## **Stars & Scoring**

| Rating | How to Earn It |
| :---- | :---- |
| **3 stars ★★★** | No hints used and no invalid placements. Pure deduction. |
| **2 stars ★★☆** | Used one hint, or made one or more invalid placements. |
| **1 star ★☆☆** | Multiple hints or many mistakes. Still awarded — you finished. |
| **Time** | Recorded for personal reference only. Stars are never based on speed. |

## **Daily Puzzle & Streak**

* One new puzzle every day. Solve it before midnight to keep your streak alive.

* Solved offline? Your solve is timestamped locally — sync before midnight to secure your streak.

* Streaks reset to zero on a missed day. Pro users get one streak freeze per week.

* Solved the daily? Share your result as an emoji grid — no spoilers included.

## **Weekly Challenge**

* A harder puzzle drops every Monday. You have the full week to solve it.

* Your score goes on the global leaderboard. Lower score \= better rank.

* Score \= your solve time \+ hint penalties \+ invalid placement penalties − efficiency bonus. Careful, clean solving can outrank faster but sloppier players.

* After the week ends, the puzzle moves to the archive — still playable, not scored.

## **Hints**

* The hint highlights the next best patch to work on — it never solves it for you.

* Free players: 2 hints per daily puzzle, 3 hints per level.

* Using a hint costs a star — a 3-star solve is impossible once any hint is used.

## **Frequently Asked Questions**

| Question | Answer |
| :---- | :---- |
| **Does my patch have to start on the clue cell?** | No. The patch just needs to include the clue cell somewhere inside it. Start drawing from any cell. |
| **Can a patch be a single cell?** | Yes — a '1' clue is a 1×1 patch, which is also a valid square. |
| **Can I replay a level?** | Yes, anytime. Only your best score is saved — replaying can only improve your stars, never lower them. |
| **Why does the puzzle look different on replay?** | The board is mirrored or rotated to keep it fresh. The logic is identical, just oriented differently. |
| **What does 'Any shape' mean?** | The patch can be any valid rectangle — tall, wide, or square. Only the area number matters. Expert difficulty only. |
| **What if I'm stuck?** | Try other clues first — surrounding placements often force the answer. Or use a hint for a nudge. |

# **23 · Franchise Roadmap**

Patches v1 is the foundation. The in-app variant system (Section 13\) is the first expansion layer. Long-term, if individual modes achieve significant standalone demand, they can be extracted as separate apps — following the Flow Free franchise model.

| Product | Strategy |
| :---- | :---- |
| **Patches (this document)** | Base game — daily, weekly, levels |
| **Patches: Overlap (future)** | In-app first, standalone if demand warrants |
| **Patches: Hex (future)** | In-app first — hexagonal grid |
| **Patches: Blind (future)** | In-app first — harder Shikaku variant |

| *Ship Patches v1 clean and well-reviewed first. A 4.5+ star base app is the launchpad for everything else. Variants only make sense after the core is loved.* |
| :---- |

# **Appendix · Resolved Conflicts & Open Issues**

## **Conflicts Resolved in This Document**

| Issue | Resolution |
| :---- | :---- |
| **Engine choice** | React Native selected over Godot 4\. See Section 16\. |
| **'Any' shape scope** | Restricted to Expert difficulty only. See Section 03\. |
| **Star rating metric** | Stars based on hints \+ mistakes, never time. See Section 04\. |
| **Pro tier price** | \~$3.99 one-time. See Section 12\. |
| **Transform \+ shape clue bug** | Clue orientations must remap on 90° rotation. See Section 04\. |
| **Offline streak resolution** | Client timestamp trusted; sync before midnight rule. See Section 10\. |
| **Friends leaderboard** | Invite link only at launch; contact sync deferred to v2. See Section 11\. |
| **Cloud save** | Deferred to Phase 2; prompt after 5 levels. See Section 16\. |
| **Timeline realism** | Month 3 split: online systems only. Monetization moved to Month 4\. See Section 20\. |

## **Additional Resolved in v2.2**

| Item | Resolution |
| :---- | :---- |
| **Daily difficulty curve** | Fixed weekly schedule (Mon Easy → Sun Medium) with rationale per day. Sunday locked to Medium — weekly challenge resets Monday. Section 04\. |
| **Daily variance cap** | No two consecutive days can differ by more than one difficulty tier. Pipeline enforces before queuing. Section 04\. |
| **Level mode is infinite** | Levels 1→∞, not a finite pack system. Packs are UI grouping only. Beyond Expert: procedurally generated. Section 04\. |
| **Grid sizes per difficulty** | Fully specced per level range: Beginner 4×4–5×5 through Expert 8×8–9×9 and Beyond up to 12×12. Section 04\. |
| **Level boundary smoothness** | Variance cap applies between consecutive levels — no difficulty spike at pack transitions. Section 04\. |
| **Leaderboard formula** | Composite score: Base Time \+ (Hints × 45s) \+ (Invalids × 10s) − Efficiency Bonus (up to −30s). Golf scoring. Section 11\. |
| **Clean Solves tab** | Separate leaderboard tab for zero-hint, zero-invalid players ranked by time only. Section 11\. |

## **Open Items for Next Review**

* Spec the emoji share card format — emoji set, grid layout, spoiler handling

* Define sound design file formats and compression targets for mobile (OGG vs AAC, max file size per clip)

* Spec the patch color palette — how many colors, cycling rules on larger grids, colorblind alternates

* Define the Settings screen canonical item order — currently scattered across sections

