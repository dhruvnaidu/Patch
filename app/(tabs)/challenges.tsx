import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../../src/store/useGameStore';
import { playSound } from '../../src/utils/soundManager';
import ScreenLayout from '../../src/components/ScreenLayout';
import BouncyPressable from '../../src/components/BouncyPressable';
import * as Haptics from 'expo-haptics';
import { useNetworkStatus } from '../../src/hooks/useNetworkStatus';

// Static daily mini-grid pattern for visual interest
const MINI_GRID_PATTERN = [
  0, 0, 1, 1, 1,
  0, 2, 2, 2, 3,
  4, 2, 2, 3, 3,
  4, 4, 0, 0, 0,
  4, 4, 0, 0, 0
];

// Helper to format seconds as M:SS
function formatTime(secs: number) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

// Calculate time remaining until midnight local time (returns formatted string)
function getTimeUntilMidnight(): string {
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
  const diffMs = midnight.getTime() - now.getTime();
  const diffHrs = Math.floor(diffMs / 3600000);
  const diffMins = String(Math.floor((diffMs % 3600000) / 60000)).padStart(2, '0');
  return `${diffHrs}h ${diffMins}m`;
}

export default function ChallengesScreen() {
  const router = useRouter();
  const { theme } = useUnistyles();
  const { isOnline } = useNetworkStatus();

  const {
    streakCount,
    solvedDates,
    dailyState,
    weeklyState,
    streakFreezes,
    checkAndResetWeeklyGauntlet,
    checkDailyReset,
    displayName,
  } = useGameStore();

  const [timeLeft, setTimeLeft] = useState(getTimeUntilMidnight());

  // Mount actions: run checks & countdown
  useEffect(() => {
    checkDailyReset();
    checkAndResetWeeklyGauntlet();

    const updateTimer = () => {
      setTimeLeft(getTimeUntilMidnight());
    };

    updateTimer();
    // Update every minute (60 seconds) to save battery
    const interval = setInterval(updateTimer, 60000);
    return () => clearInterval(interval);
  }, []);

  const handlePlayDaily = async () => {
    await playSound('click');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push('/daily-puzzle');
  };

  const handlePlayWeekly = async () => {
    await playSound('click');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push('/weekly-puzzle');
  };

  // 7-day week calendar dots logic (Mon-Sun)
  const weekCalendar = useMemo(() => {
    const daysOfWeek = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    const now = new Date();
    const currentDay = now.getDay(); // 0 Sunday, 1 Monday...
    const distanceToMon = currentDay === 0 ? -6 : 1 - currentDay;
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + distanceToMon);
    const todayStr = new Date().toISOString().split('T')[0];

    return daysOfWeek.map((dayLabel, idx) => {
      const targetDate = new Date(monday);
      targetDate.setDate(monday.getDate() + idx);
      const targetStr = targetDate.toISOString().split('T')[0];
      const isToday = targetStr === todayStr;
      const isSolved = solvedDates.includes(targetStr);
      const isPast = targetDate < new Date() && !isToday;

      let state: 'done' | 'missed' | 'today' | 'future' = 'future';
      if (isSolved) {
        state = 'done';
      } else if (isToday) {
        state = 'today';
      } else if (isPast) {
        state = 'missed';
      }

      return {
        label: dayLabel,
        state,
        dateStr: targetStr
      };
    });
  }, [solvedDates]);

  // Daily puzzle details
  const dailyCompleted = dailyState.completed && dailyState.date === new Date().toISOString().split('T')[0];
  const dailyDiff = 'medium'; // Default difficulty or customized
  const dailyDiffLabel = 'Medium';

  // Weekly challenge details
  const weekNum = weeklyState.weekNumber;
  const solvedThisWeek = weeklyState.puzzlesDone;
  const weeklyScore = weeklyState.score;

  // Calculate weekly gauntlet days remaining
  const getWeeklyDaysRemaining = () => {
    const now = new Date();
    const currentDay = now.getDay();
    const daysLeft = currentDay === 0 ? 0 : 7 - currentDay;
    return daysLeft === 0 ? 'Last day!' : `${daysLeft} days left`;
  };

  return (
    <ScreenLayout hasTabBar style={styles.container}>
      {/* Header Row */}
      <View style={styles.headerRow}>
        <Text style={styles.title}>Challenges</Text>
        <View style={styles.streakChip}>
          <Ionicons name="flame" size={14} color="#D85A30" />
          <Text style={styles.streakCount}>{streakCount ?? 0}</Text>
          <Text style={styles.streakLabel}>streak</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {!isOnline && (
          <View style={styles.offlineBanner}>
            <Feather name="wifi-off" size={12} color="#D85A30" style={{ marginRight: 6 }} />
            <Text style={styles.offlineText}>Playing offline · some features unavailable</Text>
          </View>
        )}
        {/* Countdown Banner */}
        <View style={styles.countdownBanner}>
          <View style={styles.cdLeft}>
            <View style={styles.sunIconBg}>
              <Ionicons name="sunny" size={14} color="#AFA9EC" />
            </View>
            <View>
              <Text style={styles.cdResetsLabel}>Daily resets in</Text>
              <Text style={styles.cdTimeText}>{timeLeft}</Text>
            </View>
          </View>
          <View style={styles.verticalSep} />
          <View style={styles.cdRight}>
            <Text style={styles.cdRewardLabel}>Reward</Text>
            <View style={styles.cdCoinsRow}>
              <Text style={{ fontSize: 13, marginRight: 2 }}>🪙</Text>
              <Text style={styles.cdCoinsText}>30 coins</Text>
            </View>
          </View>
        </View>

        {/* Daily Puzzle Card */}
        <View style={styles.dailyCard}>
          <View style={styles.dailyCardTop}>
            <Text style={styles.dailyCardTitle}>Daily puzzle</Text>
            <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
              <View style={[styles.diffBadge, { backgroundColor: '#0F6E56' }]}>
                <Text style={styles.diffBadgeText}>{dailyDiffLabel}</Text>
              </View>
              {dailyCompleted && (
                <View style={styles.doneBadge}>
                  <Text style={styles.doneBadgeText}>Done</Text>
                </View>
              )}
            </View>
          </View>

          {/* Mini Grid */}
          <View style={styles.miniGridWrapper}>
            <View style={styles.miniGrid}>
              {MINI_GRID_PATTERN.map((colorIndex, i) => (
                <View
                  key={i}
                  style={[
                    styles.miniCell,
                    {
                      backgroundColor: theme.patchThemes?.[colorIndex % 5]?.fill || '#1C1A3A',
                      borderColor: theme.patchThemes?.[colorIndex % 5]?.border || '#534AB7',
                    }
                  ]}
                />
              ))}
            </View>
            {dailyCompleted && (
              <View style={styles.gridOverlay}>
                <Ionicons name="checkmark-circle" size={32} color="#5DCAA5" />
              </View>
            )}
          </View>

          {/* Bottom section */}
          {dailyCompleted ? (
            <View style={styles.dailyDoneBottom}>
              <View style={styles.dailyStatsRow}>
                <View style={styles.dailyStatItem}>
                  <Feather name="clock" size={12} color="#888888" />
                  <Text style={styles.dailyStatText}>{formatTime(dailyState.timeSeconds)}</Text>
                </View>
                <View style={styles.dailyStatItem}>
                  <Ionicons name="star" size={12} color="#EF9F27" />
                  <Text style={styles.dailyStatText}>{dailyState.stars} ★</Text>
                </View>
                <View style={styles.dailyStatItem}>
                  <Ionicons name="bulb-outline" size={12} color="#888888" />
                  <Text style={styles.dailyStatText}>{dailyState.hintsUsed} hints</Text>
                </View>
              </View>
              <BouncyPressable style={styles.replayBtn} onPress={handlePlayDaily}>
                <Text style={styles.replayBtnText}>Replay</Text>
              </BouncyPressable>
            </View>
          ) : (
            <BouncyPressable style={styles.playDailyBtn} onPress={handlePlayDaily}>
              <Text style={styles.playDailyBtnText}>Play daily</Text>
            </BouncyPressable>
          )}
        </View>

        {/* Week Calendar */}
        <View style={styles.calendarContainer}>
          <Text style={styles.calendarLabel}>This week</Text>
          <View style={styles.calendarRow}>
            {weekCalendar.map((day, idx) => {
              let dotBg = '#141414';
              let dotBorderColor = '#1A1A1A';
              let dotBorderWidth = 1.5;
              let dotBorderStyle: 'solid' | 'dashed' = 'solid';
              let showCheck = false;
              let showX = false;

              if (day.state === 'done') {
                dotBg = '#534AB7';
                dotBorderColor = 'transparent';
                showCheck = true;
              } else if (day.state === 'missed') {
                dotBg = '#1E1E1E';
                dotBorderColor = 'transparent';
                showX = true;
              } else if (day.state === 'today') {
                if (dailyCompleted) {
                  dotBg = '#534AB7';
                  dotBorderColor = '#534AB7';
                  dotBorderWidth = 2.5;
                  showCheck = true;
                } else {
                  dotBg = '#1C1A3A';
                  dotBorderColor = '#534AB7';
                  dotBorderWidth = 1.5;
                  dotBorderStyle = 'dashed';
                }
              }

              return (
                <View key={idx} style={styles.calDayCol}>
                  <Text style={styles.calLetter}>{day.label}</Text>
                  <View style={[
                    styles.calDotSquare,
                    {
                      backgroundColor: dotBg,
                      borderColor: dotBorderColor,
                      borderWidth: dotBorderWidth,
                      borderStyle: dotBorderStyle,
                    }
                  ]}>
                    {showCheck && <Feather name="check" size={12} color="#EEEDFE" />}
                    {showX && <Feather name="x" size={12} color="#2A2A2A" />}
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Section Divider */}
        <View style={styles.sectionDividerRow}>
          <Text style={styles.sectionDividerText}>Weekly challenge</Text>
          <View style={styles.sectionDividerLine} />
        </View>

        {/* Weekly Gauntlet Card */}
        <View style={styles.weeklyCard}>
          <View style={styles.weeklyCardTop}>
            <View>
              <Text style={styles.weeklyCardTitle}>Week {weekNum} challenge</Text>
              <Text style={styles.weeklyCardSub}>5 puzzles · {getWeeklyDaysRemaining()}</Text>
            </View>
            <View style={styles.weeklyCoinBadge}>
              <Text style={{ fontSize: 11, marginRight: 2 }}>🪙</Text>
              <Text style={styles.weeklyCoinBadgeText}>200 coins</Text>
            </View>
          </View>

          {/* Progress Row */}
          <View style={styles.progressRow}>
            <Text style={styles.progressTextLeft}>{solvedThisWeek} / 5 done</Text>
            <View style={styles.progressBarContainer}>
              <View style={[styles.progressBarFill, { width: `${(solvedThisWeek / 5) * 100}%` }]} />
            </View>
            <Text style={styles.progressTextRight}>{Math.round((solvedThisWeek / 5) * 100)}%</Text>
          </View>

          {/* 5-puzzle Tracker */}
          <View style={styles.trackerRow}>
            {[1, 2, 3, 4, 5].map((pNum) => {
              const isSolved = pNum <= solvedThisWeek;
              const isCurrent = pNum === solvedThisWeek + 1;
              return (
                <View
                  key={pNum}
                  style={[
                    styles.trackerDotBox,
                    isSolved && styles.trackerDotBoxSolved,
                    isCurrent && styles.trackerDotBoxCurrent,
                    !isSolved && !isCurrent && styles.trackerDotBoxLocked,
                  ]}
                >
                  {isSolved ? (
                    <Feather name="check" size={13} color="#EEEDFE" />
                  ) : isCurrent ? (
                    <Text style={styles.trackerDotBoxText}>{pNum}</Text>
                  ) : (
                    <Feather name="lock" size={10} color="#444444" />
                  )}
                </View>
              );
            })}
          </View>

          {/* Reward Row */}
          <View style={styles.weeklyRewardRow}>
            <Ionicons name="gift" size={14} color="#EF9F27" />
            <Text style={styles.weeklyRewardText}>
              Complete all 5 → earn 200 coins <Text style={{ color: '#555555' }}>(bonus)</Text>
            </Text>
          </View>

          {/* CTA Button */}
          {solvedThisWeek === 5 ? (
            <View style={styles.weeklyCompletedState}>
              <Ionicons name="trophy" size={18} color="#EF9F27" />
              <Text style={styles.weeklyCompletedText}>Weekly gauntlet completed!</Text>
            </View>
          ) : (
            <BouncyPressable style={styles.playWeeklyBtn} onPress={handlePlayWeekly}>
              <Text style={styles.playWeeklyBtnText}>Play puzzle {solvedThisWeek + 1}</Text>
            </BouncyPressable>
          )}
        </View>

        {/* Past Weeks Section */}
        <View style={styles.pastWeeksSection}>
          <Text style={styles.pastWeeksTitle}>Past weeks</Text>
          {(!weeklyState.history || weeklyState.history.length === 0) ? (
            <View style={styles.emptyPastWeeks}>
              <Text style={styles.emptyText}>No past weeks yet</Text>
            </View>
          ) : (
            <View style={styles.pastWeeksList}>
              {weeklyState.history.slice(0, 4).map((entry, idx) => {
                let rankLabel = 'no rank';
                if (entry.puzzlesDone > 0) {
                  const calculatedRank = Math.max(1, 1500 - Math.floor(entry.score / 3));
                  rankLabel = `#${calculatedRank} global`;
                }

                const isCompleted = entry.completed;
                const iconColor = isCompleted ? '#5DCAA5' : '#EF9F27';
                const iconBg = isCompleted ? 'rgba(93, 202, 165, 0.15)' : 'rgba(239, 159, 39, 0.15)';
                const iconName = isCompleted ? 'trophy' : 'extension-puzzle';

                const rewardCoins = isCompleted ? 200 : 0;
                const rewardLabel = rewardCoins > 0 ? `+${rewardCoins} 🪙` : '+0 / no reward';

                return (
                  <View key={idx} style={styles.pastWeekRow}>
                    <View style={[styles.pastWeekIconBg, { backgroundColor: iconBg }]}>
                      <Ionicons name={iconName} size={16} color={iconColor} />
                    </View>
                    <View style={styles.pastWeekBody}>
                      <Text style={styles.pastWeekTitleText}>Week {entry.weekNumber}</Text>
                      <Text style={styles.pastWeekSubText}>
                        {entry.puzzlesDone}/5 · {rankLabel}
                      </Text>
                    </View>
                    <View style={styles.pastWeekRight}>
                      <Text style={[styles.pastWeekRewardText, rewardCoins > 0 && { color: '#EF9F27' }]}>
                        {rewardLabel}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* Weekly Leaderboard */}
        <View style={styles.pastWeeksSection}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <Text style={styles.pastWeeksTitle}>Weekly Leaderboard</Text>
            <Text style={{ fontSize: 9, fontFamily: 'Nunito_600SemiBold', color: '#444444' }}>
              {isOnline ? 'Live' : 'Cached · Last updated 4 mins ago'}
            </Text>
          </View>

          <View style={styles.pastWeeksList}>
            {[
              { rank: 1, name: 'Alex Stitched', score: 3250, isUser: false },
              { rank: 2, name: displayName || 'You', score: weeklyState.score, isUser: true },
              { rank: 3, name: 'CozyQuilts', score: 1800, isUser: false },
            ].map((entry) => (
              <View 
                key={entry.rank}
                style={[
                  styles.pastWeekRow, 
                  entry.isUser && { borderColor: '#534AB7', borderWidth: 1.5 }
                ]}
              >
                <View style={[styles.pastWeekIconBg, { backgroundColor: entry.isUser ? '#1C1A3A' : '#141414' }]}>
                  <Text style={{ fontFamily: 'Nunito_800ExtraBold', color: entry.isUser ? '#534AB7' : '#888888', fontSize: 12 }}>
                    #{entry.rank}
                  </Text>
                </View>
                <View style={styles.pastWeekBody}>
                  <Text style={[styles.pastWeekTitleText, entry.isUser && { color: '#534AB7' }]}>
                    {entry.name}
                  </Text>
                  <Text style={styles.pastWeekSubText}>Weekly Challenger</Text>
                </View>
                <View style={styles.pastWeekRight}>
                  <Text style={styles.pastWeekRewardText}>{entry.score} pts</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D', // Fixed Dark theme
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 4,
  },
  title: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 18,
    color: '#F5F3EE',
  },
  streakChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 20,
    backgroundColor: '#141414',
    borderColor: '#1E1E1E',
    borderWidth: 1,
    paddingVertical: 5,
    paddingHorizontal: 10,
    gap: 5,
  },
  streakCount: {
    fontSize: 14,
    fontWeight: '800',
    color: '#F5F3EE',
    fontFamily: 'Nunito_800ExtraBold',
  },
  streakLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#555555',
    fontFamily: 'Nunito_600SemiBold',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  countdownBanner: {
    flexDirection: 'row',
    marginHorizontal: 18,
    marginTop: 12,
    backgroundColor: '#141414',
    borderColor: '#1E1E1E',
    borderWidth: 1.5,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cdLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  sunIconBg: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#1C1A3A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cdResetsLabel: {
    fontSize: 10,
    fontFamily: 'Nunito_600SemiBold',
    color: '#888888',
  },
  cdTimeText: {
    fontSize: 13,
    fontFamily: 'Nunito_800ExtraBold',
    color: '#F5F3EE',
  },
  verticalSep: {
    width: 1,
    height: 28,
    backgroundColor: '#1E1E1E',
    marginHorizontal: 12,
  },
  cdRight: {
    alignItems: 'flex-start',
    minWidth: 80,
  },
  cdRewardLabel: {
    fontSize: 10,
    fontFamily: 'Nunito_600SemiBold',
    color: '#888888',
  },
  cdCoinsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 1,
  },
  cdCoinsText: {
    fontSize: 13,
    fontFamily: 'Nunito_800ExtraBold',
    color: '#EF9F27',
  },
  dailyCard: {
    backgroundColor: '#141414',
    borderColor: '#1E1E1E',
    borderWidth: 1.5,
    borderRadius: 18,
    padding: 16,
    marginHorizontal: 18,
    marginTop: 10,
  },
  dailyCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dailyCardTitle: {
    fontSize: 12,
    fontFamily: 'Nunito_600SemiBold',
    color: '#F5F3EE',
  },
  diffBadge: {
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  diffBadgeText: {
    fontSize: 9,
    fontFamily: 'Nunito_800ExtraBold',
    color: '#FFF',
  },
  doneBadge: {
    backgroundColor: '#091912',
    borderColor: '#0F6E56',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  doneBadgeText: {
    fontSize: 9,
    fontFamily: 'Nunito_800ExtraBold',
    color: '#5DCAA5',
  },
  miniGridWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 12,
    position: 'relative',
  },
  miniGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 3,
    width: 5 * 20 + 4 * 3,
    height: 5 * 20 + 4 * 3,
  },
  miniCell: {
    width: 20,
    height: 20,
    borderRadius: 3,
    borderWidth: 0.5,
  },
  gridOverlay: {
    position: 'absolute',
    top: 0, bottom: 0, left: 0, right: 0,
    backgroundColor: 'rgba(13,13,13,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    alignSelf: 'center',
    width: 5 * 20 + 4 * 3,
    height: 5 * 20 + 4 * 3,
  },
  dailyDoneBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  dailyStatsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  dailyStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dailyStatText: {
    fontSize: 11,
    fontFamily: 'Nunito_600SemiBold',
    color: '#888888',
  },
  replayBtn: {
    backgroundColor: '#1C1A3A',
    borderColor: '#2A2050',
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  replayBtnText: {
    fontSize: 12,
    fontFamily: 'Nunito_800ExtraBold',
    color: '#AFA9EC',
  },
  playDailyBtn: {
    backgroundColor: '#534AB7',
    borderRadius: 12,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  playDailyBtnText: {
    fontSize: 12,
    fontFamily: 'Nunito_800ExtraBold',
    color: '#F5F3EE',
  },
  calendarContainer: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 0,
  },
  calendarLabel: {
    fontSize: 11,
    fontFamily: 'Nunito_700Bold',
    color: '#555555',
    marginBottom: 8,
  },
  calendarRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  calDayCol: {
    alignItems: 'center',
    gap: 5,
  },
  calLetter: {
    fontSize: 9,
    fontFamily: 'Nunito_600SemiBold',
    color: '#444444',
  },
  calDotSquare: {
    width: 22,
    height: 22,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionDividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 18,
    marginTop: 20,
    marginBottom: 10,
    gap: 10,
  },
  sectionDividerText: {
    fontSize: 10,
    fontFamily: 'Nunito_800ExtraBold',
    color: '#444444',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sectionDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#1E1E1E',
  },
  weeklyCard: {
    backgroundColor: '#141414',
    borderColor: '#2A2050',
    borderWidth: 2,
    borderRadius: 18,
    padding: 16,
    marginHorizontal: 18,
  },
  weeklyCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  weeklyCardTitle: {
    fontSize: 13,
    fontFamily: 'Nunito_800ExtraBold',
    color: '#F5F3EE',
  },
  weeklyCardSub: {
    fontSize: 10,
    fontFamily: 'Nunito_600SemiBold',
    color: '#534AB7',
    marginTop: 2,
  },
  weeklyCoinBadge: {
    backgroundColor: '#1A1200',
    borderColor: '#412402',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  weeklyCoinBadgeText: {
    fontSize: 10,
    fontFamily: 'Nunito_800ExtraBold',
    color: '#EF9F27',
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 14,
  },
  progressTextLeft: {
    fontSize: 10,
    fontFamily: 'Nunito_600SemiBold',
    color: '#888888',
    minWidth: 50,
  },
  progressTextRight: {
    fontSize: 10,
    fontFamily: 'Nunito_600SemiBold',
    color: '#888888',
    minWidth: 25,
    textAlign: 'right',
  },
  progressBarContainer: {
    flex: 1,
    height: 4,
    backgroundColor: '#1A1A1A',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
     height: '100%',
     backgroundColor: '#534AB7',
     borderRadius: 2,
  },
  trackerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 5,
    marginBottom: 14,
  },
  trackerDotBox: {
    flex: 1,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trackerDotBoxSolved: {
    backgroundColor: '#1C1A3A',
    borderColor: '#534AB7',
    borderWidth: 1.5,
  },
  trackerDotBoxCurrent: {
    backgroundColor: '#534AB7',
  },
  trackerDotBoxText: {
    fontSize: 12,
    fontFamily: 'Nunito_800ExtraBold',
    color: '#EEEDFE',
  },
  trackerDotBoxLocked: {
    backgroundColor: '#141414',
    borderColor: '#1E1E1E',
    borderWidth: 1.5,
  },
  weeklyRewardRow: {
    backgroundColor: '#1A1200',
    borderRadius: 10,
    paddingVertical: 7,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
  },
  weeklyRewardText: {
    fontSize: 10,
    fontFamily: 'Nunito_700Bold',
    color: '#EF9F27',
  },
  playWeeklyBtn: {
    backgroundColor: '#534AB7',
    borderRadius: 12,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playWeeklyBtnText: {
    fontSize: 13,
    fontFamily: 'Nunito_800ExtraBold',
    color: '#F5F3EE',
  },
  weeklyCompletedState: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(239, 159, 39, 0.08)',
    borderColor: '#EF9F27',
    borderWidth: 1.5,
    borderRadius: 12,
    height: 44,
  },
  weeklyCompletedText: {
    fontSize: 12,
    fontFamily: 'Nunito_800ExtraBold',
    color: '#EF9F27',
  },
  pastWeeksSection: {
    marginHorizontal: 18,
    marginTop: 20,
    marginBottom: 20,
  },
  pastWeeksTitle: {
    fontSize: 10,
    fontFamily: 'Nunito_800ExtraBold',
    color: '#444444',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  emptyPastWeeks: {
    backgroundColor: '#141414',
    borderColor: '#1E1E1E',
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 12,
    fontFamily: 'Nunito_600SemiBold',
    color: '#444444',
  },
  pastWeeksList: {
    flexDirection: 'column',
    gap: 6,
  },
  pastWeekRow: {
    backgroundColor: '#141414',
    borderColor: '#1E1E1E',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  pastWeekIconBg: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  pastWeekBody: {
    flex: 1,
  },
  pastWeekTitleText: {
    fontSize: 11,
    fontFamily: 'Nunito_700Bold',
    color: '#F5F3EE',
  },
  pastWeekSubText: {
    fontSize: 10,
    fontFamily: 'Nunito_600SemiBold',
    color: '#444444',
    marginTop: 1,
  },
  pastWeekRight: {
    alignItems: 'flex-end',
  },
  pastWeekRewardText: {
    fontSize: 11,
    fontFamily: 'Nunito_800ExtraBold',
    color: '#444444',
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E0D08',
    borderColor: '#D85A30',
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginHorizontal: 18,
    marginTop: 8,
    marginBottom: 8,
  },
  offlineText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 11,
    color: '#D85A30',
  },
});
