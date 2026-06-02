You are building "Patches" — a Shikaku-derived mobile puzzle game in React Native (Expo 56, RN 0.85.3).
Read AGENTS.md and the full GDD at Patches_GDD_v2.md before writing any code.
Always read https://docs.expo.dev/versions/v56.0.0/ for exact API usage.

---

STACK
- Expo 56 + Expo Router + React Native 0.85.3
- Zustand 5 (state), AsyncStorage (persistence), Supabase (auth + backend)
- React Native Skia (grid rendering), Reanimated 4 (animations)
- react-native-unistyles 3 (theming), Nunito font (@expo-google-fonts/nunito)
- expo-haptics (feedback), expo-av (sound), expo-linear-gradient
- Firebase (analytics + push), AdMob (ads), RevenueCat (IAP)
- TypeScript strict mode throughout

---

DESIGN SYSTEM (apply consistently to every screen)
Background:       #0D0D0D
Surface:          #141414
Surface raised:   #1A1A1A
Border:           #1E1E1E
Border subtle:    #2A2A2A
Text primary:     #F5F3EE
Text secondary:   #888
Text muted:       #444
Accent purple:    #534AB7
Accent purple dim:#1C1A3A
Accent teal:      #0F6E56
Accent teal dim:  #091912
Accent coral:     #993C1D
Accent amber:     #854F0B
Accent pink:      #993556
Gold:             #EF9F27
Gold dim:         #1A1200
Font:             Nunito (weights 400/600/700)
Border radius:    cells 7px, cards 14–18px, pills 20px
Tab bar:          floating dock, bottom, 5 tabs

Patch colors (5 region colors for puzzle grid):
  Purple:  fill #1C1A3A  border #534AB7  text #AFA9EC
  Teal:    fill #091912  border #0F6E56  text #5DCAA5
  Coral:   fill #1E0D08  border #993C1D  text #F0997B
  Amber:   fill #1A1000  border #854F0B  text #EF9F27
  Pink:    fill #1E0918  border #993556  text #ED93B1
In-progress drag: fill #12112A  border dashed #534AB7

---

NAVIGATION STRUCTURE
Bottom tab bar (5 tabs): Home · Levels · Daily · Shop · You
- Home tab stack:    HomeScreen → (daily puzzle card, streak chip, mode tiles)
- Levels tab stack:  ProgressHubScreen → LevelSelectScreen → ActivePuzzleScreen
- Daily tab stack:   ChallengesHubScreen → DailyPuzzleScreen / WeeklyPuzzleScreen
- Shop tab:          ShopScreen (power-ups, themes, bundles)
- You tab stack:     ProfileScreen → SettingsScreen

Settings is NOT a top-level tab. It lives inside ProfileScreen via a gear icon (top right).
Remove the current 3-tab layout and replace with this 5-tab structure.
Use @expo/vector-icons (Ionicons or MaterialCommunityIcons) — no emoji icons in the tab bar.

---

SCREENS TO BUILD (in priority order)

1. ACTIVE PUZZLE SCREEN (upgrade existing)
   - Grid rendered with React Native Skia
   - Tap-and-drag to draw rectangles
   - Cell shows clue: number (area) or shape icon (▮ tall / ▬ wide / ■ square)
   - Colored patch fills on placed regions (5 patch colors above)
   - In-progress drag shows dashed purple border
   - Top bar: back arrow · puzzle title + difficulty · timer (tabular nums)
   - Thin 2px progress bar below top bar
   - Clue legend row: square / tall / wide pills always visible
   - Action bar: Undo · Hint (count badge) · Restart
   - Coin incentive banner: "Solve clean → earn 30 coins" with live hint counter
   - On win: navigate to WinScreen

2. WIN SCREEN
   - Puzzle icon in purple ring
   - "Solved" heading + puzzle subtitle
   - 3 star rating (time + hints formula)
   - Stats row: time · hints · mistakes
   - Streak continuation banner (teal)
   - Emoji share grid (5×grid_size, color-coded by patch, no spoilers)
   - Share button + Play levels CTA

