import { useEffect, useRef } from 'react';
import { Animated, Vibration } from 'react-native';
import { useGameStore } from '../store/useGameStore';
import { playSound } from '../utils/soundManager';

export function useWinAnimation() {
  const {
    puzzle,
    patches,
    isAnimatingWin,
    showCompleteOverlay,
    setAnimatingWin,
    setWaveValue,
    setGridGlow,
    completeCurrentPuzzle,
    hapticsEnabled
  } = useGameStore();

  const waveAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  // Determine if the board is completely solved (all cells filled, patches equal clue count)
  const isSolved = puzzle !== null &&
    patches.length === puzzle.clues.length &&
    patches.reduce((sum, p) => sum + p.width * p.height, 0) === puzzle.grid.rows * puzzle.grid.cols;

  useEffect(() => {
    if (isSolved && !isAnimatingWin && !showCompleteOverlay) {
      // Initialize states
      setAnimatingWin(true);
      setWaveValue(0);
      setGridGlow(0);

      playSound('solve');

      if (hapticsEnabled) {
        Vibration.vibrate(120);
      }

      const rows = puzzle.grid.rows;
      const cols = puzzle.grid.cols;
      // Max possible row + col value represents the bottom-right corner diagonal
      const maxDiag = (rows - 1) + (cols - 1);

      waveAnim.setValue(0);
      glowAnim.setValue(0);

      // Bind Animated values to Zustand store reactively
      const waveListenerId = waveAnim.addListener(({ value }) => {
        setWaveValue(value);
      });

      const glowListenerId = glowAnim.addListener(({ value }) => {
        setGridGlow(value);
      });

      // Animation Sequence:
      // 1. Wave: passes across patches diagonally in 800ms
      // 2. Glow: grid glow pulses (fade-in then fade-out) in 300ms total
      Animated.sequence([
        Animated.timing(waveAnim, {
          toValue: maxDiag + 2, // slightly overshoot to ensure the wave completely exits the grid
          duration: 800,
          useNativeDriver: false,
        }),
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: false,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: false,
        })
      ]).start(() => {
        // Cleanup listeners
        waveAnim.removeListener(waveListenerId);
        glowAnim.removeListener(glowListenerId);

        // Reset animation states
        setWaveValue(-1);
        setGridGlow(0);
        setAnimatingWin(false);

        // Award stars and trigger level complete overlay
        completeCurrentPuzzle();
      });
    }
  }, [
    isSolved,
    isAnimatingWin,
    showCompleteOverlay,
    puzzle,
    waveAnim,
    glowAnim,
    setAnimatingWin,
    setWaveValue,
    setGridGlow,
    completeCurrentPuzzle
  ]);
}
