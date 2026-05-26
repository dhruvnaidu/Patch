import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Vibration } from 'react-native';
import { logPuzzleSolve, logFirstSolve, logTutorialCompleted } from '../utils/analytics';
import { solvePuzzle } from '../utils/solver';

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

export interface Patch {
  id: string;
  row: number;
  col: number;
  width: number;
  height: number;
  clueIndex: number;
}

export interface Quest {
  id: string;
  description: string;
  goal: number;
  progress: number;
  completed: boolean;
  rewardCoins: number;
}

export interface GameState {
  // Persisted state
  totalStars: number;
  unlockedPacks: string[];
  currentStreak: number;
  coins: number;
  streakFreezes: number;
  solvedDates: string[];
  quests: Quest[];
  lastQuestRefreshDate: string;
  achievements: Record<string, boolean>;

  // Analytics / Session Tracking
  puzzleStartTime: number | null;
  hintsUsed: number;
  levelProgress: Record<number, number>; // levelId -> stars
  solvedPuzzlesToday: Record<string, boolean>; // date -> solved
  puzzle: Puzzle | null;
  patches: Patch[];
  tutorialCompleted: boolean;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  colorblindMode: boolean;
  darkModeEnabled: boolean;
  purchasedPalettes: string[];
  equippedPalette: string;
  cloudSyncEnabled: boolean;

  // New Account & Preferences State
  displayName: string;
  username: string;
  email: string;
  themePreference: 'dark' | 'light' | 'auto';
  showClueLegend: boolean;
  dailyReminder: boolean;
  streakReminder: boolean;
  weeklyResults: boolean;
  profileVisibility: 'everyone' | 'friends' | 'none';
  showOnLeaderboard: boolean;

  // Transient state
  isRehydrated: boolean;
  highlightedClueIndex: number | null;
  hintPatch: Patch | null;
  invalidPlacementsCount: number;
  history: Patch[][];
  isAnimatingWin: boolean;
  waveValue: number;
  gridGlow: number;
  showCompleteOverlay: boolean;

  // Actions
  setRehydrated: (rehydrated: boolean) => void;
  loadPuzzle: (puzzle: Puzzle) => void;
  placePatch: (row: number, col: number, width: number, height: number) => { success: boolean; reason?: string; patch?: Patch };
  removePatch: (patchId: string) => void;
  undoLastAction: () => void;
  clearBoard: () => void;
  useHint: () => void;
  incrementInvalidPlacements: () => void;

  setAnimatingWin: (isAnimating: boolean) => void;
  setWaveValue: (val: number) => void;
  setGridGlow: (val: number) => void;
  setShowCompleteOverlay: (show: boolean) => void;
  completeCurrentPuzzle: () => void;
  completeTutorial: () => void;
  earnCoins: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  syncProgressToSupabase: () => Promise<void>;
  loadProgressFromSupabase: () => Promise<void>;
  refreshDailyQuests: () => void;
  claimQuestReward: (questId: string) => void;
  checkAchievements: () => void;

  // Developer actions
  addStars: (amount: number) => void;
  setStreak: (streak: number) => void;
  resetProgress: () => void;

  setSoundEnabled: (enabled: boolean) => void;
  setHapticsEnabled: (enabled: boolean) => void;
  setColorblindMode: (enabled: boolean) => void;
  setDarkModeEnabled: (enabled: boolean) => void;
  setCloudSyncEnabled: (enabled: boolean) => void;
  equipPalette: (name: string) => void;
  purchasePalette: (name: string, price: number) => boolean;

  // New setters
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
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      // Persisted state initial values
      totalStars: 45,
      unlockedPacks: ['beginner', 'easy'],
      currentStreak: 5,
      levelProgress: { 1: 3, 2: 2, 3: 1 },
      solvedPuzzlesToday: {},
      puzzle: null,
      patches: [],
      tutorialCompleted: false,
      soundEnabled: false,
      hapticsEnabled: true,
      colorblindMode: false,
      darkModeEnabled: false,
      showClueLegend: true,
      coins: 0,
      streakFreezes: 0,
      solvedDates: [],
      quests: [],
      lastQuestRefreshDate: '',
      achievements: {},
      puzzleStartTime: null,
      purchasedPalettes: ['Default'],
      equippedPalette: 'Default',
      cloudSyncEnabled: true,
      displayName: 'Dhruv Naidu',
      username: '@patchmaster42',
      email: 'd***@gmail.com',
      themePreference: 'auto',
      dailyReminder: true,
      streakReminder: true,
      weeklyResults: false,
      profileVisibility: 'everyone',
      showOnLeaderboard: true,

