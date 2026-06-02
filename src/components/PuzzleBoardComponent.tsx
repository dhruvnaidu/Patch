import '../styles/theme'; // Ensure Unistyles is configured before anything else
import React, { useRef, useEffect, useMemo, useCallback } from 'react';
import { useWindowDimensions, View, Text } from 'react-native';
import { Canvas, Path, RoundedRect, Skia, DashPathEffect, Group } from '@shopify/react-native-skia';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useSharedValue, runOnJS, useDerivedValue, SharedValue } from 'react-native-reanimated';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { useGameStore, Patch, Clue } from '../store/useGameStore';
import { useWinAnimation, PatchAnimationRefs } from '../hooks/useWinAnimation';
import { playSound } from '../utils/soundManager';

interface PuzzleBoardProps {
  onInvalidPlacement?: (reason: string) => void;
  onDragChange?: (cellCount: number | null) => void;
}

// Encapsulates individual patch shared values and derives the Skia transform
const SkiaPatch = React.memo(function SkiaPatch({ 
  patch, 
  cellSize, 
  color, 
  borderColor,
  colorIndex,
  colorblindMode,
  registerRefs
}: { 
  patch: Patch, 
  cellSize: number, 
  color: string,
  borderColor: string,
  colorIndex: number,
  colorblindMode: boolean,
  registerRefs: (id: string, scale: SharedValue<number>, opacity: SharedValue<number>) => void
}) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  // Register our local shared values up to the parent so the WinAnimation hook can sequence them
  useEffect(() => {
    registerRefs(patch.id, scale, opacity);
  }, [patch.id, scale, opacity, registerRefs]);

  // Transform origin logic (center of the patch)
  const cx = patch.col * cellSize + (patch.width * cellSize) / 2;
  const cy = patch.row * cellSize + (patch.height * cellSize) / 2;

  const transform = useDerivedValue(() => [
    { translateX: cx },
    { scale: scale.value },
    { translateX: -cx },
    { translateY: cy },
    { scale: scale.value },
    { translateY: -cy }
  ]);

  // Pre-calculate colorblind pattern overlay path inside useMemo
  const patternPath = useMemo(() => {
    if (!colorblindMode) return null;
    const path = Skia.Path.Make();
    const xStart = patch.col * cellSize + 2;
    const yStart = patch.row * cellSize + 2;
    const w = patch.width * cellSize - 4;
    const h = patch.height * cellSize - 4;

    const patternType = colorIndex % 5;
    if (patternType === 0) {
      // 1. Dots pattern
      for (let x = 6; x < w; x += 14) {
        for (let y = 6; y < h; y += 14) {
          path.addCircle(xStart + x, yStart + y, 1.5);
        }
      }
    } else if (patternType === 1) {
      // 2. Diagonal hatching lines
      for (let offset = -h; offset < w; offset += 12) {
        path.moveTo(xStart + Math.max(0, offset), yStart + Math.max(0, -offset));
        path.lineTo(xStart + Math.min(w, offset + h), yStart + Math.min(h, w - offset));
      }
    } else if (patternType === 2) {
      // 3. Grid crosshatching
      for (let x = 8; x < w; x += 12) {
        path.moveTo(xStart + x, yStart);
        path.lineTo(xStart + x, yStart + h);
      }
      for (let y = 8; y < h; y += 12) {
        path.moveTo(xStart, yStart + y);
        path.lineTo(xStart + w, yStart + y);
      }
    } else if (patternType === 3) {
      // 4. Reverse diagonal hatching lines
      for (let offset = 0; offset < w + h; offset += 12) {
        path.moveTo(xStart + Math.max(0, offset - h), yStart + Math.min(h, offset));
        path.lineTo(xStart + Math.min(w, offset), yStart + Math.max(0, offset - w));
      }
    } else if (patternType === 4) {
      // 5. Horizontal stripes
      for (let y = 6; y < h; y += 10) {
        path.moveTo(xStart, yStart + y);
        path.lineTo(xStart + w, yStart + y);
      }
    }
    return path;
  }, [colorIndex, colorblindMode, patch, cellSize]);

  const clipRRect = useMemo(() => {
    return Skia.RRectXY(
      Skia.XYWHRect(
        patch.col * cellSize + 2,
        patch.row * cellSize + 2,
        patch.width * cellSize - 4,
        patch.height * cellSize - 4
      ),
      7,
      7
    );
  }, [patch, cellSize]);

  return (
    <Group transform={transform}>
      {/* Fill */}
      <RoundedRect 
        x={(patch.col * cellSize) + 2} 
        y={(patch.row * cellSize) + 2} 
        width={(patch.width * cellSize) - 4} 
        height={(patch.height * cellSize) - 4} 
        r={7} 
        color={color}
        opacity={opacity}
      />
      
      {/* Colorblind Mode pattern overlay inside clipped bounds */}
      {colorblindMode && patternPath && (
        <Group clip={clipRRect}>
          <Path
            path={patternPath}
            color="rgba(255,255,255,0.18)"
            style={colorIndex % 5 === 0 ? "fill" : "stroke"}
            strokeWidth={1.5}
            opacity={opacity}
          />
        </Group>
      )}

      {/* Border */}
      <RoundedRect 
        x={(patch.col * cellSize) + 2} 
        y={(patch.row * cellSize) + 2} 
        width={(patch.width * cellSize) - 4} 
        height={(patch.height * cellSize) - 4} 
        r={7} 
        color={borderColor}
        style="stroke"
        strokeWidth={1.5}
        opacity={opacity}
      />
    </Group>
  );
});

