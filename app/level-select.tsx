import React, { useState, useMemo } from 'react';
import { Text, View, ScrollView, Pressable, Dimensions, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { useGameStore, Difficulty } from '../src/store/useGameStore';
import { generatePuzzle } from '../src/engine/generator';
import BouncyPressable from '../src/components/BouncyPressable';
import ScreenLayout from '../src/components/ScreenLayout';
import { playSound } from '../src/utils/soundManager';

const { width: windowWidth } = Dimensions.get('window');
const GRID_PADDING = 36; // 18px on each side
const COLUMNS = 4;
const GAP = 5;
const ITEM_SIZE = Math.floor(
  (Math.min(windowWidth, 480) - GRID_PADDING - GAP * (COLUMNS - 1)) / COLUMNS
);

const PACK_META: Record<string, { label: string; totalLevels: number; maxStars: number }> = {
  beginner: { label: 'Beginner', totalLevels: 20, maxStars: 60 },
  easy: { label: 'Easy', totalLevels: 20, maxStars: 60 },
  medium: { label: 'Medium', totalLevels: 20, maxStars: 60 },
  hard: { label: 'Hard', totalLevels: 20, maxStars: 60 },
};

type FilterType = 'all' | 'incomplete' | 'perfect';

interface LevelInfo {
  index: number; // 1-based level number
  stars: number; // 0-3 earned stars
  isCompleted: boolean;
  isUnlocked: boolean;
  isCurrent: boolean;
  isPerfect: boolean;
}

export default function LevelSelectScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { theme } = useUnistyles();

  const difficulty = (params.id as string as Difficulty) || 'beginner';
  const meta = PACK_META[difficulty] || PACK_META.beginner;

  const [filter, setFilter] = useState<FilterType>('all');

  const { tierProgress, loadPuzzle } = useGameStore();
  const tierData = tierProgress[difficulty] || { completed: 0, stars: 0, levelStars: {} };

  // Build levels list from tierProgress
  const levels: LevelInfo[] = useMemo(() => {
    const list: LevelInfo[] = [];
    for (let i = 1; i <= meta.totalLevels; i++) {
      const stars = tierData.levelStars[i] || 0;
      const isCompleted = stars > 0;
      // Level 1 always unlocked. Level N unlocked if level N-1 completed.
      const isUnlocked = i === 1 || (tierData.levelStars[i - 1] || 0) > 0;
      const isCurrent = isUnlocked && !isCompleted;
      const isPerfect = stars === 3;

      list.push({ index: i, stars, isCompleted, isUnlocked, isCurrent, isPerfect });
    }
    return list;
  }, [tierData, meta.totalLevels]);

  // Filtered levels
  const filteredLevels = useMemo(() => {
    if (filter === 'incomplete') return levels.filter((l) => !l.isCompleted && l.isUnlocked);
    if (filter === 'perfect') return levels.filter((l) => l.isPerfect);
    return levels;
  }, [levels, filter]);

  // Stats
  const completedCount = levels.filter((l) => l.isCompleted).length;
  const earnedStars = tierData.stars || 0;

  // Handle level tap
  const handlePlayLevel = async (levelIndex: number) => {
    const level = levels.find((l) => l.index === levelIndex);
    if (!level) return;

    if (!level.isUnlocked) {
      await playSound('rejection');
      Alert.alert('🔒 Locked', 'Complete the previous level first.');
      return;
    }

    await playSound('unlock');

    // Generate puzzle deterministically from difficulty + levelIndex
    const seed = `${difficulty}_${levelIndex}`.split('').reduce(
      (acc, char) => acc + char.charCodeAt(0),
      0
    );
    const puzzle = generatePuzzle(seed + levelIndex * 1000, difficulty as any);
    puzzle.id = levelIndex;

    loadPuzzle(puzzle);

    router.push({
      pathname: '/active-puzzle',
      params: {
        mode: 'level',
        difficulty,
        levelIndex: String(levelIndex),
      },
    });
  };

  // Render star indicators for a tile
  const renderStars = (stars: number) => {
    return (
      <View style={tileStyles.starsRow}>
        {[1, 2, 3].map((s) => (
          <Ionicons
            key={s}
            name="star"
            size={8}
            color={
              s <= stars
                ? stars === 3
                  ? theme.colors.secondary // Perfect: purple stars
                  : theme.colors.coin // Done: gold stars
                : theme.colors.outline
            }
          />
        ))}
      </View>
    );
  };

  return (
    <ScreenLayout style={{ backgroundColor: theme.colors.background }}>
      <View style={{ flex: 1 }}>
        {/* ─── TOP BAR ─── */}
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backBtn}
            hitSlop={15}
          >
            <Ionicons name="arrow-back" size={22} color={theme.colors.text} />
          </Pressable>
          <View style={styles.titleCol}>
            <Text style={[styles.title, { color: theme.colors.text }]}>
              {meta.label}
            </Text>
            <Text style={[styles.subtitle, { color: theme.colors.primary }]}>
              {meta.totalLevels} levels · ⭐ {earnedStars} / {meta.maxStars}
            </Text>
          </View>
        </View>

        {/* ─── PROGRESS BAR ─── */}
        <View style={styles.progressSection}>
          <View
            style={[
              styles.progressBarBg,
              { backgroundColor: theme.colors.surfaceContainer },
            ]}
          >
            <View
              style={[
                styles.progressBarFill,
                {
                  backgroundColor: theme.colors.primary,
                  width: `${(completedCount / meta.totalLevels) * 100}%`,
                },
              ]}
            />
          </View>
          <View style={styles.progressLabels}>
            <Text style={[styles.progressText, { color: theme.colors.textMuted }]}>
              {completedCount} / {meta.totalLevels} done
            </Text>
            <Text style={[styles.progressText, { color: theme.colors.textMuted }]}>
              {earnedStars} ★ earned
            </Text>
          </View>
        </View>

        {/* ─── FILTER PILLS ─── */}
        <View style={styles.filtersRow}>
          {(['all', 'incomplete', 'perfect'] as FilterType[]).map((f) => {
            const label = f.charAt(0).toUpperCase() + f.slice(1);
            const isActive = filter === f;
            return (
              <Pressable
                key={f}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: isActive
                      ? theme.colors.primary
                      : 'transparent',
                    borderColor: isActive
                      ? theme.colors.primary
                      : theme.colors.outline,
                  },
                ]}
                onPress={() => {
                  playSound('click');
                  setFilter(f);
                }}
              >
                <Text
                  style={[
                    styles.filterText,
                    {
                      color: isActive
                        ? '#EEEDFE'
                        : theme.colors.textMuted,
                    },
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* ─── LEVEL GRID ─── */}
        <ScrollView
          contentContainerStyle={styles.scrollGrid}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.grid}>
            {filteredLevels.map((lvl) => {
              const isLocked = !lvl.isUnlocked;

              // Tile styling by state
              let tileBg = theme.colors.surface;
              let tileBorder = theme.colors.outline;
              let tileBorderWidth = 1.5;
              let numColor = theme.colors.text;

              if (lvl.isPerfect) {
                tileBg = theme.colors.lavender;
                tileBorder = theme.colors.primary;
                numColor = theme.colors.lavenderDark;
              } else if (lvl.isCompleted) {
                tileBg = theme.colors.surface;
                tileBorder = theme.colors.outline;
                numColor = theme.colors.text;
              } else if (lvl.isCurrent) {
                tileBorder = theme.colors.primary;
                tileBorderWidth = 2;
                numColor = theme.colors.lavenderDark;
              }

              return (
                <BouncyPressable
                  key={lvl.index}
                  disabled={isLocked}
                  onPress={() => handlePlayLevel(lvl.index)}
                  activeScale={0.92}
                  style={[
                    styles.levelTile,
                    {
                      backgroundColor: tileBg,
                      borderColor: tileBorder,
                      borderWidth: tileBorderWidth,
                    },
                    isLocked && styles.tileLocked,
                  ]}
                >
                  {isLocked ? (
                    <Ionicons
                      name="lock-closed"
                      size={14}
                      color={theme.colors.textMuted}
                    />
                  ) : (
                    <View style={tileStyles.content}>
                      <Text
                        style={[
                          styles.levelNum,
                          { color: numColor },
                        ]}
                      >
                        {lvl.index}
                      </Text>
                      {lvl.isCompleted ? (
                        renderStars(lvl.stars)
                      ) : (
                        <Ionicons
                          name="play"
                          size={9}
                          color={theme.colors.primary}
                        />
                      )}
                    </View>
                  )}
                </BouncyPressable>
              );
            })}
          </View>
        </ScrollView>
      </View>
    </ScreenLayout>
  );
}

