import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Vibration } from 'react-native';
import { logPuzzleSolve, logFirstSolve, logTutorialCompleted } from '../utils/analytics';
import { solvePuzzle } from '../engine/solver';

export type Difficulty = 'beginner' | 'easy' | 'medium' | 'hard' | 'expert';

export interface Clue {
  row: number;
  col: number;
  area: number;
  shape?: 'tall' | 'wide' | 'square' | 'any';
}

export interface GridConfig {
  rows: number;
  cols: number;
}

export interface Puzzle {
  id: number;
  date: string;
  grid: GridConfig;
  clues: Clue[];
  difficulty: string;
}

export interface PlayerRectangle {
  id: string;
  row: number;
  col: number;
  width: number;
  height: number;
  clueIndex: number;
}

// Keep Patch type for compatibility
export type Patch = PlayerRectangle;

export interface Activity {
  id: string;
  type: 'daily' | 'level' | 'weekly';
  name: string;
  difficulty: string;
  stars: number;
  timeSeconds: number;
  timestamp: number;
}

export interface Profile {
  displayName: string;
  username: string;
  email: string;
  joinDate: string;
  avatarInitials: string;
}

export interface Settings {
  theme: 'dark' | 'light' | 'auto';
  sound: boolean;
  music: boolean;
  haptics: boolean;
  showClueLegend: boolean;
  dailyDifficulty: 'easy' | 'medium' | 'hard' | 'auto';
  notifyDaily: boolean;
  notifyStreak: boolean;
  notifyWeekly: boolean;
  profileVisible: boolean;
  showOnLeaderboard: boolean;
  colorblindMode: boolean;
}

export interface GameStoreState {
  // PERSISTED PUZZLE STATE
  puzzle: Puzzle | null;
  gameState: 'playing' | 'paused' | 'won' | null;
  placedRects: PlayerRectangle[];
  
  // PERSISTED PROGRESSION STATE
  tutorialCompleted: boolean;
  tierProgress: Record<Difficulty, {
    completed: number;
    stars: number;
    levelStars: Record<number, number>;
  }>;
  dailyState: {
    date: string;
    completed: boolean;
    stars: number;
    timeSeconds: number;
    hintsUsed: number;
  };
  weeklyState: {
    weekNumber: number;
    puzzlesDone: number;
    totalPuzzles: number;
    score: number;
    completed: boolean;
    history: Array<{
      weekNumber: number;
      puzzlesDone: number;
      score: number;
      completed: boolean;
    }>;
  };

  // PERSISTED STREAK STATE
  streakCount: number;
  longestStreak: number;
  streakFreezes: number;
  lastPlayedDate: string;

  // PERSISTED COINS STATE
  coins: number;

  // PERSISTED HINTS STATE
  hintPack: number;

  // PERSISTED SETTINGS STATE
  settings: Settings;

  // PERSISTED PROFILE STATE
  profile: Profile;
  recentActivity: Activity[];

  // PERSISTED BADGES STATE
  badges: string[];

  // BACKWARDS COMPATIBILITY WRAPPERS
  totalStars: number; // Derived via getter
  patches: Patch[];
  currentStreak: number;
  streakCountComp: number;
  streakFreezesComp: number;
  purchasedHints: number;
  solvedPuzzlesToday: Record<string, boolean>;
  solvedDates: string[];
  displayName: string;
  username: string;
  email: string;
  themePreference: 'dark' | 'light' | 'auto';
  showClueLegend: boolean;
  profileVisibility: 'everyone' | 'friends' | 'none';
  showOnLeaderboard: boolean;
  dailyCompleted: boolean;
  dailyDate: string;
  weeklyProgress: {
    week: number;
    puzzlesDone: number;
    score: number;
  };
  levelProgress: Record<number, number>;
  unlockedPacks: string[];
  purchasedPalettes: string[];
  equippedPalette: string;
  colorblindMode: boolean;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  darkModeEnabled: boolean;
  checkAchievements: () => void;

  // TRANSIENT STATE
  isRehydrated: boolean;
  highlightedClueIndex: number | null;
  hintPatch: Patch | null;
  invalidPlacementsCount: number;
  history: PlayerRectangle[][];
  isAnimatingWin: boolean;
  waveValue: number;
  gridGlow: number;
  showCompleteOverlay: boolean;
  puzzleStartTime: number | null;
  hintsUsed: number;

  // ACTIONS
  setRehydrated: (rehydrated: boolean) => void;
  loadPuzzle: (puzzle: Puzzle) => void;
  placeRectangle: (rect: PlayerRectangle) => { success: boolean; reason?: string; patch?: PlayerRectangle };
  removeRectangle: (id: string) => void;
  undoLast: () => void;
  restartPuzzle: () => void;
  useHint: () => { row: number; col: number } | null;
  checkWin: () => boolean;

