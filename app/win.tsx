import React, { useEffect } from 'react';
import { Text, View, SafeAreaView, Share, Dimensions } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Feather, Ionicons } from '@expo/vector-icons';
import { useUnistyles } from 'react-native-unistyles';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withDelay, 
  withSpring, 
  withSequence, 
  withTiming 
} from 'react-native-reanimated';
import { useGameStore } from '../src/store/useGameStore';
import StarRating from '../src/components/StarRating';
import BouncyPressable from '../src/components/BouncyPressable';
import { playSound } from '../src/utils/soundManager';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

export default function WinScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { theme } = useUnistyles();
  const { currentStreak, coins, puzzle, patches } = useGameStore();

  const id = params.id ? Number(params.id) : 0;
  const difficulty = (params.difficulty as string) || 'easy';
  const time = params.time ? Number(params.time) : 0;
  const hints = params.hints ? Number(params.hints) : 0;
  const mistakes = params.mistakes ? Number(params.mistakes) : 0;

  // Level mode params
  const mode = (params.mode as string) || 'free';
  const levelDifficulty = (params.levelDifficulty as string) || difficulty;
  const levelIndex = params.levelIndex ? Number(params.levelIndex) : 0;

  // Shared values for entry animation
  const scale = useSharedValue(0.5);
  const opacity = useSharedValue(0);
  const streakScale = useSharedValue(0.8);
  const buttonY = useSharedValue(50);

  // Calculate stars
  let stars = 1;
  if (time < 45 && hints === 0) stars = 3;
  else if (time < 90 || hints <= 1) stars = 2;

  // Dynamic coin rewards display
  const getCoinsEarned = () => {
    if (mode === 'daily') {
      return hints === 0 ? 50 : 30;
    }
    if (mode === 'weekly') {
      return id === 5 ? 200 : 0;
    }
    return stars === 3 ? 10 : 0;
  };

  const coinsEarned = getCoinsEarned();

  useEffect(() => {
    // Play win fanfare
    playSound('chime-win');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Run animations
    scale.value = withSpring(1, { damping: 10, stiffness: 80 });
    opacity.value = withTiming(1, { duration: 600 });
    streakScale.value = withDelay(400, withSpring(1, { damping: 12, stiffness: 100 }));
    buttonY.value = withDelay(600, withSpring(0, { damping: 12, stiffness: 100 }));
  }, []);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const getPatchColor = (clueIndex: number) => {
    const colorIndex = clueIndex % (theme.patchThemes?.length || 5);
    return theme.patchThemes?.[colorIndex] || { fill: '#1C1A3A', border: '#534AB7', text: '#AFA9EC' };
  };

  // Generate emoji text grid
  const getEmojiGrid = () => {
    if (!puzzle) return '';
    const { rows, cols } = puzzle.grid;
    let grid: string[][] = Array.from({ length: rows }, () => Array(cols).fill('⬛'));
    
    patches.forEach((patch) => {
      const colorIndex = patch.clueIndex % 5;
      const emojis = ['🟪', '🟦', '🟧', '🟨', '🟥'];
      const emoji = emojis[colorIndex] || '🟪';
      
      for (let r = patch.row; r < patch.row + patch.height; r++) {
        for (let c = patch.col; c < patch.col + patch.width; c++) {
          if (r >= 0 && r < rows && c >= 0 && c < cols) {
            grid[r][c] = emoji;
          }
        }
      }
    });

    return grid.map(row => row.join('')).join('\n');
  };

  const handleShare = async () => {
    await playSound('click');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const emojiGrid = getEmojiGrid();
    const diffLabel = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
    
    const message = `Patches Puzzle #${id} (${diffLabel}) Solved! 🧩\n` +
      `⏱️ ${formatTime(time)} | 💡 ${hints} hints | ❌ ${mistakes} mistakes\n\n` +
      `My Solution:\n${emojiGrid}\n\n` +
      `Play Patches!`;

    try {
      await Share.share({ message });
    } catch (error) {
      console.warn('Sharing failed:', error);
    }
  };

  const handleNext = async () => {
    await playSound('click');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // If level mode, go back to that difficulty's level select
    if (mode === 'level' && levelDifficulty) {
      router.replace({
        pathname: '/level-select',
        params: { id: levelDifficulty },
      });
    } else if (mode === 'daily' || mode === 'weekly') {
      router.replace('/(tabs)/challenges');
    } else {
      // Default: go to levels hub
      router.replace('/(tabs)/levels');
    }
  };

  // Animated styles
  const contentStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const streakBannerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: streakScale.value }],
    opacity: opacity.value,
  }));

  const actionStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: buttonY.value }],
    opacity: opacity.value,
  }));

  // Render visual grid representation
  const renderVisualGrid = () => {
    if (!puzzle) return null;
    const { rows, cols } = puzzle.grid;
    const maxDimension = 140;
    const previewCellSize = maxDimension / Math.max(rows, cols);

    return (
      <View style={[styles.visualGridContainer, { width: maxDimension, height: maxDimension }]}>
        {Array.from({ length: rows }).map((_, r) => (
          <View key={r} style={styles.gridRow}>
            {Array.from({ length: cols }).map((_, c) => {
              // Find patch covering this cell
              const patch = patches.find(
                p => r >= p.row && r < p.row + p.height && c >= p.col && c < p.col + p.width
              );
              const patchTheme = patch ? getPatchColor(patch.clueIndex) : null;
              
              return (
                <View
                  key={c}
                  style={[
                    styles.gridCell,
                    {
                      width: previewCellSize,
                      height: previewCellSize,
                      backgroundColor: patchTheme ? patchTheme.fill : '#141414',
                      borderColor: patchTheme ? patchTheme.border : '#1E1E1E',
                      borderRadius: Math.max(2, previewCellSize * 0.15),
                    }
                  ]}
                />
              );
            })}
          </View>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Animated.ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[styles.mainCard, contentStyle]}>
          {/* Centered puzzle icon inside a purple ring */}
          <View style={styles.iconRing}>
            <View style={styles.iconBg}>
              <Ionicons name="extension-puzzle" size={42} color="#AFA9EC" />
            </View>
          </View>

          {/* Title */}
          <Text style={styles.title}>Solved!</Text>
          <Text style={styles.subtitle}>Level {id} · {difficulty.toUpperCase()}</Text>

          {/* Star Rating */}
          <View style={styles.starsContainer}>
            <StarRating stars={stars} size={38} gap={10} />
          </View>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Time</Text>
              <Text style={styles.statValue}>{formatTime(time)}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Hints</Text>
              <Text style={styles.statValue}>{hints}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Mistakes</Text>
              <Text style={styles.statValue}>{mistakes}</Text>
            </View>
          </View>

          {/* Visual Mini Grid */}
          <View style={styles.visualGridSection}>
            <Text style={styles.gridSectionTitle}>Your Solution</Text>
            {renderVisualGrid()}
          </View>
        </Animated.View>

        {/* Streak Continuation Banner (Teal) */}
        <Animated.View style={[styles.streakBanner, streakBannerStyle]}>
          <View style={styles.streakIconContainer}>
            <Ionicons name="flame" size={20} color="#5DCAA5" />
          </View>
          <View style={styles.streakInfo}>
            <Text style={styles.streakTitle}>Streak Continues!</Text>
            <Text style={styles.streakText}>{currentStreak} days of brain training</Text>
          </View>
          {coinsEarned > 0 && (
            <View style={styles.coinBadge}>
              <Text style={styles.coinText}>+{coinsEarned} 🪙</Text>
            </View>
          )}
        </Animated.View>

        {/* Action Buttons */}
        <Animated.View style={[styles.actionsContainer, actionStyle]}>
          <BouncyPressable style={styles.shareBtn} onPress={handleShare}>
            <Feather name="share-2" size={18} color="#F5F3EE" />
            <Text style={styles.shareBtnText}>Share Solution</Text>
          </BouncyPressable>

          <BouncyPressable style={styles.ctaBtn} onPress={handleNext}>
            <Text style={styles.ctaBtnText}>
              {mode === 'daily' || mode === 'weekly' ? 'Back to Challenges' : 'Back to Levels'}
            </Text>
            <Feather name="arrow-right" size={18} color="#0D0D0D" />
          </BouncyPressable>
        </Animated.View>
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D', // Fixed Dark theme bg
  },
  scrollContent: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 40,
  },
  mainCard: {
    width: '100%',
    backgroundColor: '#141414', // Surface
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#1E1E1E', // Border
    paddingTop: 32,
    paddingBottom: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  iconRing: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: '#534AB7', // Purple Accent border
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    backgroundColor: '#1C1A3A', // Purple Accent dim
  },
  iconBg: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: '#12112A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: theme.fontFamily.display || 'Nunito_900Black',
    fontSize: 28,
    fontWeight: '900',
    color: '#F5F3EE', // Text primary
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: theme.fontFamily.body || 'Nunito_600SemiBold',
    fontSize: 13,
    fontWeight: '700',
    color: '#888888', // Text secondary
    textAlign: 'center',
    marginTop: 4,
    letterSpacing: 0.5,
  },
  starsContainer: {
    marginTop: 20,
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
    backgroundColor: '#1A1A1A', // Surface raised
    borderRadius: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#1E1E1E',
    marginBottom: 24,
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontFamily: theme.fontFamily.body,
    fontSize: 11,
    color: '#888888',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statValue: {
    fontFamily: theme.fontFamily.display,
    fontSize: 18,
    color: '#F5F3EE',
    fontWeight: '900',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#1E1E1E',
  },
  visualGridSection: {
    alignItems: 'center',
    width: '100%',
  },
  gridSectionTitle: {
    fontFamily: theme.fontFamily.body,
    fontSize: 12,
    color: '#888888',
    fontWeight: '700',
    marginBottom: 12,
  },
  visualGridContainer: {
    borderWidth: 2,
    borderColor: '#1E1E1E',
    borderRadius: 8,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0D0D0D',
  },
  gridRow: {
    flexDirection: 'row',
  },
  gridCell: {
    borderWidth: 0.5,
  },
  streakBanner: {
    width: '100%',
    backgroundColor: '#091912', // Accent teal dim
    borderWidth: 1.5,
    borderColor: '#0F6E56', // Accent teal
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  streakIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(15, 110, 86, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  streakInfo: {
    flex: 1,
  },
  streakTitle: {
    fontFamily: theme.fontFamily.display,
    fontSize: 14,
    fontWeight: '900',
    color: '#5DCAA5', // Teal text
  },
  streakText: {
    fontFamily: theme.fontFamily.body,
    fontSize: 11,
    color: '#888888',
    marginTop: 1,
  },
  coinBadge: {
    backgroundColor: 'rgba(239, 159, 39, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(239, 159, 39, 0.3)',
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  coinText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#EF9F27',
  },
  actionsContainer: {
    width: '100%',
    flexDirection: 'row',
    gap: 12,
  },
  shareBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E1E1E',
    borderWidth: 1.5,
    borderColor: '#2A2A2A',
    borderRadius: 14,
    height: 52,
    gap: 8,
  },
  shareBtnText: {
    fontFamily: theme.fontFamily.body,
    color: '#F5F3EE',
    fontSize: 14,
    fontWeight: '700',
  },
  ctaBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#534AB7', // Accent purple
    borderRadius: 14,
    height: 52,
    gap: 8,
  },
  ctaBtnText: {
    fontFamily: theme.fontFamily.display,
    color: '#F5F3EE',
    fontSize: 14,
    fontWeight: '900',
  },
}));
