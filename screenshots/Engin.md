# Game Board & Puzzle Engine Specifications

This document outlines the design specifications, algorithms, and local caching strategies for the **Patches** logic puzzle engine (the backtracking solver and procedural generator), alongside an audit of the current React Native implementation.

---

## 1. Core Engine Components

### A. Backtracking Solver (`src/engine/solver.ts`)
The solver uses a depth-first backtracking search to find all valid grid partitionings that satisfy the puzzle constraints:

1. **Cell Scan**: Locates the first uncovered grid cell scanning from top-left to bottom-right.
2. **Rectangle Expansion**: Evaluates all valid width ($w$) and height ($h$) extensions starting from this cell.
3. **Constraint Validation**: Checks if the proposed rectangle overlaps any existing patches, exceeds boundaries, covers exactly one clue, matches the clue's area (if provided), and matches the clue's shape orientation:
   - **Square**: $w = h$
   - **Wide**: $w > h$
   - **Tall**: $h > w$
   - **Any**: No orientation constraint (permitted in Expert difficulty only).
4. **Recursive Backtracking**: Places the patch, marks the grid, and recurses. If a cell cannot be covered, it backtracks.
5. **Uniqueness Audit**: If `findMultiple` is true, the solver searches for up to 2 solutions. If a second solution is found, the puzzle is immediately rejected as non-unique.

### B. Procedural Generator (`src/engine/generator.ts`)
Puzzles are generated procedurally on demand:

1. **Grid Partitioning (BSP)**: Starts with a full grid and recursively applies Binary Space Partitioning (BSP) to split rectangles either horizontally or vertically. Minimum partition size is locked to 2 cells.
2. **Clue Density Rules**: Allocates clue types (number-only, shape-only, combined, or any) based on the GDD difficulty matrices:
   - **Beginner (4×4)**: 100% number clues, no shape-only clues.
   - **Easy (5×5)**: $\ge 60\%$ combined (number+shape), $40\%$ number-only.
   - **Medium (6×6)**: $\ge 40\%$ combined, up to $30\%$ number-only, up to $30\%$ shape-only.
   - **Hard (7×7)**: $\ge 20\%$ combined, up to $40\%$ number-only, up to $40\%$ shape-only (no 'any' shapes).
   - **Expert (8×8)**: Free distribution, $\ge 10\%$ anchors (combined clues), 'any' shape permitted.
3. **Solver Loop**: Feeds the candidate clues into the solver. If the puzzle is solvable and unique, it returns the puzzle. Otherwise, it increments the attempt seed and regenerates (capped at 50 attempts).

### C. Caching Strategy (`src/engine/generator.ts`)
To prevent puzzle generation delays from blocking the user interface:
- **AsyncStorage Cache**: Stores lists of pre-validated puzzles under the key `@patches_cache_[difficulty]`.
- **Background Replenishment**: Pre-generates up to 30 puzzles. If the local cache drops below 10, it triggers a background regeneration loop.

---

## 2. Implementation Audit & Code Enhancements

We conducted a complete audit of the codebase to verify compliance with the GDD and identify performance/logical gaps:

### Audit Results

| Feature / Rule | GDD Specification | Code Status | Notes / Fixes |
| :--- | :--- | :--- | :--- |
| **Grid Dimensions** | 4×4 to 8×8 based on difficulty | `COMPLIANT` | Correctly defined in `generator.ts` |
| **Uniqueness Verification** | Backtracking solver checks uniqueness | `COMPLIANT` | Efficiently stops search at 2 solutions |
| **Clue Density Matrices** | Beginner to Expert rules | `COMPLIANT` | Correct percentages implemented |
| **Startup Cache Check** | Caching triggered on app open | `GAP IDENTIFIED` | Trigger loop was missing in root layout. We will add a startup caching trigger. |
| **Medium/Hard Level Mode** | Progression through levels 1-100+ | `GAP IDENTIFIED` | Levels screen recycless Beginner Level 1 for Medium/Hard because they aren't in preset levels. We will update `app/level-select.tsx` to generate procedural puzzles on the fly for missing levels. |
| **UI Thread Blocking** | Seamless 60fps feel | `GAP IDENTIFIED` | Synchronous generation in Daily/Weekly screens can cause screen transition lag. We will wrap generation in `setTimeout` to prevent UI thread block. |

---

## 3. Planned Engine & Integration Updates

### Step 1: Initialize Cache on App Boot
Add cache checking to `app/_layout.tsx` to pre-generate lists of puzzles for all difficulties as soon as the app is opened:
```typescript
import { cachePuzzles } from '../src/engine/generator';

useEffect(() => {
  if (isRehydrated) {
    const difficulties = ['beginner', 'easy', 'medium', 'hard', 'expert'] as const;
    difficulties.forEach(diff => {
      cachePuzzles(diff).catch(err => console.error(`Error caching ${diff}:`, err));
    });
  }
}, [isRehydrated]);
```

### Step 2: Enable Infinite Levels Selection
Modify `app/level-select.tsx` to generate a unique level procedurally using `generatePuzzle` if the level lies outside the 40 preset beginner/easy puzzles, resolving the issue where Medium/Hard packs recycle Beginner levels:
```typescript
let targetPuzzle;
if (packPuzzles.length > 0) {
  const basePuzzle = packPuzzles[levelIndex % packPuzzles.length];
  targetPuzzle = { ...basePuzzle, id: globalId, difficulty: activePack };
} else {
  // Generate a procedural puzzle seeded by the level ID
  targetPuzzle = generatePuzzle(globalId, activePack as any);
  targetPuzzle.id = globalId;
}
```

### Step 3: Prevent Screen Transition Lag
Wrap daily and weekly puzzle generation inside `setTimeout` (50ms delay) in `app/daily-puzzle.tsx` and `app/weekly-puzzle.tsx` so the screens mount immediately with a loading state, avoiding any JS thread freeze during transitions.
