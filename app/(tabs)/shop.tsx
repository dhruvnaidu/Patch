import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../../src/store/useGameStore';
import ScreenLayout from '../../src/components/ScreenLayout';
import { playSound } from '../../src/utils/soundManager';

export default function ShopScreen() {
  const { theme } = useUnistyles();
  const { coins = 320, spendCoins, hints, addHints } = useGameStore() as any; 
  // Store might not have coins yet, using default/mock
  const currentCoins = coins || 320;
  
  const [activeTab, setActiveTab] = useState('Power-ups');

  const buyHints = async (amount: number, cost: number) => {
    if (currentCoins >= cost) {
      await playSound('unlock');
      if (spendCoins) spendCoins(cost);
      if (addHints) addHints(amount);
      alert(`Bought ${amount} hints!`);
    } else {
      await playSound('rejection');
      alert("Not enough coins.");
    }
  };

  return (
    <ScreenLayout hasTabBar>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.headerRow}>
          <Text style={styles.title}>Shop</Text>
          <View style={styles.coinChip}>
            <Ionicons name="star" size={14} color={theme.colors.coin} />
            <Text style={styles.coinNum}>{currentCoins}</Text>
          </View>
        </View>

        {/* Categories */}
        <View style={styles.catsRow}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catsScroll}>
            {['Power-ups', 'Themes', 'Bundles'].map((cat) => (
              <Pressable
                key={cat}
                style={[styles.catPill, activeTab === cat && styles.catPillActive]}
                onPress={() => setActiveTab(cat)}
              >
                <Text style={[styles.catText, activeTab === cat && styles.catTextActive]}>{cat}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <ScrollView style={styles.itemsScroll} contentContainerStyle={styles.itemsScrollContent} showsVerticalScrollIndicator={false}>
          {activeTab === 'Power-ups' && (
            <>
              <Text style={styles.sectionTitle}>Hints</Text>
              <View style={styles.grid}>
                <View style={styles.itemCard}>
                  <Feather name="info" size={22} color={theme.colors.textMuted} style={styles.itemIcon} />
                  <Text style={styles.itemName}>3 Hints</Text>
                  <Text style={styles.itemDesc}>Reveal a cell in any puzzle</Text>
                  <Pressable style={styles.buyBtn} onPress={() => buyHints(3, 60)}>
                    <Feather name="circle" size={11} color={theme.colors.coin} />
                    <Text style={styles.buyBtnText}>60 coins</Text>
                  </Pressable>
                </View>

                <View style={[styles.itemCard, styles.itemCardFeat]}>
                  <View style={styles.bdg}>
                    <Text style={styles.bdgText}>Best value</Text>
                  </View>
                  <Feather name="info" size={22} color={theme.colors.textMuted} style={styles.itemIcon} />
                  <Text style={styles.itemName}>10 Hints</Text>
                  <Text style={styles.itemDesc}>Stock up and save</Text>
                  <Pressable style={styles.buyBtn} onPress={() => buyHints(10, 180)}>
                    <Feather name="circle" size={11} color={theme.colors.coin} />
                    <Text style={styles.buyBtnText}>180 coins</Text>
                  </Pressable>
                </View>
              </View>

              <Text style={[styles.sectionTitle, { marginTop: 14 }]}>Streak protection</Text>
              <View style={styles.list}>
                <View style={styles.listItem}>
                  <View style={[styles.liIcon, { backgroundColor: theme.colors.lavender }]}>
                    <Feather name="wind" size={18} color={theme.colors.secondary} />
                  </View>
                  <View style={styles.liBody}>
                    <Text style={styles.liName}>Streak freeze</Text>
                    <Text style={styles.liSub}>Skip one day, keep your streak</Text>
                  </View>
                  <Pressable style={styles.liBtn} onPress={() => buyHints(0, 80)}>
                    <Feather name="circle" size={10} color={theme.colors.coin} />
                    <Text style={styles.liBtnText}>80</Text>
                  </Pressable>
                </View>

                <View style={styles.listItem}>
                  <View style={[styles.liIcon, { backgroundColor: 'rgba(239, 159, 39, 0.1)' }]}>
                    <Feather name="shield" size={18} color={theme.colors.coin} />
                  </View>
                  <View style={styles.liBody}>
                    <Text style={styles.liName}>7-day shield</Text>
                    <Text style={styles.liSub}>One week of auto-freezes</Text>
                  </View>
                  <Pressable style={styles.liBtn} onPress={() => buyHints(0, 400)}>
                    <Feather name="circle" size={10} color={theme.colors.coin} />
                    <Text style={styles.liBtnText}>400</Text>
                  </Pressable>
                </View>
              </View>
            </>
          )}

          {activeTab === 'Themes' && (
            <>
              <Text style={styles.sectionTitle}>Themes</Text>
              <View style={styles.grid}>
                <View style={[styles.itemCard, styles.itemCardOwned]}>
                  <View style={[styles.bdg, styles.bdgNew]}>
                    <Text style={styles.bdgNewText}>Owned</Text>
                  </View>
                  <Feather name="moon" size={22} color={theme.colors.secondary} style={styles.itemIcon} />
                  <Text style={styles.itemName}>Dark mode</Text>
                  <Text style={styles.itemDesc}>Default dark theme</Text>
                  <View style={[styles.buyBtn, styles.ownedBtn]}>
                    <Feather name="check" size={11} color={theme.colors.mintDark} />
                    <Text style={styles.ownedBtnText}>Active</Text>
                  </View>
                </View>

                <View style={styles.itemCard}>
                  <Feather name="sun" size={22} color={theme.colors.mintDark} style={styles.itemIcon} />
                  <Text style={styles.itemName}>Forest</Text>
                  <Text style={styles.itemDesc}>Earthy greens and moss</Text>
                  <Pressable style={[styles.buyBtn, styles.premiumBtn]}>
                    <Text style={styles.premiumBtnText}>Unlock — $1.99</Text>
                  </Pressable>
                </View>
              </View>
            </>
          )}

          {activeTab === 'Bundles' && (
            <>
              <Text style={styles.sectionTitle}>Bundles</Text>
              <View style={styles.list}>
                <View style={styles.listItem}>
                  <View style={[styles.liIcon, { backgroundColor: 'rgba(239, 159, 39, 0.1)' }]}>
                    <Ionicons name="gift" size={18} color={theme.colors.coin} />
                  </View>
                  <View style={styles.liBody}>
                    <Text style={styles.liName}>Starter Pack</Text>
                    <Text style={styles.liSub}>500 coins + 5 hints</Text>
                  </View>
                  <Pressable style={[styles.buyBtn, { width: 'auto', paddingHorizontal: 12 }]} onPress={() => buyHints(5, 0)}>
                    <Text style={{ color: theme.colors.coin, fontSize: 11, fontWeight: '500' }}>$4.99</Text>
                  </Pressable>
                </View>
              </View>
            </>
          )}
        </ScrollView>
      </View>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
  },
  itemsScroll: {
    flex: 1,
  },
  itemsScrollContent: {
    paddingBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '500',
    color: theme.colors.text,
    letterSpacing: -0.3,
  },
  coinChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(239, 159, 39, 0.1)',
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 11,
    borderWidth: 1,
    borderColor: 'rgba(239, 159, 39, 0.3)',
  },
  coinNum: {
    fontSize: 13,
    fontWeight: '500',
    color: theme.colors.coin,
  },
  catsRow: {
    paddingTop: 10,
    paddingBottom: 4,
  },
  catsScroll: {
    paddingHorizontal: 18,
    gap: 6,
  },
  catPill: {
    paddingVertical: 5,
    paddingHorizontal: 13,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  catPillActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  catText: {
    fontSize: 11,
    fontWeight: '500',
    color: theme.colors.textMuted,
  },
  catTextActive: {
    color: theme.colors.surface,
  },
  sectionTitle: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 6,
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.textMuted,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: 18,
    gap: 8,
  },
  itemCard: {
    flex: 1,
    minWidth: 150,
    backgroundColor: theme.colors.surface,
    borderRadius: 14,
    paddingTop: 12,
    paddingHorizontal: 11,
    paddingBottom: 10,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    alignItems: 'flex-start',
  },
  itemCardFeat: {
    borderColor: 'rgba(239, 159, 39, 0.5)',
  },
  itemCardOwned: {
    borderColor: theme.colors.mint,
  },
  bdg: {
    backgroundColor: 'rgba(239, 159, 39, 0.1)',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(239, 159, 39, 0.3)',
    marginBottom: 6,
  },
  bdgText: {
    fontSize: 9,
    color: theme.colors.coin,
  },
  bdgNew: {
    backgroundColor: theme.colors.mint,
    borderColor: theme.colors.mint,
  },
  bdgNewText: {
    color: theme.colors.mintDark,
    fontSize: 9,
  },
  itemIcon: {
    marginBottom: 6,
  },
  itemName: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.text,
    marginBottom: 2,
  },
  itemDesc: {
    fontSize: 10,
    color: theme.colors.textMuted,
    marginBottom: 8,
    lineHeight: 14,
  },
  buyBtn: {
    width: '100%',
    padding: 6,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: 'rgba(239, 159, 39, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(239, 159, 39, 0.3)',
  },
  buyBtnText: {
    fontSize: 11,
    fontWeight: '500',
    color: theme.colors.coin,
  },
  ownedBtn: {
    backgroundColor: theme.colors.mint,
    borderColor: theme.colors.mint,
  },
  ownedBtnText: {
    color: theme.colors.mintDark,
    fontSize: 11,
    fontWeight: '500',
  },
  premiumBtn: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  premiumBtnText: {
    color: theme.colors.surface,
    fontSize: 11,
    fontWeight: '500',
  },
  list: {
    marginHorizontal: 18,
    gap: 7,
  },
  listItem: {
    backgroundColor: theme.colors.surface,
    borderRadius: 14,
    paddingVertical: 11,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  liIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  liBody: {
    flex: 1,
  },
  liName: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.text,
  },
  liSub: {
    fontSize: 10,
    color: theme.colors.textMuted,
    marginTop: 1,
  },
  liBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: 'rgba(239, 159, 39, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(239, 159, 39, 0.3)',
  },
  liBtnText: {
    fontSize: 11,
    fontWeight: '500',
    color: theme.colors.coin,
  },
}));
