import React, { useRef, useEffect } from 'react';
import { StyleSheet, Text, View, Dimensions, Animated, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useGameStore } from '../../src/store/useGameStore';
import { useTheme } from '../../src/styles/theme';
import BouncyPressable from '../../src/components/BouncyPressable';
import { playSound } from '../../src/utils/soundManager';

const { width } = Dimensions.get('window');

export default function HomeMenuScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  
  const {
    currentStreak,
    totalStars,
    addStars,
  } = useGameStore();

  // Animation values
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const logoSlide = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    // Pulse animation for Play Now button
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 1200, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
      ])
    ).start();

    // Entrance animation
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(logoSlide, { toValue: 0, duration: 700, useNativeDriver: true }),
    ]).start();
  }, []);

  const handlePlayNow = async () => {
    await playSound('unlock');
    router.push('/levels');
  };

  const handleShop = async () => {
    await playSound('rejection');
    alert('Shop coming soon! Use your coins to purchase palette themes on the Rewards tab.');
  };

  const handleRewards = async () => {
    await playSound('unlock');
    router.push('/rewards');
  };

  const handleBuyDeal = async () => {
    await playSound('unlock');
    // Grants stars to unlock all packs
    addStars(200);
    alert('🎉 Special Deal Activated! 200 Stars added! All level packs unlocked!');
  };

  return (
    <Animated.View style={[
      styles.container,
      {
        backgroundColor: isDark ? '#112117' : '#F0FDF4',
        opacity: fadeAnim
      }
    ]}>
      {/* ── Top floating header stats ── */}
      <View style={styles.topStatsRow}>
        <View style={[styles.statPill, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
          <Text style={styles.statEmoji}>🔥</Text>
          <View>
            <Text style={styles.statPillSub}>STREAK</Text>
            <Text style={[styles.statPillVal, { color: colors.text }]}>{currentStreak} Days</Text>
          </View>
        </View>

        <View style={[styles.statPill, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
          <Text style={styles.statEmoji}>⭐</Text>
          <View>
            <Text style={styles.statPillSub}>STARS</Text>
            <Text style={[styles.statPillVal, { color: colors.text }]}>{totalStars}</Text>
          </View>
        </View>
      </View>

      {/* ── Central Overlapping Geometrical Logo ── */}
      <Animated.View style={[
        styles.logoWrapper,
        {
          transform: [{ translateY: logoSlide }]
        }
      ]}>
        <View style={styles.overlappingLogoContainer}>
          {/* Base shape: Mint green circle (translated/offset) */}
          <View style={[styles.baseCircle, { backgroundColor: colors.primary }]} />
          
          {/* Middle shape: Blue rounded square (rotated) */}
          <View style={[styles.middleSquare, { backgroundColor: colors.secondary }]} />
          
          {/* Top shape: Pink pill (rotated opposite) with eyes detail */}
          <View style={[styles.topPill, { backgroundColor: colors.tertiary }]}>
            {/* Eye Left */}
            <View style={styles.eyeBg}>
              <View style={styles.pupil} />
            </View>
            {/* Eye Right */}
            <View style={styles.eyeBg}>
              <View style={styles.pupil} />
            </View>
          </View>
        </View>

        <Text style={[styles.titleText, { color: colors.text }]}>Patches</Text>
        <Text style={[styles.subtitleText, { color: colors.textMuted }]}>
          Stitch the shapes.{'\n'}Solve the puzzle.
        </Text>
      </Animated.View>

      {/* ── Primary Play Now CTA ── */}
      <Animated.View style={[
        styles.playButtonWrapper,
        {
          transform: [{ scale: pulseAnim }]
        }
      ]}>
        <BouncyPressable
          onPress={handlePlayNow}
          style={[styles.playButton, { backgroundColor: colors.primary }]}
        >
          <Text style={styles.playButtonText}>▶  Play Now</Text>
        </BouncyPressable>
      </Animated.View>

      {/* ── Secondary Shop & Rewards buttons ── */}
      <View style={styles.secondaryButtonsRow}>
        <BouncyPressable
          onPress={handleShop}
          style={[styles.secButton, { backgroundColor: colors.surface, borderColor: colors.outline }]}
        >
          <Text style={styles.secButtonEmoji}>🛒</Text>
          <Text style={[styles.secButtonText, { color: colors.text }]}>Shop</Text>
        </BouncyPressable>

        <BouncyPressable
          onPress={handleRewards}
          style={[styles.secButton, { backgroundColor: colors.surface, borderColor: colors.outline }]}
        >
          <Text style={styles.secButtonEmoji}>🎁</Text>
          <Text style={[styles.secButtonText, { color: colors.text }]}>Rewards</Text>
        </BouncyPressable>
      </View>

      {/* ── Daily Deal floating card at the bottom ── */}
      <View style={[styles.dealCard, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
        <View style={styles.dealLeft}>
          <View style={[styles.dealIconBox, { backgroundColor: 'rgba(96, 165, 250, 0.12)' }]}>
            <Text style={styles.dealIcon}>📦</Text>
          </View>
          <View style={styles.dealTextCol}>
            <Text style={styles.dealBadge}>DAILY DEAL</Text>
            <Text style={[styles.dealTitle, { color: colors.text }]}>Unlock All Packs</Text>
          </View>
        </View>

        <BouncyPressable
          onPress={handleBuyDeal}
          style={[styles.dealBuyBtn, { backgroundColor: colors.secondary }]}
        >
          <Text style={styles.dealBuyBtnText}>$4.99</Text>
        </BouncyPressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 64 : 48,
    paddingBottom: 110,
  },
  topStatsRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    gap: 16,
  },
  statPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1.5,
    paddingVertical: 10,
    paddingHorizontal: 16,
    gap: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#4ADE80',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 6,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  statEmoji: {
    fontSize: 22,
  },
  statPillSub: {
    fontSize: 9,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 1.2,
  },
  statPillVal: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 2,
  },
  logoWrapper: {
    alignItems: 'center',
    marginTop: 24,
  },
  overlappingLogoContainer: {
    width: 180,
    height: 180,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  baseCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    opacity: 0.8,
    position: 'absolute',
    transform: [{ translateX: -20 }, { translateY: 20 }],
  },
  middleSquare: {
    width: 110,
    height: 110,
    borderRadius: 30,
    opacity: 0.9,
    position: 'absolute',
    transform: [{ translateX: 24 }, { translateY: -12 }, { rotate: '12deg' }],
  },
  topPill: {
    width: 140,
    height: 76,
    borderRadius: 38,
    opacity: 0.95,
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    transform: [{ rotate: '-12deg' }],
    zIndex: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  eyeBg: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pupil: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#0F172A',
  },
  titleText: {
    fontSize: 40,
    fontWeight: '900',
    letterSpacing: -0.5,
    textAlign: 'center',
    marginTop: 10,
  },
  subtitleText: {
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 6,
  },
  playButtonWrapper: {
    width: '100%',
    alignItems: 'center',
    marginVertical: 16,
  },
  playButton: {
    width: '100%',
    maxWidth: 280,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#4ADE80',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.22,
        shadowRadius: 10,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  playButtonText: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  secondaryButtonsRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 16,
  },
  secButton: {
    flex: 1,
    maxWidth: 140,
    height: 50,
    borderRadius: 25,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  secButtonEmoji: {
    fontSize: 18,
  },
  secButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  dealCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 14,
    ...Platform.select({
      ios: {
        shadowColor: '#60A5FA',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  dealLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dealIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dealIcon: {
    fontSize: 22,
  },
  dealTextCol: {
    justifyContent: 'center',
  },
  dealBadge: {
    fontSize: 9,
    fontWeight: '900',
    color: '#60A5FA',
    letterSpacing: 1.2,
  },
  dealTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 2,
  },
  dealBuyBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  dealBuyBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '900',
  },
});
