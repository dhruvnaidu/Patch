import AsyncStorage from '@react-native-async-storage/async-storage';
import { Clue, GridConfig, Puzzle } from '../store/useGameStore';
import { solvePuzzle } from './solver';

// Mulberry32 Pseudo-Random Number Generator
function mulberry32(a: number) {
  return function() {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Rect {
  r: number;
  c: number;
  w: number;
  h: number;
}

export function generatePuzzle(seedInput: string | number, difficulty: 'beginner' | 'easy' | 'medium' | 'hard' | 'expert' = 'medium'): Puzzle {
  const seed = typeof seedInput === 'string' ? Math.abs(seedInput.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)) : seedInput;
  
  // Grid config
  let rows = 6, cols = 6, maxSplits = 8;
  if (difficulty === 'beginner') { rows = 4; cols = 4; maxSplits = 4; }
  else if (difficulty === 'easy') { rows = 5; cols = 5; maxSplits = 6; }
  else if (difficulty === 'medium') { rows = 6; cols = 6; maxSplits = 8; }
  else if (difficulty === 'hard') { rows = 7; cols = 7; maxSplits = 12; }
  else if (difficulty === 'expert') { rows = 8; cols = 8; maxSplits = 15; }

  const MAX_ATTEMPTS = 50;
  
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const random = mulberry32(seed + attempt * 1000 + 1);
    
    // 1. Generate random partitions (BSP) with min area 2 cells
    let rects: Rect[] = [{ r: 0, c: 0, w: cols, h: rows }];
    let splits = 0;
    
    while (splits < maxSplits) {
      // Pick a random rect that can be split such that neither resulting piece is < 2 area
      const splittable = rects.filter(rect => {
        // Can split horizontally if width >= 2. Can split vertically if height >= 2.
        // We also must make sure splits leave at least area 2.
        // E.g. if width is 2 and height is 1 (area 2), we can't split it further without creating a 1x1.
        // So a rect is only splittable if its area is >= 4, and either w >= 2 or h >= 2.
        return rect.w * rect.h >= 4 && (rect.w >= 2 || rect.h >= 2);
      });
      
      if (splittable.length === 0) break;
      
      const idx = Math.floor(random() * splittable.length);
      const target = splittable[idx];
      
      // Determine split directions
      const hSplits: number[] = [];
      const vSplits: number[] = [];
      
      // Find valid horizontal split points (split the width)
      if (target.w >= 2) {
        for (let w1 = 1; w1 < target.w; w1++) {
          const w2 = target.w - w1;
          if (w1 * target.h >= 2 && w2 * target.h >= 2) {
            hSplits.push(w1);
          }
        }
      }
      
      // Find valid vertical split points (split the height)
      if (target.h >= 2) {
        for (let h1 = 1; h1 < target.h; h1++) {
          const h2 = target.h - h1;
          if (target.w * h1 >= 2 && target.w * h2 >= 2) {
            vSplits.push(h1);
          }
        }
      }
      
      if (hSplits.length === 0 && vSplits.length === 0) {
        // Double check: if no splits are possible, remove this target from splittable search
        // (This shouldn't happen if target.w * target.h >= 4, but let's be safe)
        break;
      }
      
      // Randomly choose direction and split point
      let splitDir = '';
      if (hSplits.length > 0 && vSplits.length > 0) {
        splitDir = random() > 0.5 ? 'H' : 'V';
      } else if (hSplits.length > 0) {
        splitDir = 'H';
      } else {
        splitDir = 'V';
      }
      
      // Remove target from list
      rects = rects.filter(r => r !== target);
      
      if (splitDir === 'H') {
        const splitPoint = hSplits[Math.floor(random() * hSplits.length)];
        rects.push({ r: target.r, c: target.c, w: splitPoint, h: target.h });
        rects.push({ r: target.r, c: target.c + splitPoint, w: target.w - splitPoint, h: target.h });
      } else {
        const splitPoint = vSplits[Math.floor(random() * vSplits.length)];
        rects.push({ r: target.r, c: target.c, w: target.w, h: splitPoint });
        rects.push({ r: target.r + splitPoint, c: target.c, w: target.w, h: target.h - splitPoint });
      }
      splits++;
    }
    
    // 2. Assign clues based on difficulty density rules
    const clues: Clue[] = [];
    const numPatches = rects.length;
    
    // Shuffle rects to distribute clue types randomly
    const shuffledRects = [...rects];
    for (let i = shuffledRects.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      const temp = shuffledRects[i];
      shuffledRects[i] = shuffledRects[j];
      shuffledRects[j] = temp;
    }
    
    // Build clue assignments
    shuffledRects.forEach((rect, index) => {
      const clueRow = rect.r + Math.floor(random() * rect.h);
      const clueCol = rect.c + Math.floor(random() * rect.w);
      const area = rect.w * rect.h;
      
      // Get rect orientation
      let rectShape: 'square' | 'wide' | 'tall' = 'square';
      if (rect.w > rect.h) rectShape = 'wide';
      else if (rect.h > rect.w) rectShape = 'tall';
      
      let clueType: 'both' | 'number-only' | 'shape-only' = 'number-only';
      
      if (difficulty === 'beginner') {
        clueType = 'number-only';
      } else if (difficulty === 'easy') {
        // At least 60% combined, 40% number-only, no shape-only
        const combinedCount = Math.ceil(numPatches * 0.6);
        clueType = index < combinedCount ? 'both' : 'number-only';
      } else if (difficulty === 'medium') {
        // At least 40% both, up to 30% number-only, 30% shape-only
        const combinedCount = Math.ceil(numPatches * 0.4);
        const shapeOnlyCount = Math.ceil(numPatches * 0.3);
        if (index < combinedCount) clueType = 'both';
        else if (index < combinedCount + shapeOnlyCount) clueType = 'shape-only';
        else clueType = 'number-only';
      } else if (difficulty === 'hard') {
        // At least 20% both, up to 40% number-only, 40% shape-only (no 'any')
        const combinedCount = Math.ceil(numPatches * 0.2);
        const shapeOnlyCount = Math.ceil(numPatches * 0.4);
        if (index < combinedCount) clueType = 'both';
        else if (index < combinedCount + shapeOnlyCount) clueType = 'shape-only';
        else clueType = 'number-only';
      } else {
        // Expert: free distribution, min 10% both, 'any' permitted
        const anchorCount = Math.ceil(numPatches * 0.1);
        if (index < anchorCount) {
          clueType = 'both';
        } else {
          const rand = random();
          if (rand < 0.3) clueType = 'number-only';
          else if (rand < 0.7) clueType = 'shape-only';
          else clueType = 'both';
        }
      }
      
      // Assign specific values
      if (clueType === 'both') {
        let shape: 'square' | 'wide' | 'tall' | 'any' = rectShape;
        // Expert can use 'any' shape clues
        if (difficulty === 'expert' && random() > 0.7) {
          shape = 'any';
        }
        clues.push({ row: clueRow, col: clueCol, area, shape });
      } else if (clueType === 'shape-only') {
        let shape: 'square' | 'wide' | 'tall' | 'any' = rectShape;
        if (difficulty === 'expert' && random() > 0.7) {
          shape = 'any';
        }
        clues.push({ row: clueRow, col: clueCol, area: undefined as any, shape });
      } else {
        clues.push({ row: clueRow, col: clueCol, area });
      }
    });

    const grid = { rows, cols };
    
    // 3. Verify uniqueness
    const { isUnique, hasSolution } = solvePuzzle(grid, clues, true);
    
    if (hasSolution && isUnique) {
      return {
        id: seed + attempt,
        date: typeof seedInput === 'string' ? seedInput : '',
        grid,
        clues,
        difficulty
      };
    }
  }
  
  // Fallback puzzle if generator fails to find unique
  const defaultSize = difficulty === 'beginner' ? 4 : difficulty === 'easy' ? 5 : 6;
  return {
    id: seed,
    date: typeof seedInput === 'string' ? seedInput : '',
    grid: { rows: defaultSize, cols: defaultSize },
    clues: [{ row: 0, col: 0, area: defaultSize * defaultSize, shape: 'square' }],
    difficulty
  };
}

