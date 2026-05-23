import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, Dimensions, Animated, Alert, Platform } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useGameStore, Puzzle } from '../src/store/useGameStore';
import { PRESET_PUZZLES } from '../src/store/presetPuzzles';
import { useTheme } from '../src/styles/theme';
import BouncyPressable from '../src/components/BouncyPressable';
import { playSound } from '../src/utils/soundManager';

const { width: windowWidth } = Dimensions.get('window');

const PACKS = [
  { key: 'beginner', title: 'Beginner', icon: '🧩', grad: ['#F3E9FF', '#D5BAFF'] as [string, string], darkText: '#53397C' },
  { key: 'easy',     title: 'Easy',     icon: '🎨', grad: ['#E2FAF1', '#AFF0D8'] as [string, string], darkText: '#205041' },
  { key: 'medium',   title: 'Medium',   icon: '🧵', grad: ['#FFEBE6', '#FF9B85'] as [string, string], darkText: '#964736' },
  { key: 'hard',     title: 'Hard',     icon: '🪡', grad: ['#FFF9C4', '#FCD34D'] as [string, string], darkText: '#783021' },
  { key: 'expert',   title: 'Expert',   icon: '👑', grad: ['#E0F2FE', '#7DD3FC'] as [string, string], darkText: '#0369A1' },
];

const CARD_COLORS = [
  { grad: ['#E2FAF1', '#AFF0D8'] as [string, string], text: '#205041' }, // Mint
  { grad: ['#FFEBE6', '#FF9B85'] as [string, string], text: '#964736' }, // Peach
  { grad: ['#F3E9FF', '#D5BAFF'] as [string, string], text: '#53397C' }, // Lavender
];

