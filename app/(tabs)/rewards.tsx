import React, { useRef, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, Dimensions, Alert, Animated, Platform } from 'react-native';
import { useGameStore } from '../../src/store/useGameStore';
import { useTheme } from '../../src/styles/theme';
import BouncyPressable from '../../src/components/BouncyPressable';
import { playSound } from '../../src/utils/soundManager';

const { width } = Dimensions.get('window');

interface PaletteItem {
  name: string;
  price: number;
  colors: string[];
}

const PALETTES: PaletteItem[] = [
  { name: 'Pastel Basics', price: 0, colors: ['#FFB3BA', '#FFDFBA', '#FFFFBA'] },
  { name: 'Sunset Vibes', price: 0, colors: ['#FF7E67', '#FFB067', '#FFE367'] },
  { name: 'Ocean Breeze', price: 300, colors: ['#4ECDC4', '#C7F464', '#556270'] },
  { name: 'Neon Dreams', price: 500, colors: ['#FF007F', '#7FFF00', '#00FFFF'] },
];

export default function RewardsScreen() {
  const { colors, isDark } = useTheme();
  
  const {
    coins,
    purchasedPalettes,
    equippedPalette,
    spendCoins,
    equipPalette,
    purchasePalette,
    addCoins,
  } = useGameStore();

  const bounceAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Mystery box bounce animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, { toValue: -8, duration: 800, useNativeDriver: true }),
        Animated.timing(bounceAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
      ])
    ).start();

    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.02, duration: 1000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const handleOpenMysteryBox = async () => {
    if (coins < 500) {
      await playSound('rejection');
      Alert.alert('Not Enough Coins 🪙', 'You need 500 coins to open the Mystery Box! Play puzzles to earn more.');
      return;
    }

    // Spend coins
    await playSound('unlock');
    spendCoins(500);

    // Give random rewards
    const rewards = [
      { type: 'coins', value: 800, label: '🪙 800 Coins Jackpot!' },
      { type: 'coins', value: 200, label: '🪙 200 Coins!' },
      { type: 'palette', value: 'Ocean Breeze', label: '🎨 Ocean Breeze color palette!' },
      { type: 'palette', value: 'Neon Dreams', label: '🎨 Neon Dreams color palette!' },
    ];

    // Filter out already owned palettes if possible
    const availableRewards = rewards.filter(r => {
      if (r.type === 'palette') {
        return !purchasedPalettes.includes(r.value as string);
      }
      return true;
    });

    const chosen = availableRewards[Math.floor(Math.random() * availableRewards.length)];

    if (chosen.type === 'coins') {
      addCoins(chosen.value as number);
      Alert.alert('🎁 Mystery Box Opened!', `You won: ${chosen.label}`);
    } else {
      // Unlock palette
      purchasePalette(chosen.value as string, 0); // Cost 0 since it is free from box
      Alert.alert('🎁 Mystery Box Opened!', `You unlocked: ${chosen.label}\nGo ahead and equip it below!`);
    }
  };

  const handleEquip = async (name: string) => {
    await playSound('unlock');
    equipPalette(name);
  };

  const handlePurchase = async (name: string, price: number) => {
    if (coins < price) {
      await playSound('rejection');
      Alert.alert('Not Enough Coins 🪙', `Ocean Breeze costs ${price} coins! Complete levels to earn rewards.`);
      return;
    }

    await playSound('unlock');
    const success = purchasePalette(name, price);
    if (success) {
      Alert.alert('Success! 🎉', `You purchased the ${name} color palette!`);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: isDark ? '#112117' : '#F0FDF4' }]}>
      {/* Sticky Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Rewards</Text>
        <View style={[styles.coinsBadge, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
          <Text style={styles.coinsEmoji}>🪙</Text>
          <Text style={[styles.coinsText, { color: colors.text }]}>
            {coins.toLocaleString()}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Mystery Box Section */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>DAILY SPECIAL</Text>
        
        <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
          <BouncyPressable
            onPress={handleOpenMysteryBox}
            style={[styles.mysteryBoxCard, { backgroundColor: colors.tertiary }]}
          >
            <View style={styles.mysteryCardLeft}>
              <Animated.View style={{ transform: [{ translateY: bounceAnim }] }}>
                <Text style={styles.giftEmoji}>🎁</Text>
              </Animated.View>
              <View style={styles.mysteryTextCol}>
                <Text style={styles.mysteryTitle}>Mystery Box</Text>
                <Text style={styles.mysteryDesc}>Unlock random colors & patterns!</Text>
              </View>
            </View>

            <View style={styles.mysteryCostBtn}>
              <Text style={styles.mysteryCostText}>🪙 500</Text>
            </View>
          </BouncyPressable>
        </Animated.View>

        {/* Color Palettes Section */}
        <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 24 }]}>
          COLOR THEMES
        </Text>

        <View style={styles.palettesGrid}>
          {PALETTES.map((palette) => {
            const isOwned = purchasedPalettes.includes(palette.name) || palette.price === 0;
            const isEquipped = equippedPalette === palette.name;

            return (
              <View
                key={palette.name}
                style={[
                  styles.paletteCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.outline,
                  }
                ]}
              >
                {/* 3-Color Preview Bars */}
                <View style={styles.colorBarsPreview}>
                  {palette.colors.map((c, idx) => (
                    <View
                      key={idx}
                      style={[
                        styles.colorBar,
                        {
                          backgroundColor: c,
                          borderTopLeftRadius: idx === 0 ? 12 : 0,
                          borderBottomLeftRadius: idx === 0 ? 12 : 0,
                          borderTopRightRadius: idx === 2 ? 12 : 0,
                          borderBottomRightRadius: idx === 2 ? 12 : 0,
                        }
                      ]}
                    />
                  ))}
                </View>

                <Text style={[styles.paletteName, { color: colors.text }]} numberOfLines={1}>
                  {palette.name}
                </Text>
                <Text style={[styles.paletteType, { color: colors.textMuted }]}>
                  {palette.price === 0 ? 'Basic' : 'Premium'}
                </Text>

                {isEquipped ? (
                  <View style={[styles.actionBtn, { backgroundColor: colors.primary }]}>
                    <Text style={[styles.actionBtnText, { color: '#ffffff' }]}>Equipped</Text>
                  </View>
                ) : isOwned ? (
                  <BouncyPressable
                    onPress={() => handleEquip(palette.name)}
                    style={[styles.actionBtn, { backgroundColor: colors.surfaceContainer }]}
                  >
                    <Text style={[styles.actionBtnText, { color: colors.text }]}>Equip</Text>
                  </BouncyPressable>
                ) : (
                  <BouncyPressable
                    onPress={() => handlePurchase(palette.name, palette.price)}
                    style={[styles.actionBtn, { backgroundColor: colors.secondary }]}
                  >
                    <Text style={[styles.actionBtnText, { color: '#ffffff' }]}>
                      🪙 {palette.price}
                    </Text>
                  </BouncyPressable>
                )}
              </View>
            );
          })}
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
  coinsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1.5,
    paddingVertical: 6,
    paddingHorizontal: 14,
    gap: 6,
    ...Platform.select({
      ios: {
        shadowColor: '#FBBF24',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  coinsEmoji: {
    fontSize: 18,
  },
  coinsText: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  scrollContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 110,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  mysteryBoxCard: {
    borderRadius: 24,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Platform.select({
      ios: {
        shadowColor: '#F472B6',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  mysteryCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  giftEmoji: {
    fontSize: 48,
  },
  mysteryTextCol: {
    justifyContent: 'center',
  },
  mysteryTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '900',
  },
  mysteryDesc: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  mysteryCostBtn: {
    backgroundColor: '#ffffff',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 18,
  },
  mysteryCostText: {
    color: '#F472B6',
    fontWeight: '900',
    fontSize: 14,
  },
  palettesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 14,
  },
  paletteCard: {
    width: (width - 40 - 14) / 2, // 2 Columns
    borderRadius: 24,
    borderWidth: 1.5,
    padding: 14,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  colorBarsPreview: {
    flexDirection: 'row',
    height: 72,
    width: '100%',
    marginBottom: 10,
  },
  colorBar: {
    flex: 1,
    height: '100%',
  },
  paletteName: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  paletteType: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
    marginBottom: 10,
  },
  actionBtn: {
    width: '100%',
    paddingVertical: 10,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: 'bold',
  },
});
