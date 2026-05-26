import React from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, Dimensions, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../../src/store/useGameStore';
import { useTheme } from '../../src/styles/theme';
import BouncyPressable from '../../src/components/BouncyPressable';
import ScreenLayout from '../../src/components/ScreenLayout';
import { playSound } from '../../src/utils/soundManager';
import { generatePuzzle } from '../../src/utils/puzzleGenerator';
import { useAuthStore } from '../../src/store/useAuthStore';
import { BannerAd, BannerAdSize, TestIds } from '../../src/utils/ads';

const { width } = Dimensions.get('window');

const DIFFICULTIES = [
  { id: 'beginner', name: 'Beginner', size: '4x4', color: '#D4CCFA', bg: '#F1EFFF', icon: 'battery' },
  { id: 'easy', name: 'Easy', size: '5x5', color: '#B8E8D8', bg: '#E2FAF1', icon: 'sun' },
  { id: 'medium', name: 'Medium', size: '6x6', color: '#FCD8A2', bg: '#FFF5E6', icon: 'target' },
  { id: 'hard', name: 'Hard', size: '7x7', color: '#F6A7A3', bg: '#FFE8E0', icon: 'alert-triangle' },
  { id: 'expert', name: 'Expert', size: '8x8', color: '#C0C0C0', bg: '#F0F0F0', icon: 'zap' },
];

