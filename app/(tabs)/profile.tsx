import React from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, Dimensions, Platform } from 'react-native';
import { useGameStore } from '../../src/store/useGameStore';
import { useTheme } from '../../src/styles/theme';
import BouncyPressable from '../../src/components/BouncyPressable';

const { width } = Dimensions.get('window');

export default function ProfileTabScreen() {
  const { colors, isDark } = useTheme();

  const {
    totalStars,
    currentStreak,
    coins
  } = useGameStore();

  // Sparkline rank heights (higher bar means better rank/smaller rank number)
  const sparklineData = [10, 14, 12, 18, 20, 22, 25, 28];
  const sparklineWeeks = ['W16', 'W17', 'W18', 'W19', 'W20', 'W21', 'W22', 'W23'];

  // Badges state
  const badgesList = [
    { title: '3d Streak', icon: '🔥', earned: true, desc: '3 day streak' },
    { title: '7d Streak', icon: '🔥', earned: true, desc: '7 day streak' },
    { title: '30d Streak', icon: '🏅', earned: true, desc: '30 day streak' },
    { title: '100d Streak', icon: '👑', earned: false, desc: '100 day streak' },
    { title: '365d Streak', icon: '🏆', earned: false, desc: '365 day streak' },
  ];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {/* User Card */}
        <View style={styles.profileHeader}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>DK</Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={[styles.usernameText, { color: colors.text }]}>dhruv_k</Text>
            <Text style={[styles.joinDateText, { color: colors.textMuted }]}>Member since Jan 2026</Text>
          </View>
          <View style={[styles.proBadge, { backgroundColor: isDark ? 'rgba(74,222,128,0.1)' : '#E8F2EF' }]}>
            <Text style={[styles.proBadgeText, { color: colors.primary }]}>Pro</Text>
          </View>
        </View>

        {/* Streak Panel Card */}
        <View style={[styles.streakCard, { backgroundColor: '#FDF0E8' }]}>
          <View>
            <Text style={styles.streakCardLabel}>Current streak</Text>
            <Text style={styles.streakCardValue}>🔥 {currentStreak}</Text>
            <Text style={styles.streakCardSub}>Longest: 63 days</Text>
          </View>
          <View style={styles.freezeColumn}>
            <Text style={styles.streakCardLabel}>Freeze available</Text>
            <Text style={styles.freezeValueText}>❄️ 1</Text>
          </View>
        </View>

        {/* Sparkline Weekly Rank History */}
        <View style={[styles.sparklineCard, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
          <Text style={[styles.sparklineTitle, { color: colors.textMuted }]}>
            Weekly rank history (last 8 weeks)
          </Text>
          
          <View style={styles.sparklineChart}>
            {sparklineData.map((val, idx) => {
              const isBest = idx === sparklineData.length - 1;
              return (
                <View key={idx} style={styles.sparkBarCol}>
                  <View 
                    style={[
                      styles.sparkBar, 
                      { 
                        height: val * 1.5, // scale factor
                        backgroundColor: isBest ? colors.primary : colors.primary + '55'
                      }
                    ]} 
                  />
                  <Text style={[styles.sparkWeekText, isBest && { color: colors.primary, fontWeight: 'bold' }]}>
                    {sparklineWeeks[idx]}
                  </Text>
                </View>
              );
            })}
          </View>
          <Text style={[styles.sparkBestText, { color: colors.primary }]}>
            Best rank: #142 this week
          </Text>
        </View>

        {/* 2x3 Statistics Grid */}
        <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>STATISTICS</Text>
        <View style={styles.statsGrid}>
          
          <View style={[styles.statCell, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
            <Text style={[styles.statValue, { color: colors.text }]}>284</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Solved</Text>
          </View>

          <View style={[styles.statCell, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
            <Text style={[styles.statValue, { color: colors.text }]}>2:41</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Avg time</Text>
          </View>

          <View style={[styles.statCell, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
            <Text style={[styles.statValue, { color: colors.text }]}>{totalStars}</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Stars</Text>
          </View>

          <View style={[styles.statCell, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
            <Text style={[styles.statValue, { color: colors.text }]}>47</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Clean</Text>
          </View>

          <View style={[styles.statCell, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
            <Text style={[styles.statValue, { color: colors.text }]}>#89</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Best rank</Text>
          </View>

          <View style={[styles.statCell, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
            <Text style={[styles.statValue, { color: colors.text }]}>Lvl 61</Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>Progress</Text>
          </View>

        </View>

        {/* Badges strip list */}
        <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>BADGES</Text>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          contentContainerStyle={styles.badgesStrip}
        >
          {badgesList.map((badge, idx) => {
            return (
              <View 
                key={idx} 
                style={[
                  styles.badgeBox,
                  { 
                    backgroundColor: badge.earned 
                      ? (isDark ? 'rgba(74,222,128,0.1)' : '#E8F2EF')
                      : colors.surface,
                    borderColor: colors.outline,
                    borderStyle: badge.earned ? 'solid' : 'dashed',
                    opacity: badge.earned ? 1 : 0.45 
                  }
                ]}
              >
                <Text style={styles.badgeEmoji}>{badge.icon}</Text>
              </View>
            );
          })}
        </ScrollView>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 110, // padding for tabs
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '900',
  },
  userInfo: {
    flex: 1,
    marginLeft: 14,
  },
  usernameText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  joinDateText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  proBadge: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  proBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  streakCard: {
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  streakCardLabel: {
    fontSize: 11,
    fontWeight: '900',
    color: '#C9783A',
    opacity: 0.75,
    textTransform: 'uppercase',
    letterSpacing: 1.1,
  },
  streakCardValue: {
    fontSize: 26,
    fontWeight: '900',
    color: '#C9783A',
    marginVertical: 4,
  },
  streakCardSub: {
    fontSize: 11,
    fontWeight: '700',
    color: '#C9783A',
    opacity: 0.8,
  },
  freezeColumn: {
    alignItems: 'flex-end',
  },
  freezeValueText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#185FA5',
    marginVertical: 4,
  },
  sparklineCard: {
    borderWidth: 1.5,
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
  },
  sparklineTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  sparklineChart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 60,
    paddingBottom: 16,
  },
  sparkBarCol: {
    alignItems: 'center',
    flex: 1,
  },
  sparkBar: {
    width: 16,
    borderRadius: 3,
  },
  sparkWeekText: {
    fontSize: 8,
    color: '#94A3B8',
    marginTop: 4,
  },
  sparkBestText: {
    fontSize: 11,
    fontWeight: '800',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: 10,
    marginLeft: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  statCell: {
    width: '31.5%',
    borderWidth: 1.5,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '900',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  },
  badgesStrip: {
    flexDirection: 'row',
    gap: 10,
    paddingBottom: 12,
  },
  badgeBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  badgeEmoji: {
    fontSize: 18,
  },
});