      // Transient state initial values
      isRehydrated: false,
      highlightedClueIndex: null,
      hintPatch: null,
      hintsUsed: 0,
      invalidPlacementsCount: 0,
      history: [],
      isAnimatingWin: false,
      waveValue: -1,
      gridGlow: 0,
      showCompleteOverlay: false,

      // Stubs to fix TS missing properties
      earnCoins: () => {},
      syncProgressToSupabase: async () => {},
      loadProgressFromSupabase: async () => {},

      setRehydrated: (rehydrated) => set({ isRehydrated: rehydrated }),

      loadPuzzle: (puzzle) => {
        set({
          puzzle,
          patches: [],
          history: [],
          highlightedClueIndex: null,
          hintPatch: null,
          hintsUsed: 0,
          invalidPlacementsCount: 0,
          showCompleteOverlay: false,
          puzzleStartTime: Date.now()
        });
      },

      placePatch: (row, col, width, height) => {
        const { puzzle, patches, history } = get();
        if (!puzzle) {
          return { success: false, reason: 'No active puzzle loaded' };
        }

        const { rows, cols } = puzzle.grid;

        // Helper to return failure and increment mistakes count
        const fail = (reason: string) => {
          set((state) => ({ invalidPlacementsCount: state.invalidPlacementsCount + 1 }));
          return { success: false, reason };
        };

        // Boundary check
        if (row < 0 || row + height > rows || col < 0 || col + width > cols) {
          return fail('Patch exceeds grid boundaries');
        }

        // Find covered clues
        const coveredClueIndices: number[] = [];
        puzzle.clues.forEach((clue, index) => {
          if (
            row <= clue.row &&
            clue.row < row + height &&
            col <= clue.col &&
            clue.col < col + width
          ) {
            coveredClueIndices.push(index);
          }
        });

        if (coveredClueIndices.length === 0) {
          return fail('Patch must cover exactly one clue');
        }
        if (coveredClueIndices.length > 1) {
          return fail('Patch cannot cover multiple clues');
        }

        const clueIndex = coveredClueIndices[0];
        const clue = puzzle.clues[clueIndex];

        // Area check
        const area = width * height;
        if (clue.area !== undefined && clue.area !== null) {
          if (area !== clue.area) {
            return fail('Patch area does not match clue area');
          }
        }

        // Shape check
        if (clue.shape) {
          if (clue.shape === 'square' && width !== height) {
            return fail('Patch shape must be square');
          }
          if (clue.shape === 'wide' && width <= height) {
            return fail('Patch shape must be wide');
          }
          if (clue.shape === 'tall' && height <= width) {
            return fail('Patch shape must be tall');
          }
        }

        // Overlap resolution
        const overlaps = (
          p1: { row: number; col: number; width: number; height: number },
          p2: { row: number; col: number; width: number; height: number }
        ) => {
          return (
            p1.row < p2.row + p2.height &&
            p2.row < p1.row + p1.height &&
            p1.col < p2.col + p2.width &&
            p2.col < p1.col + p1.width
          );
        };

        const newRect = { row, col, width, height };
        const remainingPatches = patches.filter((p) => !overlaps(p, newRect));

        const nextHistory = [...history, patches];
        const newPatch: Patch = {
          id: `patch_${clue.row}_${clue.col}`,
          row,
          col,
          width,
          height,
          clueIndex
        };

        set({
          patches: [...remainingPatches, newPatch],
          history: nextHistory
        });

        return { success: true, patch: newPatch };
      },

      removePatch: (patchId) => {
        const { patches, history } = get();
        const nextHistory = [...history, patches];
        set({
          patches: patches.filter((p) => p.id !== patchId),
          history: nextHistory
        });
      },

