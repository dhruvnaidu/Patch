import React, { useEffect } from 'react';
import { Text, View, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
} from 'react-native-reanimated';
import { useGameStore, Difficulty } from '../../src/store/useGameStore';
import BouncyPressable from '../../src/components/BouncyPressable';
import ScreenLayout from '../../src/components/ScreenLayout';
import { playSound } from '../../src/utils/soundManager';

// ─── 3×3 Grid Icon (9 small squares) ──────────────────────────
function GridIcon({ color }: { color: string }) {
  const dots = Array.from({ length: 9 });
  return (
    <View style={gridIconStyles.container}>
      {[0, 1, 2].map((row) => (
        <View key={row} style={gridIconStyles.row}>
          {[0, 1, 2].map((col) => (
            <View
              key={col}
              style={[gridIconStyles.dot, { backgroundColor: color }]}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

const gridIconStyles = {
  container: {
    width: 26,
    height: 26,
    justifyContent: 'space-between' as const,
  },
  row: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 2,
  },
};

// ─── Streak Pill (light-themed variant) ──────────────────────
function StreakPill({ streak }: { streak: number }) {
  const { theme } = useUnistyles();
  return (
    <View
      style={[
        streakPillStyles.pill,
        {
          backgroundColor: theme.isDark ? 'rgba(216,90,48,0.1)' : '#FFF3E8',
          borderColor: theme.isDark ? 'rgba(216,90,48,0.3)' : theme.colors.softCoral,
        },
      ]}
    >
      <Ionicons name="flame" size={14} color="#D85A30" />
      <Text
        style={[
          streakPillStyles.count,
          { color: theme.isDark ? '#F0997B' : '#993C1D' },
        ]}
      >
        {streak}
      </Text>
      <Text
        style={[
          streakPillStyles.label,
          { color: theme.isDark ? '#F0997B' : '#993C1D' },
        ]}
      >
        streak
      </Text>
    </View>
  );
}

const streakPillStyles = {
  pill: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    borderRadius: 20,
    borderWidth: 1,
    paddingVertical: 5,
    paddingHorizontal: 10,
    gap: 5,
  },
  count: {
    fontSize: 14,
    fontWeight: '800' as const,
    fontFamily: 'Nunito_800ExtraBold',
  },
  label: {
    fontSize: 10,
    fontWeight: '600' as const,
    fontFamily: 'Nunito_600SemiBold',
  },
};

// ─── Animated Progress Bar ──────────────────────────────────
function AnimatedProgressBar({
  value,
  max,
  fillColor,
  bgColor,
}: {
  value: number;
  max: number;
  fillColor: string;
  bgColor: string;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      300,
      withSpring(Math.min(1, value / max), {
        damping: 18,
        stiffness: 90,
      })
    );
  }, [value, max]);

  const animStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  return (
    <View style={[progressStyles.container, { backgroundColor: bgColor }]}>
      <Animated.View
        style={[
          progressStyles.fill,
          { backgroundColor: fillColor },
          animStyle,
        ]}
      />
    </View>
  );
}

const progressStyles = {
  container: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden' as const,
    width: '100%' as const,
  },
  fill: {
    height: '100%' as const,
    borderRadius: 3,
  },
};

// ─── Tier Card Types ─────────────────────────────────────────
interface TierCardConfig {
  difficulty: Difficulty;
  label: string;
  bgColor: string;
  textColor: string;
  subtitleColor: string;
  badgeBg: string;
  badgeTextColor: string;
  unlockThreshold: number; // 0 = always unlocked
  totalLevels: number;
  maxStars: number;
}

// ─── Main Screen ─────────────────────────────────────────────
export default function ProgressHubScreen() {
  const router = useRouter();
  const { theme } = useUnistyles();

  const { streakCount, tierProgress } = useGameStore();

  // Compute totalStars reactively
  const totalStars = Object.values(tierProgress).reduce(
    (acc, t) => acc + (t.stars || 0),
    0
  );

  // Tier card configurations — mapped to theme tokens
  const tierCards: TierCardConfig[] = [
    {
      difficulty: 'beginner',
      label: 'Beginner',
      bgColor: theme.colors.lavender,
      textColor: theme.colors.lavenderDark,
      subtitleColor: theme.isDark
        ? 'rgba(175,169,236,0.7)'
        : 'rgba(60,42,138,0.6)',
      badgeBg: theme.isDark ? 'rgba(83,74,183,0.25)' : '#D4CCFA',
      badgeTextColor: theme.colors.lavenderDark,
      unlockThreshold: 0,
      totalLevels: 20,
      maxStars: 60,
    },
    {
      difficulty: 'easy',
      label: 'Easy',
      bgColor: theme.colors.mint,
      textColor: theme.colors.mintDark,
      subtitleColor: theme.isDark
        ? 'rgba(93,202,165,0.7)'
        : 'rgba(59,158,117,1)',
      badgeBg: theme.isDark ? 'rgba(15,110,86,0.25)' : '#B8E8D8',
      badgeTextColor: theme.colors.mintDark,
      unlockThreshold: 0,
      totalLevels: 20,
      maxStars: 60,
    },
    {
      difficulty: 'medium',
      label: 'Medium',
      bgColor: theme.isDark ? '#1A1A1A' : '#F4F4F4',
      textColor: theme.colors.textMuted,
      subtitleColor: theme.colors.textSecondary,
      badgeBg: 'transparent',
      badgeTextColor: theme.colors.textMuted,
      unlockThreshold: 70,
      totalLevels: 20,
      maxStars: 60,
    },
    {
      difficulty: 'hard',
      label: 'Hard',
      bgColor: theme.isDark ? '#1A1A1A' : '#F4F4F4',
      textColor: theme.colors.textMuted,
      subtitleColor: theme.colors.textSecondary,
      badgeBg: 'transparent',
      badgeTextColor: theme.colors.textMuted,
      unlockThreshold: 120,
      totalLevels: 20,
      maxStars: 60,
    },
  ];

  const handleTierPress = async (card: TierCardConfig) => {
    const isLocked = card.unlockThreshold > 0 && totalStars < card.unlockThreshold;

    if (isLocked) {
      await playSound('rejection');
      Alert.alert(
        '🔒 Locked',
        `Earn ${card.unlockThreshold} stars to unlock ${card.label}.`
      );
      return;
    }

    await playSound('unlock');
    router.push({
      pathname: '/level-select',
      params: { id: card.difficulty },
    });
  };

  return (
    <ScreenLayout hasTabBar style={{ backgroundColor: theme.colors.background }}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── 1. HEADER ─── */}
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <GridIcon color={theme.colors.text} />
            <Text style={[styles.wordmark, { color: theme.colors.text }]}>
              Patches
            </Text>
          </View>
          <StreakPill streak={streakCount ?? 0} />
        </View>

        {/* ─── 2. TOTAL STARS CARD ─── */}
        <View
          style={[
            styles.starsCard,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.outline,
            },
          ]}
        >
          <Text style={[styles.starsLabel, { color: theme.colors.textSecondary }]}>
            Total Stars
          </Text>
          <View style={styles.starsValueRow}>
            <Text style={{ fontSize: 22 }}>⭐</Text>
            <Text style={[styles.starsValue, { color: theme.colors.text }]}>
              {totalStars}
            </Text>
            <Text style={[styles.starsMax, { color: theme.colors.textMuted }]}>
              / 300
            </Text>
          </View>
          <AnimatedProgressBar
            value={totalStars}
            max={300}
            fillColor={theme.colors.text}
            bgColor={theme.colors.outline}
          />
        </View>

        {/* ─── 3. TIER CARDS ─── */}
        <View style={styles.tierList}>
          {tierCards.map((card) => {
            const isLocked =
              card.unlockThreshold > 0 && totalStars < card.unlockThreshold;
            const tierData = tierProgress[card.difficulty] || {
              completed: 0,
              stars: 0,
              levelStars: {},
            };

            return (
              <BouncyPressable
                key={card.difficulty}
                onPress={() => handleTierPress(card)}
                activeScale={0.97}
              >
                <View
                  style={[
                    styles.tierCard,
                    {
                      backgroundColor: card.bgColor,
                      borderColor: isLocked
                        ? theme.colors.textMuted
                        : 'transparent',
                    },
                    isLocked && styles.tierCardLocked,
                  ]}
                >
                  <View style={styles.tierLeft}>
                    {isLocked && (
                      <Ionicons
                        name="lock-closed"
                        size={14}
                        color={theme.colors.textMuted}
                        style={{ marginRight: 6 }}
                      />
                    )}
                    <View>
                      <Text
                        style={[
                          styles.tierTitle,
                          { color: isLocked ? theme.colors.textMuted : card.textColor },
                        ]}
                      >
                        {card.label}
                      </Text>
                      <Text
                        style={[
                          styles.tierSubtitle,
                          {
                            color: isLocked
                              ? theme.colors.textSecondary
                              : card.subtitleColor,
                          },
                        ]}
                      >
                        {isLocked
                          ? `Unlocks at ${card.unlockThreshold} stars`
                          : `${card.totalLevels} Levels`}
                      </Text>
                    </View>
                  </View>

                  {!isLocked && (
                    <View style={styles.tierRight}>
                      <View
                        style={[
                          styles.tierBadge,
                          { backgroundColor: card.badgeBg },
                        ]}
                      >
                        <Text style={{ fontSize: 11 }}>⭐</Text>
                        <Text
                          style={[
                            styles.tierBadgeText,
                            { color: card.badgeTextColor },
                          ]}
                        >
                          {tierData.stars} / {card.maxStars}
                        </Text>
                      </View>
                      <Ionicons
                        name="chevron-forward"
                        size={14}
                        color={card.textColor}
                      />
                    </View>
                  )}
                </View>
              </BouncyPressable>
            );
          })}
        </View>
      </ScrollView>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create((theme) => ({
  scrollContent: {
    paddingBottom: 100,
    flexGrow: 1,
    backgroundColor: theme.colors.background,
  },

  // ── HEADER
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 0,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  wordmark: {
    fontSize: 20,
    fontWeight: '600',
    fontFamily: theme.fontFamily.body,
    letterSpacing: -0.3,
  },

  // ── TOTAL STARS CARD
  starsCard: {
    marginHorizontal: 18,
    marginTop: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    paddingVertical: 13,
    paddingHorizontal: 15,
    alignItems: 'center',
  },
  starsLabel: {
    fontSize: 11,
    fontFamily: theme.fontFamily.body,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  starsValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  starsValue: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily: theme.fontFamily.display,
  },
  starsMax: {
    fontSize: 13,
  },

  // ── TIER CARDS
  tierList: {
    gap: 7,
    marginHorizontal: 18,
    marginTop: 10,
  },
  tierCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 13,
  },
  tierCardLocked: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
  tierLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tierTitle: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: theme.fontFamily.body,
  },
  tierSubtitle: {
    fontSize: 10,
    fontFamily: theme.fontFamily.body,
    marginTop: 1,
  },
  tierRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tierBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: 9,
  },
  tierBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    fontFamily: theme.fontFamily.body,
  },
}));
