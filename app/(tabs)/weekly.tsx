import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, Animated, Dimensions, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useGameStore } from '../../src/store/useGameStore';
import { PRESET_PUZZLES } from '../../src/store/presetPuzzles';
import { useTheme } from '../../src/styles/theme';
import BouncyPressable from '../../src/components/BouncyPressable';
import { playSound } from '../../src/utils/soundManager';

const { width } = Dimensions.get('window');

interface LeaderboardEntry {
  rank: number;
  flag: string;
  name: string;
  time: string;
  isMe?: boolean;
}

const GLOBAL_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, flag: '🇯🇵', name: 'kazu_p', time: '143s' },
  { rank: 2, flag: '🇩🇪', name: 'puzzlerin', time: '156s' },
  { rank: 3, flag: '🇧🇷', name: 'logi_br', time: '164s' },
  { rank: 4, flag: '🇬🇧', name: 'squarehead', time: '189s' },
  { rank: 5, flag: '🇺🇸', name: 'rectchamp', time: '201s' },
  { rank: 6, flag: '🇨🇦', name: 'stitcher_ca', time: '205s' },
  { rank: 7, flag: '🇫🇷', name: 'quiltmaster', time: '210s' },
  { rank: 8, flag: '🇺🇸', name: 'dhruv_k', time: '212s', isMe: true },
  { rank: 9, flag: '🇦🇺', name: 'patchy_down_under', time: '223s' },
  { rank: 10, flag: '🇰🇷', name: 'grid_guru', time: '235s' },
];

const FRIENDS_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, flag: '🇬🇧', name: 'squarehead', time: '189s' },
  { rank: 2, flag: '🇺🇸', name: 'dhruv_k', time: '212s', isMe: true },
  { rank: 3, flag: '🇨🇦', name: 'stitcher_ca', time: '234s' },
  { rank: 4, flag: '🇺🇸', name: 'quilt_friend_1', time: '265s' },
];

