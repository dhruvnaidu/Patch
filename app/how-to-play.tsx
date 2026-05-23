import React from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, Dimensions, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../src/styles/theme';
import BouncyPressable from '../src/components/BouncyPressable';

export default function HowToPlayScreen() {
  const router = useRouter();
  const { colors, gradients } = useTheme();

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
        <Text style={[styles.headerTitle, { color: colors.text }]}>How to Play</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Section 1: The Goal */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>The Goal</Text>
          <Text style={[styles.bodyText, { color: colors.text }]}>
            Stitch the colorful fabric patches onto the grid. Every single cell on the board must be covered by exactly one patch with no gaps and no overlaps.
          </Text>
        </View>

        {/* Section 2: Clue Types */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>Clue Types</Text>
          <View style={styles.clueGrid}>
            <View style={[styles.clueCard, { backgroundColor: colors.surface }]}>
              <Text style={styles.clueIcon}>🔢</Text>
              <Text style={[styles.clueName, { color: colors.text }]}>Number</Text>
              <Text style={[styles.clueDesc, { color: colors.textMuted }]}>
                Tells you the patch cell area. Leaves shape orientation open.
              </Text>
            </View>
            <View style={[styles.clueCard, { backgroundColor: colors.surface }]}>
              <Text style={styles.clueIcon}>☐</Text>
              <Text style={[styles.clueName, { color: colors.text }]}>Square (☐)</Text>
              <Text style={[styles.clueDesc, { color: colors.textMuted }]}>
                Patch width must equal height. (e.g. 2×2, 3×3).
              </Text>
            </View>
            <View style={[styles.clueCard, { backgroundColor: colors.surface }]}>
              <Text style={styles.clueIcon}>▬</Text>
              <Text style={[styles.clueName, { color: colors.text }]}>Wide (▬)</Text>
              <Text style={[styles.clueDesc, { color: colors.textMuted }]}>
                Patch width must be greater than height (horizontal).
              </Text>
            </View>
            <View style={[styles.clueCard, { backgroundColor: colors.surface }]}>
              <Text style={styles.clueIcon}>▮</Text>
              <Text style={[styles.clueName, { color: colors.text }]}>Tall (▮)</Text>
              <Text style={[styles.clueDesc, { color: colors.textMuted }]}>
                Patch height must be greater than width (vertical).
              </Text>
            </View>
          </View>
        </View>

        {/* Section 3: How to Draw */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>How to Draw</Text>
          <View style={styles.drawStepsStrip}>
            <View style={[styles.stepItem, { backgroundColor: colors.surface }]}>
              <View style={[styles.stepBadge, { backgroundColor: colors.primary }]}>
                <Text style={styles.stepBadgeText}>1</Text>
              </View>
              <Text style={[styles.stepText, { color: colors.text }]}>Find a Clue</Text>
            </View>
            <View style={[styles.stepItem, { backgroundColor: colors.surface }]}>
              <View style={[styles.stepBadge, { backgroundColor: colors.primary }]}>
                <Text style={styles.stepBadgeText}>2</Text>
              </View>
              <Text style={[styles.stepText, { color: colors.text }]}>Drag to Draw</Text>
            </View>
            <View style={[styles.stepItem, { backgroundColor: colors.surface }]}>
              <View style={[styles.stepBadge, { backgroundColor: colors.primary }]}>
                <Text style={styles.stepBadgeText}>3</Text>
              </View>
              <Text style={[styles.stepText, { color: colors.text }]}>Release to Place</Text>
            </View>
          </View>
        </View>

        {/* Section 4: Tips */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>Tips & Strategies</Text>
          <View style={[styles.tipRow, { borderLeftColor: colors.primary }]}>
            <Text style={styles.tipIcon}>💡</Text>
            <View style={styles.tipTextCol}>
              <Text style={[styles.tipTitle, { color: colors.text }]}>Start with combos</Text>
              <Text style={[styles.tipDesc, { color: colors.textMuted }]}>
                A cell containing both a number and shape constraints is extremely locked down. Find them first!
              </Text>
            </View>
          </View>
          <View style={[styles.tipRow, { borderLeftColor: colors.primary }]}>
            <Text style={styles.tipIcon}>📐</Text>
            <View style={styles.tipTextCol}>
              <Text style={[styles.tipTitle, { color: colors.text }]}>Corners are forced</Text>
              <Text style={[styles.tipDesc, { color: colors.textMuted }]}>
                Corner cells have fewer directions to grow. Think about which clue must cover each corner.
              </Text>
            </View>
          </View>
          <View style={[styles.tipRow, { borderLeftColor: colors.primary }]}>
            <Text style={styles.tipIcon}>⚓</Text>
            <View style={styles.tipTextCol}>
              <Text style={[styles.tipTitle, { color: colors.text }]}>Small primes are anchors</Text>
              <Text style={[styles.tipDesc, { color: colors.textMuted }]}>
                Clues like 2, 3, or 5 cells have very limited dimensional layout configurations. Use them to anchor solutions.
              </Text>
            </View>
          </View>
        </View>

        {/* Section 5: Stars */}
        <View style={[styles.section, { marginBottom: 32 }]}>
          <Text style={[styles.sectionTitle, { color: colors.primary }]}>Stars & Ratings</Text>
          <View style={styles.starConditionRow}>
            <Text style={styles.starStarsText}>★★★</Text>
            <Text style={[styles.starConditionDesc, { color: colors.text }]}>
              Completed with no hints used and no mistakes made.
            </Text>
          </View>
          <View style={styles.starConditionRow}>
            <Text style={styles.starStarsText}>★★☆</Text>
            <Text style={[styles.starConditionDesc, { color: colors.text }]}>
              Completed using 1 hint OR making 1–2 mistakes.
            </Text>
          </View>
          <View style={styles.starConditionRow}>
            <Text style={styles.starStarsText}>★☆☆</Text>
            <Text style={[styles.starConditionDesc, { color: colors.text }]}>
              Completed with multiple hints or many mistakes.
            </Text>
          </View>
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
  scrollContainer: {
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 30,
  },
  section: {
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  bodyText: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '500',
  },
  clueGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 4,
  },
  clueCard: {
    width: '48%',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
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
  clueIcon: {
    fontSize: 24,
    marginBottom: 6,
  },
  clueName: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  clueDesc: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
    lineHeight: 15,
  },
  drawStepsStrip: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  stepItem: {
    flex: 1,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  stepBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  stepBadgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  stepText: {
    fontSize: 11,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  tipRow: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderLeftWidth: 4,
    marginBottom: 10,
    gap: 12,
  },
  tipIcon: {
    fontSize: 20,
  },
  tipTextCol: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  tipDesc: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 17,
    marginTop: 2,
  },
  starConditionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 6,
    gap: 12,
  },
  starStarsText: {
    fontSize: 18,
    fontWeight: '900',
    color: '#E9A825',
    width: 60,
  },
  starConditionDesc: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
});
