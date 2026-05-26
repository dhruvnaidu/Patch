import React, { useState, useEffect } from 'react';
import { View, Text, SafeAreaView, Pressable, Modal, Share, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, withSequence } from 'react-native-reanimated';
import { Feather, Ionicons } from '@expo/vector-icons';
import PuzzleBoard from '../src/components/PuzzleBoard';
import Confetti from '../src/components/Confetti';
import { useGameStore } from '../src/store/useGameStore';
import { useAuthStore } from '../src/store/useAuthStore';
import { PRESET_PUZZLES } from '../src/store/presetPuzzles';
import { playSound } from '../src/utils/soundManager';
import { sharePuzzleResult } from '../src/utils/share';
import { loadRewardedAd, showRewardedAd } from '../src/utils/ads';

const { width, height } = Dimensions.get('window');

export default function ActivePuzzleScreen() {
  const router = useRouter();
  const { theme } = useUnistyles();

  const {
    puzzle,
    patches,
    loadPuzzle,
    undoLastAction,
    clearBoard,
    useHint,
    hintsUsed,
    invalidPlacementsCount,
    showCompleteOverlay,
    setShowCompleteOverlay,
    currentStreak,
    completeCurrentPuzzle,
  } = useGameStore();

  const { isPremium } = useAuthStore();

  const [elapsedTime, setElapsedTime] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [extraHints, setExtraHints] = useState(0);

  const pulseScale = useSharedValue(1);

  useEffect(() => {
    loadRewardedAd();
  }, []);

  useEffect(() => {
    if (!isPremium && hintsUsed >= (3 + extraHints)) {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.2, { duration: 500 }),
          withTiming(1, { duration: 500 })
        ),
        -1, // infinite
        true
      );
    } else {
      pulseScale.value = withTiming(1, { duration: 200 });
    }
  }, [hintsUsed, extraHints, isPremium]);

  const isSolved = () => {
    if (!puzzle) return false;
    const totalArea = patches.reduce((sum, p) => sum + p.width * p.height, 0);
    const boardArea = puzzle.grid.rows * puzzle.grid.cols;
    if (totalArea !== boardArea) return false;
    return patches.length === puzzle.clues.length;
  };

  const solved = isSolved();

  useEffect(() => {
    if (solved && !showCompleteOverlay) {
      completeCurrentPuzzle(); // this triggers overlay if logic in store hasn't
      setShowCompleteOverlay(true);
      playSound('unlock'); // replace with win sound
    }
  }, [solved]);

  useEffect(() => {
    setElapsedTime(0);
    setIsPaused(false);
    setExtraHints(0);
  }, [puzzle?.id]);

  useEffect(() => {
    if (solved || showCompleteOverlay || isPaused) return;
    const interval = setInterval(() => setElapsedTime((prev) => prev + 1), 1000);
    return () => clearInterval(interval);
  }, [solved, showCompleteOverlay, isPaused]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleNextLevel = async () => {
    await playSound('click');
    const nextLevel = PRESET_PUZZLES.find((p) => p.id === (puzzle?.id || 0) + 1);
    if (nextLevel) {
      setShowCompleteOverlay(false);
      loadPuzzle(nextLevel);
    } else {
      setShowCompleteOverlay(false);
      router.push('/(tabs)/levels');
    }
  };

  const handleReplay = async () => {
    await playSound('click');
    setShowCompleteOverlay(false);
    if (puzzle) loadPuzzle(puzzle);
  };

  const handleMenu = async () => {
    await playSound('click');
    setShowCompleteOverlay(false);
    router.push('/(tabs)/levels');
  };

  const handleShare = async () => {
    await playSound('click');
    if (puzzle) {
      await sharePuzzleResult(puzzle, patches, elapsedTime, hintsUsed);
    }
  };

  if (!puzzle) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Text style={{ color: theme.colors.text }}>No puzzle loaded</Text>
      </SafeAreaView>
    );
  }

  const diffLabel = puzzle.difficulty.charAt(0).toUpperCase() + puzzle.difficulty.slice(1);

  let starsEarned = 1;
  if (hintsUsed === 0 && invalidPlacementsCount === 0) starsEarned = 3;
  else if (hintsUsed <= 1 && invalidPlacementsCount <= 2) starsEarned = 2;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable onPress={() => router.push('/(tabs)/levels')} style={styles.iconBtn}>
          <Feather name="arrow-left" size={20} color={theme.colors.textMuted} />
        </Pressable>
        <View style={styles.headerInfo}>
          <Text style={styles.levelName}>Level {puzzle.id} · {diffLabel}</Text>
        </View>
        <View style={styles.timerBox}>
          <Text style={styles.timerText}>{formatTime(elapsedTime)}</Text>
        </View>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${Math.min(100, (patches.length / puzzle.clues.length) * 100)}%` }]} />
        </View>
      </View>

      <View style={styles.chipsRow}>
        <View style={styles.chip}><Text style={styles.chipText}>Square</Text></View>
        <View style={styles.chip}><Text style={styles.chipText}>Tall</Text></View>
        <View style={styles.chip}><Text style={styles.chipText}>Wide</Text></View>
      </View>

      <View style={styles.boardWrap}>
        <PuzzleBoard onInvalidPlacement={() => {}} onDragChange={() => {}} />
      </View>

      <View style={styles.tools}>
        <Pressable style={styles.toolBtn} onPress={() => { playSound('click'); undoLastAction(); }}>
          <Feather name="rotate-ccw" size={20} color={theme.colors.textMuted} />
        </Pressable>
        <Pressable 
          style={[styles.toolBtnCenter]} 
          onPress={() => { 
            if (isPremium || hintsUsed < (3 + extraHints)) {
              playSound('click'); 
              useHint(); 
            } else {
              // Trigger Ad
              playSound('click');
              setIsPaused(true);
              showRewardedAd(
                () => {
                  setExtraHints(prev => prev + 1);
                },
                () => {
                  setIsPaused(false);
                }
              );
            }
          }}
        >
          <Animated.View style={[{ transform: [{ scale: pulseScale }] }]}>
            <Feather 
              name={!isPremium && hintsUsed >= (3 + extraHints) ? "video" : "help-circle"} 
              size={24} 
              color={theme.colors.primary} 
            />
          </Animated.View>
          <View style={styles.hintBadge}>
            <Text style={styles.hintBadgeText}>
              {isPremium ? '∞' : Math.max(0, 3 + extraHints - hintsUsed)}
            </Text>
          </View>
        </Pressable>
        <Pressable style={styles.toolBtn} onPress={() => { playSound('click'); clearBoard(); }}>
          <Feather name="refresh-cw" size={20} color={theme.colors.textMuted} />
        </Pressable>
      </View>

      <View style={styles.bottomCard}>
        <Text style={styles.bottomCardText}>+25</Text>
        <Ionicons name="cash" size={16} color={theme.colors.coin} />
      </View>

      {/* Win Modal */}
      <Modal visible={showCompleteOverlay} transparent animationType="fade">
        <View style={styles.modalBg}>
          <Confetti active={showCompleteOverlay} />
          <View style={styles.winCard}>
            <Text style={styles.winTitle}>Level {puzzle.id} Complete!</Text>
            
            <View style={styles.winStars}>
              {[1, 2, 3].map((s) => (
                <Ionicons 
                  key={s} 
                  name="star" 
                  size={36} 
                  color={s <= starsEarned ? theme.colors.coin : theme.colors.surfaceContainer} 
                />
              ))}
            </View>

            <View style={styles.winStats}>
              <View style={styles.wstCol}>
                <Text style={styles.wstVal}>{formatTime(elapsedTime)}</Text>
                <Text style={styles.wstLabel}>Time</Text>
              </View>
              <View style={styles.wstCol}>
                <Text style={styles.wstVal}>{hintsUsed}</Text>
                <Text style={styles.wstLabel}>Hints</Text>
              </View>
              <View style={styles.wstCol}>
                <Text style={styles.wstVal}>{invalidPlacementsCount}</Text>
                <Text style={styles.wstLabel}>Mistakes</Text>
              </View>
            </View>

            <Pressable style={styles.btnNext} onPress={handleNextLevel}>
              <Text style={styles.btnNextText}>Next Level</Text>
            </Pressable>
            
            <View style={styles.actRow}>
              <Pressable style={styles.actBtn} onPress={handleReplay}>
                <Text style={styles.actBtnText}>Replay</Text>
              </Pressable>
              <Pressable style={styles.actBtn} onPress={handleShare}>
                <Text style={styles.actBtnText}>Share</Text>
              </Pressable>
            </View>

            <Pressable style={styles.btnMenu} onPress={handleMenu}>
              <Text style={styles.btnMenuText}>Back to Menu</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create((theme) => ({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 8,
  },
  iconBtn: {
    padding: 8,
  },
  headerInfo: {
    alignItems: 'center',
  },
  levelName: {
    fontSize: 15,
    fontWeight: '500',
    color: theme.colors.text,
  },
  timerBox: {
    padding: 8,
  },
  timerText: {
    fontVariant: ['tabular-nums'],
    fontSize: 15,
    color: theme.colors.text,
    fontWeight: '500',
  },
  progressSection: {
    paddingHorizontal: 18,
    paddingBottom: 10,
  },
  progressBar: {
    height: 4,
    backgroundColor: theme.colors.surfaceContainer,
    borderRadius: 2,
  },
  progressFill: {
    height: 4,
    backgroundColor: theme.colors.primary,
    borderRadius: 2,
  },
  chipsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 20,
  },
  chip: {
    backgroundColor: theme.colors.surface,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  chipText: {
    fontSize: 11,
    color: theme.colors.textMuted,
  },
  boardWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tools: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 40,
    paddingVertical: 24,
  },
  toolBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolBtnCenter: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: theme.colors.lavender,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hintBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: theme.colors.tertiary,
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hintBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  bottomCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(239, 159, 39, 0.1)',
    borderWidth: 1,
    borderColor: theme.colors.coin,
    alignSelf: 'center',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 16,
  },
  bottomCardText: {
    color: theme.colors.coin,
    fontWeight: 'bold',
  },
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  winCard: {
    backgroundColor: theme.colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 40,
    alignItems: 'center',
  },
  winTitle: {
    fontSize: 22,
    fontWeight: '500',
    color: theme.colors.text,
    marginBottom: 16,
  },
  winStars: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  winStats: {
    flexDirection: 'row',
    width: '100%',
    backgroundColor: theme.colors.surfaceContainer,
    borderRadius: 16,
    paddingVertical: 16,
    marginBottom: 24,
  },
  wstCol: {
    flex: 1,
    alignItems: 'center',
  },
  wstVal: {
    fontSize: 18,
    fontWeight: '500',
    color: theme.colors.text,
  },
  wstLabel: {
    fontSize: 11,
    color: theme.colors.textMuted,
    marginTop: 4,
  },
  btnNext: {
    width: '100%',
    backgroundColor: theme.colors.primary,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  btnNextText: {
    fontSize: 15,
    fontWeight: '500',
    color: theme.colors.surface,
  },
  actRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
    marginBottom: 16,
  },
  actBtn: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  actBtnText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text,
  },
  btnMenu: {
    paddingVertical: 8,
  },
  btnMenuText: {
    fontSize: 13,
    color: theme.colors.textMuted,
  },
}));
