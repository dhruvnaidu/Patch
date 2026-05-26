import React from 'react';
import { View, Text, ScrollView, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../src/store/useGameStore';
import { useAuthStore } from '../src/store/useAuthStore';
import ScreenLayout from '../src/components/ScreenLayout';

export default function SettingsScreen() {
  const router = useRouter();
  const { theme } = useUnistyles();
  const {
    displayName,
    username,
    email,
    themePreference,
    equippedPalette,
    soundEnabled,
    hapticsEnabled,
    showClueLegend,
    dailyReminder,
    streakReminder,
    weeklyResults,
    profileVisibility,
    showOnLeaderboard,
    setThemePreference,
    setSoundEnabled,
    setHapticsEnabled,
    setShowClueLegend,
    setDailyReminder,
    setStreakReminder,
    setWeeklyResults,
    setShowOnLeaderboard,
    resetProgress,
    achievements,
    colorblindMode,
    setColorblindMode,
  } = useGameStore();

  const { user, signInWithGoogle, signOut } = useAuthStore();
  const isGuest = user?.is_anonymous;

  const handleThemeChange = (pref: 'dark' | 'light' | 'auto') => {
    setThemePreference(pref);
  };

  const confirmReset = () => {
    Alert.alert(
      "Reset Progress",
      "Are you sure you want to wipe all stars and levels? This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Reset", style: "destructive", onPress: resetProgress }
      ]
    );
  };

  const confirmDelete = () => {
    Alert.alert(
      "Delete Account",
      "Are you sure you want to permanently remove all data?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: resetProgress }
      ]
    );
  };

  const renderToggle = (value: boolean, onValueChange: (val: boolean) => void) => (
    <Pressable 
      style={[styles.tog, value ? styles.togOn : styles.togOff]}
      onPress={() => onValueChange(!value)}
    >
      <View style={[styles.togKnob, { left: value ? 18 : 2 }]} />
    </Pressable>
  );

  return (
    <ScreenLayout>
      {/* Header Fixed Outside ScrollView */}
      <View style={styles.setHdr}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={15}>
          <Feather name="arrow-left" size={24} color={theme.colors.text} />
        </Pressable>
        <Text style={styles.setTitle}>Settings</Text>
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>


        {/* Account */}
        <Text style={styles.setSection}>Account</Text>
        <View style={styles.setGroup}>
          <View style={styles.setRow}>
            <View style={[styles.setRowIc, { backgroundColor: theme.colors.lavender }]}>
              <Feather name="user" size={14} color={theme.colors.primary} />
            </View>
            <View style={styles.setRowBody}>
              <Text style={styles.setRowT}>Signed in as</Text>
              <Text style={styles.setRowS}>{isGuest ? 'Guest' : user?.email || 'Loading...'}</Text>
            </View>
            {isGuest ? (
              <Pressable onPress={signInWithGoogle} style={{ backgroundColor: theme.colors.primary, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }}>
                <Text style={{ fontSize: 10, color: theme.colors.surface, fontWeight: 'bold' }}>Link Google</Text>
              </Pressable>
            ) : (
              <Pressable onPress={signOut} style={{ backgroundColor: theme.colors.surfaceContainer, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }}>
                <Text style={{ fontSize: 10, color: theme.colors.textMuted, fontWeight: 'bold' }}>Sign out</Text>
              </Pressable>
            )}
          </View>
          <Pressable style={styles.setRow}>
            <View style={[styles.setRowIc, { backgroundColor: theme.colors.lavender }]}>
              <Feather name="hash" size={14} color={theme.colors.primary} />
            </View>
            <View style={styles.setRowBody}>
              <Text style={styles.setRowT}>Display name</Text>
              <Text style={styles.setRowS}>{displayName}</Text>
            </View>
            <Feather name="chevron-right" size={16} color={theme.colors.textMuted} />
          </Pressable>
          <Pressable style={[styles.setRow, { borderBottomWidth: 0 }]}>
            <View style={[styles.setRowIc, { backgroundColor: theme.colors.lavender }]}>
              <Feather name="at-sign" size={14} color={theme.colors.primary} />
            </View>
            <View style={styles.setRowBody}>
              <Text style={styles.setRowT}>Username</Text>
              <Text style={styles.setRowS}>{username}</Text>
            </View>
            <Feather name="chevron-right" size={16} color={theme.colors.textMuted} />
          </Pressable>
          <Pressable style={[styles.setRow, { borderBottomWidth: 0 }]} onPress={() => router.push('/friends')}>
            <View style={[styles.setRowIc, { backgroundColor: theme.colors.lavender }]}>
              <Feather name="users" size={14} color={theme.colors.primary} />
            </View>
            <View style={styles.setRowBody}>
              <Text style={styles.setRowT}>Friends</Text>
              <Text style={styles.setRowS}>Manage friend requests</Text>
            </View>
            <Feather name="chevron-right" size={16} color={theme.colors.textMuted} />
          </Pressable>
        </View>

        {/* Badges & Achievements */}
        <Text style={styles.setSection}>Badges & Milestones</Text>
        <View style={styles.setGroup}>
          <View style={styles.badgesRow}>
            <View style={[styles.badgeBox, achievements['star_10'] ? styles.badgeUnlocked : styles.badgeLocked]}>
              <Text style={styles.badgeIcon}>⭐</Text>
              <Text style={styles.badgeText}>10 Stars</Text>
            </View>
            <View style={[styles.badgeBox, achievements['star_100'] ? styles.badgeUnlocked : styles.badgeLocked]}>
              <Text style={styles.badgeIcon}>🌟</Text>
              <Text style={styles.badgeText}>100 Stars</Text>
            </View>
            <View style={[styles.badgeBox, achievements['streak_7'] ? styles.badgeUnlocked : styles.badgeLocked]}>
              <Text style={styles.badgeIcon}>🔥</Text>
              <Text style={styles.badgeText}>7d Streak</Text>
            </View>
            <View style={[styles.badgeBox, achievements['streak_30'] ? styles.badgeUnlocked : styles.badgeLocked]}>
              <Text style={styles.badgeIcon}>🌋</Text>
              <Text style={styles.badgeText}>30d Streak</Text>
            </View>
          </View>
        </View>

        {/* Appearance */}
        <Text style={styles.setSection}>Appearance</Text>
        <View style={styles.setGroup}>
          <View style={[styles.setRow, { flexDirection: 'column', alignItems: 'stretch', padding: 0 }]}>
            <Text style={{ paddingHorizontal: 13, paddingTop: 10, paddingBottom: 6, fontSize: 12, color: theme.colors.text }}>Theme</Text>
            <View style={styles.themeRow}>
              <Pressable 
                style={[
                  styles.themeOpt, 
                  themePreference === 'dark' && { borderColor: theme.colors.primary, backgroundColor: theme.colors.surfaceContainer }
                ]}
                onPress={() => handleThemeChange('dark')}
              >
                <View style={[styles.themeDot, { backgroundColor: '#0D0D0D', borderColor: themePreference === 'dark' ? theme.colors.primary : theme.colors.outline }]} />
                <Text style={{ fontSize: 10, color: themePreference === 'dark' ? theme.colors.primary : theme.colors.textMuted }}>Dark</Text>
              </Pressable>
              <Pressable 
                style={[
                  styles.themeOpt, 
                  themePreference === 'light' && { borderColor: theme.colors.primary, backgroundColor: theme.colors.surfaceContainer }
                ]}
                onPress={() => handleThemeChange('light')}
              >
                <View style={[styles.themeDot, { backgroundColor: '#F7F2F0', borderColor: themePreference === 'light' ? theme.colors.primary : theme.colors.outline }]} />
                <Text style={{ fontSize: 10, color: themePreference === 'light' ? theme.colors.primary : theme.colors.textMuted }}>Light</Text>
              </Pressable>
              <Pressable 
                style={[
                  styles.themeOpt, 
                  themePreference === 'auto' && { borderColor: theme.colors.primary, backgroundColor: theme.colors.surfaceContainer }
                ]}
                onPress={() => handleThemeChange('auto')}
              >
                <View style={[styles.themeDot, { borderColor: themePreference === 'auto' ? theme.colors.primary : theme.colors.outline, overflow: 'hidden', flexDirection: 'row', backgroundColor: 'transparent' }]}>
                  <View style={{ flex: 1, backgroundColor: '#0D0D0D' }} />
                  <View style={{ flex: 1, backgroundColor: '#F7F2F0' }} />
                </View>
                <Text style={{ fontSize: 10, color: themePreference === 'auto' ? theme.colors.primary : theme.colors.textMuted }}>Auto</Text>
              </Pressable>
            </View>
          </View>
          <Pressable style={[styles.setRow, { borderBottomWidth: 0 }]}>
            <View style={[styles.setRowIc, { backgroundColor: 'rgba(239,159,39,0.1)' }]}>
              <Ionicons name="color-palette" size={14} color={theme.colors.coin} />
            </View>
            <View style={styles.setRowBody}>
              <Text style={styles.setRowT}>Patch color set</Text>
              <Text style={styles.setRowS}>{equippedPalette} · 5 colors</Text>
            </View>
            <Feather name="chevron-right" size={16} color={theme.colors.textMuted} />
          </Pressable>
        </View>

        {/* Gameplay */}
        <Text style={styles.setSection}>Gameplay</Text>
        <View style={styles.setGroup}>
          <View style={styles.setRow}>
            <View style={[styles.setRowIc, { backgroundColor: theme.colors.mint }]}>
              <Ionicons name="volume-medium" size={14} color={theme.colors.mintDark} />
            </View>
            <View style={styles.setRowBody}>
              <Text style={styles.setRowT}>Sound effects</Text>
            </View>
            {renderToggle(soundEnabled, setSoundEnabled)}
          </View>
          <View style={styles.setRow}>
            <View style={[styles.setRowIc, { backgroundColor: theme.colors.mint }]}>
              <Feather name="smartphone" size={14} color={theme.colors.mintDark} />
            </View>
            <View style={styles.setRowBody}>
              <Text style={styles.setRowT}>Haptic feedback</Text>
            </View>
            {renderToggle(hapticsEnabled, setHapticsEnabled)}
          </View>
          <View style={styles.setRow}>
            <View style={[styles.setRowIc, { backgroundColor: theme.colors.mint }]}>
              <Feather name="mouse-pointer" size={14} color={theme.colors.mintDark} />
            </View>
            <View style={styles.setRowBody}>
              <Text style={styles.setRowT}>Show clue legend</Text>
              <Text style={styles.setRowS}>Tall / wide / square icons</Text>
            </View>
            {renderToggle(showClueLegend, setShowClueLegend)}
          </View>
          <View style={[styles.setRow, { borderBottomWidth: 0 }]}>
            <View style={[styles.setRowIc, { backgroundColor: theme.colors.mint }]}>
              <Feather name="eye" size={14} color={theme.colors.mintDark} />
            </View>
            <View style={styles.setRowBody}>
              <Text style={styles.setRowT}>Colorblind mode</Text>
              <Text style={styles.setRowS}>Adds patterns to patches</Text>
            </View>
            {renderToggle(colorblindMode, setColorblindMode)}
          </View>
        </View>

        {/* Notifications */}
        <Text style={styles.setSection}>Notifications</Text>
        <View style={styles.setGroup}>
          <View style={styles.setRow}>
            <View style={[styles.setRowIc, { backgroundColor: 'rgba(239,159,39,0.1)' }]}>
              <Feather name="bell" size={14} color={theme.colors.coin} />
            </View>
            <View style={styles.setRowBody}>
              <Text style={styles.setRowT}>Daily reminder</Text>
              <Text style={styles.setRowS}>9:00 AM</Text>
            </View>
            {renderToggle(dailyReminder, setDailyReminder)}
          </View>
          <View style={styles.setRow}>
            <View style={[styles.setRowIc, { backgroundColor: 'rgba(239,159,39,0.1)' }]}>
              <Feather name="bell" size={14} color={theme.colors.coin} />
            </View>
            <View style={styles.setRowBody}>
              <Text style={styles.setRowT}>Streak reminder</Text>
              <Text style={styles.setRowS}>Warn before streak breaks</Text>
            </View>
            {renderToggle(streakReminder, setStreakReminder)}
          </View>
          <View style={[styles.setRow, { borderBottomWidth: 0 }]}>
            <View style={[styles.setRowIc, { backgroundColor: 'rgba(239,159,39,0.1)' }]}>
              <Feather name="award" size={14} color={theme.colors.coin} />
            </View>
            <View style={styles.setRowBody}>
              <Text style={styles.setRowT}>Weekly results</Text>
              <Text style={styles.setRowS}>Final leaderboard recap</Text>
            </View>
            {renderToggle(weeklyResults, setWeeklyResults)}
          </View>
        </View>

        {/* Privacy */}
        <Text style={styles.setSection}>Privacy</Text>
        <View style={styles.setGroup}>
          <Pressable style={styles.setRow}>
            <View style={[styles.setRowIc, { backgroundColor: theme.colors.surfaceContainer }]}>
              <Feather name="eye" size={14} color={theme.colors.textMuted} />
            </View>
            <View style={styles.setRowBody}>
              <Text style={styles.setRowT}>Profile visibility</Text>
              <Text style={styles.setRowS}>{profileVisibility}</Text>
            </View>
            <Feather name="chevron-right" size={16} color={theme.colors.textMuted} />
          </Pressable>
          <View style={[styles.setRow, { borderBottomWidth: 0 }]}>
            <View style={[styles.setRowIc, { backgroundColor: theme.colors.surfaceContainer }]}>
              <Feather name="bar-chart-2" size={14} color={theme.colors.textMuted} />
            </View>
            <View style={styles.setRowBody}>
              <Text style={styles.setRowT}>Show on leaderboard</Text>
            </View>
            {renderToggle(showOnLeaderboard, setShowOnLeaderboard)}
          </View>
        </View>

        {/* Support */}
        <Text style={styles.setSection}>Support</Text>
        <View style={styles.setGroup}>
          <Pressable style={styles.setRow}>
            <View style={[styles.setRowIc, { backgroundColor: theme.colors.surfaceContainer }]}>
              <Feather name="help-circle" size={14} color={theme.colors.textMuted} />
            </View>
            <View style={styles.setRowBody}>
              <Text style={styles.setRowT}>How to play</Text>
            </View>
            <Feather name="chevron-right" size={16} color={theme.colors.textMuted} />
          </Pressable>
          <Pressable style={styles.setRow}>
            <View style={[styles.setRowIc, { backgroundColor: theme.colors.surfaceContainer }]}>
              <Feather name="message-square" size={14} color={theme.colors.textMuted} />
            </View>
            <View style={styles.setRowBody}>
              <Text style={styles.setRowT}>Send feedback</Text>
            </View>
            <Feather name="chevron-right" size={16} color={theme.colors.textMuted} />
          </Pressable>
          <Pressable style={styles.setRow}>
            <View style={[styles.setRowIc, { backgroundColor: theme.colors.surfaceContainer }]}>
              <Feather name="star" size={14} color={theme.colors.textMuted} />
            </View>
            <View style={styles.setRowBody}>
              <Text style={styles.setRowT}>Rate Patches</Text>
            </View>
            <Feather name="chevron-right" size={16} color={theme.colors.textMuted} />
          </Pressable>
          <Pressable style={[styles.setRow, { borderBottomWidth: 0 }]}>
            <View style={[styles.setRowIc, { backgroundColor: theme.colors.surfaceContainer }]}>
              <Feather name="lock" size={14} color={theme.colors.textMuted} />
            </View>
            <View style={styles.setRowBody}>
              <Text style={styles.setRowT}>Privacy policy</Text>
            </View>
            <Feather name="chevron-right" size={16} color={theme.colors.textMuted} />
          </Pressable>
        </View>

        {/* Danger zone */}
        <Text style={[styles.setSection, { color: theme.colors.tertiary }]}>Danger zone</Text>
        <View style={styles.dangerGroup}>
          <Pressable style={styles.dangerRow} onPress={confirmReset}>
            <View style={[styles.setRowIc, { backgroundColor: 'rgba(216,90,48,0.1)' }]}>
              <Feather name="refresh-cw" size={14} color={theme.colors.tertiary} />
            </View>
            <View style={styles.setRowBody}>
              <Text style={styles.dangerRowT}>Reset progress</Text>
              <Text style={styles.dangerRowS}>Wipe all stars and levels</Text>
            </View>
            <Feather name="chevron-right" size={16} color={theme.colors.textMuted} />
          </Pressable>
          <Pressable style={[styles.dangerRow, { borderBottomWidth: 0 }]} onPress={confirmDelete}>
            <View style={[styles.setRowIc, { backgroundColor: 'rgba(216,90,48,0.1)' }]}>
              <Feather name="trash-2" size={14} color={theme.colors.tertiary} />
            </View>
            <View style={styles.setRowBody}>
              <Text style={styles.dangerRowT}>Delete account</Text>
              <Text style={styles.dangerRowS}>Permanently removes all data</Text>
            </View>
            <Feather name="chevron-right" size={16} color={theme.colors.textMuted} />
          </Pressable>
        </View>

        <Text style={styles.ver}>Patches v1.0.0 · Made with 🧩</Text>

      </ScrollView>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create((theme) => ({
  scrollContent: {
    paddingBottom: 24,
  },
  setHdr: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
    paddingTop: 14,
    marginBottom: 8,
  },
  backBtn: {
    padding: 8,
    marginLeft: -8,
  },
  setTitle: {
    fontSize: 18,
    fontWeight: '500',
    color: theme.colors.text,
  },
  setSection: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 6,
    fontSize: 10,
    fontWeight: '500',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: theme.colors.textMuted,
  },
  setGroup: {
    marginHorizontal: 18,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.surface,
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    paddingHorizontal: 13,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.outline,
  },
  setRowIc: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setRowBody: {
    flex: 1,
  },
  setRowT: {
    fontSize: 12,
    color: theme.colors.text,
  },
  setRowS: {
    fontSize: 10,
    color: theme.colors.textMuted,
    marginTop: 1,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    padding: 12,
    justifyContent: 'space-between',
  },
  badgeBox: {
    width: '23%',
    aspectRatio: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  badgeUnlocked: {
    backgroundColor: '#FFF8E6',
    borderColor: '#FCD8A2',
    opacity: 1,
  },
  badgeLocked: {
    backgroundColor: '#F5F5F5',
    borderColor: '#E0E0E0',
    opacity: 0.5,
  },
  badgeIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '600',
    color: '#888',
    textAlign: 'center',
  },
  themeRow: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 13,
    paddingBottom: 10,
  },
  themeOpt: {
    flex: 1,
    borderRadius: 9,
    paddingVertical: 7,
    paddingHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  themeDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginBottom: 4,
    borderWidth: 1,
  },
  tog: {
    width: 36,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
  },
  togOn: {
    backgroundColor: theme.colors.primary,
  },
  togOff: {
    backgroundColor: theme.colors.outline,
  },
  togKnob: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: theme.colors.surface,
  },
  dangerGroup: {
    marginHorizontal: 18,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.surface,
  },
  dangerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    paddingHorizontal: 13,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.outline,
  },
  dangerRowT: {
    fontSize: 12,
    color: theme.colors.tertiary,
  },
  dangerRowS: {
    fontSize: 10,
    color: theme.colors.textMuted,
    marginTop: 1,
  },
  ver: {
    textAlign: 'center',
    fontSize: 10,
    color: theme.colors.textMuted,
    paddingTop: 24,
    paddingBottom: 8,
  },
}));

