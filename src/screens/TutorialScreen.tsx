import React, { useRef, useEffect, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, useWindowDimensions, PanResponder, Animated, SafeAreaView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons, Feather } from '@expo/vector-icons';
import { useUnistyles } from 'react-native-unistyles';
import { playSound } from '../utils/soundManager';
import { triggerHaptic, triggerNotificationHaptic } from '../utils/haptics';
import * as Haptics from 'expo-haptics';
import Confetti from '../components/Confetti';

interface TutorialScreenProps {
  onComplete: () => void;
}

interface DragState {
  startRow: number;
  startCol: number;
  endRow: number;
  endCol: number;
}

interface TutorialPatch {
  row: number;
  col: number;
  width: number;
  height: number;
  clueIndex: number;
  color: string;
}

// Target correct patches for Step 3
const STEP3_TARGETS = [
  { row: 0, col: 0, width: 2, height: 2, clueIndex: 0, color: '#AFA9EC' }, // 2x2 square
  { row: 0, col: 2, width: 1, height: 2, clueIndex: 1, color: '#5DCAA5' }, // 2x1 tall
  { row: 0, col: 3, width: 1, height: 2, clueIndex: 2, color: '#D85A30' }, // 2x1 tall
  { row: 2, col: 0, width: 4, height: 1, clueIndex: 3, color: '#EF9F27' }, // 1x4 wide
  { row: 3, col: 0, width: 4, height: 1, clueIndex: 4, color: '#AFA9EC' }, // 1x4 wide
];

