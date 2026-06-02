TASK: Rebuild navigation to 5-tab structure and build HomeScreen.

---

MODIFY: App.tsx

Replace the current 3-tab navigation with this structure:

Tab navigator (5 tabs, floating dock):
  Tab 1: Home      — icon Ionicons home/home-outline
  Tab 2: Levels    — icon Ionicons grid/grid-outline
  Tab 3: Daily     — icon Ionicons calendar/calendar-outline
  Tab 4: Shop      — icon Ionicons bag/bag-outline
  Tab 5: You       — icon Ionicons person/person-outline

Active tab: filled icon, color #534AB7
Inactive tab: outline icon, color #2E2E2E

Floating dock style (keep existing BouncyPressable + floatingDock approach):
  bg: rgba(20,20,20,0.96)
  border: 1.5px #1E1E1E
  border-radius: 26px
  bottom: 20px (Android) / 14px (iOS)
  width: screenWidth - 40px

Stack navigators:
  HomeStack:   HomeScreen (no sub-screens from Home, daily card goes to Daily tab)
  LevelsStack: ProgressHubScreen → LevelSelectScreen → ActivePuzzleScreen → WinScreen
  DailyStack:  ChallengesHubScreen → DailyPuzzleScreen / WeeklyPuzzleScreen → WinScreen
  ShopStack:   ShopScreen
  YouStack:    ProfileScreen → SettingsScreen

All stacks: headerShown: false

---

MODIFY: src/screens/HomeScreen.tsx

Full redesign. Keep existing file, replace content.

LAYOUT (SafeAreaView, bg #0D0D0D, padding-bottom for tab bar):

1. Header row (padding 14px 18px 0):
   Left: "patch." wordmark
     font: 22px Nunito 700, color #F5F3EE
     the dot "." is color #534AB7
   Right: avatar circle (30px, border #2A2A2A, bg #141414)
     Shows profile.avatarInitials, 10px Nunito 600, #777

2. Streak chip (padding 12px 18px 0):
   Inline flex row chip (bg #1A1A1A, border-radius 20, padding 6px 12px):
     Ionicons flame (14px, #D85A30)
     Bold count (15px, #F5F3EE)
     "day streak" (10px, #555)
     1px vertical separator (#2A2A2A)
     Snowflake icon + "N freeze" (#534AB7, 10px)

3. Daily puzzle card (margin 12px 18px 0, bg #141414, border #1E1E1E, border-radius 18):
   Top row: "Today · [Weekday]" (11px, #555) + difficulty badge (teal pill)
   Mini grid (5-row × 5-col or actual gridSize, gap 3px, height 20px per cell)
     Colored by solution patch colors (no numbers shown)
     If dailyState.completed: show completed overlay with ✓
   Bottom:
     If NOT completed: full-width "Play today's puzzle" button (#534AB7)
     If completed: stat row (time + stars + hints) + "Replay" button (#1C1A3A)
   Tap card or button → navigate to Daily tab → DailyPuzzleScreen

4. Modes section:
   Row: "Modes" (13px Nunito 600, #F5F3EE) + "see all" (#534AB7, 11px)
   2-column grid (gap 7px, margin 0 18px):
     Levels card (bg #141414, border #1E1E1E):
       Icon: Ionicons grid (18px, #444)
       "Levels" (12px 600, #F5F3EE)
       Current progress: "Level N · [Difficulty]" (10px, #3A3A3A)
       Tap → navigate to Levels tab
     Weekly card (bg #141414, border #2A2050):
       Icon: Ionicons trophy (18px, #7F77DD)
       "Weekly" (12px 600, #F5F3EE)
       "N days left" (#534AB7, 10px)
       Tap → navigate to Daily tab

5. Tab bar (from App.tsx)

DATA SOURCES (from useGameStore):
  streakCount, streakFreezes
  dailyState (completed, stars, timeSeconds, hintsUsed)
  tierProgress (to show current level progress)
  weeklyState (days left calculation)
  settings.dailyDifficulty (for today's daily puzzle difficulty badge)
  
DAILY PUZZLE LOGIC:
  On mount: check if dailyState.date === today
  If different date: reset dailyState.completed = false (new day)
  Load today's daily puzzle: puzzleFromSeed('medium', getDailySeed())
  getDailySeed(): number — deterministic from today's date
    (e.g. parseInt(format(today, 'yyyyMMdd')))

---

CONSTRAINTS:
- No emoji in tab bar — only Ionicons vector icons
- Tab bar must not overlap screen content (use SafeAreaView + paddingBottom correctly)
- HomeScreen must handle the case where it's the user's very first launch gracefully
- Daily puzzle card mini-grid should show actual puzzle colors, not placeholder
- All navigation uses typed route params (define RootStackParamList)