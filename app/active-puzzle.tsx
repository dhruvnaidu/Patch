import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, Platform, Modal, Share, Dimensions } from 'react-native';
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

const { height: windowHeight, width: windowWidth } = Dimensions.get('window');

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
    setShowCompleteOverlay,
    currentStreak,
    levelProgress
  } = useGameStore();

  const [feedback, setFeedback] = useState<string | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [dragCellCount, setDragCellCount] = useState<number | null>(null);

  // Timer logic
  const isSolved = () => {
    if (!puzzle) return false;
    const totalArea = patches.reduce((sum, p) => sum + p.width * p.height, 0);
    const boardArea = puzzle.grid.rows * puzzle.grid.cols;
    if (totalArea !== boardArea) return false;
    return patches.length === puzzle.clues.length;
  };

  const solved = isSolved();

  useEffect(() => {
    // Reset timer when a new puzzle loads
    setElapsedTime(0);
    setIsPaused(false);
  }, [puzzle?.id]);

  useEffect(() => {
    if (solved || showCompleteOverlay || isPaused || isAnimatingWin) return;
    const interval = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [solved, showCompleteOverlay, isPaused, isAnimatingWin]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleInvalidPlacement = (reason: string) => {
    setFeedback(reason);
    setTimeout(() => {
      setFeedback((prev) => (prev === reason ? null : prev));
    }, 3000);
  };

  const isLevelUnlocked = (p: any) => {
    if (p.id >= 1 && p.id <= 100) {
      if (p.id === 1 || p.id === 21 || p.id === 41 || p.id === 61 || p.id === 81) {
        return true;
      }
      return levelProgress[p.id - 1] !== undefined;
    }
    if (p.difficulty === 'beginner') return true;
    return unlockedPacks.includes(p.difficulty);
  };

  const handleUndo = async () => {
    undoLastAction();
    await playSound('placement');
  };

  const handleClear = async () => {
    clearBoard();
    setElapsedTime(0);
    await playSound('rejection');
  };

  const handleHint = async () => {
    if (hintsUsed >= 3) {
      alert("No more hints available for this level!");
      return;
    }
    useHint();
    await playSound('unlock');
  };

  const handleRestartFromPause = async () => {
    clearBoard();
    setElapsedTime(0);
    setIsPaused(false);
    await playSound('rejection');
  };

  // Generate spoiler-free emoji share grid
  const getEmojiShareGrid = () => {
    if (!puzzle) return '';
    const emojiColors = ['🟩', '🟧', '🟦', '🟪', '🟨', '🟥', '🟫'];
    let gridString = '';
    for (let r = 0; r < puzzle.grid.rows; r++) {
      for (let c = 0; c < puzzle.grid.cols; c++) {
        const patch = patches.find(
          (p) => r >= p.row && r < p.row + p.height && c >= p.col && c < p.col + p.width
        );
        if (patch) {
          gridString += emojiColors[patch.clueIndex % emojiColors.length];
        } else {
          gridString += '⬜';
        }
      }
      gridString += '\n';
    }
    return gridString.trim();
  };

  const handleShare = async () => {
    if (!puzzle) return;
    const diffLabel = puzzle.difficulty.charAt(0).toUpperCase() + puzzle.difficulty.slice(1);
    const shareText = `Patches - Level ${puzzle.id} (${diffLabel})\nSolved in ${formatTime(
      elapsedTime
    )}\n💡 Hints: ${hintsUsed} | ⚠️ Mistakes: ${invalidPlacementsCount}\n🔥 ${currentStreak} day streak!\n\n${getEmojiShareGrid()}`;

    try {
      await Share.share({
        message: shareText,
      });
    } catch (error) {
      console.warn('Sharing failed', error);
    }
  };

  const renderCompleteOverlay = () => {
    if (!showCompleteOverlay || !puzzle) return null;

    let starsEarned = 1;
    if (hintsUsed === 0 && invalidPlacementsCount === 0) {
      starsEarned = 3;
    } else if (hintsUsed <= 1 && invalidPlacementsCount <= 2) {
      starsEarned = 2;
    }

    const getNextVirtualPuzzle = (currentPuzzle: any) => {
      const currentId = currentPuzzle.id;
      const isVirtual = currentId >= 1 && currentId <= 100;
      if (!isVirtual) return null;
      
      const nextId = currentId + 1;
      let packKey = 'beginner';
      let offset = 0;
      if (currentId >= 1 && currentId <= 20) {
        packKey = 'beginner';
        offset = 0;
      } else if (currentId >= 21 && currentId <= 40) {
        packKey = 'easy';
        offset = 20;
      } else if (currentId >= 41 && currentId <= 60) {
        packKey = 'medium';
        offset = 40;
      } else if (currentId >= 61 && currentId <= 80) {
        packKey = 'hard';
        offset = 60;
      } else if (currentId >= 81 && currentId <= 100) {
        packKey = 'expert';
        offset = 80;
      }
      
      const nextLevelIndex = nextId - offset - 1;
      if (nextLevelIndex >= 20) return null; // End of pack
      
      const packPuzzles = PRESET_PUZZLES.filter(p => p.difficulty === packKey);
      if (packPuzzles.length === 0) return null;
      const basePuzzle = packPuzzles[nextLevelIndex % packPuzzles.length];
      return {
        ...basePuzzle,
        id: nextId,
      };
    };

    const nextVirtual = getNextVirtualPuzzle(puzzle);
    const nextLevel = nextVirtual || PRESET_PUZZLES.find((p) => p.id === puzzle.id + 1);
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

    // Form share emoji rendering in overlay
    const emojiRows = getEmojiShareGrid().split('\n');

    return (
      <Modal visible={showCompleteOverlay} transparent={true} animationType="fade">
        <View style={styles.modalBackdrop}>
          {/* Confetti Burst */}
          <Confetti active={showCompleteOverlay} />

          <View style={[styles.bottomSheetCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.winTitle, { color: colors.primary }]}>Solved!</Text>

            {/* Star rating row */}
            <View style={styles.winStarsRow}>
              {[1, 2, 3].map((star) => (
                <Text
                  key={star}
                  style={[
                    styles.winStar,
                    { color: star <= starsEarned ? '#E9A825' : colors.textMuted },
                  ]}
                >
                  ★
                </Text>
              ))}
            </View>

            {/* Stats row */}
            <View style={[styles.winStatsContainer, { borderColor: colors.outline }]}>
              <View style={styles.winStatCol}>
                <Text style={[styles.winStatValue, { color: colors.text }]}>
                  {formatTime(elapsedTime)}
                </Text>
                <Text style={[styles.winStatLabel, { color: colors.textMuted }]}>Time</Text>
              </View>
              <View style={styles.winDivider} />
              <View style={styles.winStatCol}>
                <Text style={[styles.winStatValue, { color: colors.text }]}>{hintsUsed}</Text>
                <Text style={[styles.winStatLabel, { color: colors.textMuted }]}>Hints</Text>
              </View>
              <View style={styles.winDivider} />
              <View style={styles.winStatCol}>
                <Text style={[styles.winStatValue, { color: colors.text }]}>
                  {invalidPlacementsCount}
                </Text>
                <Text style={[styles.winStatLabel, { color: colors.textMuted }]}>Mistakes</Text>
              </View>
            </View>

            {/* Streak line */}
            <View style={styles.streakRow}>
              <Text style={styles.streakText}>🔥 {currentStreak} day streak!</Text>
            </View>

            {/* Spoiler-free emoji share grid preview */}
            <Text style={[styles.shareLabelText, { color: colors.textMuted }]}>
              Share your result
            </Text>
            <View style={[styles.emojiPreviewGrid, { backgroundColor: colors.surfaceContainer }]}>
              {emojiRows.map((rowText, i) => (
                <Text key={i} style={styles.emojiPreviewRow}>
                  {rowText}
                </Text>
              ))}
            </View>

            {/* Two button row */}
            <View style={styles.winButtonsRow}>
              <BouncyPressable
                style={[styles.winPillBtn, styles.winPillBtnOutlined, { borderColor: colors.outline }]}
                onPress={handleShare}
              >
                <Text style={[styles.winPillBtnTextOutlined, { color: colors.text }]}>Share</Text>
              </BouncyPressable>

              {nextLevel ? (
                <BouncyPressable
                  style={[
                    styles.winPillBtn,
                    styles.winPillBtnFilled,
                    { backgroundColor: colors.primary },
                    !nextLevelUnlocked && { backgroundColor: colors.surfaceContainerLow, opacity: 0.6 },
                  ]}
                  onPress={handleNextLevel}
                  disabled={!nextLevelUnlocked}
                >
                  <Text style={[styles.winPillBtnTextFilled, { color: '#ffffff' }]}>
                    {nextLevelUnlocked ? 'Next level' : 'Locked'}
                  </Text>
                </BouncyPressable>
              ) : (
                <BouncyPressable
                  style={[styles.winPillBtn, styles.winPillBtnFilled, { backgroundColor: colors.primary }]}
                  onPress={handleReplay}
                >
                  <Text style={[styles.winPillBtnTextFilled, { color: '#ffffff' }]}>Replay</Text>
                </BouncyPressable>
              )}
            </View>

            {/* Close Button */}
            <BouncyPressable
              style={styles.closeWinSheetBtn}
              onPress={() => setShowCompleteOverlay(false)}
            >
              <Text style={[styles.closeWinSheetText, { color: colors.textMuted }]}>Close</Text>
            </BouncyPressable>
          </View>
        </View>
      </Modal>
    );
  };

  const renderPauseOverlay = () => {
    if (!isPaused || !puzzle) return null;

    return (
      <Modal visible={isPaused} transparent={true} animationType="fade">
        <View style={[styles.modalBackdrop, { backgroundColor: 'rgba(26, 46, 41, 0.65)' }]}>
          <View style={[styles.pauseCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.pauseTitle, { color: colors.text }]}>Paused</Text>
            <Text style={[styles.pauseSubtitle, { color: colors.textMuted }]}>
              Timer stopped · {formatTime(elapsedTime)}
            </Text>

            <View style={styles.pauseButtonsContainer}>
              <BouncyPressable
                style={[styles.pausePillBtn, { backgroundColor: colors.primary }]}
                onPress={() => setIsPaused(false)}
              >
                <Text style={styles.pausePillBtnText}>Resume</Text>
              </BouncyPressable>

              <BouncyPressable
                style={[styles.pausePillBtn, styles.pauseBtnSecondary, { borderColor: colors.outline }]}
                onPress={() => {
                  setIsPaused(false);
                  router.push('/levels');
                }}
              >
                <Text style={[styles.pausePillBtnTextSecondary, { color: colors.text }]}>
                  ✕ Back to menu
                </Text>
              </BouncyPressable>

              <BouncyPressable
                style={[styles.pausePillBtn, styles.pauseBtnWarning, { backgroundColor: '#FCEBEB' }]}
                onPress={handleRestartFromPause}
              >
                <Text style={styles.pausePillBtnTextWarning}>Restart level</Text>
              </BouncyPressable>
            </View>
          </View>
        </View>
      </Modal>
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

  const difficultyLabel = puzzle.difficulty.charAt(0).toUpperCase() + puzzle.difficulty.slice(1);
  const subLabel = `${difficultyLabel} · ${puzzle.grid.rows}×${puzzle.grid.cols}`;

  // Expose HUD status string
  const renderHUDStatusText = () => {
    if (dragCellCount !== null) {
      return `drawing patch / ${dragCellCount} cells selected`;
    }
    return `patches placed: ${patches.length} / ${puzzle.clues.length}`;
  };

  return (
    <LinearGradient colors={gradients.background} style={styles.safeArea}>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.mainWrapper}>
          {/* Top Bar Navigation */}
          <View style={styles.gameTopBar}>
            <BouncyPressable
              style={styles.backNavBtn}
              onPress={handleUndo}
            >
              <Text style={[styles.backNavText, { color: colors.text }]}>← Undo</Text>
            </BouncyPressable>

            {/* Timer Center */}
            <View style={styles.timerCenterWrapper}>
              <Text style={[styles.timerDigitsText, { color: colors.text }]}>
                {formatTime(elapsedTime)}
              </Text>
              <Text style={[styles.timerSubLabel, { color: colors.textMuted }]}>
                Level {puzzle.id}
              </Text>
            </View>

            {/* Right Buttons: Help + Pause */}
            <View style={styles.rightTopBarButtons}>
              <BouncyPressable
                style={[styles.topIconBtn, { backgroundColor: colors.surface, borderColor: colors.outline }]}
                onPress={() => router.push('/how-to-play')}
              >
                <Text style={styles.topIconTextEmoji}>❓</Text>
              </BouncyPressable>

              <BouncyPressable
                style={[styles.topIconBtn, { backgroundColor: colors.surface, borderColor: colors.outline }]}
                onPress={() => setIsPaused(true)}
              >
                <Text style={styles.topIconTextEmoji}>⏸️</Text>
              </BouncyPressable>
            </View>
          </View>

          {/* Subtitle label */}
          <Text style={[styles.mutedDifficultyText, { color: colors.textMuted }]}>
            {subLabel}
          </Text>

          {/* Toast feedback */}
          {feedback && (
            <View style={styles.feedbackContainer}>
              <Text style={styles.feedbackText}>⚠️ {feedback}</Text>
            </View>
          )}

          {/* Centered Board Game */}
          <View style={styles.boardContainer}>
            <PuzzleBoard
              onInvalidPlacement={handleInvalidPlacement}
              onDragChange={setDragCellCount}
            />
          </View>

          {/* Bottom HUD */}
          <View style={styles.bottomHUDContainer}>
            {/* Undo left */}
            <BouncyPressable
              style={[styles.hudPillBtn, { backgroundColor: colors.surface, borderColor: colors.outline }]}
              onPress={handleUndo}
            >
              <Text style={[styles.hudBtnLabelText, { color: colors.text }]}>↩️ Undo</Text>
            </BouncyPressable>

            {/* Center Status Text */}
            <View style={styles.hudCenterStatus}>
              <Text
                style={[
                  styles.hudCenterStatusText,
                  { color: dragCellCount !== null ? colors.primary : colors.textMuted },
                ]}
                numberOfLines={1}
              >
                {renderHUDStatusText()}
              </Text>
            </View>

            {/* Hint right */}
            <BouncyPressable
              style={[
                styles.hudPillBtn,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.outline,
                  opacity: hintsUsed >= 3 ? 0.5 : 1,
                },
              ]}
              onPress={handleHint}
              disabled={hintsUsed >= 3}
            >
              <View style={styles.hintBtnInnerWrapper}>
                <Text style={styles.hudBtnLabelText}>💡 Hint</Text>
                {/* Remaining Hint Badge */}
                <View style={[styles.hintCountBadge, { backgroundColor: colors.primary }]}>
                  <Text style={styles.hintCountBadgeText}>{Math.max(0, 3 - hintsUsed)}</Text>
                </View>
              </View>
            </BouncyPressable>
          </View>
        </View>
      </SafeAreaView>

      {renderCompleteOverlay()}
      {renderPauseOverlay()}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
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
  mainWrapper: {
    flex: 1,
    paddingHorizontal: 16,
    justifyContent: 'space-between',
    paddingBottom: Platform.OS === 'ios' ? 12 : 24,
  },
  gameTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 70,
    marginTop: 8,
  },
  backNavBtn: {
    paddingVertical: 8,
    paddingHorizontal: 4,
    justifyContent: 'center',
  },
  backNavText: {
    fontSize: 16,
    fontWeight: '700',
  },
  timerCenterWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerDigitsText: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  timerSubLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 1,
  },
  rightTopBarButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  topIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 3,
      },
      android: {
        elevation: 1.5,
      },
    }),
  },
  topIconTextEmoji: {
    fontSize: 16,
  },
  mutedDifficultyText: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 1,
    marginTop: -8,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  feedbackContainer: {
    backgroundColor: '#FFCDD2',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    width: '100%',
    marginVertical: 4,
  },
  feedbackText: {
    color: '#C62828',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  boardContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  bottomHUDContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    height: 60,
    marginBottom: 10,
  },
  hudPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1.5,
    minWidth: 95,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.04,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  hudBtnLabelText: {
    fontSize: 13,
    fontWeight: '800',
  },
  hintBtnInnerWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  hintCountBadge: {
    position: 'absolute',
    top: -14,
    right: -24,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hintCountBadgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '900',
  },
  hudCenterStatus: {
    flex: 1,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hudCenterStatusText: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  // Modal styles
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(26, 46, 41, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomSheetCard: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: Platform.OS === 'ios' ? 34 : 24,
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -6 },
        shadowOpacity: 0.12,
        shadowRadius: 10,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  winTitle: {
    fontSize: 32,
    fontWeight: '900',
    marginBottom: 6,
  },
  winStarsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  winStar: {
    fontSize: 36,
  },
  winStatsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderWidth: 1.5,
    borderRadius: 16,
    paddingVertical: 12,
    width: '100%',
    marginBottom: 14,
  },
  winStatCol: {
    alignItems: 'center',
    flex: 1,
  },
  winStatValue: {
    fontSize: 16,
    fontWeight: '900',
  },
  winStatLabel: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
    textTransform: 'uppercase',
  },
  winDivider: {
    width: 1.5,
    height: 30,
    backgroundColor: 'rgba(0,0,0,0.06)',
  },
  streakRow: {
    marginBottom: 16,
  },
  streakText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#E07A5F', // Terracotta color
  },
  shareLabelText: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 6,
  },
  emojiPreviewGrid: {
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    minWidth: 140,
  },
  emojiPreviewRow: {
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: 2,
  },
  winButtonsRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  winPillBtn: {
    flex: 1,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  winPillBtnOutlined: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
  },
  winPillBtnFilled: {
    // Dynamic
  },
  winPillBtnTextOutlined: {
    fontSize: 15,
    fontWeight: '800',
  },
  winPillBtnTextFilled: {
    fontSize: 15,
    fontWeight: '800',
  },
  closeWinSheetBtn: {
    marginTop: 14,
    paddingVertical: 8,
  },
  closeWinSheetText: {
    fontSize: 13,
    fontWeight: '700',
  },
  // Pause modal card
  pauseCard: {
    width: '80%',
    maxWidth: 320,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  pauseTitle: {
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 6,
  },
  pauseSubtitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 24,
  },
  pauseButtonsContainer: {
    width: '100%',
    gap: 12,
  },
  pausePillBtn: {
    width: '100%',
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pausePillBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
  pauseBtnSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
  },
  pausePillBtnTextSecondary: {
    fontSize: 14,
    fontWeight: '800',
  },
  pauseBtnWarning: {
    // Dynamic
  },
  pausePillBtnTextWarning: {
    color: '#D32F2F',
    fontSize: 14,
    fontWeight: '800',
  },
  // Full backdrops for Help Screen
  modalFullBackdrop: {
    flex: 1,
  },
  helpHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 60,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  backBtnCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIconText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  helpTitleText: {
    fontSize: 20,
    fontWeight: '900',
  },
  helpScrollContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  helpSection: {
    marginBottom: 24,
  },
  helpSectionHeader: {
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  helpBodyText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  clueTypesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 4,
  },
  clueHelpCard: {
    width: '48%',
    borderRadius: 12,
    padding: 12,
  },
  clueHelpName: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 4,
  },
  clueHelpDesc: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
  },
  howToDrawStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 4,
  },
  drawStepBox: {
    flex: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.04)',
  },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  stepNumText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '900',
  },
  stepLabelText: {
    fontSize: 11,
    fontWeight: '800',
    textAlign: 'center',
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  tipIcon: {
    fontSize: 20,
  },
  tipTextText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
  },
  starsConditionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  goldStarsText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#E9A825',
    width: 45,
  },
  starConditionDesc: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
  },
  doneHelpBtn: {
    margin: 16,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneHelpBtnText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
});
