import React, { useRef, useEffect } from 'react';
import { StyleSheet, Text, View, Animated, Platform, Alert, Dimensions, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useGameStore } from '../../src/store/useGameStore';
import { useTheme } from '../../src/styles/theme';
import BouncyPressable from '../../src/components/BouncyPressable';
import { playSound } from '../../src/utils/soundManager';

const { width } = Dimensions.get('window');

export default function RedesignedMainMenu() {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const {
    currentStreak,
    addStars,
    addCoins,
  } = useGameStore();

  // Animations
  const logoScale = useRef(new Animated.Value(0.95)).current;
  const playPulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Logo entrance animation
    Animated.spring(logoScale, {
      toValue: 1,
      friction: 4,
      tension: 40,
      useNativeDriver: true,
    }).start();

    // Play button pulse loop animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(playPulse, { toValue: 1.05, duration: 1000, useNativeDriver: true }),
        Animated.timing(playPulse, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const handlePlay = async () => {
    await playSound('unlock');
    router.push('/(tabs)/levels');
  };

  const handleGoToShop = async () => {
    await playSound('unlock');
    router.push('/(tabs)/shop');
  };

  const handleGoToRewards = async () => {
    await playSound('unlock');
    // Navigate to the weekly challenge/standings tab as rewards
    router.push('/(tabs)/weekly');
  };

  const handleBuyDeal = async () => {
    await playSound('unlock');
    Alert.alert(
      'Daily Deal! 🎁',
      'Unlock all Level Packs, get 500 bonus coins, and 1 streak freeze for only $4.99!',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Buy Deal',
          onPress: () => {
            addStars(200);
            addCoins(500);
            Alert.alert('🎉 Purchase Successful!', 'All packs unlocked! 200 Stars and 500 Coins added to your account.');
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Top Daily Streak Floating Badge */}
      <View style={styles.streakBadgeWrapper}>
        <View 
          style={[
            styles.streakBadgeCard, 
            { 
              backgroundColor: colors.surface, 
              borderColor: colors.outline,
            }
          ]}
        >
          <View style={styles.streakBadgeEmojiCircle}>
            <Text style={styles.streakBadgeEmojiText}>🔥</Text>
          </View>
          <View style={styles.streakBadgeTextContainer}>
            <Text style={[styles.streakBadgeLabel, { color: colors.textMuted }]}>DAILY STREAK</Text>
            <Text style={[styles.streakBadgeVal, { color: colors.text }]}>{currentStreak} Days</Text>
          </View>
        </View>
      </View>

      {/* Centered Logo & Branding */}
      <Animated.View style={[styles.logoWrapper, { transform: [{ scale: logoScale }] }]}>
        <View style={styles.overlappingLogoContainer}>
          {/* Green Circle */}
          <View style={[styles.logoCircle, { backgroundColor: colors.primary }]} />
          {/* Blue rotated shape */}
          <View style={[styles.logoSquare, { backgroundColor: colors.secondary }]} />
          {/* Pink Pill with solid white eyes */}
          <View style={[styles.logoPill, { backgroundColor: colors.tertiary }]}>
            <View style={styles.eyeCircle} />
            <View style={styles.eyeCircle} />
          </View>
        </View>

        <Text style={[styles.title, { color: colors.text }]}>Patches</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Stitch the shapes.{"\n"}Solve the puzzle.
        </Text>
      </Animated.View>

      {/* Button controls wrapper */}
      <View style={styles.controlsWrapper}>
        
        {/* Play Now capsule CTA */}
        <Animated.View style={[styles.playBtnWrapper, { transform: [{ scale: playPulse }] }]}>
          <BouncyPressable
            onPress={handlePlay}
            style={[styles.playBtn, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.playBtnText}>▷  Play Now</Text>
          </BouncyPressable>
        </Animated.View>

        {/* Shop and Rewards secondary buttons row */}
        <View style={styles.secondaryBtnRow}>
          <BouncyPressable
            style={[styles.outlineBtn, { backgroundColor: colors.surface, borderColor: colors.primary }]}
            onPress={handleGoToShop}
          >
            <Text style={[styles.outlineBtnText, { color: colors.primary }]}>🛒 Shop</Text>
          </BouncyPressable>

          <BouncyPressable
            style={[styles.outlineBtn, { backgroundColor: colors.surface, borderColor: colors.primary }]}
            onPress={handleGoToRewards}
          >
            <Text style={[styles.outlineBtnText, { color: colors.primary }]}>🏆 Rewards</Text>
          </BouncyPressable>
        </View>

      </View>

      {/* Bottom Daily Deal Card */}
      <View style={styles.dealContainer}>
        <BouncyPressable
          style={[styles.dealCard, { backgroundColor: colors.surface, borderColor: colors.outline }]}
          onPress={handleBuyDeal}
        >
          <View style={styles.dealLeft}>
            <View style={[styles.dealIconBox, { borderColor: colors.secondary }]}>
              <Text style={styles.dealIconText}>🎁</Text>
            </View>
            <View style={styles.dealTextContainer}>
              <Text style={[styles.dealLabelText, { color: colors.secondary }]}>DAILY DEAL</Text>
              <Text style={[styles.dealTitleText, { color: colors.text }]}>Unlock All Packs</Text>
            </View>
          </View>
          <View style={[styles.dealPriceBtn, { backgroundColor: colors.secondary }]}>
            <Text style={styles.dealPriceText}>$4.99</Text>
          </View>
        </BouncyPressable>
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 50 : 36,
    paddingBottom: 110, // Keep space for the floating bottom tab bar
  },
  streakBadgeWrapper: {
    width: '100%',
    alignItems: 'center',
    marginTop: 10,
    zIndex: 20,
  },
  streakBadgeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 24,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 20,
    gap: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  streakBadgeEmojiCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFE6E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakBadgeEmojiText: {
    fontSize: 18,
  },
  streakBadgeTextContainer: {
    justifyContent: 'center',
  },
  streakBadgeLabel: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  streakBadgeVal: {
    fontSize: 16,
    fontWeight: '900',
    marginTop: 1,
  },
  logoWrapper: {
    alignItems: 'center',
    marginTop: -20,
  },
  overlappingLogoContainer: {
    width: 180,
    height: 180,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    opacity: 0.8,
    position: 'absolute',
    transform: [{ translateX: -24 }, { translateY: 24 }],
  },
  logoSquare: {
    width: 110,
    height: 110,
    borderRadius: 28,
    opacity: 0.85,
    position: 'absolute',
    transform: [{ translateX: 28 }, { translateY: -12 }, { rotate: '15deg' }],
  },
  logoPill: {
    width: 140,
    height: 76,
    borderRadius: 38,
    opacity: 0.95,
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    transform: [{ rotate: '-10deg' }],
    zIndex: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.12,
        shadowRadius: 6,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  eyeCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#ffffff',
  },
  title: {
    fontSize: 40,
    fontWeight: '900',
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 22,
  },
  controlsWrapper: {
    width: '100%',
    alignItems: 'center',
    gap: 16,
    marginVertical: 20,
  },
  playBtnWrapper: {
    width: '100%',
    maxWidth: 280,
  },
  playBtn: {
    width: '100%',
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#4ADE80',
        shadowOffset: { width: 0, height: 6 },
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
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  secondaryBtnRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
    maxWidth: 280,
    justifyContent: 'center',
  },
  outlineBtn: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.03,
        shadowRadius: 3,
      },
      android: {
        elevation: 1.5,
      },
    }),
  },
  outlineBtnText: {
    fontSize: 14,
    fontWeight: '800',
  },
  dealContainer: {
    width: '100%',
    maxWidth: 340,
    marginBottom: 10,
  },
  dealCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 24,
    borderWidth: 1,
    padding: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
      },
      android: {
        elevation: 2.5,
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
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dealIconText: {
    fontSize: 20,
  },
  dealTextContainer: {
    justifyContent: 'center',
  },
  dealLabelText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  dealTitleText: {
    fontSize: 14,
    fontWeight: '900',
    marginTop: 1,
  },
  dealPriceBtn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dealPriceText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '900',
  },
});
