import React, { useRef, useEffect, useState } from 'react';
import { StyleSheet, View, Text, useWindowDimensions, GestureResponderEvent, PanResponder, Animated, Platform, Vibration } from 'react-native';
import { useGameStore, Patch, Clue } from '../store/useGameStore';
import { useTheme } from '../styles/theme';
import BouncyPressable from './BouncyPressable';
import { playSound } from '../utils/soundManager';

interface PuzzleBoardProps {
  onInvalidPlacement?: (reason: string) => void;
  onDragChange?: (cellCount: number | null) => void;
}

interface DragState {
  startRow: number;
  startCol: number;
  endRow: number;
  endCol: number;
}

interface InvalidPatchState {
  row: number;
  col: number;
  width: number;
  height: number;
}

// Pastel palettes representing fabric patches (Light vs Dark mode contrast)
const PATCH_COLORS_LIGHT = [
  '#D1E8E2', // soft mint
  '#F1E3D3', // soft beige
  '#E2D1F9', // soft lavender
  '#C5DCA0', // soft light green
  '#F5C2C2', // soft rose
  '#B3E5FC', // soft light blue
  '#FFF9C4', // soft light yellow
  '#E8F5E9'  // soft pale green
];

const PATCH_COLORS_DARK = [
  '#1E3B33', // deep mint
  '#3E3227', // deep beige
  '#36254F', // deep lavender
  '#2C3E1F', // deep green
  '#4E2929', // deep rose
  '#1C3D52', // deep blue
  '#4E461A', // deep yellow
  '#1B3822'  // deep pale green
];

