import * as fs from 'fs';
import * as path from 'path';
import { generatePuzzle } from '../src/utils/puzzleGenerator';
import { Puzzle } from '../src/store/useGameStore';

function generatePack(packKey: string, difficulty: 'beginner' | 'easy', count: number, startId: number) {
  const puzzles: Puzzle[] = [];
  for (let i = 1; i <= count; i++) {
    // We use a fixed seed per level
    const seed = `${packKey}-${i}`;
    const p = generatePuzzle(seed, difficulty);
    
    // Override the grid and difficulty based on pack type
    p.difficulty = difficulty;
    p.id = startId + i;
    
    puzzles.push(p);
  }
  return puzzles;
}

async function run() {
  console.log('Generating Beginner Pack...');
  const beginnerPuzzles = generatePack('beginner', 'beginner', 20, 0); // IDs 1..20
  
  console.log('Generating Easy Pack...');
  const easyPuzzles = generatePack('easy', 'easy', 20, 20); // IDs 21..40

  const allPuzzles = [...beginnerPuzzles, ...easyPuzzles];
  
  const content = `import { Puzzle } from './useGameStore';

export const PRESET_PUZZLES: Puzzle[] = ${JSON.stringify(allPuzzles, null, 2)};
`;

  const outPath = path.join(__dirname, '..', 'src', 'store', 'presetPuzzles.ts');
  fs.writeFileSync(outPath, content, 'utf8');
  console.log(`Generated ${allPuzzles.length} puzzles and saved to presetPuzzles.ts`);
}

run().catch(console.error);