// AsyncStorage cache key prefix
const CACHE_PREFIX = '@patches_cache_';

// Caches puzzles for a specific difficulty
export async function cachePuzzles(difficulty: 'beginner' | 'easy' | 'medium' | 'hard' | 'expert', count = 30): Promise<void> {
  try {
    const key = `${CACHE_PREFIX}${difficulty}`;
    const cachedStr = await AsyncStorage.getItem(key);
    let cachedList: Puzzle[] = cachedStr ? JSON.parse(cachedStr) : [];
    
    if (cachedList.length > count) {
      cachedList = cachedList.slice(0, count);
    }

    if (cachedList.length < 10) {
      const needed = count - cachedList.length;
      let newList = [...cachedList];
      
      for (let i = 0; i < needed; i++) {
        const randSeed = Math.floor(Math.random() * 1000000) + Date.now();
        const puzzle = generatePuzzle(randSeed, difficulty);
        newList.push(puzzle);
      }
      
      await AsyncStorage.setItem(key, JSON.stringify(newList));
    } else {
      await AsyncStorage.setItem(key, JSON.stringify(cachedList));
    }
  } catch (e) {
    console.error(`[PuzzleGenerator] Error caching puzzles for ${difficulty}:`, e);
  }
}

// Retrieves a puzzle from local cache, refills in background if needed
export async function getPuzzleFromCache(difficulty: 'beginner' | 'easy' | 'medium' | 'hard' | 'expert'): Promise<Puzzle> {
  try {
    const key = `${CACHE_PREFIX}${difficulty}`;
    const cachedStr = await AsyncStorage.getItem(key);
    let cachedList: Puzzle[] = cachedStr ? JSON.parse(cachedStr) : [];
    
    if (cachedList.length > 0) {
      const puzzle = cachedList.shift()!;
      await AsyncStorage.setItem(key, JSON.stringify(cachedList));
      
      // Trigger background replenishment
      cachePuzzles(difficulty).catch(e => console.error(e));
      
      return puzzle;
    }
  } catch (e) {
    console.error(`[PuzzleGenerator] Error fetching cached puzzle for ${difficulty}:`, e);
  }
  
  // Return a freshly generated fallback puzzle immediately
  return generatePuzzle(Date.now() + Math.floor(Math.random() * 1000), difficulty);
}
