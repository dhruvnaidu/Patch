import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, Dimensions, Animated, Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useGameStore, Puzzle } from '../../src/store/useGameStore';
import { PRESET_PUZZLES } from '../../src/store/presetPuzzles';
import { useTheme } from '../../src/styles/theme';
import BouncyPressable from '../../src/components/BouncyPressable';
import { playSound } from '../../src/utils/soundManager';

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

export default function LevelsTabScreen() {
  const router = useRouter();
  const { colors, gradients, isDark } = useTheme();
  const [selectedPack, setSelectedPack] = useState<string | null>(null);

  const {
    loadPuzzle,
    totalStars,
    levelProgress,
    unlockedPacks
  } = useGameStore();

  const fadeAnim = useRef(new Animated.Value(1)).current;

  const isPackUnlocked = (packKey: string) => {
    if (packKey === 'beginner') return true;
    return unlockedPacks.includes(packKey);
  };

  const getPackStarsThreshold = (packKey: string) => {
    switch (packKey) {
      case 'easy': return 25;
      case 'medium': return 55;
      case 'hard': return 100;
      case 'expert': return 160;
      default: return 0;
    }
  };

  const getPackCompletedStars = (packKey: string) => {
    const packLevels = PRESET_PUZZLES.filter(p => p.difficulty === packKey);
    let earned = 0;
    packLevels.forEach(p => {
      earned += levelProgress[p.id] || 0;
    });
    return earned;
  };

  const handleSelectPack = async (packKey: string) => {
    if (isPackUnlocked(packKey)) {
      await playSound('unlock');
      
      // Animate transition
      Animated.sequence([
        Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
        Animated.delay(50),
      ]).start(() => {
        setSelectedPack(packKey);
        Animated.timing(fadeAnim, { toValue: 1, duration: 250, useNativeDriver: true }).start();
      });
    } else {
      await playSound('rejection');
      const threshold = getPackStarsThreshold(packKey);
      Alert.alert(
        'Pack Locked 🔒',
        `Earn ${threshold} stars to unlock this pack!\nYou currently have ${totalStars} stars.`,
        [{ text: 'Got it' }]
      );
    }
  };

  const handleBackToPacks = () => {
    Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }).start(() => {
      setSelectedPack(null);
      Animated.timing(fadeAnim, { toValue: 1, duration: 250, useNativeDriver: true }).start();
    });
  };

  const handleSelectPuzzle = async (p: Puzzle) => {
    await playSound('unlock');
    loadPuzzle(p);
    router.push('/active-puzzle');
  };

  // Puzzle locking logic
  const isLevelUnlocked = (p: Puzzle, index: number, packLevels: Puzzle[]) => {
    if (index === 0) return true;
    
    // Find absolute index in PRESET_PUZZLES
    const absIdx = PRESET_PUZZLES.findIndex(item => item.id === p.id);
    if (absIdx <= 0) return true;
    
    const prevLevel = PRESET_PUZZLES[absIdx - 1];
    return levelProgress[prevLevel.id] !== undefined;
  };

  // Dimensions
  const gap = 14;
  const padding = 20;
  const cardWidth = (windowWidth - padding * 2 - gap * 2) / 3; // 3 Columns

  // Current active levels if pack selected
  const activeLevels = selectedPack ? PRESET_PUZZLES.filter(p => p.difficulty === selectedPack) : [];
  
  // Group active levels in rows of 3
  const levelRows: Puzzle[][] = [];
  if (selectedPack) {
    for (let i = 0; i < activeLevels.length; i += 3) {
      levelRows.push(activeLevels.slice(i, i + 3));
    }
  }

  return (
    <LinearGradient colors={gradients.background} style={styles.safeArea}>
      <SafeAreaView style={{ flex: 1 }}>
        {/* Header */}
        <View style={styles.header}>
          {selectedPack ? (
            <BouncyPressable
              style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.outline }]}
              onPress={handleBackToPacks}
            >
              <Text style={[styles.backBtnText, { color: colors.text }]}>←</Text>
            </BouncyPressable>
          ) : (
            <View style={styles.headerTitleContainer}>
              <Text style={[styles.headerTitle, { color: colors.text }]}>Puzzles</Text>
            </View>
          )}

          <View style={styles.headerRight}>
            <View style={[styles.starsBadge, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
              <Text style={styles.starsBadgeText}>⭐ {totalStars}</Text>
            </View>
          </View>
        </View>

        <Animated.View style={[styles.contentArea, { opacity: fadeAnim }]}>
          {selectedPack === null ? (
            /* ── Pack List View ── */
            <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
              {/* Total Stars Summary Card */}
              <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
                <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>TOTAL STARS COLLECTED</Text>
                <View style={styles.summaryStarsRow}>
                  <Text style={styles.summaryStarEmoji}>🏆</Text>
                  <Text style={[styles.summaryStarsText, { color: colors.text }]}>{totalStars} <Text style={{ color: colors.textMuted, fontSize: 20 }}>/ 300</Text></Text>
                </View>
                {/* Progress bar */}
                <View style={[styles.progressBarBg, { backgroundColor: colors.surfaceContainer }]}>
                  <View style={[styles.progressBarFill, { backgroundColor: colors.primary, width: `${Math.min(100, (totalStars / 300) * 100)}%` }]} />
                </View>
              </View>

              <Text style={[styles.sectionTitle, { color: colors.text }]}>LEVEL PACKS</Text>

              {/* Pack list */}
              {PACKS.map((pack) => {
                const unlocked = isPackUnlocked(pack.key);
                const threshold = getPackStarsThreshold(pack.key);
                const completed = getPackCompletedStars(pack.key);
                const totalPackStars = PRESET_PUZZLES.filter(p => p.difficulty === pack.key).length * 3;

                return (
                  <BouncyPressable
                    key={pack.key}
                    onPress={() => handleSelectPack(pack.key)}
                    style={styles.packWrapper}
                  >
                    {unlocked ? (
                      <LinearGradient
                        colors={isDark ? ['#1E293B', '#0F172A'] : ['#FFFFFF', '#F8FAFC']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={[styles.packCard, { borderColor: colors.outline }]}
                      >
                        <View style={styles.packLeft}>
                          <View style={[styles.packIconBox, { backgroundColor: isDark ? 'rgba(74,222,128,0.1)' : 'rgba(74,222,128,0.08)' }]}>
                            <Text style={styles.packIcon}>{pack.icon}</Text>
                          </View>
                          <View style={styles.packTextCol}>
                            <Text style={[styles.packTitle, { color: colors.text }]}>{pack.title}</Text>
                            <Text style={[styles.packDesc, { color: colors.textMuted }]}>20 Quilt Levels</Text>
                          </View>
                        </View>
                        <View style={[styles.packStarsBadge, { backgroundColor: isDark ? '#334155' : '#F1F5F9' }]}>
                          <Text style={[styles.packStarsText, { color: colors.text }]}>⭐ {completed}/{totalPackStars}</Text>
                        </View>
                      </LinearGradient>
                    ) : (
                      <View style={[styles.packCardLocked, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
                        <View style={styles.packLeft}>
                          <View style={[styles.packIconBox, { backgroundColor: '#E2E8F0', opacity: 0.5 }]}>
                            <Text style={styles.packIconLocked}>🔒</Text>
                          </View>
                          <View style={styles.packTextCol}>
                            <Text style={[styles.packTitleLocked, { color: colors.textMuted }]}>{pack.title}</Text>
                            <Text style={[styles.packDescLocked, { color: colors.textMuted }]}>Unlocks at {threshold} stars</Text>
                          </View>
                        </View>
                        <View style={styles.lockedMiniBar}>
                          <View style={[styles.lockedMiniBarBg, { backgroundColor: colors.surfaceContainer }]}>
                            <View style={[styles.lockedMiniBarFill, { backgroundColor: colors.secondary, width: `${Math.min(100, (totalStars / threshold) * 100)}%` }]} />
                          </View>
                        </View>
                      </View>
                    )}
                  </BouncyPressable>
                );
              })}
            </ScrollView>
          ) : (
            /* ── Active Level Grid View ── */
            <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
              <View style={styles.gridHeader}>
                <Text style={[styles.gridTitle, { color: colors.text }]}>
                  {PACKS.find(p => p.key === selectedPack)?.title} Pack
                </Text>
                <Text style={[styles.gridSub, { color: colors.textMuted }]}>
                  Complete levels sequentially to unlock the next stitch pattern!
                </Text>
              </View>

              <View style={styles.gridContainer}>
                {levelRows.map((rowLevels, r) => (
                  <View key={r} style={[styles.gridRow, { marginBottom: gap }]}>
                    {rowLevels.map((p, c) => {
                      const levelIndexInPack = r * 3 + c;
                      const unlocked = isLevelUnlocked(p, levelIndexInPack, activeLevels);
                      const stars = levelProgress[p.id] || 0;
                      const starsString = '★'.repeat(stars) + '☆'.repeat(3 - stars);
                      const colorScheme = CARD_COLORS[levelIndexInPack % CARD_COLORS.length];

                      // Snake connect stitches lines
                      const hasHorizRight = c < 2 && levelIndexInPack < activeLevels.length - 1;
                      const hasVertDown = c === 2 && r < levelRows.length - 1;

                      return (
                        <View key={p.id} style={{ width: cardWidth, position: 'relative' }}>
                          {unlocked ? (
                            <BouncyPressable
                              onPress={() => handleSelectPuzzle(p)}
                              activeScale={0.9}
                              style={styles.cardPressable}
                            >
                              <LinearGradient
                                colors={isDark ? ['#1E293B', '#334155'] : colorScheme.grad}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={[styles.levelCard, { borderColor: colors.outline }]}
                              >
                                <Text style={[styles.levelNumber, { color: isDark ? '#F8FAFC' : colorScheme.text }]}>
                                  {levelIndexInPack + 1}
                                </Text>
                                <Text style={[styles.levelStarsText, { color: isDark ? '#FBBF24' : colorScheme.text }]}>
                                  {starsString}
                                </Text>
                              </LinearGradient>
                            </BouncyPressable>
                          ) : (
                            <View style={[
                              styles.levelCardLocked,
                              { backgroundColor: isDark ? '#0F172A' : '#F1F5F9', borderColor: colors.outline }
                            ]}>
                              <Text style={styles.lockedIconText}>🔒</Text>
                              <Text style={[styles.lockedCardLabel, { color: colors.textMuted }]}>Locked</Text>
                            </View>
                          )}

                          {/* Dashed connector stitch lines */}
                          {unlocked && hasHorizRight && (
                            <View style={[styles.connectorHoriz, { borderColor: colors.outline }]} />
                          )}
                          {unlocked && hasVertDown && (
                            <View style={[styles.connectorVert, { borderColor: colors.outline }]} />
                          )}
                        </View>
                      );
                    })}
                    {rowLevels.length < 3 && (
                      <View style={{ width: cardWidth }} />
                    )}
                  </View>
                ))}
              </View>
            </ScrollView>
          )}
        </Animated.View>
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
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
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
    color: '#0F172A',
  },
  contentArea: {
    flex: 1,
  },
  scrollContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 110,
  },
  summaryCard: {
    borderRadius: 24,
    borderWidth: 1.5,
    padding: 20,
    marginBottom: 24,
    ...Platform.select({
      ios: {
        shadowColor: '#4ADE80',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  summaryLabel: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  summaryStarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
    gap: 8,
  },
  summaryStarEmoji: {
    fontSize: 28,
  },
  summaryStarsText: {
    fontSize: 32,
    fontWeight: '900',
  },
  progressBarBg: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 14,
  },
  packWrapper: {
    marginBottom: 14,
  },
  packCard: {
    borderRadius: 22,
    borderWidth: 1.5,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  packLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  packIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  packIcon: {
    fontSize: 22,
  },
  packTextCol: {
    justifyContent: 'center',
  },
  packTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  packDesc: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  packStarsBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  packStarsText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  packCardLocked: {
    borderRadius: 22,
    borderWidth: 1.5,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    opacity: 0.65,
  },
  packIconLocked: {
    fontSize: 18,
  },
  packTitleLocked: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  packDescLocked: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  lockedMiniBar: {
    width: 64,
  },
  lockedMiniBarBg: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  lockedMiniBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  gridHeader: {
    marginBottom: 20,
  },
  gridTitle: {
    fontSize: 26,
    fontWeight: '900',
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
        shadowOpacity: 0.05,
        shadowRadius: 5,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  levelNumber: {
    fontSize: 24,
    fontWeight: '900',
  },
  levelStarsText: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 4,
    letterSpacing: 1,
  },
  levelCardLocked: {
    borderRadius: 20,
    borderWidth: 1.5,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.5,
  },
  lockedIconText: {
    fontSize: 20,
  },
  lockedCardLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 4,
  },
  connectorHoriz: {
    position: 'absolute',
    right: -14,
    top: '50%',
    width: 14,
    borderWidth: 1,
    borderStyle: 'dashed',
    marginTop: -0.5,
  },
  connectorVert: {
    position: 'absolute',
    right: '50%',
    bottom: -14,
    height: 14,
    borderWidth: 1,
    borderStyle: 'dashed',
    marginRight: -0.5,
  },
});