export default function PuzzleBoard({ onInvalidPlacement, onDragChange }: PuzzleBoardProps) {
  const { colors, shadows, isDark, patchColors } = useTheme();

  const { 
    puzzle, 
    patches, 
    placePatch, 
    removePatch, 
    highlightedClueIndex, 
    waveValue, 
    gridGlow, 
    isAnimatingWin, 
    showCompleteOverlay, 
    hapticsEnabled 
  } = useGameStore();

  const { width: windowWidth } = useWindowDimensions();

  const [currentDrag, setCurrentDrag] = useState<DragState | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [invalidPatch, setInvalidPatch] = useState<InvalidPatchState | null>(null);

  // Animated values for shake and red overlay flash (Section 09)
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const flashAnim = useRef(new Animated.Value(0)).current;

  // Synchronous refs to prevent gesture tracking lag
  const dragRef = useRef<DragState | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  // Ref to hold current state values to prevent stale closures in PanResponder
  const stateRef = useRef({
    currentDrag,
    isDragging,
    cellSize: 0,
    rows: 0,
    cols: 0,
    patches,
    placePatch,
    removePatch,
    onInvalidPlacement,
    onDragChange,
    isAnimatingWin,
    showCompleteOverlay,
    hapticsEnabled,
  });

  // Calculate dynamic dimensions (clamped to 400 max to look good on tablet/desktop)
  const boardSize = Math.min(windowWidth - 32, 400);
  const rows = puzzle?.grid.rows || 5;
  const cols = puzzle?.grid.cols || 5;
  const cellSize = boardSize / cols;

  // Sync stateRef on every render
  useEffect(() => {
    stateRef.current = {
      currentDrag,
      isDragging,
      cellSize,
      rows,
      cols,
      patches,
      placePatch,
      removePatch,
      onInvalidPlacement,
      onDragChange,
      isAnimatingWin,
      showCompleteOverlay,
      hapticsEnabled,
    };
  });

  // Rejection animation: 200ms red flash overlay and 3px left-right shake (Section 09)
  const triggerInvalidPlacementAnimation = (row: number, col: number, width: number, height: number) => {
    setInvalidPatch({ row, col, width, height });
    shakeAnim.setValue(0);
    flashAnim.setValue(0.65);

    Animated.parallel([
      // Shake animation: 3px left-right, 2 cycles. Duration 200ms.
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 4, duration: 30, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -4, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 4, duration: 60, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -4, duration: 50, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 30, useNativeDriver: true }),
      ]),
      // Red overlay flash opacity animation: 200ms
      Animated.timing(flashAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setInvalidPatch(null);
    });
  };

  // PanResponder to handle all touch gestures natively
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => {
        const { isAnimatingWin, showCompleteOverlay } = stateRef.current;
        return !isAnimatingWin && !showCompleteOverlay;
      },
      onMoveShouldSetPanResponder: () => {
        const { isAnimatingWin, showCompleteOverlay } = stateRef.current;
        return !isAnimatingWin && !showCompleteOverlay;
      },
      onPanResponderGrant: (e, gestureState) => {
        const { locationX, locationY } = e.nativeEvent;
        const { cellSize, rows, cols, onDragChange } = stateRef.current;
        
        const col = Math.floor(locationX / cellSize);
        const row = Math.floor(locationY / cellSize);

        if (row >= 0 && row < rows && col >= 0 && col < cols) {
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

          if (onDragChange) {
            onDragChange(1);
          }
        }
      },
      onPanResponderMove: (e, gestureState) => {
        const { cellSize, rows, cols, onDragChange } = stateRef.current;
        const currentDrag = dragRef.current;
        const start = touchStartRef.current;
        if (!currentDrag || !start) return;

        const currentX = start.x + gestureState.dx;
        const currentY = start.y + gestureState.dy;

        const col = Math.floor(currentX / cellSize);
        const row = Math.floor(currentY / cellSize);

        // Clamp coordinates to grid boundary
        const clampedCol = Math.max(0, Math.min(cols - 1, col));
        const clampedRow = Math.max(0, Math.min(rows - 1, row));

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

          const rMin = Math.min(nextDrag.startRow, nextDrag.endRow);
          const rMax = Math.max(nextDrag.startRow, nextDrag.endRow);
          const cMin = Math.min(nextDrag.startCol, nextDrag.endCol);
          const cMax = Math.max(nextDrag.startCol, nextDrag.endCol);
          const dragArea = (rMax - rMin + 1) * (cMax - cMin + 1);
          if (onDragChange) {
            onDragChange(dragArea);
          }
        }
      },
      onPanResponderRelease: async (e, gestureState) => {
        const currentDrag = dragRef.current;
        const isDragging = isDraggingRef.current;
        const start = touchStartRef.current;
        const {
          cellSize,
          rows,
          cols,
          patches,
          placePatch,
          removePatch,
          onInvalidPlacement,
          onDragChange,
          hapticsEnabled,
        } = stateRef.current;

        dragRef.current = null;
        isDraggingRef.current = false;
        touchStartRef.current = null;
        setCurrentDrag(null);
        setIsDragging(false);

        if (onDragChange) {
          onDragChange(null);
        }

        if (!currentDrag || !start) return;

        if (!isDragging) {
          // Tap behavior: tap to remove patch covering cell using start coordinates
          const clickX = start.x;
          const clickY = start.y;

          // Find clicked patch using a minimum 44x44pt hit target for accessibility (WCAG AA)
          const clickedPatch = patches.find((p) => {
            const px = p.col * cellSize;
            const py = p.row * cellSize;
            const pw = p.width * cellSize;
            const ph = p.height * cellSize;

            const cx = px + pw / 2;
            const cy = py + ph / 2;

            const targetW = Math.max(44, pw);
            const targetH = Math.max(44, ph);

            const minX = cx - targetW / 2;
            const maxX = cx + targetW / 2;
            const minY = cy - targetH / 2;
            const maxY = cy + targetH / 2;

            return (
              clickX >= minX &&
              clickX <= maxX &&
              clickY >= minY &&
              clickY <= maxY
            );
          });

          if (clickedPatch) {
            removePatch(clickedPatch.id);
            await playSound('placement'); // swoosh/placement feedback
          } else {
            // Tap on empty cell: try to place a 1x1 patch
            const col = Math.floor(clickX / cellSize);
            const row = Math.floor(clickY / cellSize);
            if (row >= 0 && row < rows && col >= 0 && col < cols) {
              const result = placePatch(row, col, 1, 1);
              if (result.success) {
                await playSound('placement');
                if (hapticsEnabled) {
                  Vibration.vibrate(30);
                }
              } else {
                await playSound('rejection');
                triggerInvalidPlacementAnimation(row, col, 1, 1);
                if (hapticsEnabled) {
                  Vibration.vibrate([0, 40, 30, 40]);
                }
                if (onInvalidPlacement) {
                  onInvalidPlacement(result.reason || 'Invalid placement');
                }
              }
            }
          }
        } else {
          // Drag behavior: place new patch
          const rMin = Math.min(currentDrag.startRow, currentDrag.endRow);
          const rMax = Math.max(currentDrag.startRow, currentDrag.endRow);
          const cMin = Math.min(currentDrag.startCol, currentDrag.endCol);
          const cMax = Math.max(currentDrag.startCol, currentDrag.endCol);

          const width = cMax - cMin + 1;
          const height = rMax - rMin + 1;

          const result = placePatch(rMin, cMin, width, height);
          if (result.success) {
            await playSound('placement');
            if (hapticsEnabled) {
              Vibration.vibrate(30);
            }
          } else {
            await playSound('rejection');
            triggerInvalidPlacementAnimation(rMin, cMin, width, height);
            if (hapticsEnabled) {
              Vibration.vibrate([0, 40, 30, 40]);
            }
            if (onInvalidPlacement) {
              onInvalidPlacement(result.reason || 'Invalid placement');
            }
          }
        }
      },
    })
  ).current;

  if (!puzzle) return null;

  // 1. Generate Cell Background Grid Items
  const gridCells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      gridCells.push({ r, c });
    }
  }

  return (
    <Animated.View
      style={[
        styles.container,
        {
          width: boardSize,
          height: boardSize,
          transform: [{ translateX: shakeAnim }],
          backgroundColor: colors.background,
          borderColor: colors.outline,
          shadowColor: colors.shadow
        },
      ]}
    >
      {/* 1. Grid lines and cell boxes */}
      {gridCells.map(({ r, c }) => {
        const cellDiag = r + c;
        const distance = Math.abs(cellDiag - waveValue);
        const isWaveActive = waveValue >= 0 && distance < 1.5;
        const waveIntensity = isWaveActive ? (1.5 - distance) / 1.5 : 0;

        const isHintHighlighted = highlightedClueIndex !== null && 
          puzzle.clues[highlightedClueIndex]?.row === r && 
          puzzle.clues[highlightedClueIndex]?.col === c;

        return (
          <View
            key={`cell-${r}-${c}`}
            style={[
              styles.gridCell,
              {
                left: c * cellSize + 1,
                top: r * cellSize + 1,
                width: cellSize - 2,
                height: cellSize - 2,
                backgroundColor: colors.surfaceContainer,
                borderColor: colors.outline,
                borderRadius: 4,
              },
              isHintHighlighted && {
                borderWidth: 2,
                borderColor: '#FBBF24',
                backgroundColor: 'rgba(251, 191, 36, 0.15)'
              }
            ]}
          >
            {/* Wave overlay animation (Section 09) */}
            {isWaveActive && (
              <View
                style={[
                  StyleSheet.absoluteFill,
                  { backgroundColor: 'rgba(255, 255, 255, 0.65)', opacity: waveIntensity }
                ]}
              />
            )}
          </View>
        );
      })}

      {/* 2. Placed Patches with Textile Seams */}
      {patches.map((patch) => {
        const px = patch.col * cellSize;
        const py = patch.row * cellSize;
        const pw = patch.width * cellSize;
        const ph = patch.height * cellSize;

        const color = patchColors[patch.clueIndex % patchColors.length];

        return (
          <View
            key={patch.id}
            style={[
              styles.patchOverlay,
              {
                left: px + 1,
                top: py + 1,
                width: pw - 2,
                height: ph - 2,
                backgroundColor: color,
                borderColor: colors.primary,
              }
            ]}
            pointerEvents="none"
          >
            {/* Soft grid watermark in patches to look textile/quilted */}
            <View style={[styles.patchWatermark, { borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)' }]} />
          </View>
        );
      })}

      {/* 3. Render Clues & Checkmarks */}
      {puzzle.clues.map((clue, idx) => {
        const cx = clue.col * cellSize;
        const cy = clue.row * cellSize;

        const isClueSolved = patches.some((p) => p.clueIndex === idx);
        
        const hasArea = clue.area !== undefined && clue.area !== null;
        const hasShape = clue.shape !== undefined && clue.shape !== null;
        const patchColor = patchColors[idx % patchColors.length];

        // Custom Clue Shape Components
        const renderClueShape = () => {
          if (!clue.shape) return null;
          
          let shapeStyle = {};
          if (clue.shape === 'square') {
            shapeStyle = styles.shapeSquare;
          } else if (clue.shape === 'wide') {
            shapeStyle = styles.shapeWide;
          } else if (clue.shape === 'tall') {
            shapeStyle = styles.shapeTall;
          } else if (clue.shape === 'any') {
            shapeStyle = styles.shapeAny;
          }

          return (
            <View 
              style={[
                styles.clueShapeIcon, 
                shapeStyle, 
                { borderColor: patchColor, borderWidth: 2 }
              ]} 
            />
          );
        };

        return (
          <View
            key={`clue-${idx}`}
            style={[
              styles.clueContainer,
              {
                left: cx,
                top: cy,
                width: cellSize,
                height: cellSize,
              }
            ]}
            pointerEvents="none"
          >
            {/* Number clue */}
            {hasArea && (
              <Text style={[
                styles.clueNumberText,
                { 
                  color: patchColor,
                  fontSize: hasShape ? cellSize * 0.28 : cellSize * 0.38
                }
              ]}>
                {clue.area}
              </Text>
            )}

            {/* Shape clue */}
            {hasShape && renderClueShape()}

            {/* Placed Checkmark confirmation */}
            {isClueSolved && (
              <View style={[styles.checkCircle, { backgroundColor: colors.secondary }]}>
                <Text style={styles.checkText}>✓</Text>
              </View>
            )}
          </View>
        );
      })}

      {/* 4. Active Drag Preview Dashed Overlay */}
      {currentDrag && (
        <View
          style={[
            styles.dragPreview,
            {
              left: Math.min(currentDrag.startCol, currentDrag.endCol) * cellSize + 1,
              top: Math.min(currentDrag.startRow, currentDrag.endRow) * cellSize + 1,
              width: (Math.abs(currentDrag.endCol - currentDrag.startCol) + 1) * cellSize - 2,
              height: (Math.abs(currentDrag.endRow - currentDrag.startRow) + 1) * cellSize - 2,
              borderColor: colors.primary,
              backgroundColor: colors.primary + '33', // 20% transparency theme primary
            }
          ]}
          pointerEvents="none"
        />
      )}

      {/* 5. Invalid Red Overlay Flash */}
      {invalidPatch && (
        <Animated.View
          style={[
            styles.invalidFlashOverlay,
            {
              left: invalidPatch.col * cellSize + 1,
              top: invalidPatch.row * cellSize + 1,
              width: invalidPatch.width * cellSize - 2,
              height: invalidPatch.height * cellSize - 2,
              opacity: flashAnim,
            },
          ]}
        />
      )}

      {/* 6. Win Grid Glow Layer */}
      {gridGlow > 0 && (
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: 'rgba(251, 191, 36, 0.25)', opacity: gridGlow }
          ]}
          pointerEvents="none"
        />
      )}

      {/* 7. Transparent pan handler overlay */}
      <View
        style={StyleSheet.absoluteFill}
        {...panResponder.panHandlers}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 3.5,
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.12,
        shadowRadius: 10,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  gridCell: {
    position: 'absolute',
    borderWidth: 0.75,
  },
  patchOverlay: {
    position: 'absolute',
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    overflow: 'hidden',
  },
  patchWatermark: {
    ...StyleSheet.absoluteFill,
    borderWidth: 4,
    borderRadius: 10,
    opacity: 0.5,
  },
  clueContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clueNumberText: {
    fontWeight: '800',
    textAlign: 'center',
  },
  clueShapeIcon: {
    borderWidth: 1.5,
    borderRadius: 2,
  },
  shapeSquare: {
    width: '20%',
    height: '20%',
    marginTop: 4,
  },
  shapeWide: {
    width: '32%',
    height: '14%',
    marginTop: 4,
  },
  shapeTall: {
    width: '14%',
    height: '32%',
    marginTop: 4,
  },
  shapeAny: {
    width: '24%',
    height: '24%',
    marginTop: 4,
    transform: [{ rotate: '45deg' }],
  },
  checkCircle: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 14,
    height: 14,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 1,
    elevation: 1,
  },
  checkText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: 'bold',
  },
  dragPreview: {
    position: 'absolute',
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
  invalidFlashOverlay: {
    position: 'absolute',
    backgroundColor: 'rgba(239, 83, 80, 0.6)', // Crimson red flash
    borderColor: '#EF5350',
    borderWidth: 1.5,
    borderRadius: 12,
  },
});