export default function TutorialScreen({ onComplete }: TutorialScreenProps) {
  const { theme } = useUnistyles();
  const { width: windowWidth } = useWindowDimensions();
  const [step, setStep] = useState<number>(1);
  const [placedPatches, setPlacedPatches] = useState<TutorialPatch[]>([]);
  const [currentDrag, setCurrentDrag] = useState<DragState | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  // Animations
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const flashAnim = useRef(new Animated.Value(0)).current;
  const arrowAnim = useRef(new Animated.Value(0)).current;

  // Dimensions based on step (Step 1 is 3x3, Steps 2 & 3 are 4x4)
  const boardSize = Math.min(windowWidth - 32, 400);
  const gridSize = step === 1 ? 3 : 4;
  const cellSize = boardSize / gridSize;

  // Arrow Loop Animation
  useEffect(() => {
    arrowAnim.setValue(0);
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(arrowAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.delay(300),
      ])
    );
    anim.start();

    return () => anim.stop();
  }, [step]);

  // Handle wrong move: shake board and flash red
  const triggerInvalidFeedback = async () => {
    await playSound('rejection');
    await triggerNotificationHaptic(Haptics.NotificationFeedbackType.Error);
    shakeAnim.setValue(0);
    flashAnim.setValue(0.65);
    Animated.parallel([
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 5, duration: 25, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -5, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 5, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -5, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 25, useNativeDriver: true }),
      ]),
      Animated.timing(flashAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start();
  };

  const handleStepComplete = async () => {
    await playSound('unlock');
    await triggerNotificationHaptic(Haptics.NotificationFeedbackType.Success);
    setPlacedPatches([]);
    setStep((prev) => prev + 1);
  };

  const handleTutorialWin = async () => {
    await playSound('chime-win');
    await triggerNotificationHaptic(Haptics.NotificationFeedbackType.Success);
    setShowConfetti(true);
  };

  // Synchronous refs to prevent gesture tracking lag
  const dragRef = useRef<DragState | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const stateRef = useRef({
    step,
    cellSize,
    gridSize,
    currentDrag,
    isDragging,
    placedPatches,
  });

  useEffect(() => {
    stateRef.current = {
      step,
      cellSize,
      gridSize,
      currentDrag,
      isDragging,
      placedPatches,
    };
  });

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !showConfetti,
      onMoveShouldSetPanResponder: () => !showConfetti,
      onPanResponderGrant: (e, gestureState) => {
        const { locationX, locationY } = e.nativeEvent;
        const { cellSize, gridSize } = stateRef.current;
        const col = Math.floor(locationX / cellSize);
        const row = Math.floor(locationY / cellSize);

        if (row >= 0 && row < gridSize && col >= 0 && col < gridSize) {
          const initialDrag = {
            startRow: row,
            startCol: col,
            endRow: row,
            endCol: col,
          };
          touchStartRef.current = { x: locationX, y: locationY };
          dragRef.current = initialDrag;
          isDraggingRef.current = false;

          setCurrentDrag(initialDrag);
          setIsDragging(false);
        }
      },
      onPanResponderMove: (e, gestureState) => {
        const { cellSize, gridSize } = stateRef.current;
        const currentDrag = dragRef.current;
        const start = touchStartRef.current;
        if (!currentDrag || !start) return;

        const currentX = start.x + gestureState.dx;
        const currentY = start.y + gestureState.dy;

        const col = Math.floor(currentX / cellSize);
        const row = Math.floor(currentY / cellSize);

        const clampedCol = Math.max(0, Math.min(gridSize - 1, col));
        const clampedRow = Math.max(0, Math.min(gridSize - 1, row));

        if (clampedCol !== currentDrag.endCol || clampedRow !== currentDrag.endRow) {
          const nextDrag = {
            ...currentDrag,
            endRow: clampedRow,
            endCol: clampedCol,
          };
          dragRef.current = nextDrag;
          isDraggingRef.current = true;

          setCurrentDrag(nextDrag);
          setIsDragging(true);
        }
      },
      onPanResponderRelease: async (e, gestureState) => {
        const currentDrag = dragRef.current;
        const isDragging = isDraggingRef.current;
        const start = touchStartRef.current;
        const { step, placedPatches } = stateRef.current;

        // Reset tracking refs and state
        dragRef.current = null;
        isDraggingRef.current = false;
        touchStartRef.current = null;
        setCurrentDrag(null);
        setIsDragging(false);

        if (!currentDrag || !start) return;

        const rMin = Math.min(currentDrag.startRow, currentDrag.endRow);
        const rMax = Math.max(currentDrag.startRow, currentDrag.endRow);
        const cMin = Math.min(currentDrag.startCol, currentDrag.endCol);
        const cMax = Math.max(currentDrag.startCol, currentDrag.endCol);

        const width = cMax - cMin + 1;
        const height = rMax - rMin + 1;

        if (step === 1) {
          // Target: 2x2 starting at (0,0) covering (0,0) to (1,1)
          if (width === 2 && height === 2 && rMin === 0 && cMin === 0) {
            setPlacedPatches([{ row: 0, col: 0, width: 2, height: 2, clueIndex: 0, color: '#AFA9EC' }]);
            handleStepComplete();
          } else {
            triggerInvalidFeedback();
          }
        } else if (step === 2) {
          // Target: 1x3 wide covering (1,1) from (1,0) to (1,2)
          if (width === 3 && height === 1 && rMin === 1 && cMin === 0) {
            setPlacedPatches([{ row: 1, col: 0, width: 3, height: 1, clueIndex: 0, color: '#5DCAA5' }]);
            handleStepComplete();
          } else {
            triggerInvalidFeedback();
          }
        } else if (step === 3) {
          // Handle tap removal
          const wasTap = (width === 1 && height === 1 && currentDrag.startRow === rMin && currentDrag.startCol === cMin);
          if (wasTap) {
            const tappedIdx = placedPatches.findIndex(
              p => rMin >= p.row && rMin < p.row + p.height && cMin >= p.col && cMin < p.col + p.width
            );
            if (tappedIdx >= 0) {
              await playSound('placement');
              await triggerHaptic(Haptics.ImpactFeedbackStyle.Light);
              setPlacedPatches(prev => prev.filter((_, idx) => idx !== tappedIdx));
              return;
            }
          }

          // Check if dragging matches any of the STEP3_TARGETS
          const matchedTarget = STEP3_TARGETS.find(
            t => t.row === rMin && t.col === cMin && t.width === width && t.height === height
          );

          if (matchedTarget) {
            // Overlap check and resolve
            const overlaps = (p1: TutorialPatch, p2: typeof matchedTarget) => {
              return (
                p1.row < p2.row + p2.height &&
                p2.row < p1.row + p1.height &&
                p1.col < p2.col + p2.width &&
                p2.col < p1.col + p1.width
              );
            };

            await playSound('placement');
            await triggerHaptic(Haptics.ImpactFeedbackStyle.Medium);

            // Filter out overlapping patches, add new patch
            const nextPatches = [...placedPatches.filter(p => !overlaps(p, matchedTarget)), matchedTarget];
            setPlacedPatches(nextPatches);

            // Verify if completed
            if (nextPatches.length === STEP3_TARGETS.length) {
              handleTutorialWin();
            }
          } else {
            triggerInvalidFeedback();
          }
        }
      },
    })
  ).current;

  // Render Clues dynamically based on step
  const renderClueCell = (r: number, c: number) => {
    if (step === 1) {
      if (r === 0 && c === 0) {
        return (
          <View style={styles.clueCell} accessibilityLabel="Row 1 Column 1, Clue area 4" accessibilityRole="text">
            <Text style={[styles.clueText, { color: theme.colors.text }]}>4</Text>
          </View>
        );
      }
    } else if (step === 2) {
      if (r === 1 && c === 1) {
        return (
          <View style={styles.clueCell} accessibilityLabel="Row 2 Column 2, Clue area 3, shape wide" accessibilityRole="text">
            <Text style={[styles.clueText, { color: theme.colors.text }]}>3</Text>
            <Text style={[styles.clueSubIcon, { color: theme.colors.text }]}>▬</Text>
          </View>
        );
      }
    } else if (step === 3) {
      if (r === 0 && c === 0) {
        return (
          <View style={styles.clueCell} accessibilityLabel="Row 1 Column 1, Clue area 4, shape square" accessibilityRole="text">
            <Text style={[styles.clueText, { color: theme.colors.text }]}>4</Text>
            <Text style={[styles.clueSubIcon, { color: theme.colors.text }]}>■</Text>
          </View>
        );
      }
      if (r === 0 && c === 2) {
        return (
          <View style={styles.clueCell} accessibilityLabel="Row 1 Column 3, Clue area 2, shape tall" accessibilityRole="text">
            <Text style={[styles.clueText, { color: theme.colors.text }]}>2</Text>
            <Text style={[styles.clueSubIcon, { color: theme.colors.text }]}>▮</Text>
          </View>
        );
      }
      if (r === 0 && c === 3) {
        return (
          <View style={styles.clueCell} accessibilityLabel="Row 1 Column 4, Clue area 2, shape tall" accessibilityRole="text">
            <Text style={[styles.clueText, { color: theme.colors.text }]}>2</Text>
            <Text style={[styles.clueSubIcon, { color: theme.colors.text }]}>▮</Text>
          </View>
        );
      }
      if (r === 2 && c === 0) {
        return (
          <View style={styles.clueCell} accessibilityLabel="Row 3 Column 1, Clue area 4, shape wide" accessibilityRole="text">
            <Text style={[styles.clueText, { color: theme.colors.text }]}>4</Text>
            <Text style={[styles.clueSubIcon, { color: theme.colors.text }]}>▬</Text>
          </View>
        );
      }
      if (r === 3 && c === 0) {
        return (
          <View style={styles.clueCell} accessibilityLabel="Row 4 Column 1, Clue area 4, shape wide" accessibilityRole="text">
            <Text style={[styles.clueText, { color: theme.colors.text }]}>4</Text>
            <Text style={[styles.clueSubIcon, { color: theme.colors.text }]}>▬</Text>
          </View>
        );
      }
    }
    return null;
  };

  // Helper Arrow loop positioning
  const getHelperArrowStyle = (): any => {
    if (step === 1) {
      // Swipe from (0,0) center to (1,1) center (draw 2x2)
      const startX = cellSize * 0.5;
      const startY = cellSize * 0.5;
      const endX = cellSize * 1.5;
      const endY = cellSize * 1.5;

      return {
        left: 0,
        top: 0,
        transform: [
          {
            translateX: arrowAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [startX, endX],
            }),
          },
          {
            translateY: arrowAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [startY, endY],
            }),
          },
        ],
      };
    } else if (step === 2) {
      // Swipe from (1,0) center to (1,2) center (draw 1x3 wide)
      const startX = cellSize * 0.5;
      const startY = cellSize * 1.5;
      const endX = cellSize * 2.5;
      const endY = cellSize * 1.5;

      return {
        left: 0,
        top: 0,
        transform: [
          {
            translateX: arrowAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [startX, endX],
            }),
          },
          {
            translateY: arrowAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [startY, endY],
            }),
          },
        ],
      };
    }
    return { left: 0, top: 0, opacity: 0 };
  };

  const getStepInstructions = () => {
    switch (step) {
      case 1:
        return {
          title: 'Step 1: Stitching Patches',
          text: 'Drag your finger from the number 4 clue cell to draw a 2x2 square (covering 4 cells).',
          desc: 'Clues anchor patches. No patch can be empty or overlap another.',
        };
      case 2:
        return {
          title: 'Step 2: Shape Restraints',
          text: 'Draw a 1x3 horizontal rectangle starting from the wide clue cell.',
          desc: 'Orientation icons restrict shape: Tall (▮), Wide (▬), or Square (■).',
        };
      case 3:
        return {
          title: 'Step 3: Solve the Grid',
          text: 'Fill the entire grid! Place patches covering all 5 clues.',
          desc: 'To complete a level, all grid cells must belong to a patch with no overlaps or empty spaces!',
        };
      default:
        return { title: '', text: '', desc: '' };
    }
  };

  const inst = getStepInstructions();

  // Active drag preview
  const renderDragPreview = () => {
    if (!currentDrag) return null;
    const rMin = Math.min(currentDrag.startRow, currentDrag.endRow);
    const rMax = Math.max(currentDrag.startRow, currentDrag.endRow);
    const cMin = Math.min(currentDrag.startCol, currentDrag.endCol);
    const cMax = Math.max(currentDrag.startCol, currentDrag.endCol);

    return (
      <View
        style={[
          styles.dragPreview,
          {
            left: cMin * cellSize + 2,
            top: rMin * cellSize + 2,
            width: (cMax - cMin + 1) * cellSize - 4,
            height: (rMax - rMin + 1) * cellSize - 4,
            borderColor: theme.colors.primary,
            backgroundColor: 'rgba(83, 74, 183, 0.25)',
          },
        ]}
      />
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <View style={styles.container}>
        
        {/* Header Progress dots & Skip */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.skipBtn}
            onPress={onComplete}
            accessibilityLabel="Skip tutorial"
            accessibilityRole="button"
          >
            <Text style={styles.skipBtnText}>Skip ➔</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Welcome to Patches</Text>
          
          {/* 3 Progress dots */}
          <View style={styles.dotsRow}>
            {[1, 2, 3].map((s) => (
              <View
                key={s}
                style={[
                  styles.dot,
                  step === s && styles.dotActive,
                  step > s && styles.dotComplete
                ]}
              />
            ))}
          </View>
        </View>

        {/* Instructions Card */}
        <View style={styles.instructionCard}>
          <Text style={styles.instructionTitle}>{inst.title}</Text>
          <Text style={styles.instructionText}>{inst.text}</Text>
          <Text style={styles.instructionDesc}>{inst.desc}</Text>
        </View>

        {/* Board container */}
        <Animated.View
          style={[
            styles.board,
            {
              width: boardSize,
              height: boardSize,
              transform: [{ translateX: shakeAnim }],
            },
          ]}
        >
          {/* Render cells background grid */}
          {Array.from({ length: gridSize }).map((_, r) => (
            <View key={r} style={styles.row}>
              {Array.from({ length: gridSize }).map((_, c) => (
                <View
                  key={c}
                  style={[
                    styles.cell,
                    {
                      width: cellSize,
                      height: cellSize,
                    },
                  ]}
                >
                  {renderClueCell(r, c)}
                </View>
              ))}
            </View>
          ))}

          {/* Placed Patches */}
          {placedPatches.map((patch, idx) => {
            const px = patch.col * cellSize;
            const py = patch.row * cellSize;
            const pw = patch.width * cellSize;
            const ph = patch.height * cellSize;

            return (
              <View
                key={idx}
                style={[
                  styles.patch,
                  {
                    left: px + 2,
                    top: py + 2,
                    width: pw - 4,
                    height: ph - 4,
                    backgroundColor: patch.color,
                    borderColor: theme.colors.outline,
                  },
                ]}
              >
                {/* Stitching dashed line overlay */}
                <View style={styles.patchStitching} />
                
                {/* Clue overlay */}
                <View style={styles.patchClueOverlay}>
                  {renderClueCell(patch.row, patch.col)}
                </View>
              </View>
            );
          })}

          {/* Active Drag Preview */}
          {renderDragPreview()}

          {/* Red flash invalid screen overlay */}
          <Animated.View style={[styles.redOverlay, { opacity: flashAnim }]} />

          {/* Animated helper arrow finger */}
          {!showConfetti && step < 3 && (
            <Animated.View style={[styles.helperCursor, getHelperArrowStyle()]}>
              <View style={styles.cursorDot} />
              <View style={styles.cursorPulse} />
              <Text style={styles.fingerEmoji}>👆</Text>
            </Animated.View>
          )}

          {/* Touch gestures responder overlay */}
          <View style={StyleSheet.absoluteFill} {...panResponder.panHandlers} />
        </Animated.View>

        {/* Celebrate Win / You're Ready overlay card */}
        {showConfetti && (
          <View style={styles.readyCard}>
            <Text style={styles.readyTitle}>You're ready! 🎉</Text>
            <Text style={styles.readySub}>You've mastered grid dimensions, shape boundaries, and stitching!</Text>
            <TouchableOpacity style={styles.completeBtn} onPress={onComplete}>
              <Text style={styles.completeBtnText}>Let's Play</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Confetti generator overlay */}
      <Confetti active={showConfetti} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0D0D0D',
  },
  container: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    width: '100%',
    position: 'relative',
    marginBottom: 20,
  },
  skipBtn: {
    position: 'absolute',
    right: 0,
    top: 0,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#141414',
    borderColor: '#1E1E1E',
    borderWidth: 1.5,
    zIndex: 10,
  },
  skipBtnText: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 10,
    color: '#F5F3EE',
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: 'Nunito_700Bold',
    fontWeight: '900',
    color: '#F5F3EE',
    marginBottom: 10,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#2A2A2A',
  },
  dotActive: {
    backgroundColor: '#534AB7',
    width: 20,
  },
  dotComplete: {
    backgroundColor: '#5DCAA5',
  },
  instructionCard: {
    backgroundColor: '#141414',
    borderColor: '#1E1E1E',
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 16,
    width: '100%',
    marginBottom: 24,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  instructionTitle: {
    fontSize: 15,
    fontFamily: 'Nunito_700Bold',
    fontWeight: '900',
    color: '#F5F3EE',
    marginBottom: 4,
  },
  instructionText: {
    fontSize: 12,
    fontFamily: 'Nunito_600SemiBold',
    color: '#EEEDFE',
    textAlign: 'center',
    lineHeight: 16,
    marginBottom: 8,
  },
  instructionDesc: {
    fontSize: 10,
    fontFamily: 'Nunito_600SemiBold',
    color: '#666',
    textAlign: 'center',
    lineHeight: 14,
    fontStyle: 'italic',
  },
  board: {
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 3.5,
    borderColor: '#1E1E1E',
    backgroundColor: '#141414',
    position: 'relative',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  row: {
    flexDirection: 'row',
    flex: 1,
  },
  cell: {
    borderWidth: 0.5,
    borderColor: '#1E1E1E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  clueCell: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  clueText: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 20,
    fontWeight: '900',
  },
  clueSubIcon: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 10,
    marginTop: -3,
    opacity: 0.75,
  },
  patch: {
    position: 'absolute',
    borderRadius: 8,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  patchStitching: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.25)',
    borderRadius: 6,
    margin: 2,
  },
  patchClueOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dragPreview: {
    position: 'absolute',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 8,
  },
  redOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(216, 90, 48, 0.45)',
    zIndex: 100,
    pointerEvents: 'none',
  },
  helperCursor: {
    position: 'absolute',
    width: 44,
    height: 44,
    marginLeft: -22,
    marginTop: -22,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 90,
  },
  cursorDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#534AB7',
    position: 'absolute',
  },
  cursorPulse: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'rgba(83, 74, 183, 0.5)',
    position: 'absolute',
  },
  fingerEmoji: {
    fontSize: 24,
    position: 'absolute',
    left: 12,
    top: 12,
  },
  readyCard: {
    position: 'absolute',
    bottom: 40,
    left: 16,
    right: 16,
    backgroundColor: '#141414',
    borderColor: '#EF9F27',
    borderWidth: 1.5,
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
    zIndex: 200,
  },
  readyTitle: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 16,
    fontWeight: '900',
    color: '#EF9F27',
    marginBottom: 8,
  },
  readySub: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 11,
    color: '#888',
    textAlign: 'center',
    lineHeight: 16,
    marginBottom: 16,
  },
  completeBtn: {
    backgroundColor: '#EF9F27',
    borderRadius: 10,
    height: 40,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeBtnText: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 13,
    fontWeight: 'bold',
    color: '#1A1200',
  },
});
