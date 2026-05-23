import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, Animated, Dimensions, Modal, Alert, Platform } from 'react-native';
import { useGameStore } from '../../src/store/useGameStore';
import { useTheme } from '../../src/styles/theme';
import BouncyPressable from '../../src/components/BouncyPressable';
import { playSound } from '../../src/utils/soundManager';

const { width } = Dimensions.get('window');

// Premium Custom Animated Switch Component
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
      duration: 250,
      useNativeDriver: false, // Color and layout animations
    }).start();
  }, [value]);

  const translateX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 22],
  });

  const backgroundColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['#E2E8F0', activeColor],
  });

  return (
    <BouncyPressable
      onPress={() => onValueChange(!value)}
      activeScale={0.95}
      style={styles.switchContainer}
    >
      <Animated.View style={[styles.switchTrack, { backgroundColor }]}>
        <Animated.View style={[styles.switchKnob, { transform: [{ translateX }] }]} />
      </Animated.View>
    </BouncyPressable>
  );
}

export default function SettingsScreen() {
  const { colors, isDark } = useTheme();

  const {
    currentStreak,
    addStars,
    setStreak,
    resetProgress,
    soundEnabled,
    hapticsEnabled,
    darkModeEnabled,
    cloudSyncEnabled,
    setSoundEnabled,
    setHapticsEnabled,
    setDarkModeEnabled,
    setCloudSyncEnabled,
  } = useGameStore();

  const [musicEnabled, setMusicEnabled] = useState(true);
  const [faqVisible, setFaqVisible] = useState(false);
  const [creditsVisible, setCreditsVisible] = useState(false);
  const [activeFaqTab, setActiveFaqTab] = useState<'goal' | 'draw' | 'tips' | 'scoring'>('goal');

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

  const handleToggleSync = async (val: boolean) => {
    setCloudSyncEnabled(val);
    if (val) {
      await playSound('unlock');
    }
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account ⚠️',
      'This will delete all completed levels, stars, streak, and coins. Are you sure you want to delete your local profile?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            resetProgress();
            playSound('rejection');
            alert('Profile deleted successfully.');
          }
        }
      ]
    );
  };

  // Table Row Helper for FAQ
  const TableRow = ({ col1, col2, isHeader }: { col1: string; col2: string; isHeader?: boolean }) => (
    <View style={[styles.tableRow, isHeader && styles.tableHeaderRow, { borderColor: colors.border }]}>
      <View style={styles.tableColLeft}>
        <Text style={[styles.tableLabelText, isHeader && styles.tableHeaderLabelText, { color: isHeader ? colors.primary : colors.text }]}>
          {col1}
        </Text>
      </View>
      <View style={styles.tableColRight}>
        <Text style={[styles.tableValueText, isHeader && styles.tableHeaderValueText, { color: isHeader ? colors.primary : colors.text }]}>
          {col2}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: isDark ? '#112117' : '#F0FDF4' }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* AUDIO SECTION */}
        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>AUDIO</Text>
        <View style={[styles.preferenceCard, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
          {/* Music Toggle */}
          <View style={styles.settingRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.circleIconBox, { backgroundColor: isDark ? 'rgba(74,222,128,0.1)' : 'rgba(74,222,128,0.08)' }]}>
                <Text style={styles.iconEmoji}>🎵</Text>
              </View>
              <Text style={[styles.settingLabelText, { color: colors.text }]}>Music</Text>
            </View>
            <CustomSwitch value={musicEnabled} onValueChange={setMusicEnabled} activeColor={colors.primary} />
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          {/* SFX Toggle */}
          <View style={styles.settingRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.circleIconBox, { backgroundColor: isDark ? 'rgba(74,222,128,0.1)' : 'rgba(74,222,128,0.08)' }]}>
                <Text style={styles.iconEmoji}>🔊</Text>
              </View>
              <Text style={[styles.settingLabelText, { color: colors.text }]}>Sound Effects</Text>
            </View>
            <CustomSwitch value={soundEnabled} onValueChange={handleToggleSound} activeColor={colors.primary} />
          </View>
        </View>

        {/* HAPTICS SECTION */}
        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>HAPTICS</Text>
        <View style={[styles.preferenceCard, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
          <View style={styles.settingRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.circleIconBox, { backgroundColor: isDark ? 'rgba(74,222,128,0.1)' : 'rgba(74,222,128,0.08)' }]}>
                <Text style={styles.iconEmoji}>📳</Text>
              </View>
              <Text style={[styles.settingLabelText, { color: colors.text }]}>Vibration</Text>
            </View>
            <CustomSwitch value={hapticsEnabled} onValueChange={setHapticsEnabled} activeColor={colors.primary} />
          </View>
        </View>

        {/* ACCOUNT SECTION */}
        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>ACCOUNT</Text>
        <View style={[styles.preferenceCard, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
          {/* Cloud Sync */}
          <View style={styles.settingRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.circleIconBox, { backgroundColor: isDark ? 'rgba(74,222,128,0.1)' : 'rgba(74,222,128,0.08)' }]}>
                <Text style={styles.iconEmoji}>☁️</Text>
              </View>
              <Text style={[styles.settingLabelText, { color: colors.text }]}>Cloud Sync</Text>
            </View>
            <CustomSwitch value={cloudSyncEnabled} onValueChange={handleToggleSync} activeColor={colors.primary} />
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          {/* Dark Mode */}
          <View style={styles.settingRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.circleIconBox, { backgroundColor: isDark ? 'rgba(74,222,128,0.1)' : 'rgba(74,222,128,0.08)' }]}>
                <Text style={styles.iconEmoji}>🌙</Text>
              </View>
              <Text style={[styles.settingLabelText, { color: colors.text }]}>Dark Mode</Text>
            </View>
            <CustomSwitch value={darkModeEnabled} onValueChange={handleToggleDarkMode} activeColor={colors.primary} />
          </View>
        </View>

        {/* HELP & STORY SECTION */}
        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>INFORMATION</Text>
        <View style={[styles.preferenceCard, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
          <BouncyPressable style={styles.menuRow} onPress={() => { setFaqVisible(true); playSound('unlock'); }}>
            <Text style={[styles.menuLabel, { color: colors.text }]}>❓ How to Play & Rules</Text>
            <Text style={[styles.menuChevron, { color: colors.textMuted }]}>➔</Text>
          </BouncyPressable>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <BouncyPressable style={styles.menuRow} onPress={() => { setCreditsVisible(true); playSound('unlock'); }}>
            <Text style={[styles.menuLabel, { color: colors.text }]}>📜 Story & Credits</Text>
            <Text style={[styles.menuChevron, { color: colors.textMuted }]}>➔</Text>
          </BouncyPressable>
        </View>

        {/* DEVELOPER SANDBOX */}
        <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>SANDBOX</Text>
        <View style={[styles.preferenceCard, { backgroundColor: colors.surface, borderColor: colors.outline, padding: 16 }]}>
          <Text style={[styles.devTitle, { color: colors.text }]}>🛠️ Developer Panel</Text>
          <Text style={[styles.devDesc, { color: colors.textMuted }]}>Simulate progress state and verify persistence.</Text>
          <View style={styles.devBtns}>
            <BouncyPressable style={[styles.devBtn, { backgroundColor: colors.surfaceContainer }]} onPress={() => addStars(5)}>
              <Text style={[styles.devBtnText, { color: colors.text }]}>+5 Stars</Text>
            </BouncyPressable>
            <BouncyPressable style={[styles.devBtn, { backgroundColor: colors.surfaceContainer }]} onPress={() => setStreak(currentStreak + 1)}>
              <Text style={[styles.devBtnText, { color: colors.text }]}>+1 Streak</Text>
            </BouncyPressable>
          </View>
        </View>

        {/* DELETE ACCOUNT BUTTON */}
        <View style={styles.deleteAccWrapper}>
          <BouncyPressable onPress={handleDeleteAccount}>
            <Text style={styles.deleteAccText}>Delete Profile</Text>
          </BouncyPressable>
          <Text style={[styles.versionText, { color: colors.textMuted }]}>Version 1.5.0 (Soft Geometric)</Text>
        </View>
      </ScrollView>

      {/* FAQ MODAL */}
      <Modal visible={faqVisible} animationType="slide" transparent={true} onRequestClose={() => setFaqVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>How to Play</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={[styles.modalBodyText, { color: colors.textMuted }]}>
                Patches is a logic puzzle where you stitch colorful fabric patches onto a grid to cover clues precisely.
              </Text>
              
              <TableRow col1="Goal" col2="Place patches so every cell of the grid is covered by exactly one patch." />
              <TableRow col1="Clues" col2="Each patch must cover exactly one clue." />
              <TableRow col1="Area" col2="The patch's grid cell area must match the number on the clue." />
              <TableRow col1="Shapes" col2="Clues indicate shapes: tall (vertical rectangle), wide (horizontal), square, or any." />
            </ScrollView>
            <BouncyPressable style={[styles.modalCloseBtn, { backgroundColor: colors.primary }]} onPress={() => setFaqVisible(false)}>
              <Text style={styles.modalCloseBtnText}>Done</Text>
            </BouncyPressable>
          </View>
        </View>
      </Modal>

      {/* CREDITS MODAL */}
      <Modal visible={creditsVisible} animationType="slide" transparent={true} onRequestClose={() => setCreditsVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Story & Credits</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={[styles.modalBodyText, { color: colors.text }]}>
                📖 The Story of Patches{'\n\n'}
                Once upon a time in a cozy linen shop, scrap fabrics came alive to stitch together puzzles of geometric harmony.
              </Text>
              <Text style={[styles.modalBodyText, { color: colors.textMuted, marginTop: 12 }]}>
                Design & Engineering: Antigravity AI{'\n'}
                Visual System: Stitch Mockups{'\n'}
                Engine: React Native & Zustand
              </Text>
            </ScrollView>
            <BouncyPressable style={[styles.modalCloseBtn, { backgroundColor: colors.primary }]} onPress={() => setCreditsVisible(false)}>
              <Text style={styles.modalCloseBtnText}>Close</Text>
            </BouncyPressable>
          </View>
        </View>
      </Modal>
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  scrollContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 110,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginTop: 18,
    marginBottom: 8,
    marginLeft: 6,
  },
  preferenceCard: {
    borderRadius: 24,
    borderWidth: 1.5,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    height: 72,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  circleIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconEmoji: {
    fontSize: 18,
  },
  settingLabelText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    width: '100%',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    height: 64,
  },
  menuLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  menuChevron: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  devTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  devDesc: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
    marginBottom: 14,
  },
  devBtns: {
    flexDirection: 'row',
    gap: 12,
  },
  devBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  devBtnText: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  deleteAccWrapper: {
    alignItems: 'center',
    marginTop: 28,
    marginBottom: 20,
    gap: 10,
  },
  deleteAccText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: 'bold',
  },
  versionText: {
    fontSize: 12,
    fontWeight: '600',
  },
  // Switch styling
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
        shadowOpacity: 0.15,
        shadowRadius: 3,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  // Modal styling
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    width: '100%',
    maxHeight: '80%',
    borderRadius: 30,
    padding: 24,
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalBodyText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  modalCloseBtn: {
    paddingVertical: 14,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  modalCloseBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingVertical: 12,
  },
  tableHeaderRow: {
    borderBottomWidth: 2,
    marginTop: 12,
  },
  tableColLeft: {
    flex: 1,
    paddingRight: 8,
  },
  tableColRight: {
    flex: 2,
  },
  tableLabelText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  tableHeaderLabelText: {
    fontSize: 14,
    fontWeight: '900',
  },
  tableValueText: {
    fontSize: 13,
    fontWeight: '600',
  },
  tableHeaderValueText: {
    fontSize: 14,
    fontWeight: '900',
  },
});