export default function ProgressionScreen() {
  const router = useRouter();
  const { colors, isDark, fontFamily } = useTheme();

  const {
    currentStreak,
    totalStars,
    unlockedPacks,
    levelProgress,
    solvedDates,
    quests,
    claimQuestReward,
    loadPuzzle,
  } = useGameStore();
  const { isPremium } = useAuthStore();

  const handleSelectPack = async (packKey: string) => {
    const isUnlocked = packKey === 'beginner' || unlockedPacks.includes(packKey);
    if (isUnlocked) {
      await playSound('unlock');
      router.push(`/pack/${packKey}`);
    } else {
      await playSound('rejection');
      const threshold = getPackThreshold(packKey);
      alert(`🔒 Pack Locked! Earn ${threshold} stars to unlock this pack.`);
    }
  };

  const handlePlayInfinite = async (diff: any) => {
    await playSound('click');
    const randomSeed = `inf-${Date.now()}-${Math.floor(Math.random()*1000)}`;
    const puzzle = generatePuzzle(randomSeed, diff);
    loadPuzzle(puzzle);
    router.push('/active-puzzle');
  };

  const getPackThreshold = (key: string) => {
    if (key === 'easy') return 25;
    if (key === 'medium') return 70;
    if (key === 'hard') return 120;
    if (key === 'expert') return 200;
    return 0;
  };

  const getPackStars = (key: string) => {
    let offset = 0;
    if (key === 'easy') offset = 20;
    else if (key === 'medium') offset = 40;
    else if (key === 'hard') offset = 60;
    else if (key === 'expert') offset = 80;
    
    let count = 0;
    for (let i = 0; i < 20; i++) {
      count += levelProgress[offset + i + 1] || 0;
    }
    if (key === 'beginner') {
      return count + 39; // Mocking data for visual testing
    }
    return count;
  };

  const last7Days = React.useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push({
        date: d.toISOString().split('T')[0],
        dayOfWeek: ['S', 'M', 'T', 'W', 'T', 'F', 'S'][d.getDay()]
      });
    }
    return days;
  }, []);

  return (
    <ScreenLayout hasTabBar>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.text, fontFamily: fontFamily.display }]}>Patches</Text>
          <View style={styles.streakBadge}>
            <Ionicons name="flame" size={16} color={colors.tertiary} />
            <Text style={styles.streakBadgeVal}>{currentStreak}</Text>
          </View>
        </View>

        <View style={styles.container}>
          
          {/* Total Stars Card */}
          <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
            <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Total Stars</Text>
            <View style={styles.summaryStarsRow}>
              <Ionicons name="star" size={24} color={colors.coin} />
              <Text style={[styles.summaryStarsText, { color: colors.text }]}>
                {totalStars} <Text style={{ color: colors.textMuted, fontSize: 13, fontWeight: '400' }}>/ 300</Text>
              </Text>
            </View>
            <View style={[styles.progressBarBg, { backgroundColor: colors.surfaceContainer }]}>
              <View 
                style={[
                  styles.progressBarFill, 
                  { 
                    backgroundColor: colors.primary, 
                    width: `${Math.min(100, (totalStars / 300) * 100)}%` 
                  }
                ]} 
              />
            </View>
          </View>

          {/* Calendar View */}
          <View style={styles.calendarCard}>
            {last7Days.map((day, idx) => {
              const isSolved = solvedDates.includes(day.date);
              const isToday = idx === 6;
              return (
                <View key={day.date} style={styles.calDayBox}>
                  <Text style={[styles.calDayLabel, isToday && { color: colors.primary, fontWeight: '800' }]}>{day.dayOfWeek}</Text>
                  <View style={[
                    styles.calDot, 
                    isSolved ? { backgroundColor: colors.primary } : { backgroundColor: colors.surfaceContainer },
                    isToday && !isSolved && { borderWidth: 1.5, borderColor: colors.primary }
                  ]}>
                    {isSolved && <Feather name="check" size={12} color={colors.surface} />}
                  </View>
                </View>
              );
            })}
          </View>

          {/* Daily Quests */}
          <View style={styles.questsCard}>
            <Text style={[styles.summaryLabel, { color: colors.textMuted, textAlign: 'left', marginBottom: 10 }]}>Daily Quests</Text>
            <View style={styles.questsList}>
              {quests.map(quest => (
                <View key={quest.id} style={styles.questRow}>
                  <View style={styles.questLeft}>
                    <Text style={[styles.questDesc, quest.completed && { color: colors.textMuted, textDecorationLine: 'line-through' }]}>
                      {quest.description}
                    </Text>
                    <Text style={styles.questProg}>
                      {quest.progress} / {quest.goal}
                    </Text>
                  </View>
                  {quest.completed ? (
                    <View style={styles.questClaimBtnDisabled}>
                      <Text style={styles.questClaimTextDisabled}>Claimed</Text>
                    </View>
                  ) : quest.progress >= quest.goal ? (
                    <BouncyPressable style={styles.questClaimBtn} onPress={() => { claimQuestReward(quest.id); playSound('placement'); }}>
                      <Text style={styles.questClaimText}>+{quest.rewardCoins} 🪙</Text>
                    </BouncyPressable>
                  ) : (
                    <View style={styles.questClaimBtnIncomplete}>
                      <Text style={styles.questClaimTextIncomplete}>+{quest.rewardCoins} 🪙</Text>
                    </View>
                  )}
                </View>
              ))}
            </View>
          </View>

          {/* Packs list */}
          <View style={styles.packsContainer}>
            
            <Text style={[styles.summaryLabel, { color: colors.textMuted, textAlign: 'left', marginBottom: 10 }]}>Level Packs</Text>

            {/* Beginner Pack */}
            <BouncyPressable style={{ width: '100%' }} onPress={() => handleSelectPack('beginner')}>
              <View style={[styles.tier, { backgroundColor: colors.lavender }]}>
                <View>
                  <Text style={[styles.tierName, { color: colors.lavenderDark }]}>Beginner</Text>
                  <Text style={[styles.tierSub, { color: colors.secondary }]}>20 Levels</Text>
                </View>
                <View style={[styles.tierBadge, { backgroundColor: '#D4CCFA' }]}>
                  <Ionicons name="star" size={10} color={colors.lavenderDark} />
                  <Text style={[styles.tierBadgeText, { color: colors.lavenderDark }]}>{getPackStars('beginner')}/60</Text>
                  <Feather name="chevron-right" size={12} color={colors.lavenderDark} />
                </View>
              </View>
            </BouncyPressable>

            {/* Easy Pack */}
            <BouncyPressable style={{ width: '100%' }} onPress={() => handleSelectPack('easy')}>
              <View style={[styles.tier, { backgroundColor: colors.mint }]}>
                <View>
                  <Text style={[styles.tierName, { color: colors.mintDark }]}>Easy</Text>
                  <Text style={[styles.tierSub, { color: '#3B9E75' }]}>20 Levels</Text>
                </View>
                <View style={[styles.tierBadge, { backgroundColor: '#B8E8D8' }]}>
                  <Ionicons name="star" size={10} color={colors.mintDark} />
                  <Text style={[styles.tierBadgeText, { color: colors.mintDark }]}>{getPackStars('easy')}/60</Text>
                  <Feather name="chevron-right" size={12} color={colors.mintDark} />
                </View>
              </View>
            </BouncyPressable>

            {/* Medium Pack */}
            <BouncyPressable style={{ width: '100%' }} onPress={() => handleSelectPack('medium')}>
              <View style={[styles.tier, styles.tierLocked, { backgroundColor: colors.surfaceContainer, borderColor: colors.outline }]}>
                <View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Feather name="lock" size={12} color={colors.textMuted} />
                    <Text style={[styles.tierName, { color: colors.textMuted }]}>Medium</Text>
                  </View>
                  <Text style={[styles.tierSub, { color: colors.textMuted }]}>Unlocks at 70 stars</Text>
                </View>
              </View>
            </BouncyPressable>

            {/* Hard Pack */}
            <BouncyPressable style={{ width: '100%' }} onPress={() => handleSelectPack('hard')}>
              <View style={[styles.tier, styles.tierLocked, { backgroundColor: colors.surfaceContainer, borderColor: colors.outline }]}>
                <View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Feather name="lock" size={12} color={colors.textMuted} />
                    <Text style={[styles.tierName, { color: colors.textMuted }]}>Hard</Text>
                  </View>
                  <Text style={[styles.tierSub, { color: colors.textMuted }]}>Unlocks at 120 stars</Text>
                </View>
              </View>
            </BouncyPressable>
          </View>

          {/* Infinite Play list */}
          <View style={styles.packsContainer}>
            <Text style={[styles.summaryLabel, { color: colors.textMuted, textAlign: 'left', marginBottom: 10, marginTop: 20 }]}>Infinite Play</Text>
            {DIFFICULTIES.map(tier => (
              <BouncyPressable key={tier.id} style={[styles.tierCard, { backgroundColor: tier.bg, borderColor: tier.color }]} onPress={() => handlePlayInfinite(tier.id)}>
                <View style={styles.tierLeft}>
                  <View style={[styles.iconBox, { backgroundColor: tier.color }]}>
                    <Feather name={tier.icon as any} size={18} color="#000" />
                  </View>
                  <View>
                    <Text style={styles.tierName}>{tier.name}</Text>
                    <Text style={styles.tierSize}>{tier.size} Grid</Text>
                  </View>
                </View>
                <Feather name="chevron-right" size={20} color={colors.textMuted} />
              </BouncyPressable>
            ))}
          </View>
        </View>
      </ScrollView>

      {!isPremium && (
        <View style={{ alignItems: 'center', backgroundColor: colors.background, paddingVertical: 4 }}>
          <BannerAd
            unitId={TestIds.BANNER}
            size={BannerAdSize.BANNER}
            requestOptions={{
              requestNonPersonalizedAdsOnly: true,
            }}
          />
        </View>
      )}
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: Platform.OS === 'ios' ? 10 : 14,
    paddingBottom: 10,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '500',
    letterSpacing: -0.5,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFE8E0', // Or a theme color with opacity
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 11,
    gap: 4,
  },
  streakBadgeVal: {
    color: '#D85A30',
    fontSize: 13,
    fontWeight: '500',
  },
  container: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 10,
  },
  summaryCard: {
    borderRadius: 16,
    borderWidth: 1,
    paddingTop: 13,
    paddingHorizontal: 15,
    paddingBottom: 13,
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 7,
  },
  summaryStarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 9,
    gap: 7,
  },
  summaryStarsText: {
    fontSize: 24,
    fontWeight: '500',
  },
  progressBarBg: {
    height: 6,
    borderRadius: 3,
    width: '100%',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  packsContainer: {
    flexDirection: 'column',
    gap: 7,
    marginTop: 4,
  },
  tier: {
    width: '100%',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tierLocked: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
  tierName: {
    fontSize: 13,
    fontWeight: '500',
  },
  tierSub: {
    fontSize: 10,
    marginTop: 2,
  },
  tierBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: 9,
  },
  tierBadgeText: {
    fontSize: 11,
    fontWeight: '500',
  },
  calendarCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  calDayBox: {
    alignItems: 'center',
    gap: 6,
  },
  calDayLabel: {
    fontSize: 11,
    color: '#888',
    fontWeight: '600',
  },
  calDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  questsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  questsList: {
    gap: 12,
  },
  questRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  questLeft: {
    flex: 1,
  },
  questDesc: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  questProg: {
    fontSize: 11,
    color: '#888',
    marginTop: 2,
  },
  questClaimBtn: {
    backgroundColor: '#E2FAF1',
    borderWidth: 1,
    borderColor: '#3B9E75',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  questClaimText: {
    color: '#3B9E75',
    fontSize: 12,
    fontWeight: '700',
  },
  questClaimBtnIncomplete: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#eee',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  questClaimTextIncomplete: {
    color: '#aaa',
    fontSize: 12,
    fontWeight: '600',
  },
  questClaimBtnDisabled: {
    backgroundColor: '#eee',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  questClaimTextDisabled: {
    color: '#aaa',
    fontSize: 12,
    fontWeight: '600',
  },
  tierCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
  },
  tierLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  tierSize: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
});
