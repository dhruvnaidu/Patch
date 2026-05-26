import '../src/styles/theme'; // Ensure Unistyles is configured before anything else
import React from 'react';
import { View, Text, ScrollView, SafeAreaView, Dimensions, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native-unistyles';
import { Feather } from '@expo/vector-icons';
import Animated, { FadeInUp, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

import { useGameStore } from '../src/store/useGameStore';
import BouncyPressable from '../src/components/BouncyPressable';
import { playSound } from '../src/utils/soundManager';

const { width } = Dimensions.get('window');

export default function RewardsScreen() {
  const router = useRouter();
  const { currentStreak, coins, spendCoins, streakFreezes } = useGameStore();

  const breathScale = useSharedValue(1);

  React.useEffect(() => {
    breathScale.value = withRepeat(
      withSequence(
        withTiming(1.02, { duration: 1500 }),
        withTiming(1, { duration: 1500 })
      ),
      -1,
      true
    );
  }, []);

  const handlePurchaseFreeze = async () => {
    if (spendCoins(100)) {
      useGameStore.setState(s => ({ streakFreezes: s.streakFreezes + 1 }));
      await playSound('placement');
      alert('Streak Freeze purchased!');
    } else {
      await playSound('rejection');
      alert('Not enough coins!');
    }
  };

  const handlePurchaseOther = async () => {
    await playSound('rejection');
    alert('Not enough coins!');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <BouncyPressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={24} style={styles.iconStyle} />
        </BouncyPressable>
        <Text style={styles.headerTitle}>Rewards & Shop</Text>
        <View style={styles.headerRight}>
          <View style={styles.statBadge}>
            <Text style={styles.statIcon}>🔥</Text>
            <Text style={styles.statVal}>{currentStreak}</Text>
          </View>
          <View style={styles.statBadge}>
            <Text style={styles.statIcon}>🪙</Text>
            <Text style={styles.statVal}>{coins}</Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Daily Rewards Section */}
        <Animated.View entering={FadeInUp.delay(50).springify()} style={[styles.sectionCard, styles.dailyRewardsCard]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: '#8F3425' }]}>DAILY REWARDS</Text>
          </View>

          <View style={styles.daysGrid}>
            {[1, 2, 3, 4, 5, 6].map((day) => (
              <View key={day} style={styles.dayBox}>
                <Text style={styles.dayLabel}>DAY {day}</Text>
                <Text style={styles.dayIcon}>⭐</Text>
              </View>
            ))}
            <View style={[styles.dayBox, styles.dayBoxLarge]}>
              <Text style={styles.dayLabel}>DAY 7</Text>
              <Text style={styles.dayIconLarge}>🎁</Text>
              <Text style={styles.chestLabel}>BIG CHEST</Text>
            </View>
          </View>

          <View style={styles.streakProgressContainer}>
            <View style={styles.streakProgressLabels}>
              <Text style={styles.streakProgressText}>STREAK {currentStreak}</Text>
              <Text style={styles.streakProgressText}>{streakFreezes} FREEZES</Text>
            </View>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${Math.min(100, (currentStreak/7)*100)}%` }]} />
            </View>
          </View>
        </Animated.View>

        {/* Shop Section */}
        <Animated.View entering={FadeInUp.delay(100).springify()} style={[styles.sectionCard, styles.shopCard]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: '#205041' }]}>IN-GAME SHOP</Text>
          </View>

          <View style={styles.shopRow}>
            {/* Level Packs */}
            <View style={styles.shopColHalf}>
              <Text style={styles.shopSubTitle}>LEVEL PACKS</Text>
              <BouncyPressable style={styles.shopItemBlock} onPress={handlePurchaseOther}>
                <Text style={styles.shopItemIcon}>🔒</Text>
                <Text style={styles.shopItemTitle}>HARD</Text>
                <Text style={styles.shopItemPrice}>500 🪙</Text>
              </BouncyPressable>
              <BouncyPressable style={styles.shopItemBlock} onPress={handlePurchaseOther}>
                <Text style={styles.shopItemIcon}>🔒</Text>
                <Text style={styles.shopItemTitle}>EXPERT</Text>
                <Text style={styles.shopItemPrice}>1000 🪙</Text>
              </BouncyPressable>
            </View>

            {/* Themes & Boosts */}
            <View style={styles.shopColHalf}>
              <Text style={styles.shopSubTitle}>BOOSTS</Text>
              <BouncyPressable style={styles.shopItemBlockSmall} onPress={handlePurchaseFreeze}>
                <Text style={styles.shopItemIconSmall}>❄️</Text>
                <View>
                  <Text style={styles.shopItemTitleSmall}>Streak Freeze</Text>
                  <Text style={styles.shopItemPriceSmall}>100 🪙</Text>
                </View>
              </BouncyPressable>
              <BouncyPressable style={styles.shopItemBlockSmall} onPress={handlePurchaseOther}>
                <Text style={styles.shopItemIconSmall}>✨</Text>
                <View>
                  <Text style={styles.shopItemTitleSmall}>Double Stars</Text>
                  <Text style={styles.shopItemPriceSmall}>200 🪙</Text>
                </View>
              </BouncyPressable>

              <Text style={[styles.shopSubTitle, { marginTop: 16 }]}>THEMES</Text>
              <BouncyPressable style={styles.shopItemBlockSmall} onPress={handlePurchaseOther}>
                <Text style={styles.shopItemIconSmall}>🎨</Text>
                <View>
                  <Text style={styles.shopItemTitleSmall}>Ocean Blue</Text>
                  <Text style={styles.shopItemPriceSmall}>300 🪙</Text>
                </View>
              </BouncyPressable>
            </View>
          </View>
        </Animated.View>

        {/* Premium Section */}
        <Animated.View entering={FadeInUp.delay(150).springify()} style={[styles.sectionCard, styles.premiumCard]}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: '#4A3B7E' }]}>PREMIUM STORE</Text>
          </View>

          <Animated.View style={[{ transform: [{ scale: breathScale }] }]}>
            <BouncyPressable style={[styles.shopItemBlock, { backgroundColor: '#4A3B7E', borderColor: '#342958' }]} onPress={() => alert('RevenueCat integration required!')}>
              <Text style={styles.shopItemIcon}>✨</Text>
              <Text style={[styles.shopItemTitle, { color: '#FFF' }]}>PATCHES+</Text>
              <Text style={[styles.shopItemPrice, { color: '#EAE6FF' }]}>$4.99 / Month</Text>
              <Text style={{ color: '#C7B9FF', fontSize: 10, marginTop: 6, fontWeight: '700' }}>NO ADS · ∞ HINTS · ALL THEMES</Text>
            </BouncyPressable>
          </Animated.View>

          <View style={styles.shopRow}>
            <View style={styles.shopColHalf}>
              <BouncyPressable style={styles.shopItemBlock} onPress={() => alert('RevenueCat integration required!')}>
                <Text style={styles.shopItemIcon}>💡</Text>
                <Text style={styles.shopItemTitle}>10 HINTS</Text>
                <Text style={styles.shopItemPrice}>$0.99</Text>
              </BouncyPressable>
            </View>
            <View style={styles.shopColHalf}>
              <BouncyPressable style={styles.shopItemBlock} onPress={() => alert('RevenueCat integration required!')}>
                <Text style={styles.shopItemIcon}>💎</Text>
                <Text style={styles.shopItemTitle}>50 HINTS</Text>
                <Text style={styles.shopItemPrice}>$3.99</Text>
              </BouncyPressable>
            </View>
          </View>
        </Animated.View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create((theme) => ({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 10 : 20,
    paddingBottom: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: 20,
    ...theme.stitchedBorder(theme.colors.outline),
  },
  iconStyle: {
    color: theme.colors.text,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: theme.colors.text,
  },
  headerRight: {
    flexDirection: 'row',
    gap: 8,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 16,
    ...theme.stitchedBorder(theme.colors.outline),
  },
  statIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  statVal: {
    fontSize: 12,
    fontWeight: '900',
    color: theme.colors.text,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  sectionCard: {
    borderRadius: 24,
    borderWidth: 2,
    padding: 20,
    marginBottom: 20,
    ...theme.plushShadow('#ffffff', theme.colors.shadow),
  },
  dailyRewardsCard: {
    backgroundColor: '#FFE8DF',
    borderColor: '#ECAEA3',
  },
  shopCard: {
    backgroundColor: '#E2FAF1',
    borderColor: '#A8DBC9',
  },
  premiumCard: {
    backgroundColor: '#EAE6FF',
    borderColor: '#C7B9FF',
  },
  sectionHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  dayBox: {
    width: '23%',
    aspectRatio: 0.8,
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  dayBoxLarge: {
    width: '48%',
    aspectRatio: 1.7,
    backgroundColor: '#FFD700',
    borderColor: '#D4AF37',
  },
  dayLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#8F3425',
    marginBottom: 4,
  },
  dayIcon: {
    fontSize: 24,
  },
  dayIconLarge: {
    fontSize: 32,
  },
  chestLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#8F3425',
    marginTop: 4,
  },
  streakProgressContainer: {
    width: '100%',
  },
  streakProgressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  streakProgressText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#8F3425',
  },
  progressBarBg: {
    height: 12,
    backgroundColor: 'rgba(0,0,0,0.1)',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#8F3425',
    borderRadius: 6,
  },
  shopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  shopColHalf: {
    flex: 1,
  },
  shopSubTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: '#205041',
    marginBottom: 10,
  },
  shopItemBlock: {
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  shopItemIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  shopItemTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#205041',
  },
  shopItemPrice: {
    fontSize: 12,
    fontWeight: '700',
    color: '#205041',
    marginTop: 4,
  },
  shopItemBlockSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  shopItemIconSmall: {
    fontSize: 20,
    marginRight: 10,
  },
  shopItemTitleSmall: {
    fontSize: 12,
    fontWeight: '800',
    color: '#205041',
  },
  shopItemPriceSmall: {
    fontSize: 11,
    fontWeight: '700',
    color: '#205041',
  },
}));
