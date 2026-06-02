import React, { useState, useEffect } from 'react';
import { View, Text, SafeAreaView, Pressable, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, withSequence } from 'react-native-reanimated';
import { Feather, Ionicons } from '@expo/vector-icons';
import PuzzleBoard from '../src/components/PuzzleBoard';
import { useGameStore } from '../src/store/useGameStore';
import { useAuthStore } from '../src/store/useAuthStore';
import { playSound } from '../src/utils/soundManager';
import HowToPlayModal from '../src/components/HowToPlayModal';
import { generatePuzzle } from '../src/engine/generator';

const { width } = Dimensions.get('window');

export default function WeeklyPuzzleScreen() {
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
    completeWeeklyPuzzle,
    weeklyState,
  } = useGameStore();

  const [elapsedTime, setElapsedTime] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  // Weekly Gauntlet state
  const weekNum = weeklyState.weekNumber;
  const currentPuzzleIndex = Math.min(5, weeklyState.puzzlesDone + 1);

  // Progressive difficulties for the weekly 5-puzzle gauntlet
  const getDifficultyForIndex = (idx: number) => {
    const diffs = ['easy', 'easy', 'medium', 'medium', 'hard'];
    return diffs[idx - 1] || 'medium';
  };

  useEffect(() => {
    // Seed using the week and puzzle index asynchronously
    setTimeout(() => {
      const seed = weekNum * 100 + currentPuzzleIndex;
      const diff = getDifficultyForIndex(currentPuzzleIndex);
      const weeklyPuzzle = generatePuzzle(seed, diff as any);
      loadPuzzle(weeklyPuzzle);
    }, 50);
  }, [currentPuzzleIndex, weekNum]);

  const isSolved = () => {
    if (!puzzle) return false;
    const totalArea = patches.reduce((sum, p) => sum + p.width * p.height, 0);
    const boardArea = puzzle.grid.rows * puzzle.grid.cols;
    if (totalArea !== boardArea) return false;
    return patches.length === puzzle.clues.length;
  };

  const solved = isSolved();

  // Handle solve
  useEffect(() => {
    if (solved) {
      completeWeeklyPuzzle(currentPuzzleIndex, elapsedTime, hintsUsed);
      playSound('unlock');
      
      const timer = setTimeout(() => {
        router.replace({
          pathname: '/win',
          params: {
            id: currentPuzzleIndex,
            difficulty: puzzle?.difficulty,
            time: elapsedTime,
            hints: hintsUsed,
            mistakes: invalidPlacementsCount,
            mode: 'weekly'
          }
        });
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [solved]);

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
        <Text style={{ color: theme.colors.text }}>Loading Weekly Gauntlet...</Text>
      </SafeAreaView>
    );
  }

  const diffLabel = puzzle.difficulty.charAt(0).toUpperCase() + puzzle.difficulty.slice(1);
  const totalClues = puzzle.clues.length;
  const progressPercent = Math.min(100, (patches.length / totalClues) * 100);

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top Bar */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn} hitSlop={15}>
          <Feather name="arrow-left" size={24} color={theme.colors.text} />
        </Pressable>
        <View style={styles.headerInfo}>
          <Text style={[styles.levelName, { color: theme.colors.text }]}>
            Week {weekNum} · Puzzle {currentPuzzleIndex} of 5
          </Text>
          <Text style={[styles.diffSubtitle, { color: theme.colors.textSecondary }]}>
            Difficulty: {diffLabel}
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

      {/* 5-dot progress indicator + Live Score Strip */}
      <View style={styles.subHeader}>
        {/* 5-dot Progress */}
        <View style={styles.dotsContainer}>
          {[1, 2, 3, 4, 5].map((idx) => {
            const isDone = idx < currentPuzzleIndex;
            const isCurrent = idx === currentPuzzleIndex;
            return (
              <View 
                key={idx} 
                style={[
                  styles.dot,
                  isDone && { backgroundColor: theme.colors.primary },
                  isCurrent && { borderColor: theme.colors.primary, borderWidth: 2, backgroundColor: 'transparent' },
                  !isDone && !isCurrent && { borderColor: theme.colors.outline, borderWidth: 1.5, backgroundColor: 'transparent' }
                ]}
              />
            );
          })}
        </View>

        {/* Live Score Strip */}
        <View style={styles.scoreStrip}>
          <Text style={styles.scoreText}>
            Gauntlet Score: <Text style={styles.scoreVal}>{weeklyState.score} pts</Text> so far
          </Text>
        </View>
      </View>

      {/* Thin 2px progress bar */}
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
        
        {/* Hint button with red -50 pts badge */}
        <Pressable 
          style={[styles.toolBtnCenter, { backgroundColor: theme.colors.lavender, borderColor: theme.colors.primary }]} 
          onPress={async () => { 
            playSound('click'); 
            useHint(); 
          }}
        >
          <Ionicons name="bulb-outline" size={24} color={theme.colors.primary} />
          <View style={styles.hintBadge}>
            <Text style={styles.hintBadgeText}>-50 pts</Text>
          </View>
        </Pressable>

        <Pressable 
          style={[styles.toolBtn, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outline }]} 
          onPress={() => { playSound('click'); clearBoard(); }}
        >
          <Feather name="refresh-cw" size={20} color={theme.colors.textSecondary} />
        </Pressable>
      </View>

      {/* Penalty Info Banner */}
      <View style={styles.infoBanner}>
        <Ionicons name="alert-circle-outline" size={14} color="#D85A30" />
        <Text style={styles.infoText}>
          Each hint reduces solve score by 50 points. Speed matters!
        </Text>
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
    paddingBottom: 4,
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
  diffSubtitle: {
    fontSize: 11,
    fontFamily: theme.fontFamily.body,
    marginTop: 2,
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
  subHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.outline,
    marginBottom: 8,
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  scoreStrip: {
    backgroundColor: theme.colors.surface,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  scoreText: {
    fontFamily: theme.fontFamily.body,
    fontSize: 10,
    color: theme.colors.textSecondary,
  },
  scoreVal: {
    fontWeight: '800',
    color: theme.colors.primary,
  },
  progressSection: {
    paddingHorizontal: 18,
    paddingBottom: 10,
  },
  progressBar: {
    height: 2.5,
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
    borderRadius: 20,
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
    top: -6,
    right: -14,
    backgroundColor: '#D85A30', // Red penalty badge
    borderRadius: 8,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  hintBadgeText: {
    color: '#ffffff',
    fontSize: 8,
    fontWeight: '900',
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    alignSelf: 'center',
    paddingVertical: 8,
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  infoText: {
    fontFamily: theme.fontFamily.body,
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.textMuted,
  },
}));
