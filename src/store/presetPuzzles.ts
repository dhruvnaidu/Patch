import { Puzzle } from './useGameStore';

export const PRESET_PUZZLES: Puzzle[] = [
  {
    "id": 1,
    "date": "2026-05-22",
    "grid": { "rows": 5, "cols": 5 },
    "clues": [
      { "row": 0, "col": 2, "area": 10 },
      { "row": 3, "col": 1, "area": 9 },
      { "row": 2, "col": 3, "area": 1 },
      { "row": 2, "col": 4, "area": 3 },
      { "row": 3, "col": 3, "area": 1 },
      { "row": 4, "col": 3, "area": 1 }
    ],
    "difficulty": "beginner"
  },
  {
    "id": 2,
    "date": "2026-05-22",
    "grid": { "rows": 4, "cols": 4 },
    "clues": [
      { "row": 0, "col": 2, "area": 4 },
      { "row": 1, "col": 2, "area": 3 },
      { "row": 2, "col": 3, "area": 2 },
      { "row": 2, "col": 0, "area": 1 },
      { "row": 2, "col": 2, "area": 2 },
      { "row": 3, "col": 1, "area": 3 },
      { "row": 3, "col": 3, "area": 1 }
    ],
    "difficulty": "beginner"
  },
  {
    "id": 4,
    "date": "2026-05-22",
    "grid": { "rows": 5, "cols": 5 },
    "clues": [
      { "row": 0, "col": 0, "area": 5, "shape": "tall" },
      { "row": 0, "col": 1, "area": 5, "shape": "tall" },
      { "row": 0, "col": 2, "area": 5, "shape": "tall" },
      { "row": 0, "col": 3, "area": 5, "shape": "tall" },
      { "row": 0, "col": 4, "area": 5, "shape": "tall" }
    ],
    "difficulty": "easy"
  },
  {
    "id": 3,
    "date": "2026-05-22",
    "grid": { "rows": 5, "cols": 5 },
    "clues": [
      { "row": 0, "col": 0, "area": 4, "shape": "square" },
      { "row": 0, "col": 2, "area": 6, "shape": "wide" },
      { "row": 2, "col": 0, "area": 3, "shape": "tall" },
      { "row": 2, "col": 1, "area": 3, "shape": "any" },
      { "row": 3, "col": 1, "area": 4, "shape": "square" },
      { "row": 2, "col": 4, "area": 2, "shape": "tall" },
      { "row": 3, "col": 3, "area": 2, "shape": "tall" },
      { "row": 4, "col": 4, "area": 1, "shape": "square" }
    ],
    "difficulty": "medium"
  },
  {
    "id": 5,
    "date": "2026-05-22",
    "grid": { "rows": 6, "cols": 6 },
    "clues": [
      { "row": 0, "col": 0, "area": 6, "shape": "wide" },
      { "row": 1, "col": 0, "area": 6, "shape": "wide" },
      { "row": 2, "col": 0, "area": 6, "shape": "wide" },
      { "row": 3, "col": 0, "area": 6, "shape": "wide" },
      { "row": 4, "col": 0, "area": 6, "shape": "wide" },
      { "row": 5, "col": 0, "area": 6, "shape": "wide" }
    ],
    "difficulty": "hard"
  },
  {
    "id": 6,
    "date": "2026-05-22",
    "grid": { "rows": 4, "cols": 4 },
    "clues": [
      { "row": 0, "col": 0, "area": 4, "shape": "square" },
      { "row": 0, "col": 2, "area": 4, "shape": "square" },
      { "row": 2, "col": 0, "area": 4, "shape": "square" },
      { "row": 2, "col": 2, "area": 4, "shape": "square" }
    ],
    "difficulty": "expert"
  }
];
