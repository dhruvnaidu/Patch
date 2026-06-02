import React from 'react';
import { View, Text, Pressable, ScrollView, Dimensions } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { useRouter } from 'expo-router';
import { Feather, Ionicons, FontAwesome } from '@expo/vector-icons';
import { useGameStore } from '../../src/store/useGameStore';
import ScreenLayout from '../../src/components/ScreenLayout';
import BouncyPressable from '../../src/components/BouncyPressable';
import { playSound } from '../../src/utils/soundManager';
import { triggerHaptic } from '../../src/utils/haptics';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

export default function ProfileScreen() {
  const router = useRouter();
  const { theme } = useUnistyles();
  const {
    totalStars,
    currentStreak,
    coins,
    displayName,
    username,
    levelProgress,
    recentActivity,
    badges,
    profile
  } = useGameStore();

  // Dynamic progression metrics
  const puzzlesSolved = Object.keys(levelProgress || {}).length;
  const cleanSolvesCount = Object.values(levelProgress || {}).filter(s => s === 3).length;

  const navigateToSettings = async (section?: string) => {
    await playSound('click');
    await triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    if (section) {
      router.push({ pathname: '/settings', params: { section } });
    } else {
      router.push('/settings');
    }
  };

  const navigateToShop = async () => {
    await playSound('click');
    await triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    router.push('/(tabs)/shop');
  };

  // Solve time calculation helper for Mon-Sun
  const getWeeklySolveTimes = () => {
    const times = [0, 0, 0, 0, 0, 0, 0]; // Mon-Sun
    const today = new Date();
    const currentDay = today.getDay(); // 0 is Sun, 1 is Mon, etc.
    const dayOffset = currentDay === 0 ? 6 : currentDay - 1;
    
    const monday = new Date(today);
    monday.setDate(today.getDate() - dayOffset);
    monday.setHours(0, 0, 0, 0);

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);

    (recentActivity || []).forEach(act => {
      if (act.timestamp >= monday.getTime() && act.timestamp <= sunday.getTime()) {
        const actDate = new Date(act.timestamp);
        let dayIdx = actDate.getDay() - 1; // 0 = Mon, 1 = Tue, ..., -1 = Sun
        if (dayIdx === -1) dayIdx = 6;
        if (dayIdx >= 0 && dayIdx < 7) {
          times[dayIdx] += act.timeSeconds / 60; // convert to minutes
        }
      }
    });

    return { times, currentDayIdx: dayOffset };
  };

  const { times: weeklyTimes, currentDayIdx } = getWeeklySolveTimes();
  const maxWeeklyTime = Math.max(...weeklyTimes, 5); // default min scale of 5 mins

  // Badge list configs (first 9 displayed, rest overflowed or shown in 10th slot)
  const BADGES_CONFIG = [
    { id: 'first_solve', name: 'First Solve', icon: 'puzzle-piece', isFA: true, color: '#534AB7', desc: 'Solve your first level' },
    { id: 'streak_7', name: 'Streak 7', icon: 'flame', isFA: false, color: '#D85A30', desc: '7-day daily streak' },
    { id: 'streak_14', name: 'Streak 14', icon: 'flame', isFA: false, color: '#D85A30', desc: '14-day daily streak' },
    { id: 'streak_30', name: 'Streak 30', icon: 'flame', isFA: false, color: '#D85A30', desc: '30-day daily streak' },
    { id: 'clean_10', name: '10 Clean', icon: 'bulb', isFA: false, color: '#5DCAA5', desc: '10 perfect solves' },
    { id: 'clean_50', name: '50 Clean', icon: 'bulb', isFA: false, color: '#5DCAA5', desc: '50 perfect solves' },
    { id: 'stars_45', name: '45 Stars', icon: 'star', isFA: false, color: '#EF9F27', desc: '45 stars total' },
    { id: 'stars_100', name: '100 Stars', icon: 'star', isFA: false, color: '#EF9F27', desc: '100 stars total' },
    { id: 'beginner_done', name: 'Beg Done', icon: 'checkmark-circle', isFA: false, color: '#534AB7', desc: 'Beginner tier done' },
    { id: 'weekly_first', name: 'Weekly 1st', icon: 'trophy', isFA: false, color: '#EF9F27', desc: 'Solve first weekly' },
    { id: 'coins_500', name: '500 Coins', icon: 'wallet', isFA: false, color: '#EF9F27', desc: 'Reach 500 coins' },
  ];

  // First 9 badges in slots 1-9
  const displayedBadges = BADGES_CONFIG.slice(0, 9);
  // Rest of badges are potential overflow
  const remainingBadges = BADGES_CONFIG.slice(9);
  const unlockedOverflowBadges = remainingBadges.filter(b => (badges || []).includes(b.id));
  const overflowCount = unlockedOverflowBadges.length;

  return (
    <ScreenLayout hasTabBar style={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>Profile</Text>
        <Pressable 
          style={styles.settingsBtn} 
          onPress={() => navigateToSettings()} 
          hitSlop={15}
          accessibilityRole="button"
          accessibilityLabel="Go to settings"
        >
          <Ionicons name="settings-outline" size={22} color="#888" />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollPadding}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        <View style={styles.hero}>
          <View style={styles.avatarContainer}>
            <LinearGradient
              colors={['#1C1A3A', '#2A2050']}
              style={styles.avatarInner}
            >
              <Text style={styles.avatarInitials}>
                {profile.avatarInitials || 'DN'}
              </Text>
            </LinearGradient>
            
            {/* Edit pencil overlay */}
            <Pressable
              style={styles.editPencilBtn}
              onPress={() => navigateToSettings('account')}
              accessibilityRole="button"
              accessibilityLabel="Edit profile details"
            >
              <Ionicons name="pencil" size={9} color="#EEEDFE" />
            </Pressable>
          </View>

          <Text style={styles.displayName}>{displayName || 'Player'}</Text>
          <Text style={styles.username}>{username || '@player'}</Text>
          <Text style={styles.joinDate}>Joined {profile.joinDate || 'May 2026'}</Text>

          {/* Coin Badge Row */}
          <View style={styles.coinRow}>
            <View style={styles.coinBadge}>
              <Ionicons name="logo-usd" size={12} color="#EF9F27" style={styles.coinBadgeIcon} />
              <Text style={styles.coinBadgeText}>{coins} coins</Text>
            </View>
            <BouncyPressable 
              style={styles.addCoinsBtn} 
              onPress={navigateToShop}
              accessibilityRole="button"
              accessibilityLabel="Add coins"
            >
              <Feather name="plus" size={14} color="#EF9F27" />
            </BouncyPressable>
          </View>
        </View>

        {/* 4-Stat Tactile Box Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{puzzlesSolved}</Text>
            <Text style={styles.statLabel}>solved</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#D85A30' }]}>{currentStreak}</Text>
            <Text style={styles.statLabel}>streak</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#EF9F27' }]}>{totalStars}</Text>
            <Text style={styles.statLabel}>stars</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#5DCAA5' }]}>{cleanSolvesCount}</Text>
            <Text style={styles.statLabel}>clean solves</Text>
          </View>
        </View>

        {/* Solve Time Weekly Chart */}
        <View style={styles.sectionCard}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>Solve times this week</Text>
            <Text style={styles.chartMins}>mins</Text>
          </View>

          <View style={styles.chartBarsContainer}>
            {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((day, idx) => {
              const isToday = idx === currentDayIdx;
              const isDone = weeklyTimes[idx] > 0;
              const isMissed = !isDone && idx < currentDayIdx;
              const isFuture = idx > currentDayIdx;
              const heightPct = (weeklyTimes[idx] / maxWeeklyTime) * 100;

              let barBg = '#1E1E1E';
              let barBorder = '#2A2A2A';
              if (isToday) {
                barBg = '#7F77DD';
                barBorder = '#AFA9EC';
              } else if (isDone) {
                barBg = '#1C1A3A';
                barBorder = '#534AB7';
              }

              let labelColor = '#666';
              if (isToday) {
                labelColor = '#7F77DD';
              } else if (isMissed) {
                labelColor = '#D85A30';
              } else if (isFuture) {
                labelColor = '#333';
              }

              return (
                <View key={day} style={styles.barCol}>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          height: `${Math.max(5, heightPct)}%`,
                          backgroundColor: barBg,
                          borderColor: barBorder,
                          borderWidth: isToday || isDone ? 1 : 0,
                        }
                      ]}
                    />
                  </View>
                  <Text style={[styles.barLabel, { color: labelColor }]}>{day}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Badges Section */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionCardTitle}>Badges</Text>
            <Text style={styles.sectionCardLink}>see all</Text>
          </View>

          <View style={styles.badgeGrid}>
            {/* Render first 9 slots */}
            {displayedBadges.map((badgeItem) => {
              const isUnlocked = (badges || []).includes(badgeItem.id);
              return (
                <View
                  key={badgeItem.id}
                  style={[
                    styles.badgeSlot,
                    isUnlocked
                      ? {
                          backgroundColor: badgeItem.color + '10',
                          borderColor: badgeItem.color,
                          borderWidth: 1.5,
                        }
                      : styles.badgeSlotLocked
                  ]}
                >
                  {badgeItem.isFA ? (
                    <FontAwesome
                      name={badgeItem.icon as any}
                      size={18}
                      color={isUnlocked ? badgeItem.color : '#444'}
                    />
                  ) : (
                    <Ionicons
                      name={badgeItem.icon as any}
                      size={18}
                      color={isUnlocked ? badgeItem.color : '#444'}
                    />
                  )}
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.badgeSlotName,
                      { color: isUnlocked ? '#F5F3EE' : '#444' }
                    ]}
                  >
                    {badgeItem.name}
                  </Text>
                </View>
              );
            })}

            {/* Slot 10: Overflow if overflowCount > 0, otherwise standard 10th badge */}
            {overflowCount > 0 ? (
              <View style={[styles.badgeSlot, styles.badgeSlotOverflow]}>
                <Ionicons name="ellipsis-horizontal" size={16} color="#888" />
                <Text style={styles.badgeSlotNameOverflow}>+{overflowCount}</Text>
              </View>
            ) : (
              (() => {
                const b10 = remainingBadges[0];
                const isUnlocked = (badges || []).includes(b10.id);
                return (
                  <View
                    style={[
                      styles.badgeSlot,
                      isUnlocked
                        ? {
                            backgroundColor: b10.color + '10',
                            borderColor: b10.color,
                            borderWidth: 1.5,
                          }
                        : styles.badgeSlotLocked
                    ]}
                  >
                    <Ionicons
                      name={b10.icon as any}
                      size={18}
                      color={isUnlocked ? b10.color : '#444'}
                    />
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.badgeSlotName,
                        { color: isUnlocked ? '#F5F3EE' : '#444' }
                      ]}
                    >
                      {b10.name}
                    </Text>
                  </View>
                );
              })()
            )}
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.sectionCard}>
          <Text style={styles.activityLabel}>Recent activity</Text>
          <View style={styles.activityFeedList}>
            {(recentActivity || []).slice(0, 3).map((act, index) => {
              let iconColor = '#534AB7';
              let iconBg = 'rgba(83, 74, 183, 0.15)';
              let typeIcon = 'grid-outline';

              if (act.type === 'daily') {
                iconColor = '#7F77DD';
                iconBg = 'rgba(127, 119, 221, 0.15)';
                typeIcon = 'calendar-outline';
              } else if (act.type === 'weekly') {
                iconColor = '#EF9F27';
                iconBg = 'rgba(239, 159, 39, 0.15)';
                typeIcon = 'trophy-outline';
              }

              const formattedTime = act.timeSeconds > 60
                ? `${Math.floor(act.timeSeconds / 60)}:${String(act.timeSeconds % 60).padStart(2, '0')}`
                : `${act.timeSeconds}s`;

              return (
                <View
                  key={act.id}
                  style={[
                    styles.activityRow,
                    index === 2 && { borderBottomWidth: 0, paddingBottom: 0 }
                  ]}
                >
                  <View style={[styles.activityIconWrapper, { backgroundColor: iconBg }]}>
                    <Ionicons name={typeIcon as any} size={14} color={iconColor} />
                  </View>
                  
                  <View style={styles.activityBody}>
                    <Text style={styles.activityTitleText}>{act.name}</Text>
                    <Text style={styles.activitySubText}>
                      {act.type === 'level' ? `${act.difficulty} grid` : act.difficulty}
                    </Text>
                  </View>

                  <View style={styles.activityRight}>
                    <View style={styles.activityStars}>
                      {Array.from({ length: 3 }).map((_, s) => (
                        <Ionicons
                          key={s}
                          name="star"
                          size={9}
                          color={s < act.stars ? '#EF9F27' : '#1E1E1E'}
                        />
                      ))}
                    </View>
                    <Text style={styles.activityTimeText}>{formattedTime}</Text>
                  </View>
                </View>
              );
            })}

            {(!recentActivity || recentActivity.length === 0) && (
              <Text style={styles.emptyActivityText}>No recent activity yet. Play a level!</Text>
            )}
          </View>
        </View>

      </ScrollView>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D', // Fixed background matching spec
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 8,
  },
  headerTitle: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 16,
    color: '#F5F3EE',
  },
  settingsBtn: {
    padding: 8,
    marginRight: -8,
  },
  scroll: {
    flex: 1,
  },
  scrollPadding: {
    paddingBottom: 40,
  },
  hero: {
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 12,
  },
  avatarContainer: {
    position: 'relative',
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: '#534AB7',
    padding: 2,
    marginBottom: 8,
  },
  avatarInner: {
    flex: 1,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 20,
    color: '#AFA9EC',
  },
  editPencilBtn: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#534AB7',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#0D0D0D',
  },
  displayName: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 16,
    color: '#F5F3EE',
  },
  username: {
    fontFamily: theme.fontFamily.body || 'Nunito_600SemiBold',
    fontSize: 11,
    color: '#444',
    marginTop: 1,
  },
  joinDate: {
    fontFamily: theme.fontFamily.body || 'Nunito_600SemiBold',
    fontSize: 10,
    color: '#333',
    marginTop: 2,
  },
  coinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },
  coinBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1200',
    borderColor: '#412402',
    borderWidth: 1.5,
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  coinBadgeIcon: {
    marginRight: 4,
  },
  coinBadgeText: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 12,
    color: '#EF9F27',
  },
  addCoinsBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#1A1200',
    borderColor: '#412402',
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 18,
    marginBottom: 14,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#141414',
    borderColor: '#1E1E1E',
    borderWidth: 1,
    borderRadius: 12,
    padding: 8,
    alignItems: 'center',
  },
  statValue: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 16,
    color: '#F5F3EE',
  },
  statLabel: {
    fontFamily: theme.fontFamily.body || 'Nunito_600SemiBold',
    fontSize: 8,
    color: '#666',
    marginTop: 1,
  },
  sectionCard: {
    backgroundColor: '#141414',
    borderColor: '#1E1E1E',
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginHorizontal: 18,
    marginBottom: 14,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  chartTitle: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 11,
    color: '#555',
  },
  chartMins: {
    fontFamily: theme.fontFamily.body || 'Nunito_600SemiBold',
    fontSize: 10,
    color: '#333',
  },
  chartBarsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 60,
  },
  barCol: {
    alignItems: 'center',
    flex: 1,
  },
  barTrack: {
    width: 8,
    height: 46,
    backgroundColor: '#0D0D0D',
    borderRadius: 4,
    justifyContent: 'flex-end',
  },
  barFill: {
    width: '100%',
    borderRadius: 4,
  },
  barLabel: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 8,
    marginTop: 4,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionCardTitle: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 11,
    color: '#555',
  },
  sectionCardLink: {
    fontFamily: theme.fontFamily.body || 'Nunito_600SemiBold',
    fontSize: 10,
    color: '#534AB7',
  },
  badgeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    justifyContent: 'space-between',
  },
  badgeSlot: {
    width: '18%',
    aspectRatio: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  badgeSlotLocked: {
    backgroundColor: '#141414',
    borderColor: '#1E1E1E',
    borderWidth: 1,
  },
  badgeSlotOverflow: {
    borderWidth: 1.5,
    borderColor: '#2A2A2A',
    borderStyle: 'dashed',
    backgroundColor: 'transparent',
  },
  badgeSlotName: {
    fontFamily: theme.fontFamily.body || 'Nunito_600SemiBold',
    fontSize: 6,
    marginTop: 2,
    textAlign: 'center',
  },
  badgeSlotNameOverflow: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 8,
    color: '#888',
    marginTop: 2,
  },
  activityLabel: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 11,
    color: '#555',
    marginBottom: 10,
  },
  activityFeedList: {
    flexDirection: 'column',
    gap: 1,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#1A1A1A',
  },
  activityIconWrapper: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  activityBody: {
    flex: 1,
  },
  activityTitleText: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 11,
    color: '#F5F3EE',
  },
  activitySubText: {
    fontFamily: theme.fontFamily.body || 'Nunito_600SemiBold',
    fontSize: 9,
    color: '#444',
  },
  activityRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  activityStars: {
    flexDirection: 'row',
    gap: 1,
  },
  activityTimeText: {
    fontFamily: theme.fontFamily.body || 'Nunito_600SemiBold',
    fontSize: 9,
    color: '#333',
  },
  emptyActivityText: {
    fontFamily: theme.fontFamily.body || 'Nunito_600SemiBold',
    fontSize: 10,
    color: '#444',
    textAlign: 'center',
    paddingVertical: 10,
  },
}));