const tileStyles = {
  content: {
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 4,
  },
  starsRow: {
    flexDirection: 'row' as const,
    gap: 2,
  },
};

const styles = StyleSheet.create((theme) => ({
  // ── TOP BAR
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 4,
    gap: 10,
  },
  backBtn: {
    padding: 6,
  },
  titleCol: {
    flex: 1,
  },
  title: {
    fontFamily: theme.fontFamily.body,
    fontSize: 15,
    fontWeight: '600',
  },
  subtitle: {
    fontFamily: theme.fontFamily.body,
    fontSize: 10,
    marginTop: 1,
  },

  // ── PROGRESS BAR
  progressSection: {
    marginHorizontal: 18,
    marginTop: 6,
    marginBottom: 10,
    gap: 4,
  },
  progressBarBg: {
    height: 3,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressText: {
    fontFamily: theme.fontFamily.body,
    fontSize: 10,
  },

  // ── FILTER PILLS
  filtersRow: {
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 18,
    paddingBottom: 10,
  },
  filterPill: {
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  filterText: {
    fontFamily: theme.fontFamily.body,
    fontSize: 11,
    fontWeight: '600',
  },

  // ── LEVEL GRID
  scrollGrid: {
    paddingHorizontal: 18,
    paddingTop: 4,
    paddingBottom: 40,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GAP,
  },
  levelTile: {
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileLocked: {
    opacity: 0.3,
  },
  levelNum: {
    fontFamily: theme.fontFamily.body,
    fontSize: 13,
    fontWeight: '600',
  },
}));
