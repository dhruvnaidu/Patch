import React, { useRef, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, Animated, Dimensions, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useGameStore } from '../../src/store/useGameStore';
import { PRESET_PUZZLES } from '../../src/store/presetPuzzles';
import { useTheme } from '../../src/styles/theme';
import BouncyPressable from '../../src/components/BouncyPressable';
import { playSound } from '../../src/utils/soundManager';

const { width } = Dimensions.get('window');

export default function DailyChallengeScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const {
    currentStreak,
    totalStars,
    loadPuzzle,
    solvedPuzzlesToday,
  } = useGameStore();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const cardsSlide = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(cardsSlide, { toValue: 0, duration: 700, useNativeDriver: true }),
    ]).start();
  }, []);

  const handlePlayDaily = async () => {
    await playSound('unlock');
    // Load the first medium or hard puzzle as the daily puzzle
    const dailyPuzzle = PRESET_PUZZLES.find(p => p.difficulty === 'medium' || p.difficulty === 'hard') || PRESET_PUZZLES[0];
    loadPuzzle(dailyPuzzle);
    router.push('/active-puzzle');
  };

  // Mocking 7 days completion details based on current streak
  const daysOfWeek = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const solvedDays = [true, true, true, true, false, false, false]; // mock statuses matching Friday today (Friday solved or not solved depending on store state)

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      {/* Header bar */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Daily Challenge</Text>
        <View style={styles.streakBadge}>
          <Text style={styles.streakBadgeEmoji}>🔥</Text>
          <Text style={styles.streakBadgeVal}>{currentStreak} Days</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {/* 7-Day Streak Calendar Tracker */}
        <Animated.View 
          style={[
            styles.dayTrackerCard, 
            { 
              backgroundColor: colors.surface, 
              borderColor: colors.outline,
              opacity: fadeAnim,
              transform: [{ translateY: cardsSlide }]
            }
          ]}
        >
          <Text style={[styles.cardLabel, { color: colors.textMuted }]}>Weekly Streak Progress</Text>
          <View style={styles.dayTrackerRow}>
            {daysOfWeek.map((day, idx) => {
              const isToday = idx === 4; // Friday is index 4
              const solved = solvedDays[idx];
              const isFuture = idx > 4;
              const isFreeze = idx === 3 && currentStreak > 10; // mock freeze day if streak is high

              return (
                <View key={idx} style={styles.dayCol}>
                  <Text style={[styles.dayLabel, { color: colors.textMuted }]}>{day}</Text>
                  {isFreeze ? (
                    <View style={[styles.dayCircle, styles.dayCircleFreeze]}>
                      <Text style={styles.freezeIconText}>❄️</Text>
                    </View>
                  ) : solved ? (
                    <View style={[styles.dayCircle, styles.dayCircleSolved, { backgroundColor: colors.primary }]}>
                      <Text style={styles.solvedCheckText}>✓</Text>
                    </View>
                  ) : isToday ? (
                    <View style={[styles.dayCircle, styles.dayCircleToday, { borderColor: colors.primary }]}>
                      <Text style={[styles.todayText, { color: colors.primary }]}>{day}</Text>
                    </View>
                  ) : isFuture ? (
                    <View style={[styles.dayCircle, styles.dayCircleFuture, { borderColor: colors.outline }]} />
                  ) : (
                    <View style={[styles.dayCircle, styles.dayCircleMissed, { backgroundColor: colors.surfaceContainerLow }]}>
                      <Text style={[styles.missedText, { color: colors.textMuted }]}>✕</Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </Animated.View>

        {/* Daily Puzzle Main Card */}
        <Animated.View 
          style={[
            styles.mainPuzzleCard, 
            { 
              backgroundColor: colors.surface, 
              borderColor: colors.outline,
              opacity: fadeAnim,
              transform: [{ translateY: cardsSlide }]
            }
          ]}
        >
          <View style={styles.puzzleCardHeader}>
            <Text style={[styles.cardTag, { color: colors.primary, borderColor: colors.primary }]}>TODAY'S TASK</Text>
            <Text style={[styles.puzzleTitleText, { color: colors.text }]}>Friday Quilts</Text>
            <Text style={[styles.puzzleDetailsText, { color: colors.textMuted }]}>Medium-Hard · 5x5 Grid</Text>
          </View>

          {/* Large 5x5 Shikaku grid preview watermark to fit mockup */}
          <View style={styles.miniGridWatermark}>
            <View style={styles.miniGridRow}>
              <View style={[styles.miniGridCell, { backgroundColor: '#D4EDE7' }]} />
              <View style={[styles.miniGridCell, { backgroundColor: '#D4EDE7' }]} />
              <View style={[styles.miniGridCell, { backgroundColor: '#D4EDE7' }]} />
              <View style={[styles.miniGridCell, { backgroundColor: '#FAE8D4' }]} />
              <View style={[styles.miniGridCell, { backgroundColor: '#FAE8D4' }]} />
            </View>
            <View style={styles.miniGridRow}>
              <View style={[styles.miniGridCell, { backgroundColor: '#D4EDE7' }]} />
              <View style={[styles.miniGridCell, { backgroundColor: '#EDE0F5' }]} />
              <View style={[styles.miniGridCell, { backgroundColor: '#EDE0F5' }]} />
              <View style={[styles.miniGridCell, { backgroundColor: '#FAE8D4' }]} />
              <View style={[styles.miniGridCell, { backgroundColor: '#FAE8D4' }]} />
            </View>
            <View style={styles.miniGridRow}>
              <View style={[styles.miniGridCell, { backgroundColor: '#D6E8F5' }]} />
              <View style={[styles.miniGridCell, { backgroundColor: '#EDE0F5' }]} />
              <View style={[styles.miniGridCell, { backgroundColor: '#EDE0F5' }]} />
              <View style={[styles.miniGridCell, { backgroundColor: '#F5EDD0' }]} />
              <View style={[styles.miniGridCell, { backgroundColor: '#F5EDD0' }]} />
            </View>
            <View style={styles.miniGridRow}>
              <View style={[styles.miniGridCell, { backgroundColor: '#D6E8F5' }]} />
              <View style={[styles.miniGridCell, { backgroundColor: '#D6E8F5' }]} />
              <View style={[styles.miniGridCell, { backgroundColor: '#D4EDE7' }]} />
              <View style={[styles.miniGridCell, { backgroundColor: '#F5EDD0' }]} />
              <View style={[styles.miniGridCell, { backgroundColor: '#F5EDD0' }]} />
            </View>
          </View>

          <BouncyPressable
            style={[styles.playBtn, { backgroundColor: colors.primary }]}
            onPress={handlePlayDaily}
          >
            <Text style={styles.playBtnText}>PLAY NOW</Text>
          </BouncyPressable>
        </Animated.View>

        {/* Tip & Explanation Card */}
        <Animated.View 
          style={[
            styles.tipCard, 
            { 
              backgroundColor: colors.surfaceContainer, 
              borderColor: colors.outline,
              opacity: fadeAnim 
            }
          ]}
        >
          <Text style={[styles.tipTitle, { color: colors.text }]}>💡 Streak Rules</Text>
          <Text style={[styles.tipBody, { color: colors.textMuted }]}>
            Complete the daily challenge puzzle before midnight to extend your streak.
            Missing a day breaks your streak unless you use a Streak Freeze item from the shop!
          </Text>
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
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDF0E8',
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    gap: 4,
  },
  streakBadgeEmoji: {
    fontSize: 14,
  },
  streakBadgeVal: {
    color: '#C9783A',
    fontSize: 13,
    fontWeight: '800',
  },
  scrollContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 110,
  },
  dayTrackerCard: {
    borderRadius: 22,
    borderWidth: 1.5,
    padding: 16,
    marginBottom: 20,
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
  cardLabel: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1.1,
    marginBottom: 14,
  },
  dayTrackerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayCol: {
    alignItems: 'center',
    flex: 1,
  },
  dayLabel: {
    fontSize: 10,
    fontWeight: '900',
    marginBottom: 6,
  },
  dayCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircleSolved: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  solvedCheckText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  dayCircleToday: {
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  dayCircleFuture: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
  dayCircleMissed: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  missedText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  dayCircleFreeze: {
    backgroundColor: '#E6F1FB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  freezeIconText: {
    fontSize: 12,
  },
  mainPuzzleCard: {
    borderRadius: 24,
    borderWidth: 1.5,
    padding: 24,
    marginBottom: 20,
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.04,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  puzzleCardHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  cardTag: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.2,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 3,
    paddingHorizontal: 8,
    marginBottom: 8,
  },
  puzzleTitleText: {
    fontSize: 22,
    fontWeight: '900',
  },
  puzzleDetailsText: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },
  miniGridWatermark: {
    width: 120,
    height: 96,
    opacity: 0.8,
    marginVertical: 10,
    gap: 3,
  },
  miniGridRow: {
    flexDirection: 'row',
    gap: 3,
  },
  miniGridCell: {
    width: 20,
    height: 20,
    borderRadius: 4,
  },
  playBtn: {
    width: '100%',
    maxWidth: 240,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#4ADE80',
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
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  tipCard: {
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 16,
    borderStyle: 'dashed',
  },
  tipTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  tipBody: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
  },
});
