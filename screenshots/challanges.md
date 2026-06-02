TASK: Build ChallengesHubScreen, DailyPuzzleScreen, WeeklyPuzzleScreen.

---

CREATE: src/screens/ChallengesHubScreen.tsx

DATA from useGameStore: streakCount, dailyState, weeklyState, settings

DAILY PUZZLE LOGIC:
  getDailySeed(): number
    → deterministic from today's YYYY-MM-DD
    → parseInt(format(today, 'yyyyMMdd'))
  
  getDailyPuzzle(): Puzzle
    → puzzleFromSeed(settings.dailyDifficulty === 'auto' ? 'medium' : settings.dailyDifficulty, getDailySeed())
  
  On mount: if dailyState.date !== today, mark as not completed (new day)

LAYOUT (SafeAreaView, bg #0D0D0D):

1. Header row (padding 14px 18px 0):
   "Challenges" (18px Nunito 600, #F5F3EE)
   Streak chip: flame icon (#D85A30) + bold count + "streak" (#555)

2. Countdown banner (margin 12px 18px 0, bg #141414, border #1E1E1E, border-radius 16):
   Left group: sun icon in purple square + "Daily resets in" + time remaining (format H[h] MM[m])
   Separator (1px vertical)
   Right: "Reward" label + coin icon + "30 coins" (#EF9F27)
   Calculate time remaining until midnight (local time)

3. Daily puzzle card (margin 10px 18px 0, bg #141414, border #1E1E1E, border-radius 18):
   Top row: "Daily puzzle" (12px 600, #F5F3EE) + difficulty badge + done badge (if completed)
   Mini grid preview (actual grid colors, no clue numbers, 20px cells)
   Bottom row:
     NOT done: time/hints stats hidden + "Play daily" button (#534AB7)
     DONE: stat row (clock icon + time, star icon + N stars, bulb icon + hints) + "Replay" button (#1C1A3A bg)
   Tap → navigate to DailyPuzzleScreen

4. Week calendar (padding 12px 18px 0):
   "This week" label (11px, #555)
   7 day dots (Mon–Sun):
     Each: day letter (9px, #444) + 22px square dot
     Done: bg #534AB7, checkmark icon (#EEEDFE)
     Missed: bg #1E1E1E, X icon (#2A2A2A)
     Today+done: bg #534AB7, purple ring border
     Today+not done: bg #1C1A3A, dashed #534AB7 border
     Future: bg #141414, border #1A1A1A
   Calculate from weeklyState or derive from streak data

5. Section divider: "Weekly challenge" (10px uppercase, #444) with line

6. Weekly challenge card (margin 0 18px, bg #141414, border #2A2050, border-radius 18):
   Top row:
     Left: "Week N challenge" (13px 600, #F5F3EE) + "5 puzzles · N days left" (#534AB7, 10px)
     Right: coin badge (#1A1200 bg, #412402 border, coin icon, "200 coins")
   Progress row: "N / 5 done" + progress bar (4px, #1A1A1A → #534AB7) + "N%" right
   5-puzzle tracker row (flex, gap 5px):
     Done: bg #1C1A3A, border #534AB7, checkmark
     Current: bg #534AB7, white number
     Locked: bg #141414, border #1E1E1E, lock icon
   Reward row (#1A1200 bg, border-radius 10, padding 7px 10px):
     Gift icon (#EF9F27) + "Complete all 5 → earn 200 coins" + bonus note
   CTA button: "Play puzzle N" (full width, #534AB7)
   Tap CTA → navigate to WeeklyPuzzleScreen({ puzzleIndex: N })

7. Section divider: "Past weeks"

8. Past weeks list (margin 0 18px, flex column gap 6px):
   Each row (bg #141414, border-radius 12, padding 10px 12px, flex row):
     Icon square (32px): trophy (#5DCAA5 on teal bg) or puzzle (amber on amber bg)
     Body: "Week N" (11px 600, #F5F3EE) + "N/5 · #rank global" (10px, #444)
     Right: coins earned (gold) or "+0 / no reward"
   Show last 4 weeks from weeklyState history

---

CREATE: src/screens/DailyPuzzleScreen.tsx

Thin wrapper around ActivePuzzleScreen logic, with daily-specific UI.

Differences from standard ActivePuzzleScreen:
  - mode: 'daily'
  - Title: "Daily · [Weekday]" / subtitle: "[Month Day]"
  - Coin banner at bottom (always visible)
  - On win: completeDailyPuzzle(stars, time, hints), addCoins(30 + cleanBonus)
  - After win: navigate to WinScreen({ mode: 'daily', ... })

Can reuse ActivePuzzleScreen component with mode='daily' if it fully handles daily mode.
If so, this screen just navigates to ActivePuzzleScreen with the daily puzzle + mode.

---

CREATE: src/screens/WeeklyPuzzleScreen.tsx

Differences from standard ActivePuzzleScreen:
  - mode: 'weekly'
  - Title: "Week N · Puzzle N" / subtitle: difficulty + grid size
  - 5-dot tracker below top bar
  - Score strip: "N pts so far" (calculated from previous weekly puzzles)
  - Hint button shows "-50 pts" penalty label (red) instead of hint count
  - Timer counts up, affects score: score = 1000 - timeSeconds - (hintsUsed * 50)
  - On win: completeWeeklyPuzzle(puzzleIndex, time, hints)
  - No coin banner

WEEKLY PUZZLE GENERATION:
  5 puzzles per week, difficulty increases:
    Puzzle 1: easy, Puzzle 2: easy
    Puzzle 3: medium, Puzzle 4: medium
    Puzzle 5: hard
  Seed: weekNumber * 100 + puzzleIndex
  puzzleFromSeed(difficulty, seed)

---

CONSTRAINTS:
- Daily puzzle must be the same for all users on a given day (deterministic seed)
- Weekly puzzles must reset on Monday (calculate weekNumber from ISO week)
- Countdown timer updates every minute (not every second — saves battery)
- Week calendar derives its state correctly from streak + daily completion history
- Past weeks list shows gracefully when history is empty ("No past weeks yet")