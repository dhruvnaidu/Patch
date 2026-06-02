import '../../src/styles/theme';
import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  SafeAreaView,
  Platform,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../../src/store/useGameStore';
import { playSound } from '../../src/utils/soundManager';
import HowToPlayModal from '../../src/components/HowToPlayModal';

const SCREEN_WIDTH = Dimensions.get('window').width;

// Deterministic daily seed from today's date
function getDailySeed(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}${m}${day}`;
}

function getTodayStr(): string {
  return new Date().toISOString().split('T')[0];
}

function getDaysLeftInWeek(): number {
  const now = new Date();
  // Days until next Sunday (end of week)
  const dayOfWeek = now.getDay(); // 0 = Sunday
  return dayOfWeek === 0 ? 7 : 7 - dayOfWeek;
}

// Format seconds as M:SS
function formatTime(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

// Mini-grid: 5×5 colored cells showing a simplified puzzle preview
function MiniGrid({ completed }: { completed: boolean }) {
  const { theme } = useUnistyles();
  const patchThemes = theme.patchThemes || [];

  // Static deterministic coloring pattern for visual interest
  // Divide a 5×5 grid into 5 "patch" zones
  const colorMap: Record<number, number> = {
    0: 0, 1: 0, 2: 1, 3: 1, 4: 1,
    5: 0, 6: 2, 7: 2, 8: 1, 9: 3,
    10: 2, 11: 2, 12: 4, 13: 3, 14: 3,
    15: 2, 16: 4, 17: 4, 18: 3, 19: 3,
    20: 4, 21: 4, 22: 4, 23: 4, 24: 3,
  };

  return (
    <View style={{ position: 'relative' }}>
      <View style={miniStyles.grid}>
        {Array.from({ length: 25 }).map((_, i) => {
          const colorIdx = colorMap[i] ?? 0;
          const patchTheme = patchThemes[colorIdx % patchThemes.length];
          const cellColor = patchTheme ? patchTheme.fill : '#534AB7';
          const borderColor = patchTheme ? patchTheme.border : '#7F77DD';
          return (
            <View
              key={i}
              style={[
                miniStyles.cell,
                {
                  backgroundColor: cellColor + (completed ? 'CC' : 'DD'),
                  borderColor: borderColor,
                  borderWidth: 0.5,
                },
              ]}
            />
          );
        })}
      </View>
      {completed && (
        <View style={miniStyles.completedOverlay}>
          <Ionicons name="checkmark-circle" size={32} color="#fff" />
        </View>
      )}
    </View>
  );
}

const miniStyles = {
  grid: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    width: 5 * 26 + 4 * 3,   // 5 cells × 26px + 4 gaps × 3px = 142px
    gap: 3,
  },
  cell: {
    width: 26,
    height: 20,
    borderRadius: 3,
  },
  completedOverlay: {
    position: 'absolute' as const,
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderRadius: 6,
  },
};

export default function HomeScreen() {
  const router = useRouter();
  const { theme } = useUnistyles();
  const {
    streakCount,
    streakFreezes,
    dailyState,
    tierProgress,
    weeklyState,
    profile,
    settings,
  } = useGameStore();

  const [showHelp, setShowHelp] = useState(false);

  // Compute current level progress for display
  const currentLevelLabel = useMemo(() => {
    const beg = tierProgress?.beginner;
    if (!beg) return 'Level 1 · Beginner';
    const completed = beg.completed || 0;
    if (completed < 15) return `Level ${completed + 1} · Beginner`;
    const easy = tierProgress?.easy;
    if (!easy || easy.completed < 15) return `Level ${(easy?.completed || 0) + 1} · Easy`;
    return 'Level 1 · Medium';
  }, [tierProgress]);

  const today = getTodayStr();
  const isCompletedToday = dailyState?.completed && dailyState?.date === today;

  const weekday = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const daysLeft = getDaysLeftInWeek();

  // Difficulty label for badge
  const diffLabel = (settings?.dailyDifficulty === 'auto' || !settings?.dailyDifficulty)
    ? 'Medium'
    : settings.dailyDifficulty.charAt(0).toUpperCase() + settings.dailyDifficulty.slice(1);

  const avatarInitials = profile?.avatarInitials || 'DN';

  const navigateTo = async (path: string) => {
    await playSound('click');
    router.push(path as any);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── 1. HEADER ROW ─── */}
        <View style={styles.headerRow}>
          <Text style={[styles.wordmark, { color: theme.colors.text }]}>
            patch<Text style={styles.wordmarkDot}>.</Text>
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            {/* ? Help button */}
            <Pressable
              onPress={() => setShowHelp(true)}
              style={[styles.avatarCircle, { borderColor: theme.colors.border, backgroundColor: theme.colors.surface }]}
              hitSlop={10}
            >
              <Ionicons name="help-circle-outline" size={16} color={theme.colors.primary} />
            </Pressable>
            {/* Avatar circle */}
            <Pressable
              onPress={() => navigateTo('/(tabs)/profile')}
              style={[styles.avatarCircle, { borderColor: theme.colors.border, backgroundColor: theme.colors.surface }]}
            >
              <Text style={[styles.avatarText, { color: theme.colors.textSecondary }]}>
                {avatarInitials}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* ─── 2. STREAK CHIP ─── */}
        <View style={styles.streakRow}>
          <View style={[styles.streakChip, { backgroundColor: theme.colors.surfaceContainer, borderColor: theme.colors.border }]}>
            <Ionicons name="flame" size={14} color="#D85A30" />
            <Text style={[styles.streakCount, { color: theme.colors.text }]}>{streakCount ?? 0}</Text>
            <Text style={[styles.streakLabel, { color: theme.colors.textMuted }]}>day streak</Text>
            <View style={[styles.streakSep, { backgroundColor: theme.colors.border }]} />
            <Ionicons name="snow" size={13} color={theme.colors.primary} />
            <Text style={[styles.freezeLabel, { color: theme.colors.primary }]}>
              {streakFreezes ?? 0} freeze
            </Text>
          </View>
        </View>

        {/* ─── 3. DAILY PUZZLE CARD ─── */}
        <Pressable
          style={[styles.dailyCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outline }]}
          onPress={() => navigateTo('/(tabs)/challenges')}
        >
          {/* Card header */}
          <View style={styles.dailyCardHeader}>
            <Text style={[styles.dailyDateLabel, { color: theme.colors.textMuted }]}>
              Today · {weekday}
            </Text>
            <View style={styles.diffBadge}>
              <Text style={styles.diffBadgeText}>{diffLabel}</Text>
            </View>
          </View>

          {/* Mini grid */}
          <View style={styles.miniGridWrapper}>
            <MiniGrid completed={!!isCompletedToday} />
          </View>

          {/* Bottom action */}
          {isCompletedToday ? (
            <>
              {/* Stats row */}
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Ionicons name="time-outline" size={12} color={theme.colors.textMuted} />
                  <Text style={[styles.statText, { color: theme.colors.textMuted }]}>
                    {formatTime(dailyState.timeSeconds)}
                  </Text>
                </View>
                <View style={styles.statItem}>
                  <Ionicons name="star" size={12} color="#EF9F27" />
                  <Text style={[styles.statText, { color: theme.colors.textMuted }]}>
                    {dailyState.stars}
                  </Text>
                </View>
                <View style={styles.statItem}>
                  <Ionicons name="bulb-outline" size={12} color={theme.colors.textMuted} />
                  <Text style={[styles.statText, { color: theme.colors.textMuted }]}>
                    {dailyState.hintsUsed} hints
                  </Text>
                </View>
              </View>
              <Pressable
                style={[styles.replayBtn, { backgroundColor: theme.colors.lavender, borderColor: theme.colors.primary }]}
                onPress={() => navigateTo('/(tabs)/challenges')}
              >
                <Text style={[styles.replayBtnText, { color: theme.colors.primary }]}>Replay</Text>
              </Pressable>
            </>
          ) : (
            <Pressable
              style={[styles.playDailyBtn, { backgroundColor: theme.colors.primary }]}
              onPress={() => navigateTo('/(tabs)/challenges')}
            >
              <Text style={styles.playDailyBtnText}>Play today's puzzle</Text>
            </Pressable>
          )}
        </Pressable>

        {/* ─── 4. MODES SECTION ─── */}
        <View style={styles.modesSectionHeader}>
          <Text style={[styles.modesTitle, { color: theme.colors.text }]}>Modes</Text>
          <Pressable onPress={() => navigateTo('/(tabs)/levels')}>
            <Text style={[styles.seeAll, { color: theme.colors.primary }]}>see all</Text>
          </Pressable>
        </View>

        <View style={styles.modesGrid}>
          {/* Levels card */}
          <Pressable
            style={[styles.modeCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outline }]}
            onPress={() => navigateTo('/(tabs)/levels')}
          >
            <Ionicons name="grid" size={18} color={theme.colors.textMuted} style={{ marginBottom: 8 }} />
            <Text style={[styles.modeCardTitle, { color: theme.colors.text }]}>Levels</Text>
            <Text style={[styles.modeCardSub, { color: theme.colors.textMuted }]}>
              {currentLevelLabel}
            </Text>
          </Pressable>

          {/* Weekly card */}
          <Pressable
            style={[styles.modeCard, styles.modeCardWeekly, { backgroundColor: theme.colors.surface }]}
            onPress={() => navigateTo('/(tabs)/challenges')}
          >
            <Ionicons name="trophy" size={18} color={theme.colors.secondary} style={{ marginBottom: 8 }} />
            <Text style={[styles.modeCardTitle, { color: theme.colors.text }]}>Weekly</Text>
            <Text style={[styles.modeCardSub, { color: theme.colors.primary }]}>
              {daysLeft} day{daysLeft !== 1 ? 's' : ''} left
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      <HowToPlayModal visible={showHelp} onClose={() => setShowHelp(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create((theme) => ({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },

  // ── HEADER
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 14,
  },
  wordmark: {
    fontSize: 22,
    fontWeight: '700',
    fontFamily: theme.fontFamily.display,
    letterSpacing: -0.5,
  },
  wordmarkDot: {
    color: '#534AB7',
  },
  avatarCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 10,
    fontFamily: theme.fontFamily.body,
    fontWeight: '600',
  },

  // ── STREAK
  streakRow: {
    paddingHorizontal: 18,
    paddingTop: 12,
  },
  streakChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 20,
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 12,
    gap: 5,
  },
  streakCount: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: theme.fontFamily.display,
  },
  streakLabel: {
    fontSize: 10,
    fontFamily: theme.fontFamily.body,
  },
  streakSep: {
    width: 1,
    height: 14,
    marginHorizontal: 4,
  },
  freezeLabel: {
    fontSize: 10,
    fontFamily: theme.fontFamily.body,
    fontWeight: '700',
  },

  // ── DAILY CARD
  dailyCard: {
    marginHorizontal: 18,
    marginTop: 12,
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 14,
    overflow: 'hidden',
  },
  dailyCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  dailyDateLabel: {
    fontSize: 11,
    fontFamily: theme.fontFamily.body,
  },
  diffBadge: {
    backgroundColor: '#0F6E56',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  diffBadgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '700',
    fontFamily: theme.fontFamily.body,
  },
  miniGridWrapper: {
    alignItems: 'center',
    marginBottom: 14,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 10,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 11,
    fontFamily: theme.fontFamily.body,
  },
  playDailyBtn: {
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  playDailyBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '900',
    fontFamily: theme.fontFamily.display,
  },
  replayBtn: {
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1.5,
  },
  replayBtnText: {
    fontSize: 13,
    fontWeight: '900',
    fontFamily: theme.fontFamily.display,
  },

  // ── MODES SECTION
  modesSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    marginTop: 20,
    marginBottom: 8,
  },
  modesTitle: {
    fontSize: 13,
    fontWeight: '600',
    fontFamily: theme.fontFamily.display,
  },
  seeAll: {
    fontSize: 11,
    fontFamily: theme.fontFamily.body,
    fontWeight: '700',
  },
  modesGrid: {
    flexDirection: 'row',
    gap: 7,
    marginHorizontal: 18,
  },
  modeCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 14,
  },
  modeCardWeekly: {
    borderColor: '#2A2050',
  },
  modeCardTitle: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: theme.fontFamily.display,
    marginBottom: 2,
  },
  modeCardSub: {
    fontSize: 10,
    fontFamily: theme.fontFamily.body,
  },
}));