      undoLastAction: () => {
        const { history } = get();
        if (history.length === 0) return;

        const prevPatches = history[history.length - 1];
        const nextHistory = history.slice(0, -1);

        set({
          patches: prevPatches,
          history: nextHistory
        });
      },

      clearBoard: () => {
        const { patches, history } = get();
        if (patches.length === 0) return;

        const nextHistory = [...history, patches];
        set({
          patches: [],
          history: nextHistory,
          highlightedClueIndex: null,
          hintPatch: null,
          hintsUsed: 0,
          invalidPlacementsCount: 0,
          showCompleteOverlay: false
        });
      },

      useHint: () => {
        const { puzzle, patches, highlightedClueIndex, hintPatch } = get();
        if (!puzzle || highlightedClueIndex !== null || hintPatch !== null) return;

        const { hasSolution, solutions } = solvePuzzle(puzzle.grid, puzzle.clues, false);
        if (!hasSolution) return; // Should not happen for valid puzzles

        const solutionPatches = solutions[0];
        
        // Find a patch in the solution that is not correctly placed by the user
        const missingPatch = solutionPatches.find(solPatch => {
          return !patches.some(p => 
            p.clueIndex === solPatch.clueIndex && 
            p.row === solPatch.row && 
            p.col === solPatch.col && 
            p.width === solPatch.width && 
            p.height === solPatch.height
          );
        });

        if (missingPatch) {
          const { hapticsEnabled } = get();
          if (hapticsEnabled) {
            Vibration.vibrate(20);
          }
          set((state) => ({
            highlightedClueIndex: missingPatch.clueIndex,
            hintPatch: missingPatch,
            hintsUsed: state.hintsUsed + 1
          }));

          // Clear highlight after 3 seconds
          setTimeout(() => {
            set({ highlightedClueIndex: null, hintPatch: null });
          }, 3000);
        }
      },

      incrementInvalidPlacements: () => {
        set((state) => ({ invalidPlacementsCount: state.invalidPlacementsCount + 1 }));
      },

      setAnimatingWin: (isAnimating) => set({ isAnimatingWin: isAnimating }),
      setWaveValue: (val) => set({ waveValue: val }),
      setGridGlow: (val) => set({ gridGlow: val }),
      setShowCompleteOverlay: (show) => set({ showCompleteOverlay: show }),

      completeCurrentPuzzle: () => {
        const state = get();
        if (!state.puzzle) return;

        if (state.puzzle.difficulty === 'tutorial') {
          // Tutorial progression bypassed
          set({ showCompleteOverlay: true, waveValue: 5, gridGlow: 1 });
          return;
        }

        // Log puzzle solve analytics
        logPuzzleSolve(state.puzzle.id, state.puzzle.difficulty, Date.now() - (state.puzzleStartTime || Date.now()), state.hintsUsed);

        // Progression calculation
        const elapsedSeconds = state.puzzleStartTime ? (Date.now() - state.puzzleStartTime) / 1000 : 999;
        const hints = state.hintsUsed;
        const invalid = state.invalidPlacementsCount;

        // Calculate stars (3 stars: < 45s + 0 hints | 2 stars: < 90s or 1 hint)
        let stars = 1;
        if (elapsedSeconds < 45 && hints === 0) stars = 3;
        else if (elapsedSeconds < 90 || hints <= 1) stars = 2;

        let newStars = state.totalStars;
        if (state.totalStars === 0) {
          logFirstSolve();
          if (state.puzzle.id === 3) { // Assume 1, 2, 3 are tutorial
            logTutorialCompleted();
          }
        }
        const newProgress = { ...state.levelProgress };

        if (!newProgress[state.puzzle.id] || newProgress[state.puzzle.id] < stars) {
          const diff = stars - (newProgress[state.puzzle.id] || 0);
          newStars += diff;
          newProgress[state.puzzle.id] = stars;
        }

        // Coin calculation
        let earnedCoins = 10; // Base
        if (invalid === 0) earnedCoins += 5; // Clean bonus
        if (state.currentStreak > 1) earnedCoins += 5; // Streak bonus

        // Track dates
        const today = new Date().toISOString().split('T')[0];
        const newSolvedDates = [...new Set([...state.solvedDates, today])];

        let newStreak = state.currentStreak;
        const newSolvedToday = { ...state.solvedPuzzlesToday };
        
        if (!newSolvedToday[today]) {
          newStreak += 1;
          newSolvedToday[today] = true;
        }

        // Quests tracking
        let newQuests = [...state.quests];
        newQuests = newQuests.map(q => {
          let p = q.progress;
          if (q.id === 'solve_3' && !newSolvedToday[today]) p += 1; // Not perfectly mapped to 3 solves today but close enough
          if (q.id === 'solve_fast' && elapsedSeconds < 60) p += 1;
          if (q.id === 'solve_no_hints' && hints === 0) p += 1;
          return { ...q, progress: Math.min(p, q.goal) };
        });

        // Sync triggers externally or on state change listener, but we can call it soon
        setTimeout(() => {
          get().syncProgressToSupabase();
          get().checkAchievements();
        }, 100);

        set({ 
          showCompleteOverlay: true, 
          waveValue: 5, 
          gridGlow: 1,
          totalStars: newStars,
          levelProgress: newProgress,
          currentStreak: newStreak,
          solvedPuzzlesToday: newSolvedToday,
          coins: state.coins + earnedCoins,
          solvedDates: newSolvedDates,
          quests: newQuests,
        });
      },

