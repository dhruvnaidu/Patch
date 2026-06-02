
Read AGENTS.md before writing any code.
Navigation, HomeScreen, engine, and store are all complete.

TASK: Build ProgressHubScreen and LevelSelectScreen.

DESIGN SYSTEM:
  ProgressHub uses LIGHT theme:
    bg: #F7F2F0
    text primary: #3B1A1A
    text secondary: #8A6A6A
    card bg: #FFFFFF
    border: #EDE8E8
  LevelSelect uses DARK theme (standard)

---

CREATE: src/screens/ProgressHubScreen.tsx

DATA: tierProgress, totalStars, streakCount from useGameStore

LAYOUT (SafeAreaView, bg #F7F2F0):

1. Header (padding 12px 18px 0):
   Left group (flex row, gap 7px):
     3×3 grid icon (26px total):
       9 small squares, each bg #6C3A3A, border-radius 2px, gap 2px
       Build as a View grid, not an image
     "Patches" wordmark (20px Nunito 600, #3B1A1A)
   Right: streak pill
     bg #FFF3E8, border #F5C4B3, border-radius 20
     flame icon (#D85A30) + bold count + "streak" label (#993C1D)

2. Total Stars card (margin 12px 18px 0, bg #fff, border-radius 16, padding 13px 15px, border #EDE8E8):
   "Total Stars" centered (11px, #AAA)
   Row centered: ⭐ emoji (22px) + bold count "45" (24px Nunito 700, #3B1A1A) + "/ 300" (13px, #BBB)
   Progress bar: 6px, bg #F0E8E8, fill #6C3A3A, border-radius 3, width = (totalStars/300)*100%
   Animate bar width on mount with spring

3. Tier cards (flex column, gap 7px, margin 10px 18px 0):

   BEGINNER card (bg #EDE8FC, border-radius 14, padding 12px 13px):
     Left: "Beginner" (13px Nunito 600, #3C2A8A) + "20 Levels" (10px, #7B68CC)
     Right badge (bg #D4CCFA, border-radius 20, padding 4px 9px):
       ⭐ + "45 / 60" (11px Nunito 600, #3C2A8A)
       Chevron right (Ionicons, 11px)
     Tap → navigate to LevelSelectScreen with { difficulty: 'beginner' }

   EASY card (bg #DFF5EE, same layout):
     Title color #0A5C42, subtitle #3B9E75
     Badge bg #B8E8D8, text #0A5C42
     Stars from tierProgress.easy
     Tap → LevelSelectScreen({ difficulty: 'easy' })

   MEDIUM card (locked, bg #F4F4F4, border 1.5px dashed #CCC):
     Row: lock icon (#AAA) + "Medium" (13px Nunito 600, #AAA)
     Subtitle: "Unlocks at 70 stars" (10px, #BBB)
     No badge, no chevron
     Tap → show Toast "Earn 70 stars to unlock Medium"
     Unlock condition: totalStars >= 70

   HARD card (locked, same locked style):
     "Unlocks at 120 stars"
     Unlock condition: totalStars >= 120

4. Light-themed tab bar (colors inverted):
   Active: #6C3A3A
   Inactive: #CCC

---

CREATE: src/screens/LevelSelectScreen.tsx

Route params: { difficulty: Difficulty }

DATA: tierProgress[difficulty] from useGameStore
PUZZLES: import PRESET_PUZZLES filtered by difficulty (or generate on-demand)

LAYOUT (SafeAreaView, bg #0D0D0D):

1. Top bar (padding 10px 18px 4px):
   Back arrow → ProgressHubScreen
   Title column (flex 1):
     Difficulty name (15px Nunito 600, #F5F3EE)
     "20 levels · ⭐ N / 60" (10px, #534AB7)

2. Progress bar section (margin 0 18px 10px):
   Bar: 3px, #1A1A1A bg, #534AB7 fill
   Label row: "N / 20 done" (left, 10px, #444) + "N ★ earned" (right, 10px, #444)

3. Filter pills row (padding 0 18px 10px, flex row gap 5px):
   All · Incomplete · Perfect
   Active: bg #534AB7, text #EEEDFE
   Inactive: border #222, text #555
   Filter the grid below on tap

4. Level grid (4 columns, gap 5px, margin 0 18px):
   Each tile (aspect-ratio 1:1, border-radius 12):
   
   PERFECT (3★): bg #1C1A3A, border #534AB7
     Level number (13px Nunito 600, #AFA9EC)
     "★★★" (9px, #7F77DD)
   
   DONE (1–2★): bg #141414, border #1E1E1E
     Level number (13px, #F5F3EE)
     Stars string in #EF9F27

   CURRENT (next unplayed): bg #141414, border 2px #534AB7
     Level number (#AFA9EC)
     ▶ play icon (#534AB7, 9px)

   LOCKED: opacity 0.3, lock icon
     Only show lock icon, no number

   Tap any unlocked tile:
     Load that puzzle (from PRESET_PUZZLES or generator)
     Navigate to ActivePuzzleScreen({ puzzle, mode: 'level', levelIndex: N })

UNLOCK LOGIC:
  Level 1 always unlocked
  Level N unlocked if level N-1 has been completed (stars > 0)
  All 20 levels in a pack accessible once previous is done

PRESET_PUZZLES:
  If PRESET_PUZZLES doesn't have enough for all 4 tiers × 20 levels,
  generate the remaining ones using generatePuzzle(difficulty, seed=levelIndex)
  and store them (so they're consistent between sessions)

---

CONSTRAINTS:
- ProgressHub must recalculate totalStars reactively when store updates
- Tier unlock state must re-evaluate on every render
- LevelSelect grid must scroll (ScrollView or FlatList)
- Locked tiles must not be tappable (onPress is no-op or shows locked message)
- Correct tab bar active state (Levels tab highlighted)