import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, SafeAreaView, Dimensions, Platform, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { Feather } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useGameStore } from '../../src/store/useGameStore';
import { PRESET_PUZZLES } from '../../src/store/presetPuzzles';
import { playSound } from '../../src/utils/soundManager';
import BouncyPressable from '../../src/components/BouncyPressable';
import ScreenLayout from '../../src/components/ScreenLayout';

const PACKS = {
  beginner: { label: 'Beginner', totalLevels: 20 },
  easy: { label: 'Easy', totalLevels: 20 },
  medium: { label: 'Medium', totalLevels: 20 },
  hard: { label: 'Hard', totalLevels: 20 },
  expert: { label: 'Expert', totalLevels: 20 },
};
const { width: windowWidth } = Dimensions.get('window');
const screenWidth = windowWidth > 400 ? 400 : windowWidth;
const GRID_PADDING = 36;
const GAP = 5;
const ITEM_WIDTH = (screenWidth - GRID_PADDING - (GAP * 3)) / 4;

export default function PackLevelGrid() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { theme } = useUnistyles();
  const [activePack, setActivePack] = useState(id as string || 'beginner');
  const [filter, setFilter] = useState<'all' | 'incomplete' | 'perfect'>('all');
  
  const { levelProgress, unlockedPacks, loadPuzzle } = useGameStore();

  useEffect(() => {
    if (id && typeof id === 'string') {
      setActivePack(id);
    }
  }, [id]);

  const packMeta = PACKS[activePack as keyof typeof PACKS] || PACKS.beginner;

  const handlePlayLevel = async (levelIndex: number) => {
    await playSound('unlock');
    
    let offset = 0;
    if (activePack === 'easy') offset = 20;
    if (activePack === 'medium') offset = 40;
    if (activePack === 'hard') offset = 60;
    if (activePack === 'expert') offset = 80;
    
    const globalId = offset + levelIndex + 1;
    
    const packPuzzles = PRESET_PUZZLES.filter(p => p.difficulty === activePack);
    const basePuzzle = packPuzzles.length > 0 
      ? packPuzzles[levelIndex % packPuzzles.length] 
      : PRESET_PUZZLES[0];

    const targetPuzzle = { ...basePuzzle, id: globalId };
    
    loadPuzzle(targetPuzzle);
    router.push('/active-puzzle');
  };

  let packOffset = 0;
  if (activePack === 'easy') packOffset = 20;
  if (activePack === 'medium') packOffset = 40;
  if (activePack === 'hard') packOffset = 60;
  if (activePack === 'expert') packOffset = 80;

  const levels = Array.from({ length: 20 }).map((_, i) => {
    const globalId = packOffset + i + 1;
    const starsEarned = levelProgress[globalId] || 0;
    const isCompleted = starsEarned > 0;
    const isUnlocked = activePack === 'beginner' 
      ? (i === 0 || levelProgress[globalId - 1] !== undefined)
      : (i === 0 || levelProgress[globalId - 1] !== undefined);
      
    const finalUnlocked = i === 0 ? true : isUnlocked;

    // For UI testing based on HTML
    const mockCompleted = i < 15;
    const mockStars = i < 5 ? 3 : i < 10 ? 2 : i < 15 ? 1 : 0;
    const mockCurrent = i === 15;
    const mockUnlocked = i <= 15;

    return {
      index: i,
      displayNumber: i + 1,
      isCompleted: mockCompleted,
      starsEarned: mockStars,
      isUnlocked: mockUnlocked,
      isCurrent: mockCurrent,
    };
  });

  const filteredLevels = levels.filter(lvl => {
    if (filter === 'incomplete') return !lvl.isCompleted && lvl.isUnlocked;
    if (filter === 'perfect') return lvl.starsEarned === 3;
    return true;
  });

  return (
    <ScreenLayout>
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={20} color={theme.colors.textMuted} />
        </Pressable>
        <View style={styles.headerMid}>
          <Text style={styles.headerTitle}>{packMeta.label}</Text>
          <Text style={styles.headerSub}>{packMeta.totalLevels} levels · ⭐ 45 / 60</Text>
        </View>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: '75%' }]} />
        </View>
        <View style={styles.progressTextRow}>
          <Text style={styles.progressText}>15 / 20 done</Text>
          <Text style={styles.progressText}>45 ★ earned</Text>
        </View>
      </View>

      <View style={styles.filters}>
        <Pressable 
          style={[styles.filterBtn, filter === 'all' && styles.filterBtnActive]} 
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>All</Text>
        </Pressable>
        <Pressable 
          style={[styles.filterBtn, filter === 'incomplete' && styles.filterBtnActive]} 
          onPress={() => setFilter('incomplete')}
        >
          <Text style={[styles.filterText, filter === 'incomplete' && styles.filterTextActive]}>Incomplete</Text>
        </Pressable>
        <Pressable 
          style={[styles.filterBtn, filter === 'perfect' && styles.filterBtnActive]} 
          onPress={() => setFilter('perfect')}
        >
          <Text style={[styles.filterText, filter === 'perfect' && styles.filterTextActive]}>Perfect</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.gridContent}>
        <View style={styles.grid}>
          {filteredLevels.map((level, i) => {
            const isPerf = level.starsEarned === 3;
            return (
              <Animated.View 
                key={level.displayNumber} 
                entering={FadeInDown.delay(i * 30).springify()}
                style={styles.gridItemWrapper}
              >
                <BouncyPressable
                  disabled={!level.isUnlocked}
                  onPress={() => handlePlayLevel(level.index)}
                  style={[
                    styles.levelBox,
                    !level.isUnlocked && styles.levelBoxLocked,
                    level.isCompleted && !isPerf && styles.levelBoxDone,
                    isPerf && styles.levelBoxPerf,
                    level.isCurrent && styles.levelBoxCurrent
                  ]}
                >
                  {!level.isUnlocked ? (
                    <Feather name="lock" size={16} color={theme.colors.textMuted} />
                  ) : (
                    <>
                      <Text style={[
                        styles.levelNum,
                        isPerf && styles.levelNumPerf,
                        level.isCurrent && styles.levelNumCurrent
                      ]}>{level.displayNumber}</Text>
                      {level.isCurrent ? (
                        <Text style={styles.levelPlayText}>▶</Text>
                      ) : (
                        <Text style={[
                          styles.levelStars,
                          isPerf && styles.levelStarsPerf,
                          level.isCompleted && !isPerf && styles.levelStarsDone
                        ]}>
                          {level.starsEarned === 3 ? '★★★' : level.starsEarned === 2 ? '★★☆' : level.starsEarned === 1 ? '★☆☆' : '☆☆☆'}
                        </Text>
                      )}
                    </>
                  )}
                </BouncyPressable>
              </Animated.View>
            );
          })}
        </View>
      </ScrollView>
    </ScreenLayout>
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
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 4,
    gap: 9,
  },
  backBtn: {
    padding: 4,
  },
  headerMid: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: theme.colors.text,
  },
  headerSub: {
    fontSize: 10,
    color: theme.colors.primary,
    marginTop: 1,
  },
  progressSection: {
    marginHorizontal: 18,
    marginBottom: 10,
  },
  progressBar: {
    height: 3,
    backgroundColor: theme.colors.surfaceContainer,
    borderRadius: 2,
    marginTop: 5,
  },
  progressFill: {
    height: 3,
    backgroundColor: theme.colors.primary,
    borderRadius: 2,
  },
  progressTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 3,
  },
  progressText: {
    fontSize: 10,
    color: theme.colors.textMuted,
  },
  filters: {
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 18,
    paddingBottom: 10,
  },
  filterBtn: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  filterBtnActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  filterText: {
    fontSize: 11,
    fontWeight: '500',
    color: theme.colors.textMuted,
  },
  filterTextActive: {
    color: theme.colors.surface,
  },
  gridContent: {
    paddingHorizontal: 18,
    paddingBottom: 40,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GAP,
  },
  gridItemWrapper: {
    width: ITEM_WIDTH,
    aspectRatio: 1,
  },
  levelBox: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  levelBoxDone: {
    backgroundColor: theme.colors.surface,
  },
  levelBoxPerf: {
    backgroundColor: theme.colors.lavender,
    borderColor: theme.colors.primary,
  },
  levelBoxCurrent: {
    borderWidth: 2,
    borderColor: theme.colors.primary,
  },
  levelBoxLocked: {
    opacity: 0.3,
  },
  levelNum: {
    fontSize: 13,
    fontWeight: '500',
    color: theme.colors.text,
  },
  levelNumPerf: {
    color: theme.colors.lavenderDark,
  },
  levelNumCurrent: {
    color: theme.colors.lavenderDark,
  },
  levelStars: {
    fontSize: 9,
    color: theme.colors.outline,
  },
  levelStarsDone: {
    color: theme.colors.coin,
  },
  levelStarsPerf: {
    color: theme.colors.secondary,
  },
  levelPlayText: {
    fontSize: 9,
    color: theme.colors.primary,
  },
}));