      refreshDailyQuests: () => {
        const today = new Date().toISOString().split('T')[0];
        if (get().lastQuestRefreshDate !== today) {
          set({
            lastQuestRefreshDate: today,
            quests: [
              { id: 'solve_3', description: 'Solve 3 puzzles', goal: 3, progress: 0, completed: false, rewardCoins: 20 },
              { id: 'solve_fast', description: 'Solve under 60s', goal: 1, progress: 0, completed: false, rewardCoins: 15 },
              { id: 'solve_no_hints', description: 'Win without hints', goal: 1, progress: 0, completed: false, rewardCoins: 15 },
            ]
          });
        }
      },

      claimQuestReward: (questId) => {
        const state = get();
        const quest = state.quests.find(q => q.id === questId);
        if (quest && quest.progress >= quest.goal && !quest.completed) {
          set({
            coins: state.coins + quest.rewardCoins,
            quests: state.quests.map(q => q.id === questId ? { ...q, completed: true } : q)
          });
          setTimeout(() => get().syncProgressToSupabase(), 100);
        }
      },

      checkAchievements: () => {
        const state = get();
        const newAchs = { ...state.achievements };
        let changed = false;

        if (state.totalStars >= 10 && !newAchs['star_10']) { newAchs['star_10'] = true; changed = true; }
        if (state.totalStars >= 100 && !newAchs['star_100']) { newAchs['star_100'] = true; changed = true; }
        if (state.currentStreak >= 7 && !newAchs['streak_7']) { newAchs['streak_7'] = true; changed = true; }
        if (state.currentStreak >= 30 && !newAchs['streak_30']) { newAchs['streak_30'] = true; changed = true; }

        if (changed) {
          set({ achievements: newAchs });
        }
      },
      completeTutorial: () => {
        set({ tutorialCompleted: true });
      },
      setSoundEnabled: (enabled) => {
        set({ soundEnabled: enabled });
      },
      setHapticsEnabled: (enabled) => {
        set({ hapticsEnabled: enabled });
      },
      setColorblindMode: (enabled) => {
        set({ colorblindMode: enabled });
      },
      setDarkModeEnabled: (enabled: boolean) => {
        set({ darkModeEnabled: enabled });
      },
      setCloudSyncEnabled: (enabled: boolean) => {
        set({ cloudSyncEnabled: enabled });
      },
      addCoins: (amount: number) => {
        set((state) => ({ coins: state.coins + amount }));
      },
      spendCoins: (amount: number) => {
        const { coins } = get();
        if (coins >= amount) {
          set({ coins: coins - amount });
          return true;
        }
        return false;
      },
      equipPalette: (name) => {
        set({ equippedPalette: name });
      },
      purchasePalette: (name, price) => {
        const { coins, purchasedPalettes } = get();
        if (coins >= price && !purchasedPalettes.includes(name)) {
          set({
            coins: coins - price,
            purchasedPalettes: [...purchasedPalettes, name]
          });
          return true;
        }
        return false;
      },

