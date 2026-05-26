import { Share } from 'react-native';
import { Puzzle, Patch } from '../store/useGameStore';

const COLORS = ['🟥', '🟧', '🟨', '🟩', '🟦', '🟪', '🟫', '⬛', '⬜'];

export const generateEmojiGrid = (puzzle: Puzzle, patches: Patch[]): string => {
  const { rows, cols } = puzzle.grid;
  const grid = Array.from({ length: rows }, () => Array(cols).fill(-1));

  // Fill grid based on user patches
  patches.forEach((patch, idx) => {
    for (let r = 0; r < patch.height; r++) {
      for (let c = 0; c < patch.width; c++) {
        if (patch.row + r < rows && patch.col + c < cols) {
          grid[patch.row + r][patch.col + c] = idx;
        }
      }
    }
  });

  let emojiStr = '';
  
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = grid[r][c];
      if (idx !== -1) {
        emojiStr += COLORS[idx % COLORS.length];
      } else {
        emojiStr += '⬜';
      }
    }
    emojiStr += '\n';
  }

  return emojiStr.trim();
};

export const sharePuzzleResult = async (puzzle: Puzzle, patches: Patch[], timeMs: number, hints: number) => {
  try {
    const timeStr = `${Math.floor(timeMs / 1000 / 60)}:${(Math.floor(timeMs / 1000) % 60).toString().padStart(2, '0')}`;
    const emojiGrid = generateEmojiGrid(puzzle, patches);
    
    let message = `Patches Puzzle\nDifficulty: ${puzzle.difficulty || 'Custom'}\nTime: ${timeStr} | Hints: ${hints}\n\n${emojiGrid}\n\nPlay now at patches.app!`;
    
    await Share.share({
      message,
    });
  } catch (error) {
    console.error('Error sharing result:', error);
  }
};
