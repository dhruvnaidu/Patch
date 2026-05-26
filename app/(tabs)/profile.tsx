import React from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useGameStore } from '../../src/store/useGameStore';
import ScreenLayout from '../../src/components/ScreenLayout';

export default function ProfileTabScreen() {
  const router = useRouter();
  const { theme } = useUnistyles();
  const {
    totalStars,
    currentStreak,
    coins,
    displayName,
    username
  } = useGameStore();

  return (
    <ScreenLayout hasTabBar>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* Header */}
        <View style={styles.pfHdr}>
          <Text style={styles.pfTitle}>Profile</Text>
          <Pressable style={styles.pfSetBtn} onPress={() => router.push('/settings')}>
            <Feather name="settings" size={15} color={theme.colors.textMuted} />
          </Pressable>
        </View>

        {/* Hero */}
        <View style={styles.pfHero}>
          <View style={styles.pfAvWrap}>
            <View style={styles.pfAv}>
              <Text style={styles.pfAvText}>{displayName.substring(0, 2).toUpperCase()}</Text>
            </View>
            <View style={styles.pfAvEdit}>
              <Feather name="edit-2" size={8} color={theme.colors.surface} />
            </View>
          </View>
          <Text style={styles.pfName}>{displayName}</Text>
          <Text style={styles.pfHandle}>{username}</Text>
          <Text style={styles.pfJoin}>Playing since January 2025</Text>
        </View>

        {/* Coins */}
        <View style={styles.pfCoinRow}>
          <View style={styles.coinChip}>
            <Ionicons name="cash" size={12} color={theme.colors.coin} style={{ marginRight: 2 }} />
            <Text style={styles.coinN}>{coins} coins</Text>
          </View>
          <Pressable style={styles.coinAdd}>
            <Feather name="plus" size={12} color={theme.colors.coin} />
          </Pressable>
        </View>

        {/* Stats Grid */}
        <View style={styles.pfStats}>
          <View style={styles.psc}>
            <Text style={styles.psv}>142</Text>
            <Text style={styles.psl}>puzzles</Text>
          </View>
          <View style={styles.psc}>
            <Text style={[styles.psv, { color: theme.colors.tertiary }]}>{currentStreak}</Text>
            <Text style={styles.psl}>streak</Text>
          </View>
          <View style={styles.psc}>
            <Text style={[styles.psv, { color: theme.colors.coin }]}>{totalStars}</Text>
            <Text style={styles.psl}>stars</Text>
          </View>
          <View style={styles.psc}>
            <Text style={[styles.psv, { color: theme.colors.mintDark }]}>67</Text>
            <Text style={styles.psl}>clean</Text>
          </View>
        </View>

        {/* 7-day Solve Graph */}
        <View style={styles.sgWrap}>
          <View style={styles.sgLabelRow}>
            <Text style={styles.sgLabel}>Solve times this week</Text>
            <Text style={styles.sgLabelSub}>mins</Text>
          </View>
          <View style={styles.sgBars}>
            <View style={[styles.sgb, { height: '55%' }]} />
            <View style={[styles.sgb, { height: '70%' }]} />
            <View style={[styles.sgb, { height: '20%', backgroundColor: theme.colors.outline, borderColor: theme.colors.border }]} />
            <View style={[styles.sgb, { height: '80%' }]} />
            <View style={[styles.sgb, { height: '50%' }]} />
            <View style={[styles.sgb, { height: '65%' }]} />
            <View style={[styles.sgb, { height: '40%', backgroundColor: theme.colors.secondary, borderColor: theme.colors.secondary }]} />
          </View>
          <View style={styles.sgDays}>
            <Text style={styles.sgd}>Mo</Text>
            <Text style={styles.sgd}>Tu</Text>
            <Text style={[styles.sgd, { color: theme.colors.tertiary }]}>We</Text>
            <Text style={styles.sgd}>Th</Text>
            <Text style={styles.sgd}>Fr</Text>
            <Text style={styles.sgd}>Sa</Text>
            <Text style={[styles.sgd, { color: theme.colors.secondary }]}>Su</Text>
          </View>
        </View>

        {/* Badges */}
        <View style={styles.badgesWrap}>
          <View style={styles.badgesLabelRow}>
            <Text style={styles.badgesLabel}>Badges</Text>
            <Text style={styles.badgesAll}>see all</Text>
          </View>
          <View style={styles.badgesGrid}>
            <View style={[styles.bdg, styles.bdgE]}>
              <Ionicons name="flame" size={13} color={theme.colors.primary} />
              <Text style={[styles.bdgLbl, { color: theme.colors.primary }]}>14 streak</Text>
            </View>
            <View style={[styles.bdg, styles.bdgGold]}>
              <Ionicons name="star" size={13} color={theme.colors.coin} />
              <Text style={[styles.bdgLbl, { color: theme.colors.coin }]}>45 stars</Text>
            </View>
            <View style={[styles.bdg, styles.bdgTeal]}>
              <Ionicons name="bulb" size={13} color={theme.colors.mintDark} />
              <Text style={[styles.bdgLbl, { color: theme.colors.mintDark }]}>no hints</Text>
            </View>
            <View style={[styles.bdg, styles.bdgE]}>
              <Ionicons name="extension-puzzle" size={13} color={theme.colors.primary} />
              <Text style={[styles.bdgLbl, { color: theme.colors.primary }]}>100 plays</Text>
            </View>
            <View style={styles.bdg}>
              <Ionicons name="trophy-outline" size={13} color={theme.colors.textMuted} />
              <Text style={styles.bdgLbl}>locked</Text>
            </View>
            <View style={styles.bdg}>
              <Ionicons name="ribbon-outline" size={13} color={theme.colors.textMuted} />
              <Text style={styles.bdgLbl}>locked</Text>
            </View>
            <View style={styles.bdg}>
              <Ionicons name="shield-outline" size={13} color={theme.colors.textMuted} />
              <Text style={styles.bdgLbl}>locked</Text>
            </View>
            <View style={styles.bdg}>
              <Ionicons name="rocket-outline" size={13} color={theme.colors.textMuted} />
              <Text style={styles.bdgLbl}>locked</Text>
            </View>
            <View style={styles.bdg}>
              <Ionicons name="medal-outline" size={13} color={theme.colors.textMuted} />
              <Text style={styles.bdgLbl}>locked</Text>
            </View>
            <View style={[styles.bdg, { backgroundColor: theme.colors.background, borderStyle: 'dashed', borderColor: theme.colors.outline }]}>
              <Feather name="more-horizontal" size={13} color={theme.colors.textMuted} />
              <Text style={[styles.bdgLbl, { color: theme.colors.textMuted }]}>+6</Text>
            </View>
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.actWrap}>
          <Text style={styles.actLabel}>Recent activity</Text>
          <View style={styles.actList}>
            <View style={[styles.actRow, { borderTopLeftRadius: 12, borderTopRightRadius: 12 }]}>
              <View style={[styles.actIc, { backgroundColor: theme.colors.lavender }]}>
                <Feather name="sun" size={12} color={theme.colors.secondary} />
              </View>
              <View style={styles.actBody}>
                <Text style={styles.actName}>Daily · Sunday</Text>
                <Text style={styles.actSub}>Medium 5×5</Text>
              </View>
              <View style={styles.actRight}>
                <Text style={styles.actStars}>★★★</Text>
                <Text style={styles.actTime}>2:14</Text>
              </View>
            </View>

            <View style={styles.actRow}>
              <View style={[styles.actIc, { backgroundColor: theme.colors.mint }]}>
                <Feather name="grid" size={12} color={theme.colors.mintDark} />
              </View>
              <View style={styles.actBody}>
                <Text style={styles.actName}>Level 15 · Beginner</Text>
                <Text style={styles.actSub}>Easy 4×4</Text>
              </View>
              <View style={styles.actRight}>
                <Text style={styles.actStars}>★★★</Text>
                <Text style={styles.actTime}>1:47</Text>
              </View>
            </View>

            <View style={[styles.actRow, { borderBottomWidth: 0, borderBottomLeftRadius: 12, borderBottomRightRadius: 12 }]}>
              <View style={[styles.actIc, { backgroundColor: 'rgba(239, 159, 39, 0.1)' }]}>
                <Feather name="award" size={12} color={theme.colors.coin} />
              </View>
              <View style={styles.actBody}>
                <Text style={styles.actName}>Weekly · Puzzle 3</Text>
                <Text style={styles.actSub}>Hard 7×7</Text>
              </View>
              <View style={styles.actRight}>
                <Text style={[styles.actStars, { color: theme.colors.textMuted }]}>★★☆</Text>
                <Text style={styles.actTime}>4:02</Text>
              </View>
            </View>
          </View>
        </View>

      </ScrollView>
    </ScreenLayout>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    paddingVertical: 12,
    gap: 16,
  },
  pfHdr: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 4,
  },
  pfTitle: {
    fontSize: 18,
    fontWeight: '500',
    color: theme.colors.text,
  },
  pfSetBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: theme.colors.lavender,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pfHero: {
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 2,
  },
  pfAvWrap: {
    position: 'relative',
    marginBottom: 4,
  },
  pfAv: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.colors.lavender,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pfAvText: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.primary,
  },
  pfAvEdit: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: theme.colors.primary,
    borderWidth: 1.5,
    borderColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pfName: {
    fontSize: 16,
    fontWeight: '500',
    color: theme.colors.text,
    letterSpacing: -0.3,
  },
  pfHandle: {
    fontSize: 11,
    color: theme.colors.textMuted,
    marginTop: 1,
  },
  pfJoin: {
    fontSize: 9,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  pfCoinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 4,
  },
  coinChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(239, 159, 39, 0.1)',
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'rgba(239, 159, 39, 0.3)',
  },
  coinN: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.coin,
  },
  coinAdd: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(239, 159, 39, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(239, 159, 39, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pfStats: {
    flexDirection: 'row',
    gap: 6,
    marginHorizontal: 18,
    marginBottom: 4,
  },
  psc: {
    flex: 1,
    backgroundColor: theme.colors.surfaceContainer,
    borderRadius: 12,
    paddingVertical: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  psv: {
    fontSize: 13,
    fontWeight: '500',
    color: theme.colors.text,
  },
  psl: {
    fontSize: 8,
    color: theme.colors.textMuted,
    marginTop: 2,
  },
  sgWrap: {
    marginHorizontal: 18,
    marginBottom: 4,
  },
  sgLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 3,
  },
  sgLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: theme.colors.textMuted,
  },
  sgLabelSub: {
    fontSize: 8,
    color: theme.colors.textMuted,
  },
  sgBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
    height: 32,
  },
  sgb: {
    flex: 1,
    borderRadius: 2,
    borderWidth: 1,
    minHeight: 4,
    backgroundColor: theme.colors.lavender,
    borderColor: theme.colors.primary,
  },
  sgDays: {
    flexDirection: 'row',
    gap: 3,
    marginTop: 2,
  },
  sgd: {
    flex: 1,
    fontSize: 8,
    color: theme.colors.textMuted,
    textAlign: 'center',
  },
  badgesWrap: {
    marginHorizontal: 18,
    marginBottom: 4,
  },
  badgesLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 3,
  },
  badgesLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: theme.colors.textMuted,
  },
  badgesAll: {
    fontSize: 10,
    color: theme.colors.primary,
  },
  badgesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
  },
  bdg: {
    width: '18%', // 5 items per row
    aspectRatio: 1,
    borderRadius: 10,
    backgroundColor: theme.colors.surfaceContainer,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  bdgE: {
    backgroundColor: theme.colors.lavender,
    borderColor: theme.colors.primary,
  },
  bdgGold: {
    backgroundColor: 'rgba(239, 159, 39, 0.1)',
    borderColor: 'rgba(239, 159, 39, 0.3)',
  },
  bdgTeal: {
    backgroundColor: theme.colors.mint,
    borderColor: theme.colors.mintDark,
  },
  bdgLbl: {
    fontSize: 7,
    color: theme.colors.textMuted,
  },
  actWrap: {
    marginHorizontal: 18,
    marginBottom: 2,
  },
  actLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: theme.colors.textMuted,
    marginBottom: 3,
  },
  actList: {
    flexDirection: 'column',
    gap: 1,
  },
  actRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: theme.colors.surfaceContainer,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.outline,
  },
  actIc: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actBody: {
    flex: 1,
  },
  actName: {
    fontSize: 11,
    color: theme.colors.text,
  },
  actSub: {
    fontSize: 9,
    color: theme.colors.textMuted,
    marginTop: 1,
  },
  actRight: {
    alignItems: 'flex-end',
  },
  actStars: {
    fontSize: 10,
    color: theme.colors.coin,
  },
  actTime: {
    fontSize: 9,
    color: theme.colors.textMuted,
    marginTop: 1,
  },
}));