  completeTutorial: () => void;
  completeLevel: (difficulty: Difficulty, levelIndex: number, stars: number) => void;
  completeDailyPuzzle: (stars: number, timeSeconds: number, hintsUsed: number) => void;
  completeWeeklyPuzzle: (puzzleIndex: number, timeSeconds: number, hintsUsed: number) => void;
  checkAndResetWeeklyGauntlet: () => void;
  checkDailyReset: () => void;

  checkAndUpdateStreak: () => void;
  addStreakFreeze: (count?: number) => void;
  useStreakFreeze: () => boolean;

  addCoins: (amount: number) => void;
  spendCoins: (amount: number) => boolean;

  addHints: (count: number) => void;

  updateSettings: (partial: Partial<Settings>) => void;
  updateProfile: (partial: Partial<Profile>) => void;
  addActivity: (activity: Omit<Activity, 'id' | 'timestamp'>) => void;
  checkAndAwardBadges: () => void;

  // Backwards compatibility actions
  placePatch: (row: number, col: number, width: number, height: number) => { success: boolean; reason?: string; patch?: Patch };
  removePatch: (patchId: string) => void;
  undoLastAction: () => void;
  clearBoard: () => void;
  completeCurrentPuzzle: () => void;
  earnCoins: (amount: number) => void;
  syncProgressToSupabase: () => Promise<void>;
  loadProgressFromSupabase: () => Promise<void>;
  refreshDailyQuests: () => void;
  claimQuestReward: (questId: string) => void;
  resetProgress: () => void;
  setSoundEnabled: (enabled: boolean) => void;
  setHapticsEnabled: (enabled: boolean) => void;
  setColorblindMode: (enabled: boolean) => void;
  setDarkModeEnabled: (enabled: boolean) => void;
  setCloudSyncEnabled: (enabled: boolean) => void;
  equipPalette: (name: string) => void;
  purchasePalette: (name: string, price: number) => boolean;
  setDisplayName: (name: string) => void;
  setUsername: (username: string) => void;
  setEmail: (email: string) => void;
  setThemePreference: (pref: 'dark' | 'light' | 'auto') => void;
  setShowClueLegend: (show: boolean) => void;
  setDailyReminder: (enabled: boolean) => void;
  setStreakReminder: (enabled: boolean) => void;
  setWeeklyResults: (enabled: boolean) => void;
  setProfileVisibility: (vis: 'everyone' | 'friends' | 'none') => void;
  setShowOnLeaderboard: (show: boolean) => void;
  setAnimatingWin: (isAnimating: boolean) => void;
  setWaveValue: (val: number) => void;
  setGridGlow: (val: number) => void;
  setShowCompleteOverlay: (show: boolean) => void;
  incrementInvalidPlacements: () => void;
  addStars: (amount: number) => void;
  setStreak: (streak: number) => void;
}

