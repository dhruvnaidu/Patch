import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, Alert, Dimensions } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { Feather, Ionicons, FontAwesome } from '@expo/vector-icons';
import { useGameStore } from '../../src/store/useGameStore';
import ScreenLayout from '../../src/components/ScreenLayout';
import BouncyPressable from '../../src/components/BouncyPressable';
import { playSound } from '../../src/utils/soundManager';
import { triggerHaptic, triggerNotificationHaptic } from '../../src/utils/haptics';
import { purchaseProductById } from '../../src/utils/purchases';
import * as Haptics from 'expo-haptics';
import {
  THEME_FOREST,
  THEME_TERRA,
  THEME_MIDNIGHT,
  THEME_CHERRY,
  BUNDLE_STARTER_PACK,
  BUNDLE_GRANDMASTER_CACHE
} from '../../src/config/products';

const { width } = Dimensions.get('window');

// Helper to split array into pairs
const chunkArray = <T,>(arr: T[], size: number): T[][] => {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
};

export default function ShopScreen() {
  const { theme } = useUnistyles();
  const {
    coins,
    hintPack,
    streakFreezes,
    purchasedPalettes,
    equippedPalette,
    spendCoins,
    addHints,
    addCoins,
    addStreakFreeze,
    equipPalette
  } = useGameStore();

  const [activeTab, setActiveTab] = useState<'Power-ups' | 'Themes' | 'Bundles'>('Power-ups');

  // Insufficient coins handler (redirect to Bundles)
  const handleInsufficientCoins = () => {
    playSound('rejection');
    triggerNotificationHaptic(Haptics.NotificationFeedbackType.Warning);
    Alert.alert(
      'Not Enough Coins',
      'You need more coins to make this purchase. Would you like to get a coin bundle?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Get Coins',
          onPress: () => {
            triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);
            setActiveTab('Bundles');
          }
        }
      ]
    );
  };

  // Buy hints with coins
  const handleBuyHints = async (amount: number, cost: number) => {
    await playSound('click');
    await triggerHaptic(Haptics.ImpactFeedbackStyle.Light);

    if (coins >= cost) {
      const success = spendCoins(cost);
      if (success) {
        addHints(amount);
        await playSound('unlock');
        await triggerNotificationHaptic(Haptics.NotificationFeedbackType.Success);
        Alert.alert('Purchase Successful!', `You bought ${amount} hints.`);
      }
    } else {
      handleInsufficientCoins();
    }
  };

  // Buy streak freeze with coins
  const handleBuyStreakFreeze = async (amount: number, cost: number) => {
    await playSound('click');
    await triggerHaptic(Haptics.ImpactFeedbackStyle.Light);

    if (coins >= cost) {
      const success = spendCoins(cost);
      if (success) {
        addStreakFreeze(amount);
        await playSound('unlock');
        await triggerNotificationHaptic(Haptics.NotificationFeedbackType.Success);
        Alert.alert('Purchase Successful!', `You bought ${amount} streak freeze(s).`);
      }
    } else {
      handleInsufficientCoins();
    }
  };

  // Equip a theme
  const handleEquipTheme = async (themeName: string) => {
    await playSound('click');
    await triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
    equipPalette(themeName);
    Alert.alert('Theme Changed', `"${themeName}" theme has been equipped!`);
  };

  // Purchase theme via RevenueCat
  const handlePurchaseTheme = async (themeName: string, productId: string) => {
    await playSound('click');
    await triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);

    const result = await purchaseProductById(productId);
    if (result.success) {
      useGameStore.setState((s) => ({
        purchasedPalettes: [...s.purchasedPalettes, themeName],
        equippedPalette: themeName
      }));
      await playSound('unlock');
      await triggerNotificationHaptic(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Purchase Successful!', `Theme "${themeName}" unlocked and equipped!`);
    } else {
      // Simulated Sandbox purchase fallback
      Alert.alert(
        `Unlock Theme`,
        `Unlock the "${themeName}" theme for $1.99? (Sandbox Purchase)`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Unlock',
            onPress: async () => {
              useGameStore.setState((s) => ({
                purchasedPalettes: [...s.purchasedPalettes, themeName],
                equippedPalette: themeName
              }));
              await playSound('unlock');
              await triggerNotificationHaptic(Haptics.NotificationFeedbackType.Success);
              Alert.alert('Success', `Theme "${themeName}" unlocked and equipped!`);
            }
          }
        ]
      );
    }
  };

  // Purchase bundle via RevenueCat
  const handlePurchaseBundle = async (bundleName: string, productId: string) => {
    await playSound('click');
    await triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);

    const result = await purchaseProductById(productId);
    if (result.success) {
      grantBundleRewards(bundleName);
      await playSound('unlock');
      await triggerNotificationHaptic(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Purchase Successful!', `Bundle "${bundleName}" successfully purchased!`);
    } else {
      // Simulated Sandbox bundle purchase fallback
      const simulatedPrice = bundleName === 'Starter Pack' ? '$2.99' : '$9.99';
      Alert.alert(
        `Purchase ${bundleName}`,
        `Unlock ${bundleName} for ${simulatedPrice}? (Sandbox Purchase)`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Buy',
            onPress: async () => {
              grantBundleRewards(bundleName);
              await playSound('unlock');
              await triggerNotificationHaptic(Haptics.NotificationFeedbackType.Success);
              Alert.alert('Success', `Bundle "${bundleName}" unlocked!`);
            }
          }
        ]
      );
    }
  };

  const grantBundleRewards = (bundleName: string) => {
    if (bundleName === 'Starter Pack') {
      addHints(10);
      addStreakFreeze(2);
      // Unlock Forest Theme
      const { purchasedPalettes } = useGameStore.getState();
      if (!purchasedPalettes.includes('Forest')) {
        useGameStore.setState({
          purchasedPalettes: [...purchasedPalettes, 'Forest']
        });
      }
    } else if (bundleName === 'Grandmaster Cache') {
      addCoins(1500);
      addHints(20);
      addStreakFreeze(5);
    }
  };

  return (
    <ScreenLayout hasTabBar style={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={styles.title}>Shop</Text>
        <View style={styles.coinChip}>
          <Ionicons name="logo-usd" size={12} color="#EF9F27" style={styles.coinIcon} />
          <Text style={styles.coinNum}>{coins}</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {(['Power-ups', 'Themes', 'Bundles'] as const).map((tab) => {
          const isActive = activeTab === tab;
          return (
            <Pressable
              key={tab}
              style={[styles.tabBtn, isActive ? styles.tabBtnActive : styles.tabBtnInactive]}
              onPress={async () => {
                await playSound('click');
                await triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
                setActiveTab(tab);
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={`Select ${tab} tab`}
            >
              <Text style={[styles.tabText, isActive ? styles.tabTextActive : styles.tabTextInactive]}>
                {tab}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView
        style={styles.contentScroll}
        contentContainerStyle={styles.scrollPadding}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'Power-ups' && (
          <View style={styles.section}>
            {/* Inventory Status Card */}
            <View style={styles.inventoryCard}>
              <Text style={styles.inventoryTitle}>Your Inventory</Text>
              <View style={styles.inventoryRow}>
                <View style={styles.invItem}>
                  <Ionicons name="help-circle-outline" size={18} color="#534AB7" />
                  <Text style={styles.invText}>{hintPack} Hints</Text>
                </View>
                <View style={styles.invDivider} />
                <View style={styles.invItem}>
                  <Ionicons name="flame-outline" size={18} color="#EF9F27" />
                  <Text style={styles.invText}>{streakFreezes} Freezes</Text>
                </View>
              </View>
            </View>

            {/* Hints Grid */}
            <Text style={styles.sectionHeader}>Hints</Text>
            <View style={styles.gridRow}>
              {/* 3 Hints Card */}
              <View style={styles.gridCard}>
                <Ionicons name="bulb-outline" size={24} color="#666" style={styles.cardIcon} />
                <Text style={styles.cardTitle}>3 Hints</Text>
                <Text style={styles.cardDesc}>Reveal a cell in any puzzle</Text>
                <BouncyPressable
                  style={styles.buyButton}
                  onPress={() => handleBuyHints(3, 60)}
                  accessibilityRole="button"
                  accessibilityLabel="Buy 3 hints for 60 coins"
                >
                  <Ionicons name="logo-usd" size={11} color="#EF9F27" />
                  <Text style={styles.buyButtonText}>60</Text>
                </BouncyPressable>
              </View>

              {/* 10 Hints Card (Featured) */}
              <View style={[styles.gridCard, styles.gridCardFeatured]}>
                <View style={styles.featuredBadge}>
                  <Text style={styles.featuredBadgeText}>Best Value</Text>
                </View>
                <Ionicons name="bulb-outline" size={24} color="#EF9F27" style={styles.cardIcon} />
                <Text style={styles.cardTitle}>10 Hints</Text>
                <Text style={styles.cardDesc}>Reveal a cell in any puzzle</Text>
                <BouncyPressable
                  style={[styles.buyButton, styles.buyButtonGold]}
                  onPress={() => handleBuyHints(10, 180)}
                  accessibilityRole="button"
                  accessibilityLabel="Buy 10 hints for 180 coins"
                >
                  <Ionicons name="logo-usd" size={11} color="#1A1200" />
                  <Text style={[styles.buyButtonText, { color: '#1A1200' }]}>180</Text>
                </BouncyPressable>
              </View>
            </View>

            {/* Streak Protection List */}
            <Text style={styles.sectionHeader}>Streak Protection</Text>
            <View style={styles.protectionList}>
              {/* Streak Freeze */}
              <View style={styles.protectionRow}>
                <View style={[styles.protectionIconBg, { backgroundColor: '#1A1A2A' }]}>
                  <Ionicons name="snow" size={18} color="#7F77DD" />
                </View>
                <View style={styles.protectionInfo}>
                  <Text style={styles.protectionTitle}>Streak freeze</Text>
                  <Text style={styles.protectionDesc}>Skip one day, keep your streak</Text>
                </View>
                <BouncyPressable
                  style={styles.coinBuyBtn}
                  onPress={() => handleBuyStreakFreeze(1, 80)}
                  accessibilityRole="button"
                  accessibilityLabel="Buy streak freeze for 80 coins"
                >
                  <Ionicons name="logo-usd" size={10} color="#EF9F27" />
                  <Text style={styles.coinBuyBtnText}>80</Text>
                </BouncyPressable>
              </View>

              {/* 7-day Shield */}
              <View style={styles.protectionRow}>
                <View style={[styles.protectionIconBg, { backgroundColor: '#1C1A3A' }]}>
                  <Ionicons name="shield-outline" size={18} color="#EF9F27" />
                </View>
                <View style={styles.protectionInfo}>
                  <Text style={styles.protectionTitle}>7-day shield</Text>
                  <Text style={styles.protectionDesc}>One week of auto-freezes</Text>
                </View>
                <BouncyPressable
                  style={styles.coinBuyBtn}
                  onPress={() => handleBuyStreakFreeze(7, 400)}
                  accessibilityRole="button"
                  accessibilityLabel="Buy 7-day shield for 400 coins"
                >
                  <Ionicons name="logo-usd" size={10} color="#EF9F27" />
                  <Text style={styles.coinBuyBtnText}>400</Text>
                </BouncyPressable>
              </View>
            </View>
          </View>
        )}

        {activeTab === 'Themes' && (
          <View style={styles.section}>
            <Text style={styles.sectionHeader}>App Themes</Text>
            {chunkArray([
              { name: 'Default', desc: 'Default dark theme', icon: 'moon-outline', color: '#7F77DD', isPaid: false, productId: '' },
              { name: 'Forest', desc: 'Earthy greens and moss', icon: 'leaf-outline', color: '#5DCAA5', isPaid: true, productId: THEME_FOREST },
              { name: 'Terra', desc: 'Warm desert clay and sandstones', icon: 'earth-outline', color: '#E07A5F', isPaid: true, productId: THEME_TERRA },
              { name: 'Midnight', desc: 'Deep cosmic blues & neon lights', icon: 'planet-outline', color: '#5BC0BE', isPaid: true, productId: THEME_MIDNIGHT },
              { name: 'Cherry', desc: 'Vibrant blossoms and light pinks', icon: 'flower-outline', color: '#FF8E8B', isPaid: true, productId: THEME_CHERRY }
            ], 2).map((pair, rowIndex) => (
              <View key={rowIndex} style={styles.gridRow}>
                {pair.map((themeItem) => {
                  const isOwned = !themeItem.isPaid || purchasedPalettes.includes(themeItem.name);
                  const isEquipped = equippedPalette === themeItem.name;

                  return (
                    <View key={themeItem.name} style={[styles.themeCard, isEquipped && styles.themeCardEquipped]}>
                      <View style={styles.themeIconWrapper}>
                        <Ionicons name={themeItem.icon as any} size={28} color={themeItem.color} />
                      </View>
                      <Text style={styles.themeName}>{themeItem.name}</Text>
                      <Text style={styles.themeDesc}>{themeItem.desc}</Text>

                      {isEquipped ? (
                        <View style={styles.activeThemeBadge}>
                          <Text style={styles.activeThemeBadgeText}>Active</Text>
                        </View>
                      ) : isOwned ? (
                        <BouncyPressable
                          style={styles.equipThemeBtn}
                          onPress={() => handleEquipTheme(themeItem.name)}
                          accessibilityRole="button"
                          accessibilityLabel={`Equip theme ${themeItem.name}`}
                        >
                          <Text style={styles.equipThemeText}>Equip</Text>
                        </BouncyPressable>
                      ) : (
                        <BouncyPressable
                          style={styles.unlockThemeBtn}
                          onPress={() => handlePurchaseTheme(themeItem.name, themeItem.productId)}
                          accessibilityRole="button"
                          accessibilityLabel={`Unlock theme ${themeItem.name} for 1 dollar 99 cents`}
                        >
                          <Text style={styles.unlockThemeText}>Unlock — $1.99</Text>
                        </BouncyPressable>
                      )}
                    </View>
                  );
                })}
                {pair.length === 1 && <View style={[styles.themeCard, { opacity: 0 }]} pointerEvents="none" />}
              </View>
            ))}
          </View>
        )}

        {activeTab === 'Bundles' && (
          <View style={styles.section}>
            <Text style={styles.sectionHeader}>Resource Bundles</Text>
            
            {/* Starter Bundle */}
            <View style={styles.bundleCard}>
              <View style={styles.bundleHeader}>
                <View>
                  <Text style={styles.bundleTitle}>Starter Pack</Text>
                  <Text style={styles.bundleSubtitle}>Best for new players</Text>
                </View>
                <View style={styles.bundlePriceTag}>
                  <Text style={styles.bundlePriceText}>$2.99</Text>
                </View>
              </View>
              <Text style={styles.bundleContentDesc}>
                Contains: 10 hints + 2 freezes + Forest theme
              </Text>
              <BouncyPressable
                style={styles.bundleBuyBtnPrimary}
                onPress={() => handlePurchaseBundle('Starter Pack', BUNDLE_STARTER_PACK)}
                accessibilityRole="button"
                accessibilityLabel="Purchase Starter Pack bundle for 2 dollars 99 cents"
              >
                <Text style={styles.bundleBuyBtnText}>Purchase Pack</Text>
              </BouncyPressable>
            </View>

            {/* Grandmaster Cache */}
            <View style={[styles.bundleCard, { marginTop: 14 }]}>
              <View style={styles.bundleHeader}>
                <View>
                  <Text style={styles.bundleTitle}>Grandmaster Cache</Text>
                  <Text style={styles.bundleSubtitle}>Complete puzzle kit</Text>
                </View>
                <View style={styles.bundlePriceTag}>
                  <Text style={styles.bundlePriceText}>$9.99</Text>
                </View>
              </View>
              <Text style={styles.bundleContentDesc}>
                Contains: 1,500 coins + 20 hints + 5 Freezes
              </Text>
              <BouncyPressable
                style={styles.bundleBuyBtnPrimary}
                onPress={() => handlePurchaseBundle('Grandmaster Cache', BUNDLE_GRANDMASTER_CACHE)}
                accessibilityRole="button"
                accessibilityLabel="Purchase Grandmaster Cache bundle for 9 dollars 99 cents"
              >
                <Text style={styles.bundleBuyBtnText}>Purchase Cache</Text>
              </BouncyPressable>
            </View>
          </View>
        )}
      </ScrollView>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D', // Fixed background matching spec
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 8,
  },
  title: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 18,
    color: '#F5F3EE',
  },
  coinChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1200',
    borderColor: '#412402',
    borderWidth: 1.5,
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 12,
  },
  coinIcon: {
    marginRight: 4,
  },
  coinNum: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 13,
    color: '#EF9F27',
  },
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: 18,
    paddingTop: 10,
    gap: 6,
  },
  tabBtn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  tabBtnActive: {
    backgroundColor: '#534AB7',
  },
  tabBtnInactive: {
    backgroundColor: '#141414',
    borderColor: '#1E1E1E',
    borderWidth: 1,
  },
  tabText: {
    fontFamily: theme.fontFamily.body || 'Nunito_600SemiBold',
    fontSize: 12,
  },
  tabTextActive: {
    color: '#EEEDFE',
  },
  tabTextInactive: {
    color: '#888888',
  },
  contentScroll: {
    flex: 1,
  },
  scrollPadding: {
    paddingBottom: 40,
  },
  section: {
    paddingTop: 10,
  },
  inventoryCard: {
    backgroundColor: '#141414',
    borderWidth: 2,
    borderColor: '#1E1E1E',
    borderRadius: 18,
    padding: 16,
    marginHorizontal: 18,
    marginBottom: 16,
  },
  inventoryTitle: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 10,
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  inventoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  invItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  invText: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 14,
    color: '#F5F3EE',
  },
  invDivider: {
    width: 1,
    height: 18,
    backgroundColor: '#1E1E1E',
  },
  sectionHeader: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 12,
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 6,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 18,
    marginBottom: 12,
  },
  gridCard: {
    flex: 1,
    backgroundColor: '#141414',
    borderWidth: 2,
    borderColor: '#1E1E1E',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    position: 'relative',
  },
  gridCardFeatured: {
    borderColor: '#412402',
  },
  featuredBadge: {
    position: 'absolute',
    top: -10,
    backgroundColor: '#1A1200',
    borderColor: '#412402',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  featuredBadgeText: {
    color: '#EF9F27',
    fontSize: 9,
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
  },
  cardIcon: {
    marginBottom: 8,
  },
  cardTitle: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 14,
    color: '#F5F3EE',
    marginBottom: 2,
  },
  cardDesc: {
    fontFamily: theme.fontFamily.body || 'Nunito_600SemiBold',
    fontSize: 10,
    color: '#888888',
    textAlign: 'center',
    marginBottom: 12,
    height: 28,
  },
  buyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    width: '100%',
    height: 32,
    borderRadius: 8,
    backgroundColor: '#1A1200',
    borderColor: '#412402',
    borderWidth: 1,
  },
  buyButtonGold: {
    backgroundColor: '#EF9F27',
    borderColor: '#EF9F27',
  },
  buyButtonText: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 11,
    color: '#EF9F27',
  },
  protectionList: {
    paddingHorizontal: 18,
    gap: 7,
  },
  protectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#141414',
    borderWidth: 2,
    borderColor: '#1E1E1E',
    borderRadius: 14,
    padding: 12,
  },
  protectionIconBg: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  protectionInfo: {
    flex: 1,
  },
  protectionTitle: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 13,
    color: '#F5F3EE',
  },
  protectionDesc: {
    fontFamily: theme.fontFamily.body || 'Nunito_600SemiBold',
    fontSize: 10,
    color: '#888888',
    marginTop: 1,
  },
  coinBuyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: '#1A1200',
    borderColor: '#412402',
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  coinBuyBtnText: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 11,
    color: '#EF9F27',
  },
  themeCard: {
    flex: 1,
    backgroundColor: '#141414',
    borderWidth: 2,
    borderColor: '#1E1E1E',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
  },
  themeCardEquipped: {
    borderColor: '#534AB7',
  },
  themeIconWrapper: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#1C1A3A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  themeName: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 14,
    color: '#F5F3EE',
    marginBottom: 2,
  },
  themeDesc: {
    fontFamily: theme.fontFamily.body || 'Nunito_600SemiBold',
    fontSize: 9,
    color: '#888888',
    textAlign: 'center',
    marginBottom: 12,
    height: 24,
  },
  activeThemeBadge: {
    backgroundColor: '#091912',
    borderColor: '#0F3024',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 5,
    paddingHorizontal: 14,
  },
  activeThemeBadgeText: {
    color: '#5DCAA5',
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 11,
  },
  equipThemeBtn: {
    backgroundColor: '#1C1A3A',
    borderColor: '#534AB7',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 5,
    paddingHorizontal: 14,
    width: '100%',
    alignItems: 'center',
  },
  equipThemeText: {
    color: '#AFA9EC',
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 11,
  },
  unlockThemeBtn: {
    backgroundColor: '#534AB7',
    borderRadius: 8,
    paddingVertical: 5,
    paddingHorizontal: 14,
    width: '100%',
    alignItems: 'center',
  },
  unlockThemeText: {
    color: '#EEEDFE',
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 11,
  },
  bundleCard: {
    backgroundColor: '#141414',
    borderWidth: 2,
    borderColor: '#1E1E1E',
    borderRadius: 18,
    padding: 16,
    marginHorizontal: 18,
  },
  bundleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  bundleTitle: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 16,
    color: '#F5F3EE',
  },
  bundleSubtitle: {
    fontFamily: theme.fontFamily.body || 'Nunito_600SemiBold',
    fontSize: 10,
    color: '#888888',
    marginTop: 1,
  },
  bundlePriceTag: {
    backgroundColor: '#1A1200',
    borderColor: '#412402',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  bundlePriceText: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 12,
    color: '#EF9F27',
  },
  bundleContentDesc: {
    fontFamily: theme.fontFamily.body || 'Nunito_600SemiBold',
    fontSize: 11,
    color: '#888888',
    marginBottom: 14,
  },
  bundleBuyBtnPrimary: {
    backgroundColor: '#534AB7',
    borderRadius: 10,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bundleBuyBtnText: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 12,
    color: '#EEEDFE',
  },
}));