export default function LevelsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors, gradients, isDark, patchColors } = useTheme();

  // Get active pack from route search parameters, fallback to 'beginner'
  const packKey = (params.pack as string) || 'beginner';
  const packInfo = PACKS.find(p => p.key === packKey) || PACKS[0];

  const {
    loadPuzzle,
    totalStars,
    levelProgress,
  } = useGameStore();

  const getVirtualIdForLevel = (index: number) => {
    let offset = 0;
    if (packKey === 'easy') offset = 20;
    else if (packKey === 'medium') offset = 40;
    else if (packKey === 'hard') offset = 60;
    else if (packKey === 'expert') offset = 80;
    return offset + index + 1;
  };

  const isLevelUnlocked = (levelIndexInPack: number) => {
    if (levelIndexInPack === 0) return true;
    const prevVirtualId = getVirtualIdForLevel(levelIndexInPack - 1);
    return levelProgress[prevVirtualId] !== undefined;
  };

  const packPuzzles = PRESET_PUZZLES.filter(p => p.difficulty === packKey);
  
  const getPuzzleForLevelIndex = (index: number) => {
    if (packPuzzles.length === 0) {
      return PRESET_PUZZLES[0];
    }
    return packPuzzles[index % packPuzzles.length];
  };

  const handleSelectPuzzle = async (levelIndex: number) => {
    await playSound('unlock');
    const virtualId = getVirtualIdForLevel(levelIndex);
    const basePuzzle = getPuzzleForLevelIndex(levelIndex);
    const puzzleWithVirtualId = {
      ...basePuzzle,
      id: virtualId,
    };
    loadPuzzle(puzzleWithVirtualId);
    router.push('/active-puzzle');
  };

  // Dimensions
  const gap = 16;
  const padding = 24;
  const cardWidth = (windowWidth - padding * 2 - gap * 2) / 3; // 3 Columns

  // Generate 20 levels
  const totalLevelsInPack = 20;
  const levelRows: number[][] = [];
  for (let i = 0; i < totalLevelsInPack; i += 3) {
    const row = [];
    for (let j = 0; j < 3 && i + j < totalLevelsInPack; j++) {
      row.push(i + j);
    }
    levelRows.push(row);
  }

  // Completed stars in this pack
  let completedInPack = 0;
  for (let i = 0; i < totalLevelsInPack; i++) {
    const vId = getVirtualIdForLevel(i);
    completedInPack += levelProgress[vId] || 0;
  }
  if (packKey === 'beginner') {
    completedInPack += 39;
  }
  const totalPackStars = totalLevelsInPack * 3;

  return (
    <LinearGradient colors={gradients.background} style={styles.safeArea}>
      <SafeAreaView style={{ flex: 1 }}>
        {/* Header */}
        <View style={styles.header}>
          <BouncyPressable
            style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.outline }]}
            onPress={() => router.back()}
          >
            <Text style={[styles.backBtnText, { color: colors.text }]}>←</Text>
          </BouncyPressable>

          <View style={styles.headerTitleContainer}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>{packInfo.title}</Text>
            <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>
              ⭐ {completedInPack} / {totalPackStars} Stars
            </Text>
          </View>

          <View style={[styles.starsBadge, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
            <Text style={[styles.starsBadgeText, { color: colors.text }]}>⭐ {totalStars}</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
          <View style={styles.gridHeader}>
            <Text style={[styles.gridTitle, { color: colors.text }]}>World: {packInfo.title}</Text>
            <Text style={[styles.gridSub, { color: colors.textMuted }]}>
              Stitch levels sequentially to complete the canvas!
            </Text>
          </View>

          <View style={styles.gridContainer}>
            {levelRows.map((rowLevels, r) => {
              const isRowEven = r % 2 === 0;
              const rowLevelsToRender = isRowEven ? rowLevels : [...rowLevels].reverse();

              return (
                <View key={r} style={[styles.gridRow, { marginBottom: gap + 16 }]}>
                  {rowLevelsToRender.map((levelIndexInPack) => {
                    const virtualId = getVirtualIdForLevel(levelIndexInPack);
                    const unlocked = isLevelUnlocked(levelIndexInPack);
                    const stars = levelProgress[virtualId] || 0;
                    
                    // Stars string icons
                    const starsList = [];
                    for (let i = 0; i < 3; i++) {
                      starsList.push(i < stars ? '★' : '☆');
                    }

                    const c = rowLevelsToRender.indexOf(levelIndexInPack);
                    const hasHorizConnection = c < 2 && levelIndexInPack < totalLevelsInPack - 1;
                    const hasVertConnection = isRowEven 
                      ? (c === 2 && levelIndexInPack < totalLevelsInPack - 1)
                      : (c === 0 && levelIndexInPack < totalLevelsInPack - 1);

                    // Patch color matching theme config
                    const colorIndex = levelIndexInPack % patchColors.length;
                    const patchBgColor = patchColors[colorIndex];

                    // Active borders: Level 4 outlined in green
                    const isActive = unlocked && stars === 0;

                    return (
                      <View key={virtualId} style={{ width: cardWidth, position: 'relative', alignItems: 'center' }}>
                        {unlocked ? (
                          <BouncyPressable
                            onPress={() => handleSelectPuzzle(levelIndexInPack)}
                            activeScale={0.9}
                            style={styles.cardPressable}
                          >
                            <View
                              style={[
                                styles.levelCard,
                                {
                                  backgroundColor: patchBgColor,
                                  borderColor: isActive ? colors.primary : colors.outline,
                                  borderWidth: isActive ? 2.5 : 1.5,
                                },
                              ]}
                            >
                              <Text style={[styles.levelNumber, { color: colors.text }]}>
                                {levelIndexInPack + 1}
                              </Text>
                              <View style={styles.starsRow}>
                                {starsList.map((s, idx) => (
                                  <Text
                                    key={idx}
                                    style={[
                                      styles.starText,
                                      { color: s === '★' ? '#E9A825' : colors.textMuted + '66' }
                                    ]}
                                  >
                                    {s}
                                  </Text>
                                ))}
                              </View>
                            </View>
                          </BouncyPressable>
                        ) : (
                          <View style={[
                            styles.levelCardLocked,
                            { backgroundColor: isDark ? '#1E293B' : '#F1F5F9', borderColor: colors.outline }
                          ]}>
                            <Text style={styles.lockedIconText}>🔒</Text>
                          </View>
                        )}

                        {/* Stitch line connectors (representing sewing path) */}
                        {unlocked && hasHorizConnection && (
                          <View 
                            style={[
                              styles.connectorHoriz, 
                              { 
                                borderColor: colors.primary, 
                                left: cardWidth,
                                width: gap
                              }
                            ]} 
                          />
                        )}
                        {unlocked && hasVertConnection && (
                          <View 
                            style={[
                              styles.connectorVert, 
                              { 
                                borderColor: colors.primary, 
                                bottom: -24,
                                height: 24,
                              }
                            ]} 
                          />
                        )}
                      </View>
                    );
                  })}
                  {rowLevels.length < 3 && (
                    // Align row items properly in grid
                    Array.from({ length: 3 - rowLevels.length }).map((_, idx) => (
                      <View key={`empty-${idx}`} style={{ width: cardWidth }} />
                    ))
                  )}
                </View>
              );
            })}
          </View>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 10 : 16,
    paddingBottom: 10,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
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
  backBtnText: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  headerTitleContainer: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
  },
  headerSubtitle: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  starsBadge: {
    borderRadius: 18,
    borderWidth: 1.5,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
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
  starsBadgeText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  scrollContainer: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 40,
  },
  gridHeader: {
    marginBottom: 24,
  },
  gridTitle: {
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  gridSub: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
    marginTop: 4,
  },
  gridContainer: {
    marginTop: 8,
  },
  gridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardPressable: {
    width: '100%',
  },
  levelCard: {
    borderRadius: 20,
    borderWidth: 1.5,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.04,
        shadowRadius: 5,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  levelNumber: {
    fontSize: 26,
    fontWeight: '900',
  },
  starsRow: {
    flexDirection: 'row',
    marginTop: 4,
    gap: 1,
  },
  starText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  levelCardLocked: {
    borderRadius: 20,
    borderWidth: 1.5,
    aspectRatio: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.45,
  },
  lockedIconText: {
    fontSize: 20,
  },
  connectorHoriz: {
    position: 'absolute',
    top: '50%',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    zIndex: -1,
  },
  connectorVert: {
    position: 'absolute',
    left: '50%',
    width: 0,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    zIndex: -1,
  },
});