// Helper to calculate ISO week number
function getISOWeekNumber(d: Date = new Date()): number {
  const date = new Date(d.getTime());
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + 3 - (date.getDay() + 6) % 7);
  const week1 = new Date(date.getFullYear(), 0, 4);
  return 1 + Math.round(((date.getTime() - week1.getTime()) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
}

// Time calculation helper in UTC to prevent timezone shifts
function getDaysBetweenUTC(date1Str: string, date2Str: string): number {
  if (!date1Str || !date2Str) return 999;
  const [y1, m1, d1] = date1Str.split('-').map(Number);
  const [y2, m2, d2] = date2Str.split('-').map(Number);
  const utc1 = Date.UTC(y1, m1 - 1, d1);
  const utc2 = Date.UTC(y2, m2 - 1, d2);
  const diffTime = Math.abs(utc2 - utc1);
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
}

const DEFAULT_TIER_PROGRESS = {
  beginner: { completed: 0, stars: 0, levelStars: {} },
  easy: { completed: 0, stars: 0, levelStars: {} },
  medium: { completed: 0, stars: 0, levelStars: {} },
  hard: { completed: 0, stars: 0, levelStars: {} },
  expert: { completed: 0, stars: 0, levelStars: {} },
};

function syncStateProperties(
  partial: Partial<GameStoreState> | ((state: GameStoreState) => Partial<GameStoreState>),
  currentState: GameStoreState
): Partial<GameStoreState> {
  let next = typeof partial === 'function' ? partial(currentState) : partial;

  if (!next) return {};

  // dailyCompleted / dailyDate -> dailyState
  if ('dailyCompleted' in next || 'dailyDate' in next) {
    const completed = 'dailyCompleted' in next ? (next as any).dailyCompleted : currentState.dailyState.completed;
    const date = 'dailyDate' in next ? (next as any).dailyDate : currentState.dailyState.date;
    next = {
      ...next,
      dailyState: {
        ...currentState.dailyState,
        completed: !!completed,
        date: date || '',
      }
    } as any;
  }

  // weeklyProgress -> weeklyState
  if ('weeklyProgress' in next && (next as any).weeklyProgress) {
    const wp = (next as any).weeklyProgress;
    next = {
      ...next,
      weeklyState: {
        ...currentState.weeklyState,
        weekNumber: wp.week,
        puzzlesDone: wp.puzzlesDone,
        score: wp.score,
        completed: wp.puzzlesDone === currentState.weeklyState.totalPuzzles,
      }
    } as any;
  }

  // currentStreak -> streakCount
  if ('currentStreak' in next) {
    next = {
      ...next,
      streakCount: (next as any).currentStreak,
    } as any;
  }

  // solvedDates -> recentActivity
  if ('solvedDates' in next && Array.isArray((next as any).solvedDates)) {
    const newDates = (next as any).solvedDates;
    const currentDates = currentState.solvedDates;
    const addedDates = newDates.filter((d: string) => !currentDates.includes(d));
    if (addedDates.length > 0) {
      const newActivities = addedDates.map((dateStr: string) => {
        const [y, m, d] = dateStr.split('-').map(Number);
        const timestamp = Date.UTC(y, m - 1, d, 12, 0, 0); // noon UTC
        return {
          id: `act_compat_${dateStr}_${Math.random().toString(36).substr(2, 5)}`,
          type: 'daily' as const,
          name: `Streak Saved - ${dateStr}`,
          difficulty: 'daily',
          stars: 3,
          timeSeconds: 0,
          timestamp,
        };
      });
      next = {
        ...next,
        recentActivity: [...newActivities, ...currentState.recentActivity].slice(0, 20),
      } as any;
    }
  }

  return next;
}

const store = create<GameStoreState>()(
  persist(
    (rawSet, get) => {
      const set = (
        partial: GameStoreState | Partial<GameStoreState> | ((state: GameStoreState) => GameStoreState | Partial<GameStoreState>),
        replace?: boolean
      ) => {
        rawSet(syncStateProperties(partial as any, get()) as any, replace as any);
      };
      return {
      // INITIAL PUZZLE STATE
      puzzle: null,
      gameState: null,
      placedRects: [],
      
      // INITIAL PROGRESSION STATE
      tutorialCompleted: true,
      tierProgress: {
        beginner: { completed: 15, stars: 45, levelStars: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 3, 7: 3, 8: 3, 9: 3, 10: 3, 11: 3, 12: 3, 13: 3, 14: 3, 15: 3 } },
        easy: { completed: 0, stars: 0, levelStars: {} },
        medium: { completed: 0, stars: 0, levelStars: {} },
        hard: { completed: 0, stars: 0, levelStars: {} },
        expert: { completed: 0, stars: 0, levelStars: {} },
      },
      dailyState: {
        date: '',
        completed: false,
        stars: 0,
        timeSeconds: 0,
        hintsUsed: 0,
      },
      weeklyState: {
        weekNumber: 1,
        puzzlesDone: 0,
        totalPuzzles: 5,
        score: 0,
        completed: false,
        history: [],
      },

      // INITIAL STREAK STATE
      streakCount: 5,
      longestStreak: 5,
      streakFreezes: 1,
      lastPlayedDate: '',

      // INITIAL COINS STATE
      coins: 300,

      // INITIAL HINTS STATE
      hintPack: 3,

      // INITIAL SETTINGS STATE
      settings: {
        theme: 'auto',
        sound: true,
        music: false,
        haptics: true,
        showClueLegend: true,
        dailyDifficulty: 'auto',
        notifyDaily: true,
        notifyStreak: true,
        notifyWeekly: false,
        profileVisible: true,
        showOnLeaderboard: true,
        colorblindMode: false,
      },

      // INITIAL PROFILE STATE
      profile: {
        displayName: 'Dhruv Naidu',
        username: '@patchmaster42',
        email: 'd***@gmail.com',
        joinDate: 'May 2026',
        avatarInitials: 'DN',
      },
      recentActivity: [],

      // INITIAL BADGES STATE
      badges: [],

      // BACKWARDS COMPATIBILITY PROPERTIES
      purchasedPalettes: ['Default'],
      equippedPalette: 'Default',
      colorblindMode: false,
      get totalStars() {
        return Object.values(get().tierProgress).reduce((acc, t) => acc + (t.stars || 0), 0);
      },
      get patches() {
        return get().placedRects;
      },
      get currentStreak() {
        return get().streakCount;
      },
      get streakCountComp() {
        return get().streakCount;
      },
      get streakFreezesComp() {
        return get().streakFreezes;
      },
      get purchasedHints() {
        return get().hintPack;
      },
      get solvedPuzzlesToday() {
        const today = new Date().toISOString().split('T')[0];
        const state = get().dailyState;
        return { [today]: state.completed && state.date === today };
      },
      get solvedDates() {
        return get().recentActivity
          .filter(a => a.type === 'daily' || a.type === 'level' || a.type === 'weekly')
          .map(a => new Date(a.timestamp).toISOString().split('T')[0]);
      },
      get displayName() {
        return get().profile.displayName;
      },
      get username() {
        return get().profile.username;
      },
      get email() {
        return get().profile.email;
      },
      get themePreference() {
        return get().settings.theme;
      },
      get showClueLegend() {
        return get().settings.showClueLegend;
      },
      get profileVisibility() {
        return get().settings.profileVisible ? 'everyone' : 'none';
      },
      get showOnLeaderboard() {
        return get().settings.showOnLeaderboard;
      },
      get dailyCompleted() {
        const today = new Date().toISOString().split('T')[0];
        const state = get().dailyState;
        return state.completed && state.date === today;
      },
      get dailyDate() {
        return get().dailyState.date;
      },
      get weeklyProgress() {
        const state = get().weeklyState;
        return {
          week: state.weekNumber,
          puzzlesDone: state.puzzlesDone,
          score: state.score,
        };
      },
      get levelProgress() {
        const { tierProgress } = get();
        const progress: Record<number, number> = {};
        if (tierProgress.beginner?.levelStars) {
          Object.entries(tierProgress.beginner.levelStars).forEach(([lvl, stars]) => {
            progress[Number(lvl)] = stars;
          });
        }
        if (tierProgress.easy?.levelStars) {
          Object.entries(tierProgress.easy.levelStars).forEach(([lvl, stars]) => {
            progress[Number(lvl) + 20] = stars;
          });
        }
        if (tierProgress.medium?.levelStars) {
          Object.entries(tierProgress.medium.levelStars).forEach(([lvl, stars]) => {
            progress[Number(lvl) + 40] = stars;
          });
        }
        if (tierProgress.hard?.levelStars) {
          Object.entries(tierProgress.hard.levelStars).forEach(([lvl, stars]) => {
            progress[Number(lvl) + 60] = stars;
          });
        }
        if (tierProgress.expert?.levelStars) {
          Object.entries(tierProgress.expert.levelStars).forEach(([lvl, stars]) => {
            progress[Number(lvl) + 80] = stars;
          });
        }
        return progress;
      },
      get unlockedPacks() {
        const stars = get().totalStars;
        const packs = ['beginner'];
        if (stars >= 25) packs.push('easy');
        if (stars >= 70) packs.push('medium');
        if (stars >= 120) packs.push('hard');
        packs.push('expert');
        return packs;
      },
      get soundEnabled() {
        return get().settings.sound;
      },
      get hapticsEnabled() {
        return get().settings.haptics;
      },
      get darkModeEnabled() {
        return get().settings.theme === 'dark';
      },
      checkAchievements() {
        get().checkAndAwardBadges();
      },

      // TRANSIENT STATE
      isRehydrated: false,
      highlightedClueIndex: null,
      hintPatch: null,
      invalidPlacementsCount: 0,
      history: [],
      isAnimatingWin: false,
      waveValue: -1,
      gridGlow: 0,
      showCompleteOverlay: false,
      puzzleStartTime: null,
      hintsUsed: 0,

      // ACTIONS
      setRehydrated: (isRehydrated) => set({ isRehydrated }),

      loadPuzzle: (puzzle) => {
        set({
          puzzle,
          placedRects: [],
          history: [],
          gameState: 'playing',
          highlightedClueIndex: null,
          hintPatch: null,
          hintsUsed: 0,
          invalidPlacementsCount: 0,
          showCompleteOverlay: false,
          puzzleStartTime: Date.now(),
        });
      },

      placeRectangle: (rect) => {
        const { puzzle, placedRects, history } = get();
        if (!puzzle) {
          return { success: false, reason: 'No active puzzle' };
        }

        const { rows, cols } = puzzle.grid;

        // Boundary Check
        if (rect.row < 0 || rect.row + rect.height > rows || rect.col < 0 || rect.col + rect.width > cols) {
          set((state) => ({ invalidPlacementsCount: state.invalidPlacementsCount + 1 }));
          return { success: false, reason: 'Out of grid bounds' };
        }

        // Clue Coverage check
        const coveredClues: number[] = [];
        puzzle.clues.forEach((clue, idx) => {
          if (
            clue.row >= rect.row &&
            clue.row < rect.row + rect.height &&
            clue.col >= rect.col &&
            clue.col < rect.col + rect.width
          ) {
            coveredClues.push(idx);
          }
        });

        if (coveredClues.length !== 1) {
          set((state) => ({ invalidPlacementsCount: state.invalidPlacementsCount + 1 }));
          return { success: false, reason: 'Must cover exactly one clue' };
        }

        const clueIndex = coveredClues[0];
        const clue = puzzle.clues[clueIndex];

        // Area validation
        if (clue.area !== undefined && clue.area !== null && rect.width * rect.height !== clue.area) {
          set((state) => ({ invalidPlacementsCount: state.invalidPlacementsCount + 1 }));
          return { success: false, reason: 'Incorrect area for clue' };
        }

        // Shape validation
        if (clue.shape) {
          if (clue.shape === 'square' && rect.width !== rect.height) {
            set((state) => ({ invalidPlacementsCount: state.invalidPlacementsCount + 1 }));
            return { success: false, reason: 'Patch must be square' };
          }
          if (clue.shape === 'wide' && rect.width <= rect.height) {
            set((state) => ({ invalidPlacementsCount: state.invalidPlacementsCount + 1 }));
            return { success: false, reason: 'Patch must be wide' };
          }
          if (clue.shape === 'tall' && rect.height <= rect.width) {
            set((state) => ({ invalidPlacementsCount: state.invalidPlacementsCount + 1 }));
            return { success: false, reason: 'Patch must be tall' };
          }
        }

        // Overlap Check & Resolve
        const overlaps = (r1: PlayerRectangle, r2: PlayerRectangle) => {
          return (
            r1.row < r2.row + r2.height &&
            r2.row < r1.row + r1.height &&
            r1.col < r2.col + r2.width &&
            r2.col < r1.col + r1.width
          );
        };

        const newHistory = [...history, placedRects];
        const cleanedRects = placedRects.filter((r) => !overlaps(r, rect));

        const finalRect = { ...rect, clueIndex };
        set({
          placedRects: [...cleanedRects, finalRect],
          history: newHistory,
        });

        return { success: true, patch: finalRect };
      },

      removeRectangle: (id) => {
        const { placedRects, history } = get();
        const newHistory = [...history, placedRects];
        set({
          placedRects: placedRects.filter((r) => r.id !== id),
          history: newHistory,
        });
      },

      undoLast: () => {
        const { history } = get();
        if (history.length === 0) return;
        const prevRects = history[history.length - 1];
        set({
          placedRects: prevRects,
          history: history.slice(0, -1),
        });
      },

      restartPuzzle: () => {
        set({
          placedRects: [],
          history: [],
          highlightedClueIndex: null,
          hintPatch: null,
          hintsUsed: 0,
          invalidPlacementsCount: 0,
          showCompleteOverlay: false,
        });
      },

      useHint: () => {
        const { puzzle, placedRects, hintPack } = get();
        if (!puzzle) return null;

        const { hasSolution, solutions } = solvePuzzle(puzzle.grid, puzzle.clues, false);
        if (!hasSolution || solutions.length === 0) return null;

        const correctSolution = solutions[0];
        const missing = correctSolution.find((solRect) => {
          return !placedRects.some(
            (r) =>
              r.clueIndex === solRect.clueIndex &&
              r.row === solRect.row &&
              r.col === solRect.col &&
              r.width === solRect.width &&
              r.height === solRect.height
          );
        });

        if (missing) {
          if (get().settings.haptics) {
            Vibration.vibrate(20);
          }

          // Decrement hints inventory if they have hints
          if (hintPack > 0) {
            set((state) => ({ hintPack: state.hintPack - 1 }));
          }

          set((state) => ({
            highlightedClueIndex: missing.clueIndex,
            hintPatch: missing,
            hintsUsed: state.hintsUsed + 1,
          }));

          // Clear highlight
          setTimeout(() => {
            set({ highlightedClueIndex: null, hintPatch: null });
          }, 3000);

          const clue = puzzle.clues[missing.clueIndex];
          return { row: clue.row, col: clue.col };
        }

        return null;
      },

      checkWin: () => {
        const { puzzle, placedRects } = get();
        if (!puzzle) return false;

        const totalArea = placedRects.reduce((sum, r) => sum + r.width * r.height, 0);
        const boardArea = puzzle.grid.rows * puzzle.grid.cols;
        if (totalArea !== boardArea) return false;

        return placedRects.length === puzzle.clues.length;
      },

      completeTutorial: () => set({ tutorialCompleted: true }),

      completeLevel: (difficulty, levelIndex, stars) => {
        const { tierProgress, puzzleStartTime, hintsUsed, coins } = get();
        const progress = { ...tierProgress };
        const tier = progress[difficulty] || { completed: 0, stars: 0, levelStars: {} };
        const starsMap = { ...tier.levelStars };

        const prevStars = starsMap[levelIndex] || 0;
        const newStars = Math.max(prevStars, stars);
        starsMap[levelIndex] = newStars;

        // Recalculate tier completions and stars
        const completed = Object.values(starsMap).filter((s) => s > 0).length;
        const starsTotal = Object.values(starsMap).reduce((sum, s) => sum + s, 0);

        progress[difficulty] = {
          completed,
          stars: starsTotal,
          levelStars: starsMap,
        };

        // Award 10 coins for a perfect 3-star solve for the first time
        let earnedCoins = 0;
        if (newStars === 3 && prevStars < 3) {
          earnedCoins += 10;
        }

        const elapsed = puzzleStartTime ? Math.floor((Date.now() - puzzleStartTime) / 1000) : 0;

        set({
          tierProgress: progress,
          coins: coins + earnedCoins,
          gameState: 'won',
          showCompleteOverlay: true,
          waveValue: 5,
          gridGlow: 1,
        });

        // Add to activities
        get().addActivity({
          type: 'level',
          name: `${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} Level ${levelIndex}`,
          difficulty,
          stars,
          timeSeconds: elapsed,
        });

        get().checkAndAwardBadges();
      },

      completeDailyPuzzle: (stars, timeSeconds, hintsUsed) => {
        const today = new Date().toISOString().split('T')[0];
        const { coins } = get();

        // 30 coins base, +20 bonus if clean (0 hints)
        let earned = 30;
        if (hintsUsed === 0) earned += 20;

        set({
          dailyState: {
            date: today,
            completed: true,
            stars,
            timeSeconds,
            hintsUsed,
          },
          coins: coins + earned,
          gameState: 'won',
          showCompleteOverlay: true,
          waveValue: 5,
          gridGlow: 1,
        });

        get().addActivity({
          type: 'daily',
          name: `Daily Puzzle - ${today}`,
          difficulty: 'daily',
          stars,
          timeSeconds,
        });

        get().checkAndUpdateStreak();
        get().checkAndAwardBadges();
      },

      completeWeeklyPuzzle: (puzzleIndex, timeSeconds, hintsUsed) => {
        const { weeklyState, coins } = get();
        const score = Math.max(100, 1000 - timeSeconds - hintsUsed * 50);
        
        const nextPuzzlesDone = weeklyState.puzzlesDone + 1;
        const isWeeklyDone = nextPuzzlesDone === weeklyState.totalPuzzles;
        
        let earnedCoins = 0;
        if (isWeeklyDone) {
          earnedCoins += 200; // 200 coins for full weekly completion
        }

        set({
          weeklyState: {
            ...weeklyState,
            puzzlesDone: nextPuzzlesDone,
            score: weeklyState.score + score,
            completed: isWeeklyDone,
          },
          coins: coins + earnedCoins,
          gameState: 'won',
          showCompleteOverlay: true,
          waveValue: 5,
          gridGlow: 1,
        });

        get().addActivity({
          type: 'weekly',
          name: `Weekly Gauntlet P${puzzleIndex}`,
          difficulty: 'weekly',
          stars: 3,
          timeSeconds,
        });

        get().checkAndAwardBadges();
      },

      checkAndResetWeeklyGauntlet: () => {
        const { weeklyState } = get();
        const currentWeek = getISOWeekNumber();
        if (weeklyState.weekNumber !== currentWeek) {
          const newHistory = [...(weeklyState.history || [])];
          if (weeklyState.puzzlesDone > 0) {
            newHistory.unshift({
              weekNumber: weeklyState.weekNumber,
              puzzlesDone: weeklyState.puzzlesDone,
              score: weeklyState.score,
              completed: weeklyState.completed,
            });
            // Limit to last 10 entries
            if (newHistory.length > 10) {
              newHistory.pop();
            }
          }
          set({
            weeklyState: {
              weekNumber: currentWeek,
              puzzlesDone: 0,
              totalPuzzles: 5,
              score: 0,
              completed: false,
              history: newHistory,
            }
          });
        }
      },

      checkDailyReset: () => {
        const today = new Date().toISOString().split('T')[0];
        const { dailyState } = get();
        if (dailyState.date !== today) {
          set({
            dailyState: {
              date: today,
              completed: false,
              stars: 0,
              timeSeconds: 0,
              hintsUsed: 0,
            }
          });
        }
      },

      checkAndUpdateStreak: () => {
        const today = new Date().toISOString().split('T')[0];
        const { lastPlayedDate, streakCount, longestStreak, streakFreezes, coins } = get();

        if (!lastPlayedDate) {
          set({
            streakCount: 1,
            longestStreak: Math.max(longestStreak, 1),
            lastPlayedDate: today,
          });
          return;
        }

        const days = getDaysBetweenUTC(lastPlayedDate, today);

        if (days === 0) {
          return; // same day, no change
        }

        let nextStreak = streakCount;
        let nextFreezes = streakFreezes;

        if (days === 1) {
          nextStreak += 1;
          
          // Streak milestone rewards
          let bonus = 0;
          if (nextStreak === 7) bonus = 50;
          else if (nextStreak === 14) bonus = 100;
          else if (nextStreak === 30) bonus = 200;

          set({
            streakCount: nextStreak,
            longestStreak: Math.max(longestStreak, nextStreak),
            lastPlayedDate: today,
            coins: coins + bonus,
          });
        } else {
          // Gap > 1 day
          if (streakFreezes > 0) {
            nextFreezes -= 1;
            set({
              streakFreezes: nextFreezes,
              lastPlayedDate: today, // rescued
            });
            alert('❄️ Streak Freeze Used! Your streak was saved.');
          } else {
            set({
              streakCount: 1,
              lastPlayedDate: today,
            });
          }
        }

        get().checkAndAwardBadges();
      },

      addStreakFreeze: (count = 1) => {
        set((state) => ({ streakFreezes: state.streakFreezes + count }));
      },

      useStreakFreeze: () => {
        const { streakFreezes } = get();
        if (streakFreezes > 0) {
          set({ streakFreezes: streakFreezes - 1 });
          return true;
        }
        return false;
      },

      addCoins: (amount) => {
        set((state) => ({ coins: state.coins + amount }));
      },

      spendCoins: (amount) => {
        const { coins } = get();
        if (coins >= amount) {
          set({ coins: coins - amount });
          return true;
        }
        return false;
      },

      addHints: (count) => {
        set((state) => ({ hintPack: state.hintPack + count }));
      },

      updateSettings: (partial) => {
        set((state) => {
          const nextSettings = { ...state.settings, ...partial };
          const nextState: any = { settings: nextSettings };
          if (partial.colorblindMode !== undefined) {
            nextState.colorblindMode = partial.colorblindMode;
          }
          return nextState;
        });
      },

      updateProfile: (partial) => {
        set((state) => {
          const nextProfile = { ...state.profile, ...partial };
          if (partial.displayName !== undefined) {
            const parts = partial.displayName.trim().split(/\s+/);
            let initials = '??';
            if (parts.length === 1 && parts[0]) {
              initials = parts[0].substring(0, 2).toUpperCase();
            } else if (parts.length > 1) {
              initials = (parts[0][0] || '') + (parts[parts.length - 1][0] || '');
              initials = initials.toUpperCase();
            }
            nextProfile.avatarInitials = initials;
          }
          return { profile: nextProfile };
        });
      },

      addActivity: (activity) => {
        const { recentActivity } = get();
        const newAct: Activity = {
          ...activity,
          id: `act_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
          timestamp: Date.now(),
        };
        // cap at 20 entries (newest first)
        set({
          recentActivity: [newAct, ...recentActivity].slice(0, 20),
        });
      },

      checkAndAwardBadges: () => {
        const { coins, streakCount, tierProgress, recentActivity, badges } = get();
        const newBadges = [...badges];

        const puzzlesSolved = Object.values(tierProgress).reduce((acc, t) => acc + (t.completed || 0), 0);
        const cleanSolvesCount = recentActivity.filter((a) => a.stars === 3 && a.timeSeconds > 0).length; // clean approximations
        
        const totalStarsVal = Object.values(tierProgress).reduce((acc, t) => acc + (t.stars || 0), 0);

        const checkAward = (id: string) => {
          if (!newBadges.includes(id)) {
            newBadges.push(id);
          }
        };

        if (puzzlesSolved >= 1) checkAward('first_solve');
        if (streakCount >= 7) checkAward('streak_7');
        if (streakCount >= 14) checkAward('streak_14');
        if (streakCount >= 30) checkAward('streak_30');
        if (cleanSolvesCount >= 10) checkAward('clean_10');
        if (cleanSolvesCount >= 50) checkAward('clean_50');
        if (totalStarsVal >= 45) checkAward('stars_45');
        if (totalStarsVal >= 100) checkAward('stars_100');
        if (tierProgress.beginner.completed >= 20) checkAward('beginner_done');
        if (recentActivity.some((a) => a.type === 'weekly')) checkAward('weekly_first');
        if (coins >= 500) checkAward('coins_500');

        if (newBadges.length !== badges.length) {
          set({ badges: newBadges });
        }
      },

      // BACKWARDS COMPATIBILITY ACTIONS IMPLEMENTATIONS
      placePatch: (row, col, width, height) => {
        const { puzzle, placedRects } = get();
        const id = `patch_${row}_${col}`;
        const rect: PlayerRectangle = {
          id,
          row,
          col,
          width,
          height,
          clueIndex: -1,
        };
        return get().placeRectangle(rect);
      },

      removePatch: (patchId) => {
        get().removeRectangle(patchId);
      },

      undoLastAction: () => {
        get().undoLast();
      },

      clearBoard: () => {
        get().restartPuzzle();
      },

      completeCurrentPuzzle: () => {
        const { puzzle } = get();
        if (!puzzle) return;
        const diff = puzzle.difficulty as Difficulty;
        get().completeLevel(diff, puzzle.id, 3); // Default to 3 stars on old complete call
      },

      earnCoins: (amount) => {
        get().addCoins(amount);
      },

      syncProgressToSupabase: async () => {},
      loadProgressFromSupabase: async () => {},
      
      refreshDailyQuests: () => {
        // Mock to prevent crashes in how layout is configured
      },
      claimQuestReward: () => {},

      setSoundEnabled: (enabled) => get().updateSettings({ sound: enabled }),
      setHapticsEnabled: (enabled) => get().updateSettings({ haptics: enabled }),
      setColorblindMode: (enabled) => get().updateSettings({ colorblindMode: enabled }),
      setDarkModeEnabled: (enabled) => get().updateSettings({ theme: enabled ? 'dark' : 'light' }),
      setCloudSyncEnabled: (enabled) => {},
      equipPalette: (name) => {
        set({ equippedPalette: name });
      },
      purchasePalette: (name, price) => {
        const success = get().spendCoins(price);
        if (success) {
          const { purchasedPalettes } = get();
          if (!purchasedPalettes.includes(name)) {
            set({ purchasedPalettes: [...purchasedPalettes, name] });
          }
        }
        return success;
      },

      setDisplayName: (name) => get().updateProfile({ displayName: name }),
      setUsername: (name) => get().updateProfile({ username: name }),
      setEmail: (email) => get().updateProfile({ email }),
      setThemePreference: (pref) => get().updateSettings({ theme: pref }),
      setShowClueLegend: (show) => get().updateSettings({ showClueLegend: show }),
      setDailyReminder: (enabled) => get().updateSettings({ notifyDaily: enabled }),
      setStreakReminder: (enabled) => get().updateSettings({ notifyStreak: enabled }),
      setWeeklyResults: (enabled) => get().updateSettings({ notifyWeekly: enabled }),
      setProfileVisibility: (vis) => get().updateSettings({ profileVisible: vis === 'everyone' }),
      setShowOnLeaderboard: (show) => get().updateSettings({ showOnLeaderboard: show }),
      setAnimatingWin: (isAnimatingWin) => set({ isAnimatingWin }),
      setWaveValue: (waveValue) => set({ waveValue }),
      setGridGlow: (gridGlow) => set({ gridGlow }),
      setShowCompleteOverlay: (showCompleteOverlay) => set({ showCompleteOverlay }),
      incrementInvalidPlacements: () => set((state) => ({ invalidPlacementsCount: state.invalidPlacementsCount + 1 })),
      addStars: (amount) => {
        // Adjust stars of beginner for compatibility
        const { tierProgress } = get();
        const beg = tierProgress.beginner;
        set({
          tierProgress: {
            ...tierProgress,
            beginner: {
              ...beg,
              stars: beg.stars + amount,
            },
          },
        });
      },
      setStreak: (streak) => {
        set({ streakCount: streak });
      },

      resetProgress: () => {
        set({
          puzzle: null,
          gameState: null,
          placedRects: [],
          tutorialCompleted: false,
          tierProgress: {
            beginner: { completed: 15, stars: 45, levelStars: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 3, 7: 3, 8: 3, 9: 3, 10: 3, 11: 3, 12: 3, 13: 3, 14: 3, 15: 3 } },
            easy: { completed: 0, stars: 0, levelStars: {} },
            medium: { completed: 0, stars: 0, levelStars: {} },
            hard: { completed: 0, stars: 0, levelStars: {} },
            expert: { completed: 0, stars: 0, levelStars: {} },
          },
          dailyState: {
            date: '',
            completed: false,
            stars: 0,
            timeSeconds: 0,
            hintsUsed: 0,
          },
          weeklyState: {
            weekNumber: 1,
            puzzlesDone: 0,
            totalPuzzles: 5,
            score: 0,
            completed: false,
            history: [],
          },
          streakCount: 5,
          longestStreak: 5,
          streakFreezes: 1,
          lastPlayedDate: '',
          coins: 300,
          hintPack: 3,
          settings: {
            theme: 'auto',
            sound: true,
            music: false,
            haptics: true,
            showClueLegend: true,
            dailyDifficulty: 'auto',
            notifyDaily: true,
            notifyStreak: true,
            notifyWeekly: false,
            profileVisible: true,
            showOnLeaderboard: true,
            colorblindMode: false,
          },
          profile: {
            displayName: 'Dhruv Naidu',
            username: '@patchmaster42',
            email: 'd***@gmail.com',
            joinDate: 'May 2026',
            avatarInitials: 'DN',
          },
          recentActivity: [],
          badges: [],
          purchasedPalettes: ['Default'],
          equippedPalette: 'Default',
          colorblindMode: false,
        });
      },
    };
    },
    {
      name: 'patches-game-store-v1', // Updated persist key from GDD
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        puzzle: state.puzzle,
        gameState: state.gameState,
        placedRects: state.placedRects,
        tutorialCompleted: state.tutorialCompleted,
        tierProgress: state.tierProgress,
        dailyState: state.dailyState,
        weeklyState: state.weeklyState,
        streakCount: state.streakCount,
        longestStreak: state.longestStreak,
        streakFreezes: state.streakFreezes,
        lastPlayedDate: state.lastPlayedDate,
        coins: state.coins,
        hintPack: state.hintPack,
        settings: state.settings,
        profile: state.profile,
        recentActivity: state.recentActivity,
        badges: state.badges,
        purchasedPalettes: state.purchasedPalettes,
        equippedPalette: state.equippedPalette,
        colorblindMode: state.colorblindMode,
      }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.error('An error occurred during hydration', error);
        } else {
          state?.setRehydrated(true);
        }
      },
    }
  )
);

const originalSetState = store.setState;
store.setState = (updater: any, replace?: boolean) => {
  const currentState = store.getState();
  const partial = typeof updater === 'function' ? updater(currentState) : updater;
  originalSetState(syncStateProperties(partial, currentState) as any, replace as any);
};

export const useGameStore = store;
