import React, { useState, useEffect } from 'react';
import { View, Text, SafeAreaView, Pressable, Dimensions } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, withSequence } from 'react-native-reanimated';
import { Feather, Ionicons } from '@expo/vector-icons';
import PuzzleBoard from '../src/components/PuzzleBoard';
import { useGameStore } from '../src/store/useGameStore';
import { useAuthStore } from '../src/store/useAuthStore';
import { playSound } from '../src/utils/soundManager';
import HowToPlayModal from '../src/components/HowToPlayModal';
import { loadRewardedAd, showRewardedAd } from '../src/utils/ads';

const { width } = Dimensions.get('window');

export default function ActivePuzzleScreen() {
  const router = useRouter();
  const routeParams = useLocalSearchParams();
  const { theme } = useUnistyles();

  // Level mode params (passed from LevelSelect)
  const mode = (routeParams.mode as string) || 'free';
  const levelDifficulty = (routeParams.difficulty as string) || '';
  const levelIndex = routeParams.levelIndex ? Number(routeParams.levelIndex) : 0;

  const {
    puzzle,
    patches,
    loadPuzzle,
    undoLastAction,
    clearBoard,
    useHint,
    hintsUsed,
    invalidPlacementsCount,
    completeCurrentPuzzle,
    completeLevel,
  } = useGameStore();

  const { isPremium } = useAuthStore();

  const [elapsedTime, setElapsedTime] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [extraHints, setExtraHints] = useState(0);
  const [showHelp, setShowHelp] = useState(false);

  const pulseScale = useSharedValue(1);

  useEffect(() => {
    loadRewardedAd();
  }, []);

  const totalAllowedHints = isPremium ? 999 : 3 + extraHints;
  const remainingHints = Math.max(0, totalAllowedHints - hintsUsed);

  useEffect(() => {
    if (!isPremium && remainingHints === 0) {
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
  }, [remainingHints, isPremium]);

  const isSolved = () => {
    if (!puzzle) return false;
    const totalArea = patches.reduce((sum, p) => sum + p.width * p.height, 0);
    const boardArea = puzzle.grid.rows * puzzle.grid.cols;
    if (totalArea !== boardArea) return false;
    return patches.length === puzzle.clues.length;
  };

  const solved = isSolved();

  // Handle win sequence and navigate to WinScreen
  useEffect(() => {
    if (solved) {
      if (mode === 'level' && levelDifficulty && levelIndex > 0) {
        // Calculate stars based on level mode rules
        let stars = 1;
        if (elapsedTime < 45 && hintsUsed === 0) stars = 3;
        else if (elapsedTime < 90 || hintsUsed <= 1) stars = 2;
        completeLevel(levelDifficulty as any, levelIndex, stars);
      } else {
        completeCurrentPuzzle(); // sets isAnimatingWin and handles score updates
      }
      playSound('unlock');
      
      // Delay navigation to allow grid stitch/glow animation to play out (800ms spec)
      const timer = setTimeout(() => {
        router.replace({
          pathname: '/win',
          params: {
            id: puzzle?.id,
            difficulty: puzzle?.difficulty,
            time: elapsedTime,
            hints: hintsUsed,
            mistakes: invalidPlacementsCount,
            mode,
            levelDifficulty,
            levelIndex: String(levelIndex),
          }
        });
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [solved]);

  useEffect(() => {
    setElapsedTime(0);
    setIsPaused(false);
    setExtraHints(0);
  }, [puzzle?.id]);

  useEffect(() => {
    if (solved || isPaused) return;
    const interval = setInterval(() => setElapsedTime((prev) => prev + 1), 1000);
    return () => clearInterval(interval);
  }, [solved, isPaused]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (!puzzle) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Text style={{ color: theme.colors.text }}>No puzzle loaded</Text>
      </SafeAreaView>
    );
  }

  const diffLabel = puzzle.difficulty.charAt(0).toUpperCase() + puzzle.difficulty.slice(1);
  const totalClues = puzzle.clues.length;
  const progressPercent = Math.min(100, (patches.length / totalClues) * 100);

  const isClean = hintsUsed === 0 && invalidPlacementsCount === 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top Bar */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={15}>
          <Feather name="arrow-left" size={24} color={theme.colors.text} />
        </Pressable>
        <View style={styles.headerInfo}>
          <Text style={[styles.levelName, { color: theme.colors.text }]}>
            Level {puzzle.id} · {diffLabel}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Pressable onPress={() => setShowHelp(true)} style={styles.iconBtn} hitSlop={15}>
            <Feather name="help-circle" size={24} color={theme.colors.text} />
          </Pressable>
          <View style={styles.timerBox}>
            <Text style={[styles.timerText, { color: theme.colors.text }]}>{formatTime(elapsedTime)}</Text>
          </View>
        </View>
      </View>

      {/* Thin 2px progress bar below top bar */}
      <View style={styles.progressSection}>
        <View style={[styles.progressBar, { backgroundColor: theme.colors.outline }]}>
          <View style={[styles.progressFill, { width: `${progressPercent}%`, backgroundColor: theme.colors.primary }]} />
        </View>
      </View>

      {/* Clue legend row (always visible) */}
      <View style={styles.chipsRow}>
        <View style={[styles.chip, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outline }]}>
          <Text style={[styles.chipText, { color: theme.colors.textSecondary }]}>■ Square</Text>
        </View>
        <View style={[styles.chip, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outline }]}>
          <Text style={[styles.chipText, { color: theme.colors.textSecondary }]}>▮ Tall</Text>
        </View>
        <View style={[styles.chip, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outline }]}>
          <Text style={[styles.chipText, { color: theme.colors.textSecondary }]}>▬ Wide</Text>
        </View>
      </View>

      {/* Puzzle Board Rendering */}
      <View style={styles.boardWrap}>
        <PuzzleBoard onInvalidPlacement={() => {}} onDragChange={() => {}} />
      </View>

      {/* Action bar */}
      <View style={styles.tools}>
        <Pressable 
          style={[styles.toolBtn, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outline }]} 
          onPress={() => { playSound('click'); undoLastAction(); }}
        >
          <Feather name="rotate-ccw" size={20} color={theme.colors.textSecondary} />
        </Pressable>
        
        <Pressable 
          style={[styles.toolBtnCenter, { backgroundColor: theme.colors.lavender, borderColor: theme.colors.primary }]} 
          onPress={() => { 
            if (isPremium || remainingHints > 0) {
              playSound('click'); 
              useHint(); 
            } else {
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
            {!isPremium && remainingHints === 0 ? (
              <Feather name="video" size={24} color={theme.colors.primary} />
            ) : (
              <Ionicons name="bulb-outline" size={24} color={theme.colors.primary} />
            )}
          </Animated.View>
          <View style={[styles.hintBadge, { backgroundColor: theme.colors.tertiary }]}>
            <Text style={styles.hintBadgeText}>
              {isPremium ? '∞' : remainingHints}
            </Text>
          </View>
        </Pressable>

        <Pressable 
          style={[styles.toolBtn, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outline }]} 
          onPress={() => { playSound('click'); clearBoard(); }}
        >
          <Feather name="refresh-cw" size={20} color={theme.colors.textSecondary} />
        </Pressable>
      </View>

      {/* Coin Incentive Banner */}
      <View style={[
        styles.incentiveBanner, 
        { 
          backgroundColor: isClean ? 'rgba(239, 159, 39, 0.08)' : theme.colors.surfaceContainer,
          borderColor: isClean ? theme.colors.coin : theme.colors.outline
        }
      ]}>
        <Ionicons name="sparkles" size={16} color={isClean ? theme.colors.coin : theme.colors.textMuted} />
        <Text style={[styles.incentiveText, { color: isClean ? theme.colors.coin : theme.colors.textSecondary }]}>
          {isClean ? 'Solve clean → earn 30 coins' : 'Mistake or hint used · earn 10 coins'}
        </Text>
        {isClean && <Text style={styles.hintCounterText}>(hints: {hintsUsed}/0)</Text>}
      </View>

      <HowToPlayModal
        visible={showHelp}
        onClose={() => setShowHelp(false)}
      />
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
    marginLeft: -8,
  },
  headerInfo: {
    alignItems: 'center',
  },
  levelName: {
    fontFamily: theme.fontFamily.display,
    fontSize: 16,
    fontWeight: '900',
  },
  timerBox: {
    padding: 8,
    marginRight: -8,
  },
  timerText: {
    fontVariant: ['tabular-nums'],
    fontFamily: theme.fontFamily.body,
    fontSize: 16,
    fontWeight: '700',
  },
  progressSection: {
    paddingHorizontal: 18,
    paddingBottom: 10,
  },
  progressBar: {
    height: 2.5, // 2px progress bar spec
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  chipsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 20,
  },
  chip: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 20, // pill radius spec
    borderWidth: 1.5,
  },
  chipText: {
    fontFamily: theme.fontFamily.body,
    fontSize: 11,
    fontWeight: '700',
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
    paddingVertical: 20,
  },
  toolBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolBtnCenter: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  hintBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
  hintBadgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '800',
  },
  incentiveBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1.5,
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 16,
    marginBottom: 24,
  },
  incentiveText: {
    fontFamily: theme.fontFamily.body,
    fontSize: 12,
    fontWeight: '800',
  },
  hintCounterText: {
    fontSize: 10,
    color: theme.colors.textMuted,
    fontFamily: theme.fontFamily.body,
  },
}));