const PuzzleBoard = React.memo(function PuzzleBoard({ onInvalidPlacement, onDragChange }: PuzzleBoardProps) {
  const { theme } = useUnistyles();
  const { width } = useWindowDimensions();
  
  // Zustand State
  const puzzle = useGameStore((state) => state.puzzle);
  const patches = useGameStore((state) => state.patches);
  const isAnimatingWin = useGameStore((state) => state.isAnimatingWin);
  const placePatch = useGameStore((state) => state.placePatch);
  const removePatch = useGameStore((state) => state.removePatch);
  const highlightedClueIndex = useGameStore((state) => state.highlightedClueIndex);
  const hintPatch = useGameStore((state) => state.hintPatch);
  const colorblindMode = useGameStore((state) => state.colorblindMode);

  // Win Animation Hook & Refs
  const patchRefs = useRef<PatchAnimationRefs>({});
  const { triggerWinAnimation } = useWinAnimation();

  useEffect(() => {
    if (isAnimatingWin) {
      triggerWinAnimation(patches, patchRefs.current);
    }
  }, [isAnimatingWin, patches, triggerWinAnimation]);

  const registerPatchRefs = useCallback((id: string, scale: SharedValue<number>, opacity: SharedValue<number>) => {
    patchRefs.current[id] = { scale, opacity };
  }, []);
  
  // Base dimensions calculation
  const boardSize = Math.min(width - 32, 600);
  const rows = puzzle?.grid.rows || 5;
  const cols = puzzle?.grid.cols || 5;
  const cellSize = boardSize / cols;

  // Pre-calculate clue cell positioning properties to prevent runtime calculations
  const precomputedClueCells = useMemo(() => {
    if (!puzzle) return [];
    return puzzle.clues.map((clue, idx) => {
      const left = clue.col * cellSize;
      const top = clue.row * cellSize;
      const desc = `Row ${clue.row + 1} Column ${clue.col + 1}, ${clue.area ? `${clue.area} cells` : ''}${clue.shape ? `, ${clue.shape} shape` : ''}`;
      return {
        clue,
        idx,
        left,
        top,
        desc
      };
    });
  }, [puzzle, cellSize]);

  // Gesture State
  const patchesSV = useSharedValue<Patch[]>([]);
  useEffect(() => { patchesSV.value = patches; }, [patches]);

  const isDragging = useSharedValue(false);
  const dragStartRow = useSharedValue(-1);
  const dragStartCol = useSharedValue(-1);
  
  const dragRow = useSharedValue(-1);
  const dragCol = useSharedValue(-1);
  const dragWidth = useSharedValue(0);
  const dragHeight = useSharedValue(0);
  const isValidDrag = useSharedValue(true);

  // Callbacks passed to JS thread
  const handleDragUpdateJS = (area: number | null) => {
    if (onDragChange) onDragChange(area);
  };

  const handleDragReleaseJS = async (r: number, c: number, w: number, h: number, wasTap: boolean) => {
    if (wasTap) {
      // Find if we tapped an existing patch
      const tappedPatch = patches.find(p => r >= p.row && r < p.row + p.height && c >= p.col && c < p.col + p.width);
      if (tappedPatch) {
        removePatch(tappedPatch.id);
        await playSound('placement');
        return;
      }
    }

    if (w > 0 && h > 0) {
      const result = placePatch(r, c, w, h);
      if (result.success) {
        await playSound('placement');
      } else {
        await playSound('rejection');
        if (onInvalidPlacement && result.reason) {
          onInvalidPlacement(result.reason);
        }
      }
    }
  };

  const panGesture = Gesture.Pan()
    .minDistance(0) // allow taps
    .onBegin((e) => {
      const startR = Math.floor(e.y / cellSize);
      const startC = Math.floor(e.x / cellSize);
      
      // Bounds check
      if (startR < 0 || startR >= rows || startC < 0 || startC >= cols) return;

      dragStartRow.value = startR;
      dragStartCol.value = startC;
      dragRow.value = startR;
      dragCol.value = startC;
      dragWidth.value = 1;
      dragHeight.value = 1;
      isDragging.value = true;
      isValidDrag.value = true;
      
      runOnJS(handleDragUpdateJS)(1);
    })
    .onUpdate((e) => {
      if (!isDragging.value) return;

      let currentR = Math.floor(e.y / cellSize);
      let currentC = Math.floor(e.x / cellSize);

      // Clamp to grid
      currentR = Math.max(0, Math.min(rows - 1, currentR));
      currentC = Math.max(0, Math.min(cols - 1, currentC));

      const minR = Math.min(dragStartRow.value, currentR);
      const minC = Math.min(dragStartCol.value, currentC);
      const maxR = Math.max(dragStartRow.value, currentR);
      const maxC = Math.max(dragStartCol.value, currentC);

      const w = maxC - minC + 1;
      const h = maxR - minR + 1;

      if (dragRow.value !== minR || dragCol.value !== minC || dragWidth.value !== w || dragHeight.value !== h) {
        dragRow.value = minR;
        dragCol.value = minC;
        dragWidth.value = w;
        dragHeight.value = h;

        // Check overlap
        let overlap = false;
        for (let i = 0; i < patchesSV.value.length; i++) {
          const p = patchesSV.value[i];
          if (minR < p.row + p.height && minR + h > p.row && minC < p.col + p.width && minC + w > p.col) {
            overlap = true;
            break;
          }
        }
        isValidDrag.value = !overlap;
        runOnJS(handleDragUpdateJS)(w * h);
      }
    })
    .onFinalize(() => {
      if (!isDragging.value) return;
      isDragging.value = false;
      
      const r = dragRow.value;
      const c = dragCol.value;
      const w = dragWidth.value;
      const h = dragHeight.value;

      const wasTap = (w === 1 && h === 1 && dragStartRow.value === r && dragStartCol.value === c);

      runOnJS(handleDragUpdateJS)(null);
      runOnJS(handleDragReleaseJS)(r, c, w, h, wasTap);
    });

  // Pre-calculate the grid path for optimal Skia rendering
  const gridPath = React.useMemo(() => {
    try {
      const path = Skia.Path.Make();
      for (let r = 0; r <= rows; r++) {
        const y = r * cellSize;
        path.moveTo(0, y);
        path.lineTo(boardSize, y);
      }
      for (let c = 0; c <= cols; c++) {
        const x = c * cellSize;
        path.moveTo(x, 0);
        path.lineTo(x, boardSize);
      }
      return path;
    } catch (e) {
      console.warn('[PuzzleBoard] Skia Path.Make() failed:', e);
      return null;
    }
  }, [rows, cols, cellSize, boardSize]);

  // Active drag rendering styles
  const activeDragX = useDerivedValue(() => dragCol.value * cellSize + 2);
  const activeDragY = useDerivedValue(() => dragRow.value * cellSize + 2);
  const activeDragW = useDerivedValue(() => dragWidth.value * cellSize - 4);
  const activeDragH = useDerivedValue(() => dragHeight.value * cellSize - 4);

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View 
        style={[styles.container, { width: boardSize, height: boardSize }]}
        accessibilityLabel="Patches puzzle board grid"
      >
        <Canvas style={{ flex: 1, zIndex: 1 }}>
          {/* Stitched grid lines */}
          {gridPath && (
            <Path 
              path={gridPath} 
              color={theme.colors.outline} 
              style="stroke" 
              strokeWidth={1.5}
            >
              <DashPathEffect intervals={[6, 4]} />
            </Path>
          )}

          {patches.map((patch) => {
            const colorIndex = patch.clueIndex % (theme.patchThemes?.length || 5);
            const patchTheme = theme.patchThemes?.[colorIndex] || { fill: theme.patchColors[colorIndex], border: theme.colors.outline, text: '#ffffff' };
            return (
              <SkiaPatch 
                key={patch.id}
                patch={patch}
                cellSize={cellSize}
                color={patchTheme.fill}
                borderColor={patchTheme.border}
                colorIndex={colorIndex}
                colorblindMode={colorblindMode}
                registerRefs={registerPatchRefs}
              />
            );
          })}

          {/* Active Drag Blueprint Fill */}
          <RoundedRect 
            x={activeDragX}
            y={activeDragY}
            width={activeDragW}
            height={activeDragH}
            r={7}
            color={useDerivedValue(() => isValidDrag.value ? '#12112A' : '#1E0D08')}
            opacity={useDerivedValue(() => isDragging.value ? 0.8 : 0)}
          />
          {/* Active Drag Blueprint Border */}
          {isDragging.value && (
            <RoundedRect 
              x={activeDragX}
              y={activeDragY}
              width={activeDragW}
              height={activeDragH}
              r={7}
              color={useDerivedValue(() => isValidDrag.value ? '#534AB7' : '#993C1D')}
              style="stroke"
              strokeWidth={1.5}
            >
              <DashPathEffect intervals={[6, 4]} />
            </RoundedRect>
          )}

          {/* Hint Patch Outline */}
          {hintPatch && (
            <RoundedRect 
              x={hintPatch.col * cellSize + 2}
              y={hintPatch.row * cellSize + 2}
              width={hintPatch.width * cellSize - 4}
              height={hintPatch.height * cellSize - 4}
              r={7}
              color={theme.colors.sunnyYellow}
              style="stroke"
              strokeWidth={4}
            >
              <DashPathEffect intervals={[10, 10]} />
            </RoundedRect>
          )}
        </Canvas>

        {/* Absolute positioned RN Text for clues to avoid Skia font-loading headaches */}
        <View style={[StyleSheet.absoluteFill, { zIndex: 2 }]} pointerEvents="none">
          {precomputedClueCells.map(({ clue, idx, left, top, desc }) => {
            // Find if this clue is covered by a patch
            const patchForClue = patches.find(p => p.clueIndex === idx);
            const isCovered = !!patchForClue;
            const isHighlighted = highlightedClueIndex === idx;

            // Get patch colors if covered
            let textColor = theme.colors.text;
            if (isCovered) {
              const colorIndex = idx % (theme.patchThemes?.length || 5);
              textColor = theme.patchThemes?.[colorIndex]?.text || '#ffffff';
            } else if (isHighlighted) {
              textColor = '#000000';
            }

            const getShapeIcon = (shape?: string) => {
              if (shape === 'tall') return '▮';
              if (shape === 'wide') return '▬';
              if (shape === 'square') return '■';
              if (shape === 'any') return '?';
              return '';
            };

            const shapeIcon = getShapeIcon(clue.shape);
            const hasArea = clue.area !== undefined && clue.area !== null;
            const hasShape = !!clue.shape;

            return (
              <View 
                key={idx}
                style={[
                  styles.clueCell, 
                  { 
                    left, 
                    top, 
                    width: cellSize, 
                    height: cellSize 
                  },
                  isHighlighted && styles.highlightedClueCell
                ]}
                accessibilityLabel={desc}
                accessibilityRole="text"
              >
                {hasArea && hasShape ? (
                  // Both area and shape present
                  <View style={styles.combinedClue}>
                    <Text style={[styles.clueText, { color: textColor }]}>{clue.area}</Text>
                    <Text style={[styles.clueSubIcon, { color: textColor }]}>{shapeIcon}</Text>
                  </View>
                ) : hasArea ? (
                  // Area only
                  <Text style={[styles.clueText, { color: textColor }]}>{clue.area}</Text>
                ) : hasShape ? (
                  // Shape only
                  clue.shape === 'any' ? (
                    <View style={[styles.anyShapeOutline, { borderColor: textColor }]}>
                      <Text style={[styles.anyShapeText, { color: textColor }]}>?</Text>
                    </View>
                  ) : (
                    <Text style={[styles.clueShapeOnly, { color: textColor }]}>{shapeIcon}</Text>
                  )
                ) : null}
              </View>
            );
          })}
        </View>
      </Animated.View>
    </GestureDetector>
  );
});

export default PuzzleBoard;

const styles = StyleSheet.create((theme) => ({
  container: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 3.5,
    borderColor: theme.colors.outline,
    backgroundColor: theme.colors.surfaceContainer,
    ...theme.plushShadow(theme.colors.surface, theme.colors.shadow),
  },
  clueCell: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clueText: {
    fontFamily: theme.fontFamily.display,
    fontSize: 22,
    fontWeight: '900',
  },
  combinedClue: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  clueSubIcon: {
    fontFamily: theme.fontFamily.body,
    fontSize: 11,
    marginTop: -4,
    opacity: 0.8,
  },
  clueShapeOnly: {
    fontFamily: theme.fontFamily.display,
    fontSize: 20,
    fontWeight: '900',
  },
  anyShapeOutline: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  anyShapeText: {
    fontFamily: theme.fontFamily.display,
    fontSize: 12,
    fontWeight: '900',
  },
  highlightedClueCell: {
    backgroundColor: theme.colors.sunnyYellow,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: theme.colors.text,
    transform: [{ scale: 1.2 }],
    shadowColor: theme.colors.sunnyYellow,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 8,
  }
}));
