import React, { useState, useEffect } from 'react';
import { View, Text, SafeAreaView, Pressable, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { Feather, Ionicons } from '@expo/vector-icons';
import PuzzleBoard from '../src/components/PuzzleBoard';
import Confetti from '../src/components/Confetti';
import { useGameStore, Puzzle } from '../src/store/useGameStore';
import { playSound } from '../src/utils/soundManager';

const TUTORIAL_PUZZLES: { puzzle: Puzzle; tooltip: string; title: string }[] = [
  {
    title: 'The Basics',
    tooltip: 'Welcome to Patches! Drag your finger over the clue to create a patch. The number "4" means your patch must cover exactly 4 squares.',
    puzzle: {
      id: 1000, date: '', difficulty: 'tutorial',
      grid: { rows: 3, cols: 3 },
      clues: [{ row: 1, col: 1, area: 4 }]
    }
  },
  {
    title: 'No Overlaps',
    tooltip: 'Great! Now cover both clues. Patches cannot overlap each other, and every single square on the board must be covered to win.',
    puzzle: {
      id: 1001, date: '', difficulty: 'tutorial',
      grid: { rows: 3, cols: 3 },
      clues: [{ row: 0, col: 0, area: 4 }, { row: 1, col: 2, area: 5 }]
    }
  },
  {
    title: 'Large Patches',
    tooltip: 'Sometimes clues will ask for very large patches. A "6" means your patch must cover 6 squares. Give it a try!',
    puzzle: {
      id: 1002, date: '', difficulty: 'tutorial',
      grid: { rows: 3, cols: 3 },
      clues: [{ row: 0, col: 0, area: 2 }, { row: 1, col: 1, area: 6 }]
    }
  }
];

export default function TutorialScreen() {
  const router = useRouter();
  const { theme } = useUnistyles();
  const [step, setStep] = useState(0);

  const {
    loadPuzzle,
    showCompleteOverlay,
    setShowCompleteOverlay,
    completeTutorial
  } = useGameStore();

  useEffect(() => {
    // Load the puzzle for the current step
    loadPuzzle(TUTORIAL_PUZZLES[step].puzzle);
    setShowCompleteOverlay(false);
  }, [step]);

  const handleNext = async () => {
    await playSound('click');
    if (step < TUTORIAL_PUZZLES.length - 1) {
      setStep(s => s + 1);
    } else {
      completeTutorial();
      router.replace('/(tabs)');
    }
  };

  const currentStepData = TUTORIAL_PUZZLES[step];

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Tutorial ({step + 1}/{TUTORIAL_PUZZLES.length})</Text>
      </View>

      <View style={styles.tooltipBox}>
        <Ionicons name="information-circle" size={24} color={theme.colors.primary} style={{ marginTop: 2 }} />
        <View style={{ flex: 1 }}>
          <Text style={styles.tooltipTitle}>{currentStepData.title}</Text>
          <Text style={styles.tooltipText}>{currentStepData.tooltip}</Text>
        </View>
      </View>

      <View style={styles.boardWrap}>
        <PuzzleBoard />
      </View>

      {/* Tutorial Win Modal */}
      <Modal visible={showCompleteOverlay} transparent animationType="fade">
        <View style={styles.modalBg}>
          <Confetti active={showCompleteOverlay} />
          <View style={styles.winCard}>
            <Text style={styles.winTitle}>Nice job!</Text>
            
            <Pressable style={styles.btnNext} onPress={handleNext}>
              <Text style={styles.btnNextText}>{step < TUTORIAL_PUZZLES.length - 1 ? 'Next Lesson' : 'Start Playing'}</Text>
              <Feather name="arrow-right" size={18} color={theme.colors.surface} />
            </Pressable>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create((theme) => ({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  headerText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.textMuted,
  },
  tooltipBox: {
    flexDirection: 'row',
    marginHorizontal: 18,
    backgroundColor: theme.colors.surfaceContainer,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: theme.colors.outline,
    marginBottom: 32,
  },
  tooltipTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.primary,
    marginBottom: 4,
  },
  tooltipText: {
    fontSize: 14,
    color: theme.colors.text,
    lineHeight: 20,
  },
  boardWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 60,
  },
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  winCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 32,
    alignItems: 'center',
    ...theme.plushShadow(theme.colors.surface, theme.colors.shadow),
  },
  winTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 24,
  },
  btnNext: {
    flexDirection: 'row',
    width: '100%',
    backgroundColor: theme.colors.primary,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnNextText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.surface,
  },
}));
