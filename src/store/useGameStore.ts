import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Vibration } from 'react-native';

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

export interface GameState {
  // Persisted state
  totalStars: number;
  unlockedPacks: string[];
  currentStreak: number;
  levelProgress: Record<number, number>; // levelId -> stars
  solvedPuzzlesToday: Record<string, boolean>; // date -> solved
  puzzle: Puzzle | null;
  patches: Patch[];
  tutorialCompleted: boolean;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  darkModeEnabled: boolean;
  coins: number;
  purchasedPalettes: string[];
  equippedPalette: string;
  cloudSyncEnabled: boolean;

  // Transient state
  isRehydrated: boolean;
  highlightedClueIndex: number | null;
  hintsUsed: number;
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

  // Developer actions
  addStars: (amount: number) => void;
  setStreak: (streak: number) => void;
  resetProgress: () => void;

  setSoundEnabled: (enabled: boolean) => void;
  setHapticsEnabled: (enabled: boolean) => void;
  setDarkModeEnabled: (enabled: boolean) => void;
  setCloudSyncEnabled: (enabled: boolean) => void;
  addCoins: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  equipPalette: (name: string) => void;
  purchasePalette: (name: string, price: number) => boolean;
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
      tutorialCompleted: true,
      soundEnabled: false,
      hapticsEnabled: true,
      darkModeEnabled: false,
      coins: 1250,
      purchasedPalettes: ['Default'],
      equippedPalette: 'Default',
      cloudSyncEnabled: true,

      // Transient state initial values
      isRehydrated: false,
      highlightedClueIndex: null,
      hintsUsed: 0,
      invalidPlacementsCount: 0,
      history: [],
      isAnimatingWin: false,
      waveValue: -1,
      gridGlow: 0,
      showCompleteOverlay: false,

      setRehydrated: (rehydrated) => set({ isRehydrated: rehydrated }),

      loadPuzzle: (puzzle) => {
        set({
          puzzle,
          patches: [],
          history: [],
          highlightedClueIndex: null,
          hintsUsed: 0,
          invalidPlacementsCount: 0,
          showCompleteOverlay: false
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
          hintsUsed: 0,
          invalidPlacementsCount: 0,
          showCompleteOverlay: false
        });
      },

      useHint: () => {
        const { puzzle, patches, highlightedClueIndex } = get();
        if (!puzzle || highlightedClueIndex !== null) return;

        // Find the first clue index not covered by any patch
        const unsolvedClueIndex = puzzle.clues.findIndex(
          (_, idx) => !patches.some((p) => p.clueIndex === idx)
        );

        if (unsolvedClueIndex !== -1) {
          const { hapticsEnabled } = get();
          if (hapticsEnabled) {
            Vibration.vibrate(20);
          }
          set((state) => ({
            highlightedClueIndex: unsolvedClueIndex,
            hintsUsed: state.hintsUsed + 1
          }));

          // Clear highlight after 2 seconds
          setTimeout(() => {
            set({ highlightedClueIndex: null });
          }, 2000);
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
        const { puzzle, levelProgress, unlockedPacks, solvedPuzzlesToday, currentStreak, hintsUsed, invalidPlacementsCount } = get();
        if (!puzzle) return;

        // Calculate stars earned based on Section 04:
        // 3 stars: no hints used and no mistakes (invalid placements)
        // 2 stars: <= 1 hint OR made mistakes (invalid placements <= 2)
        // 1 star: multiple hints or many mistakes
        let starsEarned = 1;
        if (hintsUsed === 0 && invalidPlacementsCount === 0) {
          starsEarned = 3;
        } else if (hintsUsed <= 1 && invalidPlacementsCount <= 2) {
          starsEarned = 2;
        }

        const previousStars = levelProgress[puzzle.id] || 0;
        const nextLevelProgress = { ...levelProgress };
        let starsDiff = 0;
        if (starsEarned > previousStars) {
          nextLevelProgress[puzzle.id] = starsEarned;
          starsDiff = starsEarned - previousStars;
        }

        const newTotalStars = get().totalStars + starsDiff;

        // Pack unlocking logic
        const nextUnlockedPacks = [...unlockedPacks];
        if (newTotalStars >= 25 && !nextUnlockedPacks.includes('easy')) {
          nextUnlockedPacks.push('easy');
        }
        if (newTotalStars >= 70 && !nextUnlockedPacks.includes('medium')) {
          nextUnlockedPacks.push('medium');
        }
        if (newTotalStars >= 120 && !nextUnlockedPacks.includes('hard')) {
          nextUnlockedPacks.push('hard');
        }
        if (newTotalStars >= 200 && !nextUnlockedPacks.includes('expert')) {
          nextUnlockedPacks.push('expert');
        }

        // Streak tracking: if this puzzle is completed, update streak
        let nextStreak = currentStreak;
        const nextSolvedPuzzlesToday = { ...solvedPuzzlesToday };
        let isStreakMilestone = false;
        if (puzzle.date && !solvedPuzzlesToday[puzzle.date]) {
          nextSolvedPuzzlesToday[puzzle.date] = true;
          nextStreak = currentStreak + 1;
          if (nextStreak >= 7 && (nextStreak === 7 || nextStreak === 30 || nextStreak === 100 || nextStreak % 7 === 0)) {
            isStreakMilestone = true;
          }
        }

        const { hapticsEnabled } = get();
        if (hapticsEnabled && isStreakMilestone) {
          // Triple pulse — 30ms on, 20ms off, repeating × 3
          Vibration.vibrate([0, 30, 20, 30, 20, 30, 20, 30]);
        }

        set({
          levelProgress: nextLevelProgress,
          totalStars: newTotalStars,
          unlockedPacks: nextUnlockedPacks,
          currentStreak: nextStreak,
          solvedPuzzlesToday: nextSolvedPuzzlesToday,
          showCompleteOverlay: true
        });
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
      setDarkModeEnabled: (enabled) => {
        set({ darkModeEnabled: enabled });
      },
      setCloudSyncEnabled: (enabled) => {
        set({ cloudSyncEnabled: enabled });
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
          tutorialCompleted: true,
          soundEnabled: false,
          hapticsEnabled: true,
          darkModeEnabled: false,
          coins: 1250,
          purchasedPalettes: ['Default'],
          equippedPalette: 'Default',
          cloudSyncEnabled: true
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
        purchasedPalettes: state.purchasedPalettes,
        equippedPalette: state.equippedPalette,
        cloudSyncEnabled: state.cloudSyncEnabled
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
