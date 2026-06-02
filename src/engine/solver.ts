import { Clue, GridConfig, Patch } from '../store/useGameStore';

export interface SolverResult {
  solutions: Patch[][];
  isUnique: boolean;
  hasSolution: boolean;
}

export function solvePuzzle(grid: GridConfig, clues: Clue[], findMultiple: boolean = false): SolverResult {
  const { rows, cols } = grid;
  const board = Array.from({ length: rows }, () => Array(cols).fill(false));
  const solutions: Patch[][] = [];

  // Helper to check if a rectangle is valid
  const isValidRect = (r: number, c: number, h: number, w: number): { valid: boolean; clueIndex: number } => {
    // Check bounds
    if (r + h > rows || c + w > cols) return { valid: false, clueIndex: -1 };

    // Check if all cells are empty
    for (let i = r; i < r + h; i++) {
      for (let j = c; j < c + w; j++) {
        if (board[i][j]) return { valid: false, clueIndex: -1 };
      }
    }

    // Check how many clues are inside
    const coveredClues: number[] = [];
    clues.forEach((clue, index) => {
      if (clue.row >= r && clue.row < r + h && clue.col >= c && clue.col < c + w) {
        coveredClues.push(index);
      }
    });

    if (coveredClues.length !== 1) return { valid: false, clueIndex: -1 };

    const clueIndex = coveredClues[0];
    const clue = clues[clueIndex];

    // Check Area
    if (clue.area !== undefined && clue.area !== null && clue.area !== h * w) {
      return { valid: false, clueIndex: -1 };
    }

    // Check Shape
    if (clue.shape) {
      if (clue.shape === 'square' && w !== h) return { valid: false, clueIndex: -1 };
      if (clue.shape === 'wide' && w <= h) return { valid: false, clueIndex: -1 };
      if (clue.shape === 'tall' && h <= w) return { valid: false, clueIndex: -1 };
    }

    return { valid: true, clueIndex };
  };

  const markBoard = (r: number, c: number, h: number, w: number, val: boolean) => {
    for (let i = r; i < r + h; i++) {
      for (let j = c; j < c + w; j++) {
        board[i][j] = val;
      }
    }
  };

  const backtrack = (currentPatches: Patch[]) => {
    if (!findMultiple && solutions.length >= 1) return;
    if (findMultiple && solutions.length >= 2) return; // Stop if we found >1 solutions for uniqueness check

    // Find first empty cell
    let r = -1, c = -1;
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if (!board[i][j]) {
          r = i;
          c = j;
          break;
        }
      }
      if (r !== -1) break;
    }

    // If no empty cell, puzzle is solved!
    if (r === -1) {
      solutions.push([...currentPatches]);
      return;
    }

    // Try all possible dimensions for a rectangle with top-left at (r, c)
    for (let h = 1; h <= rows - r; h++) {
      for (let w = 1; w <= cols - c; w++) {
        const { valid, clueIndex } = isValidRect(r, c, h, w);
        if (valid) {
          markBoard(r, c, h, w, true);
          currentPatches.push({
            id: `patch_${r}_${c}_${w}x${h}`,
            row: r,
            col: c,
            width: w,
            height: h,
            clueIndex
          });

          backtrack(currentPatches);

          // Undo
          currentPatches.pop();
          markBoard(r, c, h, w, false);
        }
      }
    }
  };

  backtrack([]);

  return {
    solutions,
    isUnique: solutions.length === 1,
    hasSolution: solutions.length > 0
  };
}
