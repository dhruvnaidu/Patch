
Home Screen
Design the puzzle gameplay screen for a mobile game called Patches.
Top bar: back arrow + "Undo" text left, timer center (large digits, puzzle label below
e.g. "Daily · Friday"), question mark icon button right.
Below top bar: small muted label "Med-Hard · 6×6".

Center: 6x6 interactive puzzle grid. 2px gaps between cells. Each cell 
has subtle rounded corners.
Cell states:
- Empty: light grey background, faint border
- Placed patch: colored fill (sage, peach, sky, lavender, wheat) — 
  patches share a color across all their cells
- Clue cell: shows number, shape icon (▬ wide, ▮ tall, ☐ square), or both, 
  centered in the cell in the patch color
- Active drag selection: semi-transparent sage overlay with dashed sage border
- Invalid placement: red overlay flash

Bottom HUD: undo button left (icon + label), center status text 
("drawing patch / 3 cells selected" in sage), hint button right.
Hint button: sage tinted background, bulb icon, remaining hint count badge 
in filled sage circle top-right corner.
375x812px. Grid is the hero. No distractions.


Win Overlay
Design the win/solve overlay for a mobile puzzle game called Patches.
Background: completed puzzle grid fully filled with patch colors, 
dimmed behind the overlay.
Bottom sheet overlay card (white, 20px top radius, slides up):
- "Solved!" heading centered in sage green
- 3-star rating row centered (gold stars #E9A825)
- Stats row: Time / Hints / Mistakes — value above, small muted label below
- Streak update line: flame icon + "48 day streak!" in terracotta
- Spoiler-free emoji share grid: 3 rows × 6 cols of small colored squares 
  matching the patch layout, no numbers or symbols visible
- "Share your result" label above the grid in muted text
- Two buttons row: "Share" (outlined secondary) left, "Next level" 
  (filled sage primary) right — both pill-shaped
375x812px.

Pause Screen
Design the pause overlay for a mobile puzzle game called Patches.
Background: puzzle grid visible but blurred (1.5px blur) — 
grid is obscured to prevent studying the board while paused.
Dark semi-transparent overlay (#1A2E29 at 60% opacity) over the grid.
Center modal card (white, 16px radius):
- "Paused" heading
- Muted line: "Timer stopped · 1:47"
- Three stacked pill buttons:
  1. "Resume" — filled sage green primary
  2. "back to meniu" — secondary with x mark icon
  3. "Restart level" — soft red warning (#FCEBEB background, dark red text)
375x812px.

Leaderboard Screen
Design the leaderboard screen for a mobile puzzle game called Patches.
Top bar: "Leaderboard" heading left, week badge right 
("Week 23 · 3 days left" in terracotta pill).
Four tabs below: Global / Friends / Clean / Archive — 
underline indicator, active tab in sage green.

Global tab content:
Leaderboard rows, each showing: rank number, country flag, username, 
composite score (bold). Row background alternates white/light grey.
Top 3 rows: left border accent — gold #E9A825 / silver #9BA0A8 / bronze #C9783A.
Current player row: sage tinted background #E8F2EF, sage border.

Sticky footer bar at bottom of list (above nav):
"Your rank" label left in sage, rank number right bold,
score breakdown below in small muted text 
(e.g. "212s · 0 hints · 0 mistakes").

Bottom nav: Home / Ranks (active) / Modes / Profile.
375x812px.

Profile Screen
Design the profile screen for a mobile puzzle game called Patches.
Top: avatar circle (initials, sage green bg), username bold, join date muted.
Pro badge top right ("Pro" label in sage green pill).

Streak card: terracotta tinted background #FDF0E8, full width.
Left: "Current streak" label, large streak number with flame emoji, 
longest streak below muted.
Right: streak freeze count with snowflake icon in blue.

Weekly rank sparkline card: light grey background, "Weekly rank history" label,
8-bar horizontal bar chart showing rank improvement over 8 weeks.
Bars in muted sage, best/current week bar in full sage green.
Week labels below (W16–W23). Best rank line below chart in sage.

Stats grid 2×3: Solved / Avg time / Stars / Clean solves / Best rank / Level progress.
Each cell: value large bold, label small muted below.
Background: light secondary surface.

Badges row: horizontal strip of circular badge icons.
Earned: sage tinted background with colored icon.
Locked: grey desaturated with dashed border, 40% opacity.
Badge icons: flame (3d/7d), medal (30d), crown (100d), trophy (365d).

Bottom nav: Home / Ranks / Modes / Profile (active).
375x812px.

Modes Screen
Design the game modes screen for a mobile puzzle game called Patches.
Top bar: back arrow, "Modes" heading, empty right.
Subtitle: "Unlocks as you earn stars" centered muted.

Three mode cards stacked:
1. Overlap mode — unlocked. Name + one-line description. 
   Green "Unlocked" badge top right.
2. Hex mode — locked at 120 stars. Name + description. 
   Lock icon + "120★" badge top right. Progress bar below 
   (e.g. 63/120, ~52% filled in sage). Progress fraction label below bar.
3. Blind mode — locked at 200 stars. Same locked treatment. 
   Progress bar (e.g. 63/200, ~32% filled).

Below all cards: teaser card with dashed border, grey background, 
ellipsis icon centered, "More modes coming soon" text, 
"Unlock Blind to reveal" sub-label — both muted grey.

Cards: white background, subtle border, 12px radius.
Locked cards: slightly reduced opacity.
Bottom nav: Home / Ranks / Modes (active) / Profile.
375x812px.

Store Screen
Design the store screen for a mobile puzzle game called Patches.
Top bar: back arrow, "Store" heading.

Pro card: sage tinted background #E8F2EF, sage border, 14px radius.
"Patches Pro" heading, "$3.99 · one-time purchase" in sage below.
Feature list (5 items): checkmark icon + feature text per row.
Features: All level packs / 5 hints per puzzle / 1 streak freeze per week / 
All themes included / Early access to new modes.
"Unlock Pro" pill button in filled sage green full width.

Themes section header. Horizontal scroll row of theme swatches (5 visible).
Each swatch: 40px wide, colored top block (28px), name or "Pro" label below.
Active swatch: sage border. Locked swatches: "Pro" label in terracotta 
on terracotta tinted background.
Theme names and colors: Default (sage), Terra (peach/warm), 
Midnight (dark navy), Cherry (pink), Forest (green).

Consumables section header. Three IAP rows:
Each row: name bold + description muted left, price pill right 
(sage tinted background, sage text).
Items: Hint pack 10 hints $0.99 / Streak freezes 3-pack $0.99 / 
Single level pack $1.49.
375x812px.

Settings Screen
Design the settings screen for a mobile puzzle game called Patches.
Standard grouped list layout. Each group has a small-caps muted section header.
Rows: label left, control right. Top/bottom rows of each group have rounded corners,
middle rows have dividers only. No outer card wrapper — groups sit directly on background.

Groups in this exact order:
1. Notifications: Daily reminder (toggle on) / Streak alert (toggle on) / 
   Weekly challenge (toggle off) / Leaderboard updates (toggle off)
2. Audio & feel: Sound effects (toggle on) / Haptic feedback (toggle on)
3. Accessibility: Colorblind mode (toggle off) / Reduce motion (toggle off)
4. Account: Linked account (value "Google ✓" in sage) / 
   Restore purchases (chevron right)
5. About: Version (value "1.0.0") / Privacy policy (external link icon) / 
   Rate Patches (star icon in gold)

Toggles: on state = sage green track, white knob right. 
Off state = grey track, white knob left.
375x812px.

How to Play Screen
Design the How to Play reference screen for a mobile puzzle game called Patches.
Full screen, scrollable, back button top left. Icon-first layout.
Sage green section dividers between each section.

Section 1 — The goal: two-line description in body text.

Section 2 — Clue types: 2×2 grid of small cards.
Each card: clue name bold, one-line description muted below.
Cards: Number (area = cells), Square ☐ (width = height), 
Wide ▬ (wider than tall), Tall ▮ (taller than wide).
Light grey card background, 7px radius.

Section 3 — How to draw: horizontal 3-step strip.
Each step: numbered circle (sage filled, white number), 
step label below. Background: light grey card.
Steps: 1 Find a clue / 2 Drag to draw / 3 Release to place.

Section 4 — Tips: 3 rows, icon left + tip text right.
Icons: bulb (terracotta), corner arrow (sage), minimize arrows (sage).
Tips: start with combos / corners are forced / small primes are anchors.

Section 5 — Stars: 3 rows showing ★★★ / ★★☆ / ★☆☆ with 
gold filled vs grey empty stars and one-line condition each.

375x812px. Generous whitespace. No card wrapper on outer container.

Tutorial Overlay
Design the tutorial overlay for a mobile puzzle game called Patches.
Background: empty 4×4 puzzle grid, dimmed with dark overlay 
(#1A2E29 at 55% opacity) covering everything.
Spotlight: circular sage outline ring centered upper area, 
highlighting the clue cell (shows "6" inside). 
Faint sage tinted fill inside the ring — everything outside is dimmed.

Tooltip card (white, 14px radius, sage green 3px top border accent):
Positioned below the grid.
- "Step 1 of 4" in small sage green bold text
- Body text: "This is your clue. Draw a rectangle covering exactly 
  6 cells — include this cell inside it."
- Drag gesture hint row: hand/finger icon + "Touch and drag" in sage
- Progress dots row centered: 4 dots, first filled sage, rest grey

Below card: "Skip tutorial" in small muted white text.
375x812px.