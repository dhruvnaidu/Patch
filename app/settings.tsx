import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, Animated, Dimensions, Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useGameStore } from '../src/store/useGameStore';
import { useTheme } from '../src/styles/theme';
import BouncyPressable from '../src/components/BouncyPressable';
import { playSound } from '../src/utils/soundManager';

const { width } = Dimensions.get('window');

interface CustomSwitchProps {
  value: boolean;
  onValueChange: (val: boolean) => void;
  activeColor: string;
}

function CustomSwitch({ value, onValueChange, activeColor }: CustomSwitchProps) {
  const animatedValue = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: value ? 1 : 0,
      duration: 220,
      useNativeDriver: false,
    }).start();
  }, [value]);

  const translateX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 22],
  });

  const backgroundColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['#CBD5E1', activeColor],
  });

  return (
    <BouncyPressable
      onPress={() => onValueChange(!value)}
      activeScale={0.92}
      style={styles.switchContainer}
    >
      <Animated.View style={[styles.switchTrack, { backgroundColor }]}>
        <Animated.View style={[styles.switchKnob, { transform: [{ translateX }] }]} />
      </Animated.View>
    </BouncyPressable>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const {
    currentStreak,
    addStars,
    setStreak,
    resetProgress,
    soundEnabled,
    hapticsEnabled,
    darkModeEnabled,
    setSoundEnabled,
    setHapticsEnabled,
    setDarkModeEnabled,
  } = useGameStore();

  const [dailyReminder, setDailyReminder] = useState(true);
  const [streakAlert, setStreakAlert] = useState(true);
  const [weeklyChallenge, setWeeklyChallenge] = useState(false);
  const [leaderboardUpdates, setLeaderboardUpdates] = useState(false);

  const [colorblindMode, setColorblindMode] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  const handleToggleSound = async (val: boolean) => {
    setSoundEnabled(val);
    if (val) {
      await playSound('placement');
    }
  };

  const handleToggleDarkMode = async (val: boolean) => {
    setDarkModeEnabled(val);
    await playSound('unlock');
  };

  const handleRestorePurchases = async () => {
    await playSound('unlock');
    Alert.alert('Purchases Restored 🪡', 'All previous store purchases have been restored successfully.');
  };

  const handlePrivacyPolicy = () => {
    Alert.alert('Privacy Policy 🔒', 'Opening privacy policy in browser...');
  };

  const handleRateGame = async () => {
    await playSound('unlock');
    Alert.alert('Rate Patches ⭐', 'Thank you for rating! You gave us 5 stars!');
  };

  const handleDeleteProfile = () => {
    Alert.alert(
      'Delete Profile ⚠️',
      'This will delete all completed levels, stars, streak, and coins. Are you sure you want to reset all progress?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            resetProgress();
            playSound('rejection');
            alert('Progress reset successfully.');
          },
        },
      ]
    );
  };

  interface RowItemProps {
    label: string;
    rightComponent: React.ReactNode;
    isFirst: boolean;
    isLast: boolean;
  }

  const GroupRow = ({ label, rightComponent, isFirst, isLast }: RowItemProps) => {
    return (
      <View
        style={[
          styles.rowContainer,
          {
            backgroundColor: colors.surface,
            borderTopLeftRadius: isFirst ? 16 : 0,
            borderTopRightRadius: isFirst ? 16 : 0,
            borderBottomLeftRadius: isLast ? 16 : 0,
            borderBottomRightRadius: isLast ? 16 : 0,
            borderBottomWidth: isLast ? 0 : 1,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.rowLabelText, { color: colors.text }]}>{label}</Text>
        {rightComponent}
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      {/* Header with back button */}
      <View style={styles.header}>
        <BouncyPressable
          style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.outline }]}
          onPress={() => router.back()}
        >
          <Text style={[styles.backBtnText, { color: colors.text }]}>←</Text>
        </BouncyPressable>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Settings</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* GROUP 1: NOTIFICATIONS */}
        <Text style={[styles.groupSectionHeader, { color: colors.textMuted }]}>NOTIFICATIONS</Text>
        <View style={styles.groupWrapper}>
          <GroupRow
            label="Daily reminder"
            rightComponent={
              <CustomSwitch
                value={dailyReminder}
                onValueChange={setDailyReminder}
                activeColor={colors.primary}
              />
            }
            isFirst={true}
            isLast={false}
          />
          <GroupRow
            label="Streak alert"
            rightComponent={
              <CustomSwitch
                value={streakAlert}
                onValueChange={setStreakAlert}
                activeColor={colors.primary}
              />
            }
            isFirst={false}
            isLast={false}
          />
          <GroupRow
            label="Weekly challenge"
            rightComponent={
              <CustomSwitch
                value={weeklyChallenge}
                onValueChange={setWeeklyChallenge}
                activeColor={colors.primary}
              />
            }
            isFirst={false}
            isLast={false}
          />
          <GroupRow
            label="Leaderboard updates"
            rightComponent={
              <CustomSwitch
                value={leaderboardUpdates}
                onValueChange={setLeaderboardUpdates}
                activeColor={colors.primary}
              />
            }
            isFirst={false}
            isLast={true}
          />
        </View>

        {/* GROUP 2: AUDIO & FEEL */}
        <Text style={[styles.groupSectionHeader, { color: colors.textMuted }]}>AUDIO & FEEL</Text>
        <View style={styles.groupWrapper}>
          <GroupRow
            label="Sound effects"
            rightComponent={
              <CustomSwitch
                value={soundEnabled}
                onValueChange={handleToggleSound}
                activeColor={colors.primary}
              />
            }
            isFirst={true}
            isLast={false}
          />
          <GroupRow
            label="Haptic feedback"
            rightComponent={
              <CustomSwitch
                value={hapticsEnabled}
                onValueChange={setHapticsEnabled}
                activeColor={colors.primary}
              />
            }
            isFirst={false}
            isLast={false}
          />
          <GroupRow
            label="Dark mode"
            rightComponent={
              <CustomSwitch
                value={darkModeEnabled}
                onValueChange={handleToggleDarkMode}
                activeColor={colors.primary}
              />
            }
            isFirst={false}
            isLast={true}
          />
        </View>

        {/* GROUP 3: ACCESSIBILITY */}
        <Text style={[styles.groupSectionHeader, { color: colors.textMuted }]}>ACCESSIBILITY</Text>
        <View style={styles.groupWrapper}>
          <GroupRow
            label="Colorblind mode"
            rightComponent={
              <CustomSwitch
                value={colorblindMode}
                onValueChange={setColorblindMode}
                activeColor={colors.primary}
              />
            }
            isFirst={true}
            isLast={false}
          />
          <GroupRow
            label="Reduce motion"
            rightComponent={
              <CustomSwitch
                value={reduceMotion}
                onValueChange={setReduceMotion}
                activeColor={colors.primary}
              />
            }
            isFirst={false}
            isLast={true}
          />
        </View>

        {/* GROUP 4: ACCOUNT */}
        <Text style={[styles.groupSectionHeader, { color: colors.textMuted }]}>ACCOUNT</Text>
        <View style={styles.groupWrapper}>
          <GroupRow
            label="Linked account"
            rightComponent={<Text style={[styles.linkedValueText, { color: colors.primary }]}>Google ✓</Text>}
            isFirst={true}
            isLast={false}
          />
          <GroupRow
            label="Restore purchases"
            rightComponent={
              <BouncyPressable onPress={handleRestorePurchases} style={styles.actionChevronPress}>
                <Text style={[styles.chevronText, { color: colors.textMuted }]}>➔</Text>
              </BouncyPressable>
            }
            isFirst={false}
            isLast={true}
          />
        </View>

        {/* GROUP 5: ABOUT */}
        <Text style={[styles.groupSectionHeader, { color: colors.textMuted }]}>ABOUT</Text>
        <View style={styles.groupWrapper}>
          <GroupRow
            label="Version"
            rightComponent={<Text style={[styles.aboutValueText, { color: colors.textMuted }]}>1.0.0</Text>}
            isFirst={true}
            isLast={false}
          />
          <GroupRow
            label="Privacy policy"
            rightComponent={
              <BouncyPressable onPress={handlePrivacyPolicy} style={styles.actionChevronPress}>
                <Text style={styles.aboutLinkText}>🌐</Text>
              </BouncyPressable>
            }
            isFirst={false}
            isLast={false}
          />
          <GroupRow
            label="Rate Patches"
            rightComponent={
              <BouncyPressable onPress={handleRateGame} style={styles.actionChevronPress}>
                <Text style={styles.goldStarEmoji}>⭐</Text>
              </BouncyPressable>
            }
            isFirst={false}
            isLast={true}
          />
        </View>

        {/* DEVELOPER PANEL / SANDBOX */}
        <Text style={[styles.groupSectionHeader, { color: colors.textMuted }]}>DEVELOPER PANEL</Text>
        <View style={[styles.rowContainer, { backgroundColor: colors.surface, borderRadius: 16, padding: 16, flexDirection: 'column', alignItems: 'stretch' }]}>
          <Text style={[styles.devPanelTitle, { color: colors.text }]}>🛠️ Sandbox Controls</Text>
          <View style={styles.devButtonsRow}>
            <BouncyPressable
              style={[styles.devBtn, { backgroundColor: colors.surfaceContainer }]}
              onPress={() => addStars(10)}
            >
              <Text style={[styles.devBtnText, { color: colors.text }]}>+10 Stars</Text>
            </BouncyPressable>
            <BouncyPressable
              style={[styles.devBtn, { backgroundColor: colors.surfaceContainer }]}
              onPress={() => setStreak(currentStreak + 1)}
            >
              <Text style={[styles.devBtnText, { color: colors.text }]}>+1 Streak</Text>
            </BouncyPressable>
          </View>
        </View>

        {/* DELETE ACCOUNT / RESET PROFILE */}
        <View style={styles.resetContainer}>
          <BouncyPressable onPress={handleDeleteProfile}>
            <Text style={styles.resetText}>Delete Profile</Text>
          </BouncyPressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 10 : 16,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  headerTitle: {
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  scrollContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 40,
  },
  groupSectionHeader: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginTop: 20,
    marginBottom: 8,
    marginLeft: 6,
    textTransform: 'uppercase',
  },
  groupWrapper: {
    width: '100%',
  },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 56,
  },
  rowLabelText: {
    fontSize: 15,
    fontWeight: '700',
  },
  linkedValueText: {
    fontSize: 14,
    fontWeight: '800',
  },
  aboutValueText: {
    fontSize: 14,
    fontWeight: '700',
  },
  aboutLinkText: {
    fontSize: 16,
  },
  goldStarEmoji: {
    fontSize: 16,
  },
  actionChevronPress: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  chevronText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  switchContainer: {
    width: 52,
    height: 32,
  },
  switchTrack: {
    width: 52,
    height: 32,
    borderRadius: 16,
    position: 'relative',
    justifyContent: 'center',
  },
  switchKnob: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#ffffff',
    position: 'absolute',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.12,
        shadowRadius: 3,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  devPanelTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 12,
  },
  devButtonsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  devBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  devBtnText: {
    fontSize: 13,
    fontWeight: '800',
  },
  resetContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 28,
    marginBottom: 10,
  },
  resetText: {
    color: '#EF4444',
    fontSize: 15,
    fontWeight: '800',
  },
});
