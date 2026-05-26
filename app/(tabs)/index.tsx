import React from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../../src/store/useGameStore';
import { playSound } from '../../src/utils/soundManager';
import ScreenLayout from '../../src/components/ScreenLayout';
import BouncyPressable from '../../src/components/BouncyPressable';

export default function Home() {
  const router = useRouter();
  const { theme } = useUnistyles();
  const { currentStreak } = useGameStore();

  const handlePlayToday = async () => {
    await playSound('click');
    router.push('/active-puzzle');
  };

  const navigateTo = async (path: string) => {
    await playSound('click');
    router.push(path as any);
  };

  return (
    <ScreenLayout hasTabBar>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.headerRow}>
          <Text style={styles.logo}>patch<Text style={styles.logoDot}>.</Text></Text>
          <Pressable onPress={() => navigateTo('/(tabs)/profile')} style={styles.avatarBtn}>
            <Feather name="user" size={14} color={theme.colors.textMuted} />
          </Pressable>
        </View>

        {/* Streak Row */}
        <View style={styles.streakRow}>
          <View style={styles.streakChip}>
            <Ionicons name="flame" size={16} color={theme.colors.tertiary} />
            <Text style={styles.streakNum}>{currentStreak}</Text>
            <Text style={styles.streakText}>day streak</Text>
            <View style={styles.streakSep} />
            <View style={styles.freezeBadge}>
              <Ionicons name="snow-outline" size={12} color={theme.colors.primary} />
              <Text style={styles.freezeText}>1 freeze</Text>
            </View>
          </View>
        </View>

        {/* Daily Card */}
        <View style={styles.dailyCard}>
          <View style={styles.dailyTop}>
            <Text style={styles.dailyLabel}>Today · Sunday</Text>
            <View style={styles.dailyBadge}>
              <Text style={styles.dailyBadgeText}>Medium</Text>
            </View>
          </View>
          
          <View style={styles.miniGrid}>
            {[
              0, 0, 1, 1, 1,
              0, 2, 2, 2, 3,
              4, 2, 2, 3, 3,
              4, 4, 0, 0, 0,
              4, 4, 0, 0, 0
            ].map((colorIndex, i) => (
              <View 
                key={i} 
                style={[
                  styles.miniCell, 
                  { backgroundColor: theme.patchColors[colorIndex % theme.patchColors.length] }
                ]} 
              />
            ))}
          </View>
          
          <Pressable style={styles.playBtn} onPress={handlePlayToday}>
            <Text style={styles.playBtnText}>Play today's puzzle</Text>
          </Pressable>
        </View>

        {/* Modes Section */}
        <View style={styles.modesHeader}>
          <Text style={styles.modesTitle}>Modes</Text>
          <Text style={styles.modesSeeAll}>see all</Text>
        </View>

        <View style={styles.tilesGrid}>
          <BouncyPressable style={styles.tile} onPress={() => navigateTo('/(tabs)/levels')}>
            <Feather name="grid" size={20} color={theme.colors.textMuted} style={styles.tileIcon} />
            <Text style={styles.tileTitle}>Levels</Text>
            <Text style={styles.tileSub}>Level 16 · Beginner</Text>
          </BouncyPressable>
          
          <BouncyPressable style={[styles.tile, styles.tileWeekly]} onPress={() => navigateTo('/(tabs)/challenges')}>
            <Ionicons name="trophy-outline" size={20} color={theme.colors.secondary} style={styles.tileIcon} />
            <Text style={styles.tileTitle}>Weekly</Text>
            <Text style={[styles.tileSub, { color: theme.colors.primary }]}>5 days left</Text>
          </BouncyPressable>
        </View>

      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingBottom: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 14,
  },
  logo: {
    fontSize: 22,
    fontWeight: '500',
    color: theme.colors.text,
    letterSpacing: -1,
    fontFamily: theme.fontFamily.display,
  },
  logoDot: {
    color: theme.colors.secondary,
  },
  avatarBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakRow: {
    paddingHorizontal: 18,
    paddingTop: 12,
  },
  streakChip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surfaceContainer,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
    gap: 5,
  },
  streakNum: {
    fontSize: 15,
    fontWeight: '500',
    color: theme.colors.text,
  },
  streakText: {
    fontSize: 10,
    color: theme.colors.textMuted,
  },
  streakSep: {
    width: 1,
    height: 12,
    backgroundColor: theme.colors.border,
    marginHorizontal: 4,
  },
  freezeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  freezeText: {
    fontSize: 10,
    color: theme.colors.primary,
  },
  dailyCard: {
    marginHorizontal: 18,
    marginTop: 12,
    backgroundColor: theme.colors.surface,
    borderRadius: 18,
    paddingTop: 13,
    paddingHorizontal: 13,
    paddingBottom: 10,
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  dailyTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  dailyLabel: {
    fontSize: 11,
    color: theme.colors.textMuted,
  },
  dailyBadge: {
    backgroundColor: theme.colors.mint,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 20,
  },
  dailyBadgeText: {
    fontSize: 10,
    color: theme.colors.mintDark,
  },
  miniGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 3,
    marginBottom: 10,
  },
  miniCell: {
    width: '18%', 
    aspectRatio: 1,
    height: 'auto',
    borderRadius: 4,
  },
  playBtn: {
    width: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: 12,
    padding: 9,
    alignItems: 'center',
  },
  playBtnText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#EEEDFE',
  },
  modesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 8,
  },
  modesTitle: {
    fontSize: 13,
    fontWeight: '500',
    color: theme.colors.text,
  },
  modesSeeAll: {
    fontSize: 11,
    color: theme.colors.primary,
  },
  tilesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 18,
    gap: 7,
  },
  tile: {
    flex: 1,
    minWidth: 140,
    backgroundColor: theme.colors.surface,
    borderRadius: 14,
    paddingTop: 12,
    paddingHorizontal: 12,
    paddingBottom: 10,
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  tileWeekly: {
    borderColor: theme.colors.lavender,
  },
  tileIcon: {
    marginBottom: 6,
  },
  tileTitle: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.text,
  },
  tileSub: {
    fontSize: 10,
    color: theme.colors.textMuted,
    marginTop: 1,
  },
}));