3. PROGRESS HUB SCREEN
   - Light theme (#F7F2F0 background, maroon #3B1A1A text)
   - Header: 3×3 grid icon + "Patches" wordmark + streak pill (flame + count)
   - Total Stars card: gold star + "45 / 300" + maroon progress bar
   - 4 tier cards:
       Beginner (purple #EDE8FC): bold title, "20 Levels", star badge ⭐ 45/60, chevron
       Easy (teal #DFF5EE): bold title, "20 Levels", star badge ⭐ 0/60, chevron
       Medium (locked): dashed border, grey, padlock icon, "Unlocks at 70 stars"
       Hard (locked): same style, "Unlocks at 120 stars"
   - Tap a tier → navigate to LevelSelectScreen for that tier

4. LEVEL SELECT SCREEN
   - Dark theme
   - Back arrow + tier name + star progress subtitle
   - Progress bar: X/20 done · stars earned
   - Filter pills: All · Incomplete · Perfect
   - 4-column grid of level tiles (aspect-ratio 1:1, border-radius 12)
       Perfect (3★): purple fill #1C1A3A, purple border
       Done: amber stars shown
       Current: purple border ring
       Locked: 30% opacity, lock icon
   - Tap tile → ActivePuzzleScreen for that level

5. CHALLENGES HUB SCREEN
   - Dark theme
   - Header: "Challenges" + streak chip
   - Countdown banner: daily reset timer + coin reward
   - Daily puzzle card: mini grid preview, difficulty badge, done/not-done state, replay button
   - 7-day week calendar: Mon–Sun dots (done=purple, missed=dark, today=purple ring)
   - Weekly challenge card:
       Week number, puzzle count, days remaining, coin reward badge
       Progress bar + 5-puzzle dot tracker (done/current/locked)
       Coin reward + bonus info
       CTA button: "Play puzzle N"
   - Past weeks list: icon + name + result + coins earned

6. DAILY PUZZLE SCREEN
   - Same as ActivePuzzleScreen but:
       Title shows "Daily · [Day] [Date]"
       Coin incentive banner at bottom
       No leaderboard scoring

7. WEEKLY PUZZLE SCREEN
   - Same as ActivePuzzleScreen but:
       Title shows "Week N · Puzzle N"
       5-dot progress indicator below top bar (done/current/upcoming)
       Live score strip: "482 pts so far"
       Hint button shows "-50 pts" penalty in red instead of hint count

8. SHOP SCREEN
   - Header: "Shop" + coin balance chip (gold, #1A1200 bg)
   - Category tabs: Power-ups · Themes · Bundles
   - Power-ups section:
       Hints: 2-column grid cards (3 hints / 10 hints "best value")
       Streak protection: list rows (single freeze, 7-day shield)
   - Themes section: 2-column grid, owned vs purchasable, IAP price
   - All purchases via RevenueCat
   - Coin purchases via local coin balance

9. PROFILE SCREEN
   - Avatar (initials, purple ring), display name, handle, join date
   - Coin balance chip + "+" button (goes to Shop)
   - 4-stat row: puzzles · streak (orange) · stars (gold) · clean solves (teal)
   - 7-day solve time bar chart
   - Badge shelf: 10 slots, earned ones glow (purple/gold/teal), locked dim, "see all" link
   - Recent activity feed: last 3 puzzles with type/difficulty/stars/time
   - Bottom tab bar included

10. SETTINGS SCREEN (accessed from Profile gear icon)
    - Back arrow + "Settings" title
    - Sections: Account · Appearance · Gameplay · Notifications · Privacy · Support · Danger zone
    - Account: display name, username, email (masked) — all tappable rows with chevron
    - Appearance: theme picker (Dark/Light/Auto segmented), patch color set row
    - Gameplay: toggles for sound, music, haptics, clue legend; daily difficulty picker (Easy/Medium/Hard/Auto)
    - Notifications: toggles for daily reminder, streak warning, weekly results
    - Privacy: profile visibility row, leaderboard opt-out toggle
    - Support: how to play, send feedback, rate app, privacy policy — all chevron rows
    - Danger zone: reset progress, delete account — deep red styling (#D85A30 text, #1E0D08 bg)
    - Version string at bottom: "Patches v1.0.0 · Made with 🧩"

---

STATE (Zustand store additions needed)

useGameStore additions:
  coins: number
  streakCount: number
  streakFreezes: number
  lastPlayedDate: string (ISO)
  totalStars: number
  tierProgress: Record<'beginner'|'easy'|'medium'|'hard', { completed: number, stars: number }>
  dailyCompleted: boolean
  dailyDate: string
  weeklyProgress: { week: number, puzzlesDone: number, score: number }
  badges: string[]
  recentActivity: { type: string, name: string, stars: number, time: number }[]
  settings: {
    theme: 'dark'|'light'|'auto'
    sound: boolean
    music: boolean
    haptics: boolean
    showClueLegend: boolean
    dailyDifficulty: 'easy'|'medium'|'hard'|'auto'
    notifyDaily: boolean
    notifyStreak: boolean
    notifyWeekly: boolean
    profileVisible: boolean
    showOnLeaderboard: boolean
  }

---

PUZZLE ENGINE RULES (from GDD)
- Grid is N×N, fully partitioned into non-overlapping rectangles
- Every cell belongs to exactly one rectangle
- Clues are either: area number (how many cells) OR shape (tall=height>width, wide=width>height, square=equal)
- A rectangle with area=1 is always a square, no shape clue needed
- Solver must confirm unique solution before any puzzle is used
- Difficulty knobs: grid size, clue sparsity (some rectangles get NO clue), shape vs area clue ratio

PROCEDURAL GENERATOR (add to src/engine/generator.ts):
  generatePuzzle(difficulty: 'beginner'|'easy'|'medium'|'hard'|'expert'): Puzzle
  - Grid sizes: beginner=4×4, easy=5×5, medium=6×6, hard=7×7, expert=8×8
  - Randomly partition grid into valid rectangles (min area 2 cells)
  - Assign clues based on difficulty (harder = more shape clues, more no-clue cells)
  - Run solver — if not unique solution, regenerate (max 50 attempts)
  - Return puzzle with seed for reproducibility
  
  cachePuzzles(difficulty, count=30): void
  - Pre-generate and store puzzles in AsyncStorage
  - Called on app open when cache < 10 puzzles for any difficulty

---

COMPONENT CONVENTIONS
- All grid rendering via React Native Skia (no RN View grids)
- All animations via Reanimated 4 (no Animated API)
- All theming via react-native-unistyles tokens (no StyleSheet.create with hardcoded colors)
- Pressables use BouncyPressable (already exists) with activeScale=0.92
- All screens wrapped in SafeAreaView
- Use expo-haptics on every significant tap (light for cell touch, medium for region complete, heavy for solve)
- Sound via expo-av: subtle tap sound on cell, chime on region complete, fanfare on win

---

FILE STRUCTURE TO CREATE/MODIFY
src/
  screens/
    HomeScreen.tsx          (modify: add daily card, streak, mode tiles)
    ProgressHubScreen.tsx   (create)
    LevelSelectScreen.tsx   (modify: match new design)
    ActivePuzzleScreen.tsx  (modify: upgrade to full spec above)
    WinScreen.tsx           (create)
    ChallengesHubScreen.tsx (create)
    DailyPuzzleScreen.tsx   (create)
    WeeklyPuzzleScreen.tsx  (create)
    ShopScreen.tsx          (create)
    ProfileScreen.tsx       (create)
    SettingsScreen.tsx      (modify: match full spec)
  engine/
    solver.ts               (verify exists, add types)
    generator.ts            (create: procedural generation)
  store/
    useGameStore.ts         (modify: add all new state fields above)
  components/
    PuzzleGrid.tsx          (Skia-based grid renderer)
    BouncyPressable.tsx     (already exists)
    StarRating.tsx          (create)
    CoinChip.tsx            (create)
    StreakChip.tsx          (create)
  styles/
    theme.ts                (update with full design token set above)
App.tsx                     (modify: 5-tab navigation, remove emoji icons)