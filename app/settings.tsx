import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Pressable, Alert, TextInput, Modal, Linking, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../src/store/useGameStore';
import { useAuthStore } from '../src/store/useAuthStore';
import ScreenLayout from '../src/components/ScreenLayout';
import BouncyPressable from '../src/components/BouncyPressable';
import { playSound } from '../src/utils/soundManager';
import { triggerHaptic, triggerNotificationHaptic } from '../src/utils/haptics';
import * as Haptics from 'expo-haptics';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';

// Custom Animated Toggle
function AnimatedToggle({ value, onValueChange, label }: { value: boolean; onValueChange: () => void; label?: string }) {
  const translateX = useSharedValue(value ? 18 : 2);

  useEffect(() => {
    translateX.value = withTiming(value ? 18 : 2, { duration: 150 });
  }, [value]);

  const knobStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const containerStyle = useAnimatedStyle(() => ({
    backgroundColor: withTiming(value ? '#534AB7' : '#2A2A2A', { duration: 150 }),
  }));

  return (
    <Pressable 
      onPress={onValueChange}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label || "Toggle setting"}
    >
      <Animated.View style={[styles.tog, containerStyle]}>
        <Animated.View style={[styles.togKnob, knobStyle]} />
      </Animated.View>
    </Pressable>
  );
}

export default function SettingsScreen() {
  const router = useRouter();
  const { theme } = useUnistyles();
  const { section } = useLocalSearchParams();

  const {
    displayName,
    username,
    email,
    equippedPalette,
    settings,
    updateSettings,
    updateProfile,
    resetProgress,
  } = useGameStore();

  const { user, signInWithGoogle, signOut } = useAuthStore();
  const isGuest = user?.is_anonymous;

  // Custom Modal Edit State
  const [modalVisible, setModalVisible] = useState(false);
  const [editField, setEditField] = useState<'displayName' | 'username' | 'email'>('displayName');
  const [editValue, setEditValue] = useState('');

  // Auto-open modal if navigated from avatar edit pencil
  useEffect(() => {
    if (section === 'account') {
      handleOpenEditModal('displayName');
    }
  }, [section]);

  const handleOpenEditModal = (field: 'displayName' | 'username' | 'email') => {
    playSound('click');
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    setEditField(field);
    if (field === 'displayName') setEditValue(displayName || '');
    if (field === 'username') setEditValue(username || '');
    if (field === 'email') setEditValue(isGuest ? '' : email || '');
    setModalVisible(true);
  };

  const handleSaveModalValue = () => {
    playSound('click');
    triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    if (!editValue.trim()) {
      Alert.alert('Validation Error', 'Field cannot be empty');
      return;
    }

    if (editField === 'displayName') {
      updateProfile({ displayName: editValue.trim() });
    } else if (editField === 'username') {
      const sanitized = editValue.trim().startsWith('@') ? editValue.trim() : `@${editValue.trim()}`;
      updateProfile({ username: sanitized });
    } else if (editField === 'email') {
      updateProfile({ email: editValue.trim() });
    }

    setModalVisible(false);
  };

  const handleToggleSetting = async (key: keyof typeof settings) => {
    const nextVal = !settings[key];
    updateSettings({ [key]: nextVal });

    await playSound('click');
    if (key === 'haptics' ? nextVal : settings.haptics) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleThemeChange = async (themePref: 'dark' | 'light' | 'auto') => {
    updateSettings({ theme: themePref });
    await playSound('click');
    if (settings.haptics) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const handleDifficultyChange = async (diffPref: 'easy' | 'medium' | 'hard' | 'auto') => {
    updateSettings({ dailyDifficulty: diffPref });
    await playSound('click');
    if (settings.haptics) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const confirmReset = () => {
    playSound('rejection');
    triggerNotificationHaptic(Haptics.NotificationFeedbackType.Warning);
    Alert.alert(
      'Reset Progress',
      'Are you sure you want to wipe all stars and levels? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            resetProgress();
            triggerNotificationHaptic(Haptics.NotificationFeedbackType.Success);
            Alert.alert('Success', 'Game progress has been reset.');
          },
        },
      ]
    );
  };

  const confirmDelete = () => {
    playSound('rejection');
    triggerNotificationHaptic(Haptics.NotificationFeedbackType.Warning);
    Alert.alert(
      'Delete Account',
      'Are you sure you want to permanently remove all data and delete your account?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            resetProgress();
            triggerNotificationHaptic(Haptics.NotificationFeedbackType.Success);
            Alert.alert('Success', 'Account data deleted.');
          },
        },
      ]
    );
  };

  const handleExternalLink = async (url: string) => {
    await playSound('click');
    await triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    try {
      await Linking.openURL(url);
    } catch (e) {
      Alert.alert('Error', 'Unable to open link');
    }
  };

  return (
    <ScreenLayout style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => {
            playSound('click');
            triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
            router.back();
          }}
          style={styles.backBtn}
          hitSlop={15}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Feather name="arrow-left" size={24} color="#F5F3EE" />
        </Pressable>
        <Text style={styles.title}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Account Section */}
        <Text style={styles.sectionHeader}>Account</Text>
        <View style={styles.group}>
          {/* Display Name */}
          <Pressable 
            style={styles.row} 
            onPress={() => handleOpenEditModal('displayName')}
            accessibilityRole="button"
            accessibilityLabel={`Edit display name, current value: ${displayName || 'not set'}`}
          >
            <View style={[styles.rowIcon, { backgroundColor: 'rgba(83, 74, 183, 0.15)' }]}>
              <Feather name="user" size={14} color="#534AB7" />
            </View>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Display name</Text>
              <Text style={styles.rowSub}>{displayName || 'Set Display Name'}</Text>
            </View>
            <Feather name="chevron-right" size={16} color="#444" />
          </Pressable>

          {/* Username */}
          <Pressable 
            style={styles.row} 
            onPress={() => handleOpenEditModal('username')}
            accessibilityRole="button"
            accessibilityLabel={`Edit username, current value: ${username || 'not set'}`}
          >
            <View style={[styles.rowIcon, { backgroundColor: 'rgba(83, 74, 183, 0.15)' }]}>
              <Feather name="at-sign" size={14} color="#534AB7" />
            </View>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Username</Text>
              <Text style={styles.rowSub}>{username || '@setusername'}</Text>
            </View>
            <Feather name="chevron-right" size={16} color="#444" />
          </Pressable>

          {/* Email */}
          <Pressable
            style={[styles.row, { borderBottomWidth: 0 }]}
            onPress={() => !isGuest && handleOpenEditModal('email')}
            accessibilityRole="button"
            accessibilityLabel={`Email, current value: ${isGuest ? 'Guest User' : email || 'not set'}`}
          >
            <View style={[styles.rowIcon, { backgroundColor: 'rgba(83, 74, 183, 0.15)' }]}>
              <Feather name="mail" size={14} color="#534AB7" />
            </View>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Email</Text>
              <Text style={styles.rowSub}>
                {isGuest ? 'Guest User' : email ? `${email.substring(0, 3)}***@${email.split('@')[1]}` : 'Set Email'}
              </Text>
            </View>
            {isGuest ? (
              <Pressable
                onPress={async () => {
                  await playSound('click');
                  await triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
                  signInWithGoogle();
                }}
                style={styles.inlineLinkBtn}
                accessibilityRole="button"
                accessibilityLabel="Link Google Account"
              >
                <Text style={styles.inlineLinkBtnText}>Link Google</Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={async () => {
                  await playSound('click');
                  await triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
                  signOut();
                }}
                style={styles.inlineSignoutBtn}
                accessibilityRole="button"
                accessibilityLabel="Sign out"
              >
                <Text style={styles.inlineSignoutBtnText}>Sign out</Text>
              </Pressable>
            )}
          </Pressable>
        </View>

        {/* Appearance Section */}
        <Text style={styles.sectionHeader}>Appearance</Text>
        <View style={styles.group}>
          <View style={[styles.row, { flexDirection: 'column', alignItems: 'stretch', paddingVertical: 12 }]}>
            <Text style={styles.segmentedLabel}>Theme</Text>
            <View style={styles.segmentedControl}>
              {(['light', 'dark', 'auto'] as const).map((mode) => {
                const isActive = settings.theme === mode;
                return (
                  <Pressable
                    key={mode}
                    style={[styles.segmentOpt, isActive && styles.segmentOptActive]}
                    onPress={() => handleThemeChange(mode)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isActive }}
                    accessibilityLabel={`Set theme to ${mode}`}
                  >
                    <Text style={[styles.segmentText, isActive && styles.segmentTextActive]}>
                      {mode.toUpperCase()}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
          
          <Pressable
            style={styles.row}
            onPress={async () => {
              await playSound('click');
              await triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
              router.push('/(tabs)/shop');
            }}
            accessibilityRole="button"
            accessibilityLabel={`Patch color set, current equipped: ${equippedPalette}`}
          >
            <View style={[styles.rowIcon, { backgroundColor: 'rgba(239, 159, 39, 0.15)' }]}>
              <Ionicons name="color-palette-outline" size={14} color="#EF9F27" />
            </View>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Patch color set</Text>
              <Text style={styles.rowSub}>{equippedPalette} · 5 colors</Text>
            </View>
            <Feather name="chevron-right" size={16} color="#444" />
          </Pressable>

          {/* Colorblind Mode */}
          <View style={[styles.row, { borderBottomWidth: 0 }]}>
            <View style={[styles.rowIcon, { backgroundColor: 'rgba(83, 74, 183, 0.15)' }]}>
              <Ionicons name="eye-outline" size={14} color="#534AB7" />
            </View>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Colorblind mode</Text>
              <Text style={styles.rowSub}>Draw overlay patterns on grid patches</Text>
            </View>
            <AnimatedToggle
              value={settings.colorblindMode}
              onValueChange={() => handleToggleSetting('colorblindMode')}
              label="Colorblind mode toggle"
            />
          </View>
        </View>

        {/* Gameplay Section */}
        <Text style={styles.sectionHeader}>Gameplay</Text>
        <View style={styles.group}>
          {/* Sound effects */}
          <View style={styles.row}>
            <View style={[styles.rowIcon, { backgroundColor: 'rgba(93, 202, 165, 0.15)' }]}>
              <Ionicons name="volume-medium-outline" size={14} color="#5DCAA5" />
            </View>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Sound effects</Text>
            </View>
            <AnimatedToggle
              value={settings.sound}
              onValueChange={() => handleToggleSetting('sound')}
              label="Sound effects toggle"
            />
          </View>

          {/* Background Music */}
          <View style={styles.row}>
            <View style={[styles.rowIcon, { backgroundColor: 'rgba(93, 202, 165, 0.15)' }]}>
              <Ionicons name="musical-notes-outline" size={14} color="#5DCAA5" />
            </View>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Background music</Text>
            </View>
            <AnimatedToggle
              value={settings.music}
              onValueChange={() => handleToggleSetting('music')}
              label="Background music toggle"
            />
          </View>

          {/* Haptic feedback */}
          <View style={styles.row}>
            <View style={[styles.rowIcon, { backgroundColor: 'rgba(93, 202, 165, 0.15)' }]}>
              <Ionicons name="phone-portrait-outline" size={14} color="#5DCAA5" />
            </View>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Haptic feedback</Text>
            </View>
            <AnimatedToggle
              value={settings.haptics}
              onValueChange={() => handleToggleSetting('haptics')}
              label="Haptic feedback toggle"
            />
          </View>

          {/* Show clue legend */}
          <View style={styles.row}>
            <View style={[styles.rowIcon, { backgroundColor: 'rgba(93, 202, 165, 0.15)' }]}>
              <Ionicons name="hand-left-outline" size={14} color="#5DCAA5" />
            </View>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Show clue legend</Text>
              <Text style={styles.rowSub}>Display guides below clues</Text>
            </View>
            <AnimatedToggle
              value={settings.showClueLegend}
              onValueChange={() => handleToggleSetting('showClueLegend')}
              label="Show clue legend toggle"
            />
          </View>

          {/* Daily Puzzle Difficulty Segment control */}
          <View style={[styles.row, { flexDirection: 'column', alignItems: 'stretch', paddingVertical: 12, borderBottomWidth: 0 }]}>
            <Text style={styles.segmentedLabel}>Daily puzzle difficulty</Text>
            <View style={styles.segmentedControl}>
              {(['easy', 'medium', 'hard', 'auto'] as const).map((diff) => {
                const isActive = settings.dailyDifficulty === diff;
                return (
                  <Pressable
                    key={diff}
                    style={[styles.segmentOpt, isActive && styles.segmentOptActive]}
                    onPress={() => handleDifficultyChange(diff)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isActive }}
                    accessibilityLabel={`Set daily puzzle difficulty to ${diff}`}
                  >
                    <Text style={[styles.segmentText, isActive && styles.segmentTextActive]}>
                      {diff.charAt(0).toUpperCase() + diff.slice(1)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        {/* Notifications Section */}
        <Text style={styles.sectionHeader}>Notifications</Text>
        <View style={styles.group}>
          <View style={styles.row}>
            <View style={[styles.rowIcon, { backgroundColor: 'rgba(239, 159, 39, 0.15)' }]}>
              <Feather name="bell" size={14} color="#EF9F27" />
            </View>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Daily reminder</Text>
              <Text style={styles.rowSub}>9:00 AM</Text>
            </View>
            <AnimatedToggle
              value={settings.notifyDaily}
              onValueChange={() => handleToggleSetting('notifyDaily')}
              label="Daily reminder toggle"
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.rowIcon, { backgroundColor: 'rgba(239, 159, 39, 0.15)' }]}>
              <Feather name="bell" size={14} color="#EF9F27" />
            </View>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Streak reminder</Text>
              <Text style={styles.rowSub}>Alert before streak breaks</Text>
            </View>
            <AnimatedToggle
              value={settings.notifyStreak}
              onValueChange={() => handleToggleSetting('notifyStreak')}
              label="Streak reminder toggle"
            />
          </View>

          <View style={[styles.row, { borderBottomWidth: 0 }]}>
            <View style={[styles.rowIcon, { backgroundColor: 'rgba(239, 159, 39, 0.15)' }]}>
              <Feather name="bell" size={14} color="#EF9F27" />
            </View>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Weekly results</Text>
              <Text style={styles.rowSub}>Recap of gauntlet challenges</Text>
            </View>
            <AnimatedToggle
              value={settings.notifyWeekly}
              onValueChange={() => handleToggleSetting('notifyWeekly')}
              label="Weekly results toggle"
            />
          </View>
        </View>

        {/* Privacy Section */}
        <Text style={styles.sectionHeader}>Privacy</Text>
        <View style={styles.group}>
          <View style={styles.row}>
            <View style={[styles.rowIcon, { backgroundColor: 'rgba(127, 119, 221, 0.15)' }]}>
              <Feather name="eye" size={14} color="#7F77DD" />
            </View>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Profile visibility</Text>
              <Text style={styles.rowSub}>{settings.profileVisible ? 'Everyone' : 'Private'}</Text>
            </View>
            <AnimatedToggle
              value={settings.profileVisible}
              onValueChange={() => handleToggleSetting('profileVisible')}
              label="Profile visibility toggle"
            />
          </View>

          <View style={[styles.row, { borderBottomWidth: 0 }]}>
            <View style={[styles.rowIcon, { backgroundColor: 'rgba(127, 119, 221, 0.15)' }]}>
              <Feather name="bar-chart" size={14} color="#7F77DD" />
            </View>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Show on leaderboard</Text>
            </View>
            <AnimatedToggle
              value={settings.showOnLeaderboard}
              onValueChange={() => handleToggleSetting('showOnLeaderboard')}
              label="Show on leaderboard toggle"
            />
          </View>
        </View>

        {/* Support Section */}
        <Text style={styles.sectionHeader}>Support</Text>
        <View style={styles.group}>
          <Pressable 
            style={styles.row} 
            onPress={() => handleExternalLink('https://patches.game/howtoplay')}
            accessibilityRole="link"
            accessibilityLabel="How to play guide"
          >
            <View style={[styles.rowIcon, { backgroundColor: '#1C1C1E' }]}>
              <Feather name="help-circle" size={14} color="#888" />
            </View>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>How to play</Text>
            </View>
            <Feather name="chevron-right" size={16} color="#444" />
          </Pressable>

          <Pressable 
            style={styles.row} 
            onPress={() => handleExternalLink('mailto:support@patches.game')}
            accessibilityRole="link"
            accessibilityLabel="Send feedback via email"
          >
            <View style={[styles.rowIcon, { backgroundColor: '#1C1C1E' }]}>
              <Feather name="message-square" size={14} color="#888" />
            </View>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Send feedback</Text>
            </View>
            <Feather name="chevron-right" size={16} color="#444" />
          </Pressable>

          <Pressable 
            style={styles.row} 
            onPress={() => handleExternalLink('https://patches.game/rate')}
            accessibilityRole="link"
            accessibilityLabel="Rate Patches on app store"
          >
            <View style={[styles.rowIcon, { backgroundColor: '#1C1C1E' }]}>
              <Feather name="star" size={14} color="#888" />
            </View>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Rate Patches</Text>
            </View>
            <Feather name="chevron-right" size={16} color="#444" />
          </Pressable>

          <Pressable 
            style={[styles.row, { borderBottomWidth: 0 }]} 
            onPress={() => handleExternalLink('https://patches.game/privacy')}
            accessibilityRole="link"
            accessibilityLabel="View privacy policy"
          >
            <View style={[styles.rowIcon, { backgroundColor: '#1C1C1E' }]}>
              <Feather name="lock" size={14} color="#888" />
            </View>
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle}>Privacy policy</Text>
            </View>
            <Feather name="chevron-right" size={16} color="#444" />
          </Pressable>
        </View>

        {/* Danger Zone Section */}
        <Text style={[styles.sectionHeader, { color: '#D85A30' }]}>Danger Zone</Text>
        <View style={styles.dangerGroup}>
          {/* Reset progress */}
          <Pressable 
            style={styles.dangerRow} 
            onPress={confirmReset}
            accessibilityRole="button"
            accessibilityLabel="Reset all game progress"
          >
            <View style={[styles.rowIcon, { backgroundColor: 'rgba(216, 90, 48, 0.15)' }]}>
              <Ionicons name="refresh" size={14} color="#D85A30" />
            </View>
            <View style={styles.rowBody}>
              <Text style={styles.dangerTitle}>Reset progress</Text>
              <Text style={styles.dangerSub}>Wipe all stars and puzzle history</Text>
            </View>
            <Feather name="chevron-right" size={16} color="#D85A30" />
          </Pressable>

          {/* Delete account */}
          <Pressable 
            style={[styles.dangerRow, { borderBottomWidth: 0 }]} 
            onPress={confirmDelete}
            accessibilityRole="button"
            accessibilityLabel="Delete account permanently"
          >
            <View style={[styles.rowIcon, { backgroundColor: 'rgba(216, 90, 48, 0.15)' }]}>
              <Feather name="trash-2" size={14} color="#D85A30" />
            </View>
            <View style={styles.rowBody}>
              <Text style={styles.dangerTitle}>Delete account</Text>
              <Text style={styles.dangerSub}>Permanently delete all user profile data</Text>
            </View>
            <Feather name="chevron-right" size={16} color="#D85A30" />
          </Pressable>
        </View>

        {/* Footer */}
        <Text style={styles.versionLabel}>Patches v1.0.0 · Made with 🧩</Text>
      </ScrollView>

      {/* Beautiful Account Modal edit Overlay */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              Edit {editField === 'displayName' ? 'Display Name' : editField === 'username' ? 'Username' : 'Email'}
            </Text>
            
            <TextInput
              style={styles.modalInput}
              value={editValue}
              onChangeText={setEditValue}
              placeholder={`Enter new ${editField}`}
              placeholderTextColor="#444"
              autoFocus
              autoCapitalize={editField === 'email' ? 'none' : 'sentences'}
              accessibilityLabel={`Input for editing ${editField}`}
            />

            <View style={styles.modalButtons}>
              <Pressable
                style={[styles.modalBtn, styles.modalBtnCancel]}
                onPress={() => {
                  playSound('click');
                  triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
                  setModalVisible(false);
                }}
                accessibilityRole="button"
                accessibilityLabel="Cancel edit"
              >
                <Text style={styles.modalBtnCancelText}>Cancel</Text>
              </Pressable>

              <Pressable
                style={[styles.modalBtn, styles.modalBtnSave]}
                onPress={handleSaveModalValue}
                accessibilityRole="button"
                accessibilityLabel="Save changes"
              >
                <Text style={styles.modalBtnSaveText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

    </ScreenLayout>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D', // Fixed background matching spec
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 12,
  },
  backBtn: {
    padding: 8,
    marginLeft: -8,
  },
  title: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 20,
    color: '#F5F3EE',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  sectionHeader: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 10,
    color: '#444',
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  group: {
    marginHorizontal: 18,
    borderRadius: 14,
    backgroundColor: '#141414',
    borderWidth: 1,
    borderColor: '#1A1A1A',
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1A1A1A',
  },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rowBody: {
    flex: 1,
  },
  rowTitle: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 13,
    color: '#F5F3EE',
  },
  rowSub: {
    fontFamily: theme.fontFamily.body || 'Nunito_600SemiBold',
    fontSize: 10,
    color: '#888888',
    marginTop: 2,
  },
  inlineLinkBtn: {
    backgroundColor: '#534AB7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  inlineLinkBtnText: {
    fontSize: 10,
    color: '#EEEDFE',
    fontWeight: 'bold',
  },
  inlineSignoutBtn: {
    backgroundColor: '#1C1C1E',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  inlineSignoutBtnText: {
    fontSize: 10,
    color: '#888',
    fontWeight: 'bold',
  },
  segmentedLabel: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 13,
    color: '#F5F3EE',
    paddingHorizontal: 14,
    marginBottom: 10,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: '#0D0D0D',
    borderRadius: 12,
    padding: 4,
    marginHorizontal: 14,
    borderWidth: 1.5,
    borderColor: '#1E1E1E',
  },
  segmentOpt: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: 9,
  },
  segmentOptActive: {
    backgroundColor: '#534AB7',
  },
  segmentText: {
    fontFamily: theme.fontFamily.body || 'Nunito_600SemiBold',
    fontSize: 10,
    color: '#888888',
  },
  segmentTextActive: {
    color: '#EEEDFE',
    fontWeight: '800',
  },
  tog: {
    width: 36,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    position: 'relative',
  },
  togKnob: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#F5F3EE',
  },
  dangerGroup: {
    marginHorizontal: 18,
    borderRadius: 14,
    backgroundColor: '#1E0D08',
    borderWidth: 1,
    borderColor: '#2A1010',
    overflow: 'hidden',
  },
  dangerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(216, 90, 48, 0.15)',
  },
  dangerTitle: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 13,
    color: '#D85A30',
  },
  dangerSub: {
    fontFamily: theme.fontFamily.body || 'Nunito_600SemiBold',
    fontSize: 10,
    color: 'rgba(216, 90, 48, 0.7)',
    marginTop: 2,
  },
  versionLabel: {
    fontFamily: theme.fontFamily.body || 'Nunito_600SemiBold',
    fontSize: 10,
    color: '#2A2A2A',
    textAlign: 'center',
    paddingVertical: 24,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: width * 0.85,
    backgroundColor: '#141414',
    borderColor: '#1E1E1E',
    borderWidth: 1.5,
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
  },
  modalTitle: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 16,
    color: '#F5F3EE',
    marginBottom: 16,
  },
  modalInput: {
    width: '100%',
    height: 44,
    backgroundColor: '#0D0D0D',
    borderColor: '#1E1E1E',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    color: '#F5F3EE',
    fontFamily: theme.fontFamily.body || 'Nunito_600SemiBold',
    fontSize: 14,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  modalBtn: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBtnCancel: {
    backgroundColor: '#1C1C1E',
  },
  modalBtnCancelText: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 12,
    color: '#888',
  },
  modalBtnSave: {
    backgroundColor: '#534AB7',
  },
  modalBtnSaveText: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 12,
    color: '#EEEDFE',
  },
}));
