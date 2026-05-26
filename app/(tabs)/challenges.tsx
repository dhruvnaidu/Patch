import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, FlatList, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../../src/store/useGameStore';
import { useAuthStore } from '../../src/store/useAuthStore';
import { playSound } from '../../src/utils/soundManager';
import ScreenLayout from '../../src/components/ScreenLayout';
import { getLeaderboard } from '../../src/utils/supabase';
import { BannerAd, BannerAdSize, TestIds } from '../../src/utils/ads';

interface LeaderboardItem {
  rank: number;
  name: string;
  avatar: string;
  score: string;
  isSelf: boolean;
}

export default function ChallengesScreen() {
  const router = useRouter();
  const { theme } = useUnistyles();
  const { currentStreak, loadPuzzle, solvedDates } = useGameStore();
  const { isPremium } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'weekly' | 'global'>('weekly');
  
  const [leaderboard, setLeaderboard] = useState<LeaderboardItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock weekly challenge data
  const weeklyChallengeId = 'week-21';
  const solvedThisWeek = 3;

  useEffect(() => {
    fetchLeaderboard();
  }, [activeTab]);

  const fetchLeaderboard = async () => {
    setLoading(true);
    const { data } = await getLeaderboard(weeklyChallengeId);
    
    if (data && data.length > 0) {
      setLeaderboard(data.map((row: any, idx: number) => ({
        rank: idx + 1,
        name: row.profiles?.username || 'Unknown',
        avatar: row.profiles?.username ? row.profiles.username.substring(0, 2).toUpperCase() : '??',
        score: `${row.score} pts`,
        isSelf: false // we can check against current user UUID if auth is available
      })));
    } else {
      // Mock data if no Supabase data
      setLeaderboard([
        { rank: 1, name: 'Alex M.', avatar: 'AM', score: '5000', isSelf: false },
        { rank: 2, name: 'Sarah K.', avatar: 'SK', score: '4850', isSelf: false },
        { rank: 3, name: 'Dhruv N.', avatar: 'DN', score: '4200', isSelf: true },
        { rank: 4, name: 'Taylor P.', avatar: 'TP', score: '3100', isSelf: false },
      ]);
    }
    setLoading(false);
  };

  const handlePlayWeekly = async () => {
    await playSound('click');
    // Start the Weekly Gauntlet sequence... for now, we just push to an active puzzle placeholder
    // In a real implementation, we'd pass a specific set of 5 seeded puzzles.
    router.push('/active-puzzle');
  };

  const renderLeaderboardItem = ({ item }: { item: LeaderboardItem }) => {
    const isTop3 = item.rank <= 3;
    const rankColor = item.rank === 1 ? theme.colors.coin : item.rank === 2 ? '#C0C0C0' : item.rank === 3 ? '#CD7F32' : theme.colors.textMuted;

    return (
      <View style={[styles.leaderRow, item.isSelf && styles.leaderRowSelf]}>
        <View style={styles.leaderLeft}>
          <Text style={[styles.leaderRank, { color: rankColor }]}>#{item.rank}</Text>
          <View style={[styles.leaderAvatar, item.isSelf && { backgroundColor: theme.colors.primary }]}>
            <Text style={[styles.leaderAvatarText, item.isSelf && { color: theme.colors.surface }]}>{item.avatar}</Text>
          </View>
          <Text style={[styles.leaderName, item.isSelf && styles.leaderNameSelf]}>{item.name}</Text>
        </View>
        <Text style={[styles.leaderScore, item.isSelf && { color: theme.colors.coin }]}>{item.score}</Text>
      </View>
    );
  };

  return (
    <ScreenLayout hasTabBar>
      <View style={styles.container}>
        
        {/* Header */}
        <View style={styles.headerRow}>
          <Text style={styles.title}>Challenges</Text>
          <View style={styles.streakChip}>
            <Ionicons name="flame" size={14} color={theme.colors.tertiary} />
            <Text style={styles.streakNum}>{currentStreak}</Text>
            <Text style={styles.streakText}>streak</Text>
          </View>
        </View>

        {/* Tab Content */}
        <View style={styles.contentArea}>
          <View style={styles.cardContainer}>
            {/* Weekly Challenge Card */}
            <View style={styles.wkCard}>
              <View style={styles.wkTop}>
                <View>
                  <Text style={styles.wkName}>Weekly Gauntlet</Text>
                  <Text style={styles.wkSub}>5 puzzles · Score based on time</Text>
                </View>
                <View style={styles.wkBadge}>
                  <Feather name="circle" size={10} color={theme.colors.coin} />
                  <Text style={styles.wkBadgeText}>Ranked</Text>
                </View>
              </View>
              
              <View style={styles.wkProgress}>
                <View style={styles.wkPgRow}>
                  <Text style={styles.wkPgText}>{solvedThisWeek} / 5 done</Text>
                  <Text style={styles.wkPgPct}>{Math.round((solvedThisWeek / 5) * 100)}%</Text>
                </View>
                <View style={styles.wkPgBar}>
                  <View style={[styles.wkPgFill, { width: `${(solvedThisWeek / 5) * 100}%` }]} />
                </View>
              </View>

              <View style={styles.wkPuzzles}>
                {[1, 2, 3, 4, 5].map((p, i) => {
                  const state = i < solvedThisWeek ? 'done' : i === solvedThisWeek ? 'cur' : 'locked';
                  return (
                    <View key={i} style={[
                      styles.wp,
                      state === 'done' ? styles.wpDone : state === 'cur' ? styles.wpCur : styles.wpLocked
                    ]}>
                      {state === 'done' && <Feather name="check" size={11} color={theme.colors.secondary} />}
                      {state === 'cur' && <Text style={styles.wpCurText}>{p}</Text>}
                      {state === 'locked' && <Feather name="lock" size={10} color={theme.colors.border} />}
                    </View>
                  );
                })}
              </View>

              <Pressable style={styles.wkBtn} onPress={handlePlayWeekly}>
                <Text style={styles.wkBtnText}>Play Puzzle {solvedThisWeek + 1}</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Toggle Row */}
        <View style={styles.tabToggleRow}>
          <Pressable 
            style={[styles.toggleBtn, activeTab === 'weekly' && styles.toggleBtnActive]}
            onPress={async () => {
              await playSound('click');
              setActiveTab('weekly');
            }}
          >
            <Text style={[styles.toggleBtnText, activeTab === 'weekly' && styles.toggleBtnTextActive]}>Global</Text>
          </Pressable>
          <Pressable 
            style={[styles.toggleBtn, activeTab === 'global' && styles.toggleBtnActive]}
            onPress={async () => {
              await playSound('click');
              setActiveTab('global');
            }}
          >
            <Text style={[styles.toggleBtnText, activeTab === 'global' && styles.toggleBtnTextActive]}>Friends</Text>
          </Pressable>
        </View>

        {/* Leaderboard Title */}
        <View style={styles.sectionDivider}>
          <Text style={styles.sdivT}>
            {activeTab === 'weekly' ? 'Top Players' : 'Your Friends'}
          </Text>
          <View style={styles.sdivL} />
        </View>

        {/* Scrollable Leaderboard List */}
        <View style={styles.listContainer}>
          {loading ? (
            <ActivityIndicator style={{ marginTop: 40 }} color={theme.colors.primary} />
          ) : (
            <FlatList
              data={leaderboard}
              keyExtractor={(item) => item.rank.toString() + '_' + item.name}
              renderItem={renderLeaderboardItem}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.leaderList}
            />
          )}
        </View>

      </View>
      
      {!isPremium && (
        <View style={{ alignItems: 'center', backgroundColor: theme.colors.background, paddingVertical: 4 }}>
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

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    paddingBottom: 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: '500',
    color: theme.colors.text,
    letterSpacing: -0.3,
  },
  streakChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surfaceContainer,
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: 10,
    gap: 4,
  },
  streakNum: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.text,
  },
  streakText: {
    fontSize: 9,
    color: theme.colors.textMuted,
  },
  tabToggleRow: {
    flexDirection: 'row',
    marginHorizontal: 18,
    marginTop: 16,
    marginBottom: 6,
    backgroundColor: theme.colors.surfaceContainer,
    borderRadius: 12,
    padding: 3,
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 6,
    alignItems: 'center',
    borderRadius: 9,
  },
  toggleBtnActive: {
    backgroundColor: theme.colors.lavender,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  toggleBtnText: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.textMuted,
  },
  toggleBtnTextActive: {
    color: theme.colors.primary,
  },
  contentArea: {
    paddingHorizontal: 18,
    marginTop: 10,
  },
  cardContainer: {
    width: '100%',
  },
  wkCard: {
    backgroundColor: theme.colors.surfaceContainer,
    borderRadius: 14,
    paddingTop: 10,
    paddingHorizontal: 12,
    paddingBottom: 8,
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  wkTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  wkName: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.text,
  },
  wkSub: {
    fontSize: 11,
    color: theme.colors.primary,
    marginTop: 1,
  },
  wkBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 159, 39, 0.1)',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(239, 159, 39, 0.3)',
    gap: 2,
  },
  wkBadgeText: {
    fontSize: 9,
    color: theme.colors.coin,
  },
  wkProgress: {
    marginBottom: 8,
  },
  wkPgRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  wkPgText: {
    fontSize: 9,
    color: theme.colors.textMuted,
  },
  wkPgPct: {
    fontSize: 9,
    color: theme.colors.primary,
  },
  wkPgBar: {
    height: 4,
    backgroundColor: theme.colors.outline,
    borderRadius: 2,
  },
  wkPgFill: {
    height: 4,
    backgroundColor: theme.colors.primary,
    borderRadius: 2,
  },
  wkPuzzles: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 12,
  },
  wp: {
    flex: 1,
    height: 28,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wpDone: {
    backgroundColor: theme.colors.lavender,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  wpCur: {
    backgroundColor: theme.colors.primary,
  },
  wpCurText: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.colors.surface,
  },
  wpLocked: {
    backgroundColor: theme.colors.outline,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  wkBtn: {
    width: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: 10,
    padding: 10,
    alignItems: 'center',
  },
  wkBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.surface,
  },
  sectionDivider: {
    marginHorizontal: 18,
    marginTop: 8,
    marginBottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sdivT: {
    fontSize: 11,
    fontWeight: '500',
    color: theme.colors.textMuted,
  },
  sdivL: {
    flex: 1,
    height: 1,
    backgroundColor: theme.colors.outline,
  },
  listContainer: {
    flex: 1,
    marginHorizontal: 18,
  },
  leaderList: {
    paddingBottom: 8,
  },
  leaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.surfaceContainer,
  },
  leaderRowSelf: {
    backgroundColor: theme.colors.lavender,
    borderColor: theme.colors.primary,
    borderWidth: 1,
    borderRadius: 10,
  },
  leaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  leaderRank: {
    fontSize: 12,
    fontWeight: '600',
    width: 24,
  },
  leaderAvatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  leaderAvatarText: {
    fontSize: 10,
    fontWeight: '600',
    color: theme.colors.text,
  },
  leaderName: {
    fontSize: 13,
    color: theme.colors.text,
  },
  leaderNameSelf: {
    fontWeight: '600',
  },
  leaderScore: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.textMuted,
  },
}));
