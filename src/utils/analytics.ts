import analytics from '@react-native-firebase/analytics';
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';

export const logTutorialCompleted = async () => {
  if (isWeb) return;
  await analytics().logTutorialComplete();
};

export const logFirstSolve = async () => {
  if (isWeb) return;
  await analytics().logEvent('first_puzzle_solve', {
    item_name: 'Puzzle 1',
  });
};

export const logPuzzleSolve = async (levelId: number, difficulty: string, timeMs: number, hints: number) => {
  if (isWeb) return;
  await analytics().logEvent('puzzle_solve', {
    level_id: levelId,
    difficulty: difficulty,
    time_ms: timeMs,
    hints_used: hints,
  });
};

export const logSubscriptionPurchase = async (tier: string) => {
  if (isWeb) return;
  await analytics().logEvent('subscription_purchase', {
    tier: tier,
  });
};

export const logException = async (message: string, fatal = false) => {
  if (isWeb) return;
  await analytics().logEvent('app_exception', {
    description: message,
    fatal: fatal ? 1 : 0
  });
};
