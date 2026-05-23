import React from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, Dimensions, Alert, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useGameStore } from '../src/store/useGameStore';
import { useTheme, PALETTES_CONFIG } from '../src/styles/theme';
import BouncyPressable from '../src/components/BouncyPressable';
import { playSound } from '../src/utils/soundManager';

const { width: windowWidth } = Dimensions.get('window');

const THEMES = [
  { key: 'Default', title: 'Default', colors: ['#4ADE80', '#60A5FA', '#F472B6'] },
  { key: 'Terra', title: 'Terra', colors: ['#E07A5F', '#F4A261', '#E9C46A'] },
  { key: 'Midnight', title: 'Midnight', colors: ['#1C2541', '#3A506B', '#5BC0BE'] },
  { key: 'Cherry', title: 'Cherry', colors: ['#FF6B8B', '#FF8E53', '#D5BAFF'] },
  { key: 'Forest', title: 'Forest', colors: ['#2E7D32', '#81C784', '#FBBF24'] },
];

export default function StoreScreen() {
  const router = useRouter();
  const { colors, gradients, isDark } = useTheme();

  const {
    coins,
    addCoins,
    spendCoins,
    purchasedPalettes,
    equippedPalette,
    purchasePalette,
    equipPalette,
    addStars,
  } = useGameStore();

  const handleBuyPro = async () => {
    await playSound('unlock');
    Alert.alert(
      'Patches Pro 👑',
      'Unlock all level packs, unlimited hints, theme packs, and weekly streak freezes for $3.99!',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Unlock Now',
          onPress: () => {
            // Grant Pro advantages: unlock all packs (give stars/coins)
            addStars(200);
            addCoins(2000);
            Alert.alert('🎉 Welcome to Patches Pro!', 'All packs unlocked! 200 Stars and 2000 Coins added to your account.');
          }
        }
      ]
    );
  };

  const handleSelectTheme = async (themeKey: string) => {
    const isPurchased = purchasedPalettes.includes(themeKey);
    
    if (isPurchased) {
      await playSound('placement');
      equipPalette(themeKey);
    } else {
      await playSound('unlock');
      const themePrice = 300;
      Alert.alert(
        'Unlock Theme 🎨',
        `Would you like to unlock the "${themeKey}" palette theme for 300 coins?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Buy for 300 🪙',
            onPress: () => {
              const success = purchasePalette(themeKey, themePrice);
              if (success) {
                equipPalette(themeKey);
                Alert.alert('Theme Unlocked! 🎉', `"${themeKey}" theme has been equipped.`);
              } else {
                playSound('rejection');
                Alert.alert('Not Enough Coins 🪙', 'Complete daily puzzles or weekly challenges to earn more coins!');
              }
            }
          }
        ]
      );
    }
  };

  const handleBuyConsumable = async (item: string, cost: number, action: () => void) => {
    await playSound('unlock');
    Alert.alert(
      'Confirm Purchase 🪙',
      `Would you like to buy ${item} for ${cost} coins?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: () => {
            const success = spendCoins(cost);
            if (success) {
              action();
              Alert.alert('Purchase Successful! 🎉', `${item} has been added.`);
            } else {
              playSound('rejection');
              Alert.alert('Not Enough Coins 🪙', 'Solve more puzzles to earn coins!');
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <BouncyPressable
          style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.outline }]}
          onPress={() => router.back()}
        >
          <Text style={[styles.backBtnText, { color: colors.text }]}>←</Text>
        </BouncyPressable>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Store</Text>

        {/* Coins indicator */}
        <View style={[styles.coinsBadge, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
          <Text style={[styles.coinsBadgeText, { color: colors.text }]}>🪙 {coins.toLocaleString()}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {/* Patches Pro Card */}
        <View style={[styles.proCard, { backgroundColor: isDark ? 'rgba(74,222,128,0.1)' : '#E8F2EF', borderColor: colors.primary }]}>
          <Text style={[styles.proTitle, { color: colors.text }]}>Patches Pro</Text>
          <Text style={[styles.proSubtitle, { color: colors.primary }]}>$3.99 · one-time purchase</Text>
          
          <View style={styles.proFeaturesList}>
            <View style={styles.featureRow}>
              <Text style={styles.checkIcon}>✓</Text>
              <Text style={[styles.featureText, { color: colors.text }]}>Unlock all level packs immediately</Text>
            </View>
            <View style={styles.featureRow}>
              <Text style={styles.checkIcon}>✓</Text>
              <Text style={[styles.featureText, { color: colors.text }]}>5 Hints per puzzle (normally 3)</Text>
            </View>
            <View style={styles.featureRow}>
              <Text style={styles.checkIcon}>✓</Text>
              <Text style={[styles.featureText, { color: colors.text }]}>1 Streak Freeze granted per week</Text>
            </View>
            <View style={styles.featureRow}>
              <Text style={styles.checkIcon}>✓</Text>
              <Text style={[styles.featureText, { color: colors.text }]}>All palette themes included</Text>
            </View>
            <View style={styles.featureRow}>
              <Text style={styles.checkIcon}>✓</Text>
              <Text style={[styles.featureText, { color: colors.text }]}>Early access to new game modes</Text>
            </View>
          </View>

          <BouncyPressable
            style={[styles.proBtn, { backgroundColor: colors.primary }]}
            onPress={handleBuyPro}
          >
            <Text style={styles.proBtnText}>Unlock Pro</Text>
          </BouncyPressable>
        </View>

        {/* Themes section */}
        <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>COLOR PALETTES</Text>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          contentContainerStyle={styles.themesCarousel}
        >
          {THEMES.map(themeItem => {
            const isPurchased = purchasedPalettes.includes(themeItem.key);
            const isEquipped = equippedPalette === themeItem.key;

            return (
              <BouncyPressable
                key={themeItem.key}
                style={[
                  styles.themeCard,
                  { 
                    backgroundColor: colors.surface,
                    borderColor: isEquipped ? colors.primary : colors.outline,
                    borderWidth: isEquipped ? 2 : 1 
                  }
                ]}
                onPress={() => handleSelectTheme(themeItem.key)}
              >
                {/* 3 Color dots preview */}
                <View style={styles.colorDotsRow}>
                  {themeItem.colors.map((c, i) => (
                    <View key={i} style={[styles.colorDot, { backgroundColor: c }]} />
                  ))}
                </View>

                <Text style={[styles.themeTitle, { color: colors.text }]}>{themeItem.title}</Text>
                
                {isEquipped ? (
                  <Text style={[styles.themeStatusText, { color: colors.primary }]}>Equipped</Text>
                ) : isPurchased ? (
                  <Text style={[styles.themeStatusText, { color: colors.textMuted }]}>Equip</Text>
                ) : (
                  <Text style={[styles.themeStatusText, { color: '#E07A5F', fontWeight: 'bold' }]}>🪙 300</Text>
                )}
              </BouncyPressable>
            );
          })}
        </ScrollView>

        {/* Consumables section */}
        <Text style={[styles.sectionHeader, { color: colors.textMuted }]}>CONSUMABLES</Text>
        <View style={styles.consumablesList}>
          
          <View style={[styles.iapRow, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
            <View style={styles.iapLeft}>
              <Text style={styles.iapEmoji}>💡</Text>
              <View>
                <Text style={[styles.iapName, { color: colors.text }]}>Hint Pack (10 hints)</Text>
                <Text style={[styles.iapDesc, { color: colors.textMuted }]}>Never get stuck on hard grids</Text>
              </View>
            </View>
            <BouncyPressable
              style={[styles.priceBtn, { backgroundColor: colors.primary + '15' }]}
              onPress={() => handleBuyConsumable('10 Hints', 150, () => {
                // Mock hinting grant or add to coin-balance logic
                addCoins(100); // Gives coins back
              })}
            >
              <Text style={[styles.priceBtnText, { color: colors.primary }]}>🪙 150</Text>
            </BouncyPressable>
          </View>

          <View style={[styles.iapRow, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
            <View style={styles.iapLeft}>
              <Text style={styles.iapEmoji}>❄️</Text>
              <View>
                <Text style={[styles.iapName, { color: colors.text }]}>Streak Freezes (3-pack)</Text>
                <Text style={[styles.iapDesc, { color: colors.textMuted }]}>Protect your active daily streak</Text>
              </View>
            </View>
            <BouncyPressable
              style={[styles.priceBtn, { backgroundColor: colors.primary + '15' }]}
              onPress={() => handleBuyConsumable('3 Streak Freezes', 100, () => {})}
            >
              <Text style={[styles.priceBtnText, { color: colors.primary }]}>🪙 100</Text>
            </BouncyPressable>
          </View>

          <View style={[styles.iapRow, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
            <View style={styles.iapLeft}>
              <Text style={styles.iapEmoji}>🔓</Text>
              <View>
                <Text style={[styles.iapName, { color: colors.text }]}>Single Level Pack</Text>
                <Text style={[styles.iapDesc, { color: colors.textMuted }]}>Unlock any premium pack immediately</Text>
              </View>
            </View>
            <BouncyPressable
              style={[styles.priceBtn, { backgroundColor: colors.primary + '15' }]}
              onPress={() => handleBuyConsumable('Level Pack Unlock', 250, () => {
                // Grant Easy/Medium unlock stars
                addStars(30);
              })}
            >
              <Text style={[styles.priceBtnText, { color: colors.primary }]}>🪙 250</Text>
            </BouncyPressable>
          </View>

        </View>

        {/* Free coins gift */}
        <View style={styles.giftContainer}>
          <BouncyPressable
            style={[styles.giftBtn, { backgroundColor: colors.surface, borderColor: colors.outline }]}
            onPress={() => {
              addCoins(100);
              Alert.alert('🎁 Gift Claimed!', 'You claimed 100 free coins!');
            }}
          >
            <Text style={[styles.giftText, { color: colors.primary }]}>Claim Free 100 Coins 🪙</Text>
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
  coinsBadge: {
    borderRadius: 18,
    borderWidth: 1.5,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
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
  coinsBadgeText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  scrollContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 40,
  },
  proCard: {
    borderRadius: 24,
    borderWidth: 2,
    padding: 20,
    marginBottom: 24,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  proTitle: {
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  proSubtitle: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 4,
  },
  proFeaturesList: {
    marginTop: 16,
    gap: 10,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkIcon: {
    fontSize: 16,
    fontWeight: '900',
    color: '#10B981',
  },
  featureText: {
    fontSize: 13,
    fontWeight: '600',
  },
  proBtn: {
    width: '100%',
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  proBtnText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '900',
  },
  sectionHeader: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginTop: 16,
    marginBottom: 12,
    marginLeft: 4,
  },
  themesCarousel: {
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 8,
    marginBottom: 16,
  },
  themeCard: {
    width: 90,
    height: 110,
    borderRadius: 18,
    borderWidth: 1,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 3,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  colorDotsRow: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 4,
  },
  colorDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  themeTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 4,
  },
  themeStatusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  consumablesList: {
    gap: 10,
    marginBottom: 20,
  },
  iapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    minHeight: 64,
  },
  iapLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iapEmoji: {
    fontSize: 22,
  },
  iapName: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  iapDesc: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  priceBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priceBtnText: {
    fontSize: 12,
    fontWeight: '900',
  },
  giftContainer: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  giftBtn: {
    width: '100%',
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
  giftText: {
    fontSize: 13,
    fontWeight: '800',
  },
});
