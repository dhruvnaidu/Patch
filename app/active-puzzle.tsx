import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import PuzzleBoard from '../src/components/PuzzleBoard';
import Confetti from '../src/components/Confetti';
import BouncyPressable from '../src/components/BouncyPressable';
import { useGameStore, Puzzle } from '../src/store/useGameStore';
import { useWinAnimation } from '../src/hooks/useWinAnimation';
import { PRESET_PUZZLES } from '../src/store/presetPuzzles';
import { useTheme } from '../src/styles/theme';
import { playSound } from '../src/utils/soundManager';

export default function ActivePuzzleScreen() {
  useWinAnimation();
  const router = useRouter();
  const { colors, gradients, isDark, stitchedBorder } = useTheme();

  const {
    puzzle,
    patches,
    loadPuzzle,
    undoLastAction,
    clearBoard,
    totalStars,
    unlockedPacks,
    useHint,
    hintsUsed,
    invalidPlacementsCount,
    isAnimatingWin,
    showCompleteOverlay,
    setShowCompleteOverlay
  } = useGameStore();

  const [feedback, setFeedback] = useState<string | null>(null);

  const handleInvalidPlacement = (reason: string) => {
    setFeedback(reason);
    setTimeout(() => {
      setFeedback(prev => prev === reason ? null : prev);
    }, 3000);
  };

  const isSolved = () => {
    if (!puzzle) return false;
    const totalArea = patches.reduce((sum, p) => sum + p.width * p.height, 0);
    const boardArea = puzzle.grid.rows * puzzle.grid.cols;
    if (totalArea !== boardArea) return false;
    return patches.length === puzzle.clues.length;
  };

  const solved = isSolved();

  const isLevelUnlocked = (p: any) => {
    if (p.difficulty === 'beginner') return true;
    return unlockedPacks.includes(p.difficulty);
  };

  const handleUndo = async () => {
    undoLastAction();
    await playSound('placement');
  };

  const handleClear = async () => {
    clearBoard();
    await playSound('rejection');
  };

  const handleHint = async () => {
    useHint();
    await playSound('unlock');
  };

  const renderCompleteOverlay = () => {
    if (!showCompleteOverlay || !puzzle) return null;

    let currentLevelStars = 1;
    if (hintsUsed === 0 && invalidPlacementsCount === 0) {
      currentLevelStars = 3;
    } else if (hintsUsed <= 1 && invalidPlacementsCount <= 2) {
      currentLevelStars = 2;
    }

    const currentLevelStarsString = '⭐'.repeat(currentLevelStars) + '☆'.repeat(3 - currentLevelStars);

    const nextLevelId = puzzle.id + 1;
    const nextLevel = PRESET_PUZZLES.find(p => p.id === nextLevelId);
    const nextLevelUnlocked = nextLevel ? isLevelUnlocked(nextLevel) : false;

    const handleNextLevel = async () => {
      if (nextLevel) {
        await playSound('unlock');
        loadPuzzle(nextLevel);
        setFeedback(null);
      }
    };

    const handleReplay = async () => {
      await playSound('unlock');
      loadPuzzle(puzzle);
    };

    return (
      <View style={[styles.overlayContainer, { backgroundColor: isDark ? 'rgba(7, 13, 18, 0.9)' : 'rgba(74, 222, 128, 0.8)' }]}>
        {/* Confetti Burst */}
        <Confetti active={showCompleteOverlay} />

        <View style={[styles.overlayCard, { backgroundColor: colors.background, borderColor: colors.primary }]}>
          <Text style={[styles.overlayTitle, { color: colors.primary }]}>🎉 LEVEL COMPLETE! 🎉</Text>
          <Text style={[styles.overlaySubtitle, { color: colors.textMuted }]}>Level {puzzle.id} ({puzzle.difficulty})</Text>

          <View style={styles.starsContainer}>
            <Text style={styles.overlayStars}>{currentLevelStarsString}</Text>
          </View>

          {currentLevelStars === 3 && (
            <View style={[styles.perfectBadge, { backgroundColor: isDark ? '#1C3D32' : '#E8FDF0', borderColor: colors.primary }]}>
              <Text style={[styles.perfectBadgeText, { color: colors.primary }]}>✨ PERFECT SOLVE ✨</Text>
            </View>
          )}

          <View style={[styles.overlayStatsCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.overlayStatRow}>
              <Text style={[styles.overlayStatLabel, { color: colors.textMuted }]}>Hints Used:</Text>
              <Text style={[styles.overlayStatValue, { color: colors.secondary }]}>{hintsUsed} 💡</Text>
            </View>
            <View style={styles.overlayStatRow}>
              <Text style={[styles.overlayStatLabel, { color: colors.textMuted }]}>Mistakes Made:</Text>
              <Text style={[styles.overlayStatValue, { color: colors.tertiary }]}>{invalidPlacementsCount} ⚠️</Text>
            </View>
            <View style={styles.overlayStatRow}>
              <Text style={[styles.overlayStatLabel, { color: colors.textMuted }]}>Total Stars:</Text>
              <Text style={[styles.overlayStatValue, { color: colors.primary }]}>{totalStars} ★</Text>
            </View>
          </View>

          <View style={styles.overlayButtons}>
            {nextLevel ? (
              <BouncyPressable
                style={[
                  styles.overlayButton,
                  styles.overlayPrimaryButton,
                  { backgroundColor: colors.primary, borderColor: colors.primary },
                  !nextLevelUnlocked && styles.overlayDisabledButton
                ]}
                onPress={handleNextLevel}
                disabled={!nextLevelUnlocked}
              >
                <Text style={[styles.overlayPrimaryButtonText, { color: '#ffffff' }]}>
                  {nextLevelUnlocked ? 'Next Level ➔' : `Locked 🔒 (${nextLevel.difficulty})`}
                </Text>
              </BouncyPressable>
            ) : (
              <Text style={[styles.allSolvedText, { color: colors.secondary }]}>🏆 All levels solved! 🏆</Text>
            )}

            <View style={styles.overlaySecondaryButtonsRow}>
              <BouncyPressable 
                style={[styles.overlayButton, styles.overlaySecondaryButton, { borderColor: colors.primary }]} 
                onPress={handleReplay}
              >
                <Text style={[styles.overlaySecondaryButtonText, { color: colors.primary }]}>Replay</Text>
              </BouncyPressable>

              <BouncyPressable 
                style={[styles.overlayButton, styles.overlayCloseButton, { backgroundColor: colors.surfaceContainer, borderColor: colors.outline }]} 
                onPress={() => setShowCompleteOverlay(false)}
              >
                <Text style={[styles.overlaySecondaryButtonText, { color: colors.text }]}>Close</Text>
              </BouncyPressable>
            </View>
          </View>
        </View>
      </View>
    );
  };

  if (!puzzle) {
    return (
      <LinearGradient colors={gradients.background} style={styles.safeArea}>
        <SafeAreaView style={[styles.safeArea, styles.center]}>
          <Text style={[styles.noPuzzleText, { color: colors.textMuted }]}>No puzzle loaded.</Text>
          <BouncyPressable 
            style={[styles.backButton, { backgroundColor: colors.primary }]} 
            onPress={() => router.push('/levels')}
          >
            <Text style={[styles.backButtonText, { color: '#ffffff' }]}>Go to Level Select</Text>
          </BouncyPressable>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={gradients.background} style={styles.safeArea}>
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.gameHeader}>
            <BouncyPressable 
              style={[styles.backIconHeaderCircle, { backgroundColor: colors.surface, borderColor: colors.outline }]}
              onPress={() => router.back()}
            >
              <Text style={[styles.backIconText, { color: colors.text }]}>←</Text>
            </BouncyPressable>
            <Text style={[styles.gameTitle, { color: colors.text }]}>Level {puzzle.id}</Text>
            <Text style={[styles.gameSubtitle, { color: colors.textMuted }]}>
              {puzzle.difficulty.toUpperCase()} • {puzzle.grid.rows}x{puzzle.grid.cols} Grid
            </Text>
          </View>

          {/* Play Stats Row */}
          <View style={[styles.statsRow, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
            <View style={styles.statsCol}>
              <Text style={[styles.statsLabel, { color: colors.textMuted }]}>Patches placed:</Text>
              <Text style={[styles.statsValue, { color: colors.text }]}>{patches.length} / {puzzle.clues.length}</Text>
            </View>
            <View style={styles.statsCol}>
              <Text style={[styles.statsLabel, { color: colors.textMuted }]}>Hints used:</Text>
              <Text style={[styles.statsValue, { color: colors.secondary }]}>💡 {hintsUsed}</Text>
            </View>
            <View style={styles.statsCol}>
              <Text style={[styles.statsLabel, { color: colors.textMuted }]}>Mistakes:</Text>
              <Text style={[styles.statsValue, { color: colors.tertiary }]}>⚠️ {invalidPlacementsCount}</Text>
            </View>
          </View>

          {/* Completed Status Banner */}
          {solved && !isAnimatingWin && !showCompleteOverlay && (
            <View style={[styles.solveBanner, { backgroundColor: isDark ? '#1C3D32' : '#E8FDF0', borderColor: colors.primary }]}>
              <Text style={[styles.solveTitle, { color: colors.primary }]}>🎉 Level Completed! 🎉</Text>
              <Text style={[styles.solveSubtitle, { color: colors.text }]}>
                You earned: {
                  (hintsUsed === 0 && invalidPlacementsCount === 0) ? '★★★ (Perfect!)' :
                  (hintsUsed <= 1 && invalidPlacementsCount <= 2) ? '★★☆ (Good!)' : '★☆☆ (Solved)'
                }
              </Text>
            </View>
          )}

          {/* Feedback Toast */}
          {feedback && (
            <View style={styles.feedbackContainer}>
              <Text style={styles.feedbackText}>⚠️ {feedback}</Text>
            </View>
          )}

          {/* Game Board */}
          <View style={styles.boardWrapper}>
            <PuzzleBoard onInvalidPlacement={handleInvalidPlacement} />
          </View>

          {/* Bottom Actions Row */}
          <View style={styles.actionsRow}>
            <BouncyPressable 
              style={[styles.actionButton, { backgroundColor: colors.surface, borderColor: colors.outline }]} 
              onPress={handleUndo}
            >
              <Text style={[styles.actionButtonText, { color: colors.text }]}>Undo Last</Text>
            </BouncyPressable>

            <BouncyPressable 
              style={[styles.actionButton, { backgroundColor: colors.surface, borderColor: colors.outline }]} 
              onPress={handleHint}
            >
              <Text style={[styles.actionButtonText, { color: colors.secondary }]}>💡 Hint</Text>
            </BouncyPressable>

            <BouncyPressable 
              style={[styles.actionButton, { backgroundColor: colors.surface, borderColor: colors.outline }]} 
              onPress={handleClear}
            >
              <Text style={[styles.actionButtonText, { color: colors.tertiary }]}>Clear</Text>
            </BouncyPressable>
          </View>

          {/* Instructions Card */}
          <View style={[styles.instructionsCard, stitchedBorder, { backgroundColor: colors.surface }]}>
            <Text style={[styles.instructionsTitle, { color: colors.text }]}>How to Play:</Text>
            <Text style={[styles.instructionsText, { color: colors.textMuted }]}>
              • <Text style={[styles.bold, { color: colors.text }]}>Draw a patch</Text>: Touch and drag a rectangle over the grid.
            </Text>
            <Text style={[styles.instructionsText, { color: colors.textMuted }]}>
              • <Text style={[styles.bold, { color: colors.text }]}>Clue Rules</Text>: Each patch must cover exactly one clue cell. Area and shape must match the clue.
            </Text>
            <Text style={[styles.instructionsText, { color: colors.textMuted }]}>
              • <Text style={[styles.bold, { color: colors.text }]}>Remove a patch</Text>: Tap any placed patch on the board to dissolve it.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
      {renderCompleteOverlay()}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    padding: 16,
    alignItems: 'center',
    paddingBottom: 40,
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  noPuzzleText: {
    fontSize: 16,
    marginBottom: 20,
  },
  backButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 16,
  },
  backButtonText: {
    fontWeight: 'bold',
    fontSize: 14,
  },
  gameHeader: {
    marginVertical: 12,
    alignItems: 'center',
    width: '100%',
    position: 'relative',
  },
  backIconHeaderCircle: {
    position: 'absolute',
    left: 4,
    top: -4,
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  backIconText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  gameTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  gameSubtitle: {
    fontSize: 12,
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    borderWidth: 1.5,
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  statsCol: {
    alignItems: 'center',
    flex: 1,
  },
  statsLabel: {
    fontSize: 11,
    marginBottom: 2,
  },
  statsValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  feedbackContainer: {
    backgroundColor: '#FFCDD2',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginVertical: 4,
    width: '100%',
  },
  feedbackText: {
    color: '#C62828',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  solveBanner: {
    borderWidth: 1.5,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 20,
    width: '100%',
    alignItems: 'center',
    marginVertical: 6,
    ...Platform.select({
      ios: {
        shadowColor: '#4ADE80',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  solveTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  solveSubtitle: {
    fontSize: 13,
    fontWeight: '600',
  },
  boardWrapper: {
    marginVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 16,
    marginTop: 10,
  },
  actionButton: {
    flex: 0.31,
    minHeight: 46,
    justifyContent: 'center',
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1.5,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  actionButtonText: {
    fontWeight: 'bold',
    fontSize: 13,
  },
  instructionsCard: {
    borderRadius: 24,
    padding: 16,
    width: '100%',
    marginBottom: 30,
    marginTop: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.02,
        shadowRadius: 4,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  instructionsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  instructionsText: {
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 6,
  },
  bold: {
    fontWeight: 'bold',
  },
  overlayContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  overlayCard: {
    borderWidth: 3,
    borderRadius: 28,
    padding: 24,
    width: '85%',
    maxWidth: 360,
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 15,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  overlayTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  overlaySubtitle: {
    fontSize: 14,
    marginBottom: 16,
    fontStyle: 'italic',
  },
  starsContainer: {
    marginVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlayStars: {
    fontSize: 36,
    letterSpacing: 8,
    color: '#FFB300',
    textAlign: 'center',
    fontWeight: 'bold',
    textShadowColor: 'rgba(255, 179, 0, 0.4)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  perfectBadge: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  perfectBadgeText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  overlayStatsCard: {
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 16,
    width: '100%',
    marginBottom: 20,
  },
  overlayStatRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  overlayStatLabel: {
    fontSize: 13,
  },
  overlayStatValue: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  overlayButtons: {
    width: '100%',
    alignItems: 'center',
    gap: 12,
  },
  overlayButton: {
    width: '100%',
    minHeight: 46,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
  },
  overlayPrimaryButton: {
    // Dynamic
  },
  overlayDisabledButton: {
    opacity: 0.6,
  },
  overlayPrimaryButtonText: {
    fontWeight: 'bold',
    fontSize: 14,
  },
  allSolvedText: {
    fontSize: 14,
    fontWeight: 'bold',
    marginVertical: 10,
  },
  overlaySecondaryButtonsRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    gap: 12,
  },
  overlaySecondaryButton: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  overlayCloseButton: {
    flex: 1,
  },
  overlaySecondaryButtonText: {
    fontWeight: 'bold',
    fontSize: 13,
  },
});
