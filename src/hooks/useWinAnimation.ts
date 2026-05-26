import { useCallback } from 'react';
import { 
  SharedValue, 
  withDelay, 
  withSequence, 
  withSpring, 
  withTiming 
} from 'react-native-reanimated';
import { playSound } from '../utils/soundManager';
import { Patch } from '../store/useGameStore';

// Type mapping to hold Reanimated shared values for each patch ID
export type PatchAnimationRefs = Record<
  string, 
  { scale: SharedValue<number>; opacity: SharedValue<number> }
>;

export function useWinAnimation() {
  /**
   * Triggers the staggered wave animation across the provided patches.
   * 
   * @param patches The array of placed patches to iterate through
   * @param patchRefs A dictionary mapping patch IDs to their Reanimated SharedValues
   */
  const triggerWinAnimation = useCallback((patches: Patch[], patchRefs: PatchAnimationRefs) => {
    // 1. Play the win chime via our low-latency sound manager
    playSound('chime-win');

    // 2. Iterate through the array of placed patches
    patches.forEach((patch) => {
      const refs = patchRefs[patch.id];
      if (refs) {
        // 3. Stagger the wave based on position (row + col simulates a top-left to bottom-right sweep)
        const staggerDelay = (patch.row + patch.col) * 120;

        // 4. Scale sequence: Pop up to 1.05, then satisfying spring back to 1.0
        refs.scale.value = withDelay(
          staggerDelay,
          withSequence(
            withTiming(1.05, { duration: 150 }),
            withSpring(1, { damping: 12, stiffness: 200 })
          )
        );

        // 5. Opacity sequence: Flash/Brighten slightly (lowering opacity exposes the white background), then fade back
        refs.opacity.value = withDelay(
          staggerDelay,
          withSequence(
            withTiming(0.6, { duration: 150 }),
            withTiming(1, { duration: 300 })
          )
        );
      }
    });
  }, []);

  return { triggerWinAnimation };
}