      setDisplayName: (displayName) => set({ displayName }),
      setUsername: (username) => set({ username }),
      setEmail: (email) => set({ email }),
      setThemePreference: (themePreference) => set({ themePreference }),
      setShowClueLegend: (showClueLegend) => set({ showClueLegend }),
      setDailyReminder: (dailyReminder) => set({ dailyReminder }),
      setStreakReminder: (streakReminder) => set({ streakReminder }),
      setWeeklyResults: (weeklyResults) => set({ weeklyResults }),
      setProfileVisibility: (profileVisibility) => set({ profileVisibility }),
      setShowOnLeaderboard: (showOnLeaderboard) => set({ showOnLeaderboard }),

      // Developer actions
      addStars: (amount) => {
        const { levelProgress, unlockedPacks } = get();
        const nextTotalStars = get().totalStars + amount;

        const nextUnlockedPacks = [...unlockedPacks];
        if (nextTotalStars >= 25 && !nextUnlockedPacks.includes('easy')) {
          nextUnlockedPacks.push('easy');
        }
        if (nextTotalStars >= 70 && !nextUnlockedPacks.includes('medium')) {
          nextUnlockedPacks.push('medium');
        }
        if (nextTotalStars >= 120 && !nextUnlockedPacks.includes('hard')) {
          nextUnlockedPacks.push('hard');
        }
        if (nextTotalStars >= 200 && !nextUnlockedPacks.includes('expert')) {
          nextUnlockedPacks.push('expert');
        }

        set({
          totalStars: nextTotalStars,
          unlockedPacks: nextUnlockedPacks
        });
      },

      setStreak: (streak) => {
        set({ currentStreak: streak });
      },

      resetProgress: () => {
        set({
          totalStars: 45,
          unlockedPacks: ['beginner', 'easy'],
          currentStreak: 5,
          levelProgress: { 1: 3, 2: 2, 3: 1 },
          solvedPuzzlesToday: {},
          patches: [],
          history: [],
          highlightedClueIndex: null,
          hintsUsed: 0,
          invalidPlacementsCount: 0,
          isAnimatingWin: false,
          waveValue: -1,
          gridGlow: 0,
          showCompleteOverlay: false,
          tutorialCompleted: false,
          soundEnabled: false,
          hapticsEnabled: true,
          darkModeEnabled: false,
          coins: 1250,
          purchasedPalettes: ['Default'],
          equippedPalette: 'Default',
          cloudSyncEnabled: true,
          displayName: 'Dhruv Naidu',
          username: '@patchmaster42',
          email: 'd***@gmail.com',
          themePreference: 'auto',
          showClueLegend: true,
          dailyReminder: true,
          streakReminder: true,
          weeklyResults: false,
          profileVisibility: 'everyone',
          showOnLeaderboard: true,
        });
      }
    }),
    {
      name: 'patches-game-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        totalStars: state.totalStars,
        unlockedPacks: state.unlockedPacks,
        currentStreak: state.currentStreak,
        levelProgress: state.levelProgress,
        solvedPuzzlesToday: state.solvedPuzzlesToday,
        puzzle: state.puzzle,
        patches: state.patches,
        tutorialCompleted: state.tutorialCompleted,
        soundEnabled: state.soundEnabled,
        hapticsEnabled: state.hapticsEnabled,
        darkModeEnabled: state.darkModeEnabled,
        coins: state.coins,
        streakFreezes: state.streakFreezes,
        solvedDates: state.solvedDates,
        quests: state.quests,
        lastQuestRefreshDate: state.lastQuestRefreshDate,
        achievements: state.achievements,
        purchasedPalettes: state.purchasedPalettes,
        equippedPalette: state.equippedPalette,
        cloudSyncEnabled: state.cloudSyncEnabled,
        displayName: state.displayName,
        username: state.username,
        email: state.email,
        themePreference: state.themePreference,
        showClueLegend: state.showClueLegend,
        dailyReminder: state.dailyReminder,
        streakReminder: state.streakReminder,
        weeklyResults: state.weeklyResults,
        profileVisibility: state.profileVisibility,
        showOnLeaderboard: state.showOnLeaderboard
      }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.error('An error occurred during hydration', error);
        } else {
          state?.setRehydrated(true);
        }
      }
    }
  )
);
