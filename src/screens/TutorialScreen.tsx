import React, { useRef, useEffect, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, useWindowDimensions, PanResponder, Animated, SafeAreaView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useTheme } from '../styles/theme';
import { playSound } from '../utils/soundManager';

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

export default function TutorialScreen({ onComplete }: TutorialScreenProps) {
  const { colors, gradients, isDark } = useTheme();
  const { width: windowWidth } = useWindowDimensions();
  const [step, setStep] = useState<number>(1);
  const [placedPatches, setPlacedPatches] = useState<TutorialPatch[]>([]);
  const [currentDrag, setCurrentDrag] = useState<DragState | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Animations
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const flashAnim = useRef(new Animated.Value(0)).current;
  const arrowAnim = useRef(new Animated.Value(0)).current;
  const localWaveAnim = useRef(new Animated.Value(0)).current;

  const [localWaveVal, setLocalWaveVal] = useState<number>(-1);
  const [isWinAnimating, setIsWinAnimating] = useState(false);

  // Synchronous refs to prevent gesture tracking lag
  const dragRef = useRef<DragState | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  // Dimensions
  const boardSize = Math.min(windowWidth - 32, 400);
  const cellSize = boardSize / 3;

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

  // Run final win animation over the 3x3 grid
  const runFinalWinAnimation = () => {
    setIsWinAnimating(true);
    setLocalWaveVal(0);
    playSound('chime-win');

    const listenerId = localWaveAnim.addListener(({ value }) => {
      setLocalWaveVal(value);
    });

    Animated.sequence([
      Animated.timing(localWaveAnim, {
        toValue: 5, // sweep diagonally across the 3x3 grid
        duration: 800,
        useNativeDriver: false,
      }),
      Animated.delay(100),
    ]).start(() => {
      localWaveAnim.removeListener(listenerId);
      setIsWinAnimating(false);
      setLocalWaveVal(-1);
      onComplete();
    });
  };

  // Ref to hold current state values for the PanResponder
  const stateRef = useRef({
    step,
    cellSize,
    isWinAnimating,
    currentDrag,
    isDragging,
    placedPatches,
  });

  useEffect(() => {
    stateRef.current = {
      step,
      cellSize,
      isWinAnimating,
      currentDrag,
      isDragging,
      placedPatches,
    };
  });

  // Gestures mapping
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !stateRef.current.isWinAnimating,
      onMoveShouldSetPanResponder: () => !stateRef.current.isWinAnimating,
      onPanResponderGrant: (e, gestureState) => {
        const { locationX, locationY } = e.nativeEvent;
        const { cellSize } = stateRef.current;
        const col = Math.floor(locationX / cellSize);
        const row = Math.floor(locationY / cellSize);

        if (row >= 0 && row < 3 && col >= 0 && col < 3) {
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
        const { cellSize } = stateRef.current;
        const currentDrag = dragRef.current;
        const start = touchStartRef.current;
        if (!currentDrag || !start) return;

        const currentX = start.x + gestureState.dx;
        const currentY = start.y + gestureState.dy;

        const col = Math.floor(currentX / cellSize);
        const row = Math.floor(currentY / cellSize);

        const clampedCol = Math.max(0, Math.min(2, col));
        const clampedRow = Math.max(0, Math.min(2, row));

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

        // Reset tracking refs and state synchronously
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

        let isCorrect = false;

        if (step === 1) {
          // Target Patch 1: 1x2 at (0,0)
          if (rMin === 0 && rMax === 0 && cMin === 0 && cMax === 1) {
            isCorrect = true;
            await playSound('placement');
            setPlacedPatches((prev) => [
              ...prev,
              { row: 0, col: 0, width: 2, height: 1, clueIndex: 0, color: '#D1E8E2' },
            ]);
            setStep(2);
          }
        } else if (step === 2) {
          // Target Patch 2: 2x2 at (1,1)
          if (rMin === 1 && rMax === 2 && cMin === 1 && cMax === 2) {
            isCorrect = true;
            await playSound('placement');
            setPlacedPatches((prev) => [
              ...prev,
              { row: 1, col: 1, width: 2, height: 2, clueIndex: 1, color: '#F1E3D3' },
            ]);
            setStep(3);
          }
        } else if (step === 3) {
          // Target Patch 4: 2x1 tall at (1,0)
          if (rMin === 1 && rMax === 2 && cMin === 0 && cMax === 0) {
            isCorrect = true;
            await playSound('placement');
            setPlacedPatches((prev) => [
              ...prev,
              { row: 1, col: 0, width: 1, height: 2, clueIndex: 3, color: '#C5DCA0' },
            ]);
            setStep(4);
          }
        } else if (step === 4) {
          // Target Patch 3: 1x1 at (0,2)
          if (rMin === 0 && rMax === 0 && cMin === 2 && cMax === 2) {
            isCorrect = true;
            const finalPatches = [
              ...placedPatches,
              { row: 0, col: 2, width: 1, height: 1, clueIndex: 2, color: '#E2D1F9' },
            ];
            setPlacedPatches(finalPatches);
            // Board is fully filled! Run win animation then complete
            runFinalWinAnimation();
          }
        }

        if (!isCorrect) {
          triggerInvalidFeedback();
        }
      },
    })
  ).current;

  // Render Clues dynamically based on step
  const renderClueText = (r: number, c: number) => {
    if (r === 0 && c === 0) {
      // Clue 2 (Step 1)
      return <Text style={[styles.clueText, { color: colors.primary, fontSize: cellSize * 0.24 }]}>2</Text>;
    }
    if (step >= 2 && r === 1 && c === 1) {
      // Clue 4 (Step 2)
      return <Text style={[styles.clueText, { color: colors.primary, fontSize: cellSize * 0.24 }]}>4</Text>;
    }
    if (step >= 3 && r === 2 && c === 0) {
      // Clue 2 Tall (Step 3)
      return (
        <View style={styles.stackedClue}>
          <Text style={[styles.clueText, { color: colors.primary, fontSize: cellSize * 0.22, marginBottom: 2 }]}>2</Text>
          <View style={[styles.shapeIcon, { borderColor: colors.primary, width: cellSize * 0.08, height: cellSize * 0.18 }]} />
        </View>
      );
    }
    if (step >= 4 && r === 0 && c === 2) {
      // Clue 1 Square (Step 4)
      return (
        <View style={styles.stackedClue}>
          <Text style={[styles.clueText, { color: colors.primary, fontSize: cellSize * 0.22, marginBottom: 2 }]}>1</Text>
          <View style={[styles.shapeIcon, { borderColor: colors.primary, width: cellSize * 0.13, height: cellSize * 0.13 }]} />
        </View>
      );
    }
    return null;
  };

  // Helper Arrow interpolation positions
  const getHelperArrowStyle = (): any => {
    if (step === 1) {
      // Swipe from (0,0) center to (0,1) center
      const startX = cellSize * 0.5;
      const startY = cellSize * 0.5;
      const endX = cellSize * 1.5;
      const endY = cellSize * 0.5;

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
      // Swipe from (1,1) center to (2,2) center
      const startX = cellSize * 1.5;
      const startY = cellSize * 1.5;
      const endX = cellSize * 2.5;
      const endY = cellSize * 2.5;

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
    } else if (step === 3) {
      // Swipe from (2,0) center to (1,0) center (tall 2x1)
      const startX = cellSize * 0.5;
      const startY = cellSize * 2.5;
      const endX = cellSize * 0.5;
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
    } else if (step === 4) {
      // Swipe on (0,2) center - just tap
      const startX = cellSize * 2.5;
      const startY = cellSize * 0.5;

      return {
        left: startX,
        top: startY,
        transform: [
          {
            scale: arrowAnim.interpolate({
              inputRange: [0, 0.5, 1],
              outputRange: [1, 0.8, 1.2],
            }),
          },
        ],
      };
    }
    return { left: 0, top: 0 };
  };

  const getStepInstructions = () => {
    switch (step) {
      case 1:
        return {
          title: 'Step 1: Stitching Patches',
          text: 'Swipe your finger right from the number 2 to cover the two highlighted cells.',
          desc: 'Clues anchor patches. No patch can be empty or overlap another.',
        };
      case 2:
        return {
          title: 'Step 2: Area Clues',
          text: 'Draw a 2x2 square (4 cells) starting from the number 4 clue cell.',
          desc: 'Number clues represent the exact patch size (area in cells).',
        };
      case 3:
        return {
          title: 'Step 3: Shape Clues',
          text: 'Draw a 2x1 tall patch starting from the clue cell (2 with ▮ shape icon).',
          desc: 'Orientation icons restrict shape: Tall (▮), Wide (▬), or Square (☐).',
        };
      case 4:
        return {
          title: 'Step 4: Fill the Grid',
          text: 'Cover the final empty cell by drawing a 1x1 patch on the remaining clue.',
          desc: 'To complete a level, all grid cells must be covered with no gaps or overlaps!',
        };
      default:
        return { title: '', text: '', desc: '' };
    }
  };

  const inst = getStepInstructions();

  // Active drag preview layout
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
            borderColor: colors.primary,
            backgroundColor: isDark ? 'rgba(233, 155, 135, 0.25)' : 'rgba(120, 48, 33, 0.15)',
          },
        ]}
      />
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View style={styles.container}>
        {/* Header progress bar */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Welcome to Patches</Text>
          <View style={[styles.progressBarContainer, { backgroundColor: colors.border }]}>
            <View style={[styles.progressBar, { backgroundColor: colors.primary, width: `${(step / 4) * 100}%` }]} />
          </View>
          <Text style={[styles.stepIndicator, { color: colors.textMuted }]}>Step {step} of 4</Text>
        </View>

        {/* Instructions Card */}
        <View style={[styles.instructionCard, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
          <Text style={[styles.instructionTitle, { color: colors.text }]}>{inst.title}</Text>
          <Text style={[styles.instructionText, { color: colors.text }]}>{inst.text}</Text>
          <Text style={[styles.instructionDesc, { color: colors.textMuted }]}>{inst.desc}</Text>
        </View>

        {/* 3x3 Board container */}
        <Animated.View
          style={[
            styles.board,
            {
              width: boardSize,
              height: boardSize,
              transform: [{ translateX: shakeAnim }],
              backgroundColor: colors.background,
              borderColor: colors.primary,
            },
          ]}
        >
          {/* Render 3x3 cells background */}
          {Array.from({ length: 3 }).map((_, r) => (
            <View key={r} style={styles.row}>
              {Array.from({ length: 3 }).map((_, c) => (
                <View
                  key={c}
                  style={[
                    styles.cell,
                    {
                      width: cellSize,
                      height: cellSize,
                      borderColor: colors.border,
                      backgroundColor: colors.background,
                    },
                  ]}
                >
                  {renderClueText(r, c)}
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

            // Calculate Wave intensity for local win animation
            let waveOpacity = 0;
            if (localWaveVal >= 0) {
              const patchDiag = patch.row + (patch.height - 1) / 2 + patch.col + (patch.width - 1) / 2;
              const distance = Math.abs(patchDiag - localWaveVal);
              if (distance < 1.5) {
                waveOpacity = ((1.5 - distance) / 1.5) * 0.7;
              }
            }

            // Standardize colors
            const pColors = isDark ? ['#1E3B33', '#3E3227', '#342647', '#2C3E1F'] : ['#D1E8E2', '#F1E3D3', '#E2D1F9', '#C5DCA0'];
            const color = pColors[patch.clueIndex % pColors.length];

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
                    backgroundColor: color,
                    borderColor: colors.primary,
                  },
                ]}
              >
                {/* Textile stitching outline */}
                <View style={[styles.patchStitching, { borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.45)' }]} />
                
                {/* Clue re-rendering on top of the patch fill */}
                <View style={styles.patchClueOverlay}>
                  {renderClueText(patch.row, patch.col)}
                </View>

                {/* Local Wave Brightening Overlay */}
                {waveOpacity > 0 && (
                  <View
                    style={[
                      styles.waveOverlay,
                      {
                        backgroundColor: `rgba(255, 255, 255, ${waveOpacity})`,
                      },
                    ]}
                  />
                )}
              </View>
            );
          })}

          {/* Active Drag Preview */}
          {renderDragPreview()}

          {/* Red flash invalid screen overlay */}
          <Animated.View
            style={[
              styles.redOverlay,
              {
                opacity: flashAnim,
              },
            ]}
          />

          {/* Animated helper arrow finger */}
          {!isWinAnimating && (
            <Animated.View style={[styles.helperCursor, getHelperArrowStyle()]}>
              <View style={styles.cursorDot} />
              <View style={styles.cursorPulse} />
              <Text style={styles.fingerEmoji}>👆</Text>
            </Animated.View>
          )}

          {/* Touch gestures responder overlay */}
          <View style={StyleSheet.absoluteFill} {...panResponder.panHandlers} />
        </Animated.View>

        {/* Skip button (visible after step 2) */}
        {step >= 3 && (
          <TouchableOpacity 
            style={[styles.skipButton, { backgroundColor: colors.surfaceContainer, borderColor: colors.outline }]} 
            onPress={onComplete}
          >
            <Text style={[styles.skipButtonText, { color: colors.text }]}>Skip Tutorial ➔</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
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
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  progressBarContainer: {
    width: '80%',
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  stepIndicator: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  instructionCard: {
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 16,
    width: '100%',
    marginBottom: 24,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  instructionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  instructionText: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 8,
    fontWeight: '600',
  },
  instructionDesc: {
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 15,
    fontStyle: 'italic',
  },
  board: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 4,
    position: 'relative',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
  },
  row: {
    flexDirection: 'row',
    flex: 1,
  },
  cell: {
    borderWidth: 0.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clueText: {
    fontWeight: 'bold',
    textAlign: 'center',
  },
  stackedClue: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  shapeIcon: {
    borderWidth: 1.5,
    backgroundColor: 'transparent',
  },
  patch: {
    position: 'absolute',
    borderRadius: 8,
    borderWidth: 2.5,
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
    borderWidth: 1.2,
    borderStyle: 'dashed',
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
  waveOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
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
    backgroundColor: 'rgba(239, 83, 80, 0.6)',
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
    backgroundColor: '#3F8B70',
    position: 'absolute',
  },
  cursorPulse: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'rgba(63, 139, 112, 0.5)',
    position: 'absolute',
  },
  fingerEmoji: {
    fontSize: 24,
    position: 'absolute',
    left: 12,
    top: 12,
  },
  skipButton: {
    marginTop: 24,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 1,
  },
  skipButtonText: {
    fontWeight: 'bold',
    fontSize: 14,
  },
});
