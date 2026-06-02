

TASK: Expand the Zustand store. No UI changes yet.

---

MODIFY: src/store/useGameStore.ts

Replace or extend the existing store with this complete shape:

PUZZLE STATE:
  puzzle: Puzzle | null
  gameState: GameState | null
  loadPuzzle(puzzle: Puzzle): void
  placedRects: PlayerRectangle[]
  placeRectangle(rect: PlayerRectangle): void
  removeRectangle(id: string): void
  undoLast(): void
  restartPuzzle(): void
  useHint(): { row: number; col: number } | null
  checkWin(): boolean

PROGRESSION STATE:
  tutorialCompleted: boolean
  completeTutorial(): void
  
  tierProgress: Record<Difficulty, {
    completed: number;     // levels completed
    stars: number;         // total stars earned
    levelStars: Record<number, number>; // level index → stars (0-3)
  }>
  completeLevel(difficulty: Difficulty, levelIndex: number, stars: number): void
  
  totalStars: number       // derived: sum of all tierProgress stars
  
  dailyState: {
    date: string;          // ISO date string YYYY-MM-DD
    completed: boolean;
    stars: number;
    timeSeconds: number;
    hintsUsed: number;
  }
  completeDailyPuzzle(stars: number, timeSeconds: number, hintsUsed: number): void
  
  weeklyState: {
    weekNumber: number;
    puzzlesDone: number;
    totalPuzzles: number;
    score: number;         // running leaderboard score
    completed: boolean;
  }
  completeWeeklyPuzzle(puzzleIndex: number, timeSeconds: number, hintsUsed: number): void

STREAK STATE:
  streakCount: number
  longestStreak: number
  streakFreezes: number
  lastPlayedDate: string   // ISO date string
  checkAndUpdateStreak(): void   // call on app open — increments or resets
  addStreakFreeze(): void
  useStreakFreeze(): boolean     // returns false if no freezes left

COINS STATE:
  coins: number
  addCoins(amount: number): void
  spendCoins(amount: number): boolean  // returns false if insufficient
  
  // Coin rewards (constants):
  // Daily solve: 30 coins
  // Daily clean (0 hints): +20 bonus
  // 3-star level: 10 coins
  // Weekly complete: 200 coins
  // Streak milestone (7/14/30): 50/100/200 coins

HINTS STATE:
  hintPack: number         // purchased hints in inventory
  addHints(count: number): void
  // useHint() already above in puzzle state

SETTINGS STATE:
  settings: {
    theme: 'dark' | 'light' | 'auto'
    sound: boolean
    music: boolean
    haptics: boolean
    showClueLegend: boolean
    dailyDifficulty: 'easy' | 'medium' | 'hard' | 'auto'
    notifyDaily: boolean
    notifyStreak: boolean
    notifyWeekly: boolean
    profileVisible: boolean
    showOnLeaderboard: boolean
  }
  updateSettings(partial: Partial<Settings>): void

PROFILE STATE:
  profile: {
    displayName: string
    username: string
    email: string
    joinDate: string
    avatarInitials: string
  }
  updateProfile(partial: Partial<Profile>): void
  
  recentActivity: Array<{
    id: string
    type: 'daily' | 'level' | 'weekly'
    name: string
    difficulty: string
    stars: number
    timeSeconds: number
    timestamp: number
  }>
  addActivity(activity: Omit<Activity, 'id' | 'timestamp'>): void

BADGES STATE:
  badges: string[]         // earned badge ids
  checkAndAwardBadges(): void   // call after any completion — checks all conditions

PERSISTENCE:
  isRehydrated: boolean
  - Persist everything to AsyncStorage via zustand/middleware persist
  - Key: 'patches-game-store-v1'
  - Rehydrate on app launch

---

BADGE CONDITIONS (implement in checkAndAwardBadges):
  'first_solve'     — complete any puzzle
  'streak_7'        — 7-day streak
  'streak_14'       — 14-day streak
  'streak_30'       — 30-day streak
  'clean_10'        — 10 clean solves (0 hints)
  'clean_50'        — 50 clean solves
  'stars_45'        — earn 45 total stars
  'stars_100'       — earn 100 total stars
  'beginner_done'   — complete all beginner levels
  'weekly_first'    — complete first weekly challenge
  'coins_500'       — accumulate 500 coins total

---

CONSTRAINTS:
- Full TypeScript, no any
- All actions are pure (derive totalStars from tierProgress, never store separately)
- checkAndUpdateStreak uses today's date (YYYY-MM-DD) vs lastPlayedDate
  - Same day: no change
  - Next day: increment streak
  - Gap > 1 day: check streakFreezes, if >0 decrement and keep streak, else reset to 1
- recentActivity capped at 20 entries (drop oldest)
- All coin operations are atomic (no negative balance)