import { Clue, GridConfig, Puzzle } from '../store/useGameStore';
import { solvePuzzle } from './solver';

// Mulberry32 PRNG
function mulberry32(a: number) {
  return function() {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
}

// Convert "YYYY-MM-DD" to a numeric seed
export function dateToSeed(dateStr: string): number {
  return parseInt(dateStr.replace(/-/g, ''), 10);
}

interface Rect {
  r: number;
  c: number;
  w: number;
  h: number;
}

export function generatePuzzle(seedInput: string | number, difficulty: 'beginner' | 'easy' | 'medium' | 'hard' | 'expert' = 'medium'): Puzzle {
  let seed = typeof seedInput === 'string' ? dateToSeed(seedInput) : seedInput;
  
  // Difficulty config
  let rows = 5, cols = 5, maxSplits = 6;
  if (difficulty === 'beginner') { rows = 4; cols = 4; maxSplits = 4; }
  else if (difficulty === 'easy') { rows = 5; cols = 5; maxSplits = 6; }
  else if (difficulty === 'medium') { rows = 6; cols = 6; maxSplits = 8; }
  else if (difficulty === 'hard') { rows = 7; cols = 7; maxSplits = 12; }
  else if (difficulty === 'expert') { rows = 8; cols = 8; maxSplits = 14; }

  const MAX_ATTEMPTS = 500;
  
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const random = mulberry32(seed + attempt * 1000);
    
    // 1. Generate random partitions (BSP)
    let rects: Rect[] = [{ r: 0, c: 0, w: cols, h: rows }];
    let splits = 0;
    
    // We want at least `maxSplits` rectangles
    while (splits < maxSplits) {
      // Pick a random rect that can be split
      const splittable = rects.filter(rect => rect.w >= 2 || rect.h >= 2);
      if (splittable.length === 0) break;
      
      const idx = Math.floor(random() * splittable.length);
      const target = splittable[idx];
      
      // Remove target
      rects = rects.filter(r => r !== target);
      
      // Split horizontally or vertically
      const canSplitH = target.w >= 2;
      const canSplitV = target.h >= 2;
      let splitDir = '';
      if (canSplitH && canSplitV) {
        splitDir = random() > 0.5 ? 'H' : 'V';
      } else if (canSplitH) {
        splitDir = 'H';
      } else {
        splitDir = 'V';
      }
      
      if (splitDir === 'H') {
        const splitPoint = 1 + Math.floor(random() * (target.w - 1));
        rects.push({ r: target.r, c: target.c, w: splitPoint, h: target.h });
        rects.push({ r: target.r, c: target.c + splitPoint, w: target.w - splitPoint, h: target.h });
      } else {
        const splitPoint = 1 + Math.floor(random() * (target.h - 1));
        rects.push({ r: target.r, c: target.c, w: target.w, h: splitPoint });
        rects.push({ r: target.r + splitPoint, c: target.c, w: target.w, h: target.h - splitPoint });
      }
      splits++;
    }
    
    // 2. Assign clues to random cells within each rect
    const clues: Clue[] = [];
    for (const rect of rects) {
      const clueRow = rect.r + Math.floor(random() * rect.h);
      const clueCol = rect.c + Math.floor(random() * rect.w);
      
      // Randomly assign Area or Shape (if applicable)
      // Area is generally safer for uniqueness
      const useShape = random() > 0.7; // 30% chance to use shape
      
      let shape: 'square' | 'wide' | 'tall' | undefined;
      let area: number = rect.w * rect.h;
      
      if (useShape) {
        if (rect.w === rect.h) shape = 'square';
        else if (rect.w > rect.h) shape = 'wide';
        else shape = 'tall';
        
        // Sometimes only provide shape, sometimes both to ensure uniqueness
        clues.push({ row: clueRow, col: clueCol, area: (random() > 0.5 ? area : undefined as any), shape });
      } else {
        clues.push({ row: clueRow, col: clueCol, area });
      }
    }
    
    // Fix undefined areas (TS strictness)
    const finalClues = clues.map(c => {
      const res: any = { row: c.row, col: c.col };
      if (c.area !== undefined) res.area = c.area;
      if (c.shape !== undefined) res.shape = c.shape;
      return res as Clue;
    });

    const grid = { rows, cols };
    
    // 3. Verify uniqueness
    const { isUnique, hasSolution } = solvePuzzle(grid, finalClues, true);
    
    if (hasSolution && isUnique) {
      return {
        id: seed,
        date: typeof seedInput === 'string' ? seedInput : '',
        grid,
        clues: finalClues,
        difficulty
      };
    }
  }
  
  // Fallback to a very simple puzzle if all attempts fail
  return {
    id: seed,
    date: typeof seedInput === 'string' ? seedInput : '',
    grid: { rows: 2, cols: 2 },
    clues: [{ row: 0, col: 0, area: 4 }],
    difficulty
  };
}
