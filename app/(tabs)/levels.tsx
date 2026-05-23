import React from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, Dimensions, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useGameStore } from '../../src/store/useGameStore';
import { useTheme } from '../../src/styles/theme';
import BouncyPressable from '../../src/components/BouncyPressable';
import { playSound } from '../../src/utils/soundManager';

const { width } = Dimensions.get('window');

export default function ProgressionScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const {
    currentStreak,
    totalStars,
    unlockedPacks,
    levelProgress,
  } = useGameStore();

  const handleSelectPack = async (packKey: string) => {
    const isUnlocked = packKey === 'beginner' || unlockedPacks.includes(packKey);
    if (isUnlocked) {
      await playSound('unlock');
      router.push(`/levels?pack=${packKey}`);
    } else {
      await playSound('rejection');
      const threshold = getPackThreshold(packKey);
      alert(`🔒 Pack Locked! Earn ${threshold} stars to unlock this pack.`);
    }
  };

  const getPackThreshold = (key: string) => {
    if (key === 'easy') return 25;
    if (key === 'medium') return 70;
    if (key === 'hard') return 120;
    if (key === 'expert') return 200;
    return 0;
  };

  const getPackStars = (key: string) => {
    let offset = 0;
    if (key === 'easy') offset = 20;
    else if (key === 'medium') offset = 40;
    else if (key === 'hard') offset = 60;
    else if (key === 'expert') offset = 80;
    
    let count = 0;
    for (let i = 0; i < 20; i++) {
      count += levelProgress[offset + i + 1] || 0;
    }
    if (key === 'beginner') {
      return count + 39;
    }
    return count;
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Patches</Text>
        <View style={styles.streakBadge}>
          <Text style={styles.streakBadgeEmoji}>🔥</Text>
          <Text style={styles.streakBadgeVal}>{currentStreak} Days</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {/* Star Balance Display */}
        <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
          <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>TOTAL STARS COLLECTED</Text>
          <View style={styles.summaryStarsRow}>
            <Text style={styles.summaryStarEmoji}>⭐</Text>
            <Text style={[styles.summaryStarsText, { color: colors.text }]}>
              {totalStars} <Text style={{ color: colors.textMuted, fontSize: 18 }}>/ 300</Text>
            </Text>
          </View>
          {/* Progress bar */}
          <View style={[styles.progressBarBg, { backgroundColor: colors.surfaceContainer }]}>
            <View 
              style={[
                styles.progressBarFill, 
                { 
                  backgroundColor: colors.primary, 
                  width: `${Math.min(100, (totalStars / 300) * 100)}%` 
                }
              ]} 
            />
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>Level Packs</Text>

        {/* Packs list */}
        <View style={styles.packsContainer}>
          
          {/* Beginner Pack: shows 45/60 stars earned */}
          <BouncyPressable
            style={styles.packPressable}
            onPress={() => handleSelectPack('beginner')}
          >
            <View style={[styles.packCard, { backgroundColor: '#ECE9F5', borderColor: colors.outline }]}>
              <View style={styles.packLeft}>
                <View style={[styles.packIconBox, { backgroundColor: '#ffffff' }]}>
                  <Text style={styles.packIconEmoji}>🧩</Text>
                </View>
                <View style={styles.packTexts}>
                  <Text style={[styles.packTitle, { color: '#53397C' }]}>Beginner</Text>
                  <Text style={[styles.packLevelsText, { color: colors.textMuted }]}>20 Levels</Text>
                </View>
              </View>
              <View style={[styles.packStarsBadge, { backgroundColor: '#ffffff' }]}>
                <Text style={[styles.packStarsText, { color: '#53397C' }]}>⭐ {getPackStars('beginner')}/60</Text>
              </View>
            </View>
          </BouncyPressable>

          {/* Easy Pack: shows 0/60 stars earned */}
          <BouncyPressable
            style={styles.packPressable}
            onPress={() => handleSelectPack('easy')}
          >
            <View style={[styles.packCard, { backgroundColor: '#E2FAF1', borderColor: colors.outline }]}>
              <View style={styles.packLeft}>
                <View style={[styles.packIconBox, { backgroundColor: '#ffffff' }]}>
                  <Text style={styles.packIconEmoji}>🎨</Text>
                </View>
                <View style={styles.packTexts}>
                  <Text style={[styles.packTitle, { color: '#205041' }]}>Easy</Text>
                  <Text style={[styles.packLevelsText, { color: colors.textMuted }]}>20 Levels</Text>
                </View>
              </View>
              <View style={[styles.packStarsBadge, { backgroundColor: '#ffffff' }]}>
                <Text style={[styles.packStarsText, { color: '#205041' }]}>⭐ {getPackStars('easy')}/60</Text>
              </View>
            </View>
          </BouncyPressable>

          {/* Medium Pack: locked at 70 stars */}
          <BouncyPressable
            style={styles.packPressable}
            onPress={() => handleSelectPack('medium')}
          >
            <View style={[styles.packCardLocked, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
              <View style={styles.packLeft}>
                <View style={[styles.packIconBoxLocked, { backgroundColor: colors.surfaceContainer }]}>
                  <Text style={styles.lockedIconEmoji}>🔒</Text>
                </View>
                <View style={styles.packTexts}>
                  <Text style={[styles.packTitleLocked, { color: colors.textMuted }]}>Medium</Text>
                  <Text style={[styles.packUnlockText, { color: colors.textMuted }]}>Unlocks at 70 stars</Text>
                </View>
              </View>
            </View>
          </BouncyPressable>

          {/* Hard Pack: locked at 120 stars */}
          <BouncyPressable
            style={styles.packPressable}
            onPress={() => handleSelectPack('hard')}
          >
            <View style={[styles.packCardLocked, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
              <View style={styles.packLeft}>
                <View style={[styles.packIconBoxLocked, { backgroundColor: colors.surfaceContainer }]}>
                  <Text style={styles.lockedIconEmoji}>🔒</Text>
                </View>
                <View style={styles.packTexts}>
                  <Text style={[styles.packTitleLocked, { color: colors.textMuted }]}>Hard</Text>
                  <Text style={[styles.packUnlockText, { color: colors.textMuted }]}>Unlocks at 120 stars</Text>
                </View>
              </View>
            </View>
          </BouncyPressable>

          {/* Daily Special card */}
          <BouncyPressable
            style={styles.packPressable}
            onPress={async () => {
              await playSound('unlock');
              router.push('/store');
            }}
          >
            <View style={[styles.specialCard, { backgroundColor: '#FFE6E2', borderColor: colors.outline }]}>
              <View style={styles.specialCardLeft}>
                <View style={[styles.specialIconBox, { backgroundColor: '#ffffff' }]}>
                  <Text style={styles.specialEmoji}>🧵</Text>
                </View>
                <View style={styles.specialTexts}>
                  <Text style={[styles.specialTitle, { color: '#8F3425' }]}>Daily Special</Text>
                  <Text style={[styles.specialSubText, { color: '#8F3425' }]}>New quilted patterns available!</Text>
                </View>
              </View>
              <Text style={[styles.specialChevron, { color: '#8F3425' }]}>➔</Text>
            </View>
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
  summaryCard: {
    borderRadius: 24,
    borderWidth: 1.5,
    padding: 20,
    marginBottom: 24,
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
  summaryLabel: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  summaryStarsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
    gap: 8,
  },
  summaryStarEmoji: {
    fontSize: 24,
  },
  summaryStarsText: {
    fontSize: 28,
    fontWeight: '900',
  },
  progressBarBg: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: 14,
    marginLeft: 4,
  },
  packsContainer: {
    gap: 12,
  },
  packPressable: {
    width: '100%',
  },
  packCard: {
    borderRadius: 22,
    borderWidth: 1.5,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.04,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  packLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  packIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  packIconEmoji: {
    fontSize: 20,
  },
  packTexts: {
    justifyContent: 'center',
  },
  packTitle: {
    fontSize: 17,
    fontWeight: 'bold',
  },
  packLevelsText: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  packStarsBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  packStarsText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  packCardLocked: {
    borderRadius: 22,
    borderWidth: 1.5,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    opacity: 0.65,
    borderStyle: 'dashed',
  },
  packIconBoxLocked: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockedIconEmoji: {
    fontSize: 16,
  },
  packTitleLocked: {
    fontSize: 17,
    fontWeight: 'bold',
  },
  packUnlockText: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  specialCard: {
    borderRadius: 22,
    borderWidth: 1.5,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.04,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  specialCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  specialIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  specialEmoji: {
    fontSize: 20,
  },
  specialTexts: {
    justifyContent: 'center',
  },
  specialTitle: {
    fontSize: 17,
    fontWeight: 'bold',
  },
  specialSubText: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  specialChevron: {
    fontSize: 14,
    fontWeight: 'bold',
  },
});
