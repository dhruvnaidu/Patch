import '../styles/theme';
import React from 'react';
import { Text, View, Modal, Pressable, Platform, Dimensions } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import BouncyPressable from './BouncyPressable';
import PremiumButton from './PremiumButton';

interface HowToPlayModalProps {
  visible: boolean;
  isTutorial?: boolean;
  onClose: () => void;
  onPlay?: () => void;
}

const { width: windowWidth } = Dimensions.get('window');
const contentWidth = Math.min(windowWidth * 0.95, 480);

export default function HowToPlayModal({
  visible,
  isTutorial = false,
  onClose,
  onPlay,
}: HowToPlayModalProps) {
  const { theme } = useUnistyles();
  const router = useRouter();

  const handlePlayPress = () => {
    if (onPlay) {
      onPlay();
    } else {
      onClose();
    }
  };

  const handleFullGuidePress = () => {
    onClose();
    router.push('/how-to-play');
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.cardContainer}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>How to Play</Text>
            {!isTutorial && (
              <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={15}>
                <Feather name="x" size={20} color={theme.colors.textMuted} />
              </Pressable>
            )}
          </View>

          {/* Steps Grid */}
          <View style={styles.stepsGrid}>
            {/* Step 1 */}
            <View style={styles.stepCard}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>1</Text>
              </View>
              <Text style={styles.stepTitle}>Read the clue</Text>
              <Text style={styles.stepDesc}>
                Each cell shows a <Text style={styles.semibold}>shape type</Text> and a <Text style={styles.semibold}>number</Text> of cells to fill.
              </Text>
            </View>

            {/* Step 2 */}
            <View style={styles.stepCard}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>2</Text>
              </View>
              <Text style={styles.stepTitle}>Drag to draw</Text>
              <Text style={styles.stepDesc}>
                <Text style={styles.semibold}>Drag</Text> across the grid to draw a rectangle matching the clue.
              </Text>
            </View>

            {/* Step 3 */}
            <View style={styles.stepCard}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>3</Text>
              </View>
              <Text style={styles.stepTitle}>Fill every cell</Text>
              <Text style={styles.stepDesc}>
                Cover <Text style={styles.semibold}>every cell exactly once</Text>. Tap a patch to remove it.
              </Text>
            </View>

            {/* Step 4 */}
            <View style={styles.stepCard}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>4</Text>
              </View>
              <Text style={styles.stepTitle}>Use tools</Text>
              <Text style={styles.stepDesc}>
                <Text style={styles.semibold}>Undo</Text> last move · <Text style={styles.semibold}>Hint</Text> reveals one patch (caps ⭐ ⭐)
              </Text>
            </View>
          </View>

          {/* Shape Types Section */}
          <Text style={styles.shapesHeader}>Five shape types:</Text>
          <View style={styles.shapesRow}>
            {/* Square */}
            <View style={styles.shapeCard}>
              <View style={styles.shapeIconBox}>
                <View style={[styles.solidSquare, { width: 14, height: 14 }]} />
              </View>
              <Text style={styles.shapeName}>Square</Text>
              <Text style={styles.shapeFormula}>W = H</Text>
            </View>

            {/* Wide */}
            <View style={styles.shapeCard}>
              <View style={styles.shapeIconBox}>
                <View style={[styles.solidSquare, { width: 18, height: 10 }]} />
              </View>
              <Text style={styles.shapeName}>Wide</Text>
              <Text style={styles.shapeFormula}>W &gt; H</Text>
            </View>

            {/* Tall */}
            <View style={styles.shapeCard}>
              <View style={styles.shapeIconBox}>
                <View style={[styles.solidSquare, { width: 10, height: 18 }]} />
              </View>
              <Text style={styles.shapeName}>Tall</Text>
              <Text style={styles.shapeFormula}>H &gt; W</Text>
            </View>

            {/* Free */}
            <View style={styles.shapeCard}>
              <View style={styles.shapeIconBox}>
                <View style={styles.freeIconContainer}>
                  <View style={[styles.outlineSquare, { top: 0, left: 0 }]} />
                  <View style={[styles.outlineSquare, { top: 4, left: 4 }]} />
                </View>
              </View>
              <Text style={styles.shapeName}>Free</Text>
              <Text style={styles.shapeFormula}>Any shape, fixed size</Text>
            </View>

            {/* Any */}
            <View style={styles.shapeCard}>
              <View style={styles.shapeIconBox}>
                <View style={styles.dashedSquare} />
              </View>
              <Text style={styles.shapeName}>Any</Text>
              <Text style={styles.shapeFormula}>No constraints</Text>
            </View>
          </View>

          {/* Bottom Buttons */}
          <View style={styles.buttonRow}>
            <Pressable
              style={[styles.playBtn, { backgroundColor: theme.colors.softCoral }]}
              onPress={handlePlayPress}
            >
              <Text style={styles.playBtnText}>Got it — let's play!</Text>
            </Pressable>

            <BouncyPressable
              style={[styles.guideBtn, { borderColor: theme.colors.outline }]}
              onPress={handleFullGuidePress}
            >
              <Text style={[styles.guideBtnText, { color: theme.colors.textSecondary }]}>
                Full guide →
              </Text>
            </BouncyPressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create((theme) => ({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContainer: {
    width: contentWidth,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xxl,
    borderWidth: 1.5,
    borderColor: theme.colors.outline,
    padding: 24,
    ...theme.plushShadow(theme.colors.surface, theme.colors.shadow),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: theme.colors.text,
    fontFamily: theme.fontFamily.display,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: theme.borderRadius.full,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surfaceContainer,
  },
  stepsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  stepCard: {
    width: '48%',
    backgroundColor: theme.colors.surfaceContainerLow,
    borderRadius: theme.borderRadius.xl,
    padding: 12,
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  badge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.softCoral,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '900',
  },
  stepTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: theme.colors.text,
    fontFamily: theme.fontFamily.display,
    marginBottom: 4,
  },
  stepDesc: {
    fontSize: 11,
    color: theme.colors.textSecondary,
    lineHeight: 15,
    fontFamily: theme.fontFamily.body,
  },
  semibold: {
    fontWeight: '700',
    color: theme.colors.text,
  },
  shapesHeader: {
    fontSize: 12,
    fontWeight: '900',
    color: theme.colors.textMuted,
    fontFamily: theme.fontFamily.display,
    textAlign: 'center',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  shapesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  shapeCard: {
    width: '18%',
    backgroundColor: theme.colors.surfaceContainerLow,
    borderRadius: theme.borderRadius.default,
    paddingVertical: 8,
    paddingHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.outline,
  },
  shapeIconBox: {
    height: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  solidSquare: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 2,
  },
  freeIconContainer: {
    width: 20,
    height: 20,
    position: 'relative',
  },
  outlineSquare: {
    width: 14,
    height: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(0,0,0,0.5)',
    borderRadius: 2,
    position: 'absolute',
    backgroundColor: 'transparent',
  },
  dashedSquare: {
    width: 16,
    height: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(0,0,0,0.5)',
    borderStyle: 'dashed',
    borderRadius: 2,
  },
  shapeName: {
    fontSize: 10,
    fontWeight: '900',
    color: theme.colors.text,
    fontFamily: theme.fontFamily.display,
    textAlign: 'center',
  },
  shapeFormula: {
    fontSize: 8,
    color: theme.colors.textMuted,
    fontFamily: theme.fontFamily.body,
    textAlign: 'center',
    marginTop: 2,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  playBtn: {
    flex: 1.5,
    paddingVertical: 14,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
      default: {},
    }),
  },
  playBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '900',
    fontFamily: theme.fontFamily.display,
  },
  guideBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  guideBtnText: {
    fontSize: 13,
    fontWeight: '900',
    fontFamily: theme.fontFamily.display,
  },
}));