export default function WeeklyChallengeScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [activeLeaderboard, setActiveLeaderboard] = useState<'Global' | 'Friends'>('Global');

  const {
    currentStreak,
    totalStars,
    loadPuzzle,
  } = useGameStore();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 700, useNativeDriver: true }),
    ]).start();
  }, []);

  const handlePlayWeekly = async () => {
    await playSound('unlock');
    // Load the expert puzzle for the weekly challenge
    const weeklyPuzzle = PRESET_PUZZLES.find(p => p.difficulty === 'expert') || PRESET_PUZZLES[0];
    loadPuzzle(weeklyPuzzle);
    router.push('/active-puzzle');
  };

  const leaderboardData = activeLeaderboard === 'Global' ? GLOBAL_LEADERBOARD : FRIENDS_LEADERBOARD;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Weekly Challenge</Text>
          <Text style={[styles.headerSub, { color: colors.textMuted }]}>Week 23 · 3 days left</Text>
        </View>
        <View style={styles.starsBadge}>
          <Text style={styles.badgeIconText}>⭐</Text>
          <Text style={[styles.starsBadgeVal, { color: colors.text }]}>{totalStars}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {/* Weekly Challenge Launch Card */}
        <Animated.View 
          style={[
            styles.challengeCard, 
            { 
              backgroundColor: colors.surface, 
              borderColor: colors.outline,
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          <View style={styles.cardHeader}>
            <View style={[styles.tagBadge, { backgroundColor: '#ECE9F5' }]}>
              <Text style={[styles.tagText, { color: '#53397C' }]}>EXPERT PUZZLE</Text>
            </View>
            <Text style={[styles.challengeTitle, { color: colors.text }]}>Weekly Quilt Patchwork</Text>
            <Text style={[styles.challengeDesc, { color: colors.textMuted }]}>
              Complete the weekly challenge grid to secure a high leaderboard time and win 500 bonus coins!
            </Text>
          </View>

          <BouncyPressable
            style={[styles.playBtn, { backgroundColor: colors.primary }]}
            onPress={handlePlayWeekly}
          >
            <Text style={styles.playBtnText}>PLAY CHALLENGE</Text>
          </BouncyPressable>
        </Animated.View>

        {/* Leaderboard Header */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Weekly Standings</Text>

        {/* Leaderboard Tabs Toggle */}
        <View style={[styles.tabsContainer, { borderBottomColor: colors.outline }]}>
          {['Global', 'Friends'].map((tab) => {
            const isActive = activeLeaderboard === tab;
            return (
              <BouncyPressable
                key={tab}
                style={[
                  styles.tabItem,
                  isActive && { borderBottomColor: colors.primary, borderBottomWidth: 2 }
                ]}
                onPress={() => setActiveLeaderboard(tab as any)}
              >
                <Text 
                  style={[
                    styles.tabLabel, 
                    { 
                      color: isActive ? colors.text : colors.textMuted,
                      fontWeight: isActive ? '800' : '600'
                    }
                  ]}
                >
                  {tab}
                </Text>
              </BouncyPressable>
            );
          })}
        </View>

        {/* Leaderboard List */}
        <Animated.View 
          style={[
            styles.listWrapper, 
            { 
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          {leaderboardData.map((item) => (
            <View 
              key={item.rank} 
              style={[
                styles.rankRow, 
                item.isMe && [styles.meRow, { backgroundColor: isDark ? 'rgba(74, 222, 128, 0.1)' : '#E8F2EF' }],
                { borderBottomColor: colors.outline }
              ]}
            >
              <View style={styles.rankLeft}>
                <Text 
                  style={[
                    styles.rankNumber, 
                    item.rank === 1 && styles.goldRank,
                    item.rank === 2 && styles.silverRank,
                    item.rank === 3 && styles.bronzeRank,
                    { color: colors.text }
                  ]}
                >
                  #{item.rank}
                </Text>
                <Text style={styles.flagText}>{item.flag}</Text>
                <Text 
                  style={[
                    styles.nameText, 
                    item.isMe && styles.meText, 
                    { color: colors.text }
                  ]}
                >
                  {item.name}
                </Text>
              </View>
              <Text style={[styles.timeText, { color: colors.textMuted }]}>{item.time}</Text>
            </View>
          ))}
        </Animated.View>

      </ScrollView>
    </SafeAreaView>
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
  headerTitle: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  starsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F2EF',
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    gap: 4,
  },
  badgeIconText: {
    fontSize: 14,
  },
  starsBadgeVal: {
    fontSize: 13,
    fontWeight: '800',
  },
  scrollContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 110,
  },
  challengeCard: {
    borderRadius: 24,
    borderWidth: 1.5,
    padding: 20,
    marginBottom: 24,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 5,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  cardHeader: {
    marginBottom: 16,
  },
  tagBadge: {
    alignSelf: 'flex-start',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginBottom: 8,
  },
  tagText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  challengeTitle: {
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 6,
  },
  challengeDesc: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
  },
  playBtn: {
    width: '100%',
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#C9783A',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 6,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  playBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: 10,
    marginLeft: 4,
  },
  tabsContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1.5,
    marginBottom: 12,
  },
  tabItem: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginRight: 8,
  },
  tabLabel: {
    fontSize: 14,
  },
  listWrapper: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  meRow: {
    borderRadius: 14,
    marginVertical: 2,
    borderBottomWidth: 0,
  },
  rankLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rankNumber: {
    fontSize: 14,
    fontWeight: '800',
    width: 28,
  },
  goldRank: {
    color: '#D4AF37',
  },
  silverRank: {
    color: '#C0C0C0',
  },
  bronzeRank: {
    color: '#CD7F32',
  },
  flagText: {
    fontSize: 16,
  },
  nameText: {
    fontSize: 14,
    fontWeight: '600',
  },
  meText: {
    fontWeight: '800',
  },
  timeText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
