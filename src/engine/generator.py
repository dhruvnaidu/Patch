#!/usr/bin/env python3
import argparse
import json
import random
import sys
from datetime import date as dt_date

def generate_partition(rows, cols, max_area=12):
    """
    Partitions an R x C grid into non-overlapping rectangles of area <= max_area.
    Returns a list of rectangles represented as (r, c, w, h).
    """
    grid = [[False for _ in range(cols)] for _ in range(rows)]
    rectangles = []

    def backtrack(r, c):
        # Find next uncovered cell in raster scan order
        while r < rows:
            while c < cols:
                if not grid[r][c]:
                    # Found first uncovered cell (must be top-left of next rectangle)
                    candidates = []
                    # Try different widths and heights
                    for w in range(1, cols - c + 1):
                        for h in range(1, rows - r + 1):
                            if w * h > max_area:
                                continue
                            
                            # Check if the entire rectangle is free
                            free = True
                            for pr in range(r, r + h):
                                for pc in range(c, c + w):
                                    if grid[pr][pc]:
                                        free = False
                                        break
                                if not free:
                                    break
                            
                            if free:
                                candidates.append((w, h))
                    
                    random.shuffle(candidates)
                    for w, h in candidates:
                        # Mark rectangle as covered
                        for pr in range(r, r + h):
                            for pc in range(c, c + w):
                                grid[pr][pc] = True
                        rectangles.append((r, c, w, h))

                        # Recursively solve next
                        if backtrack(r, c + w):
                            return True

                        # Backtrack
                        rectangles.pop()
                        for pr in range(r, r + h):
                            for pc in range(c, c + w):
                                grid[pr][pc] = False
                    return False
                c += 1
            c = 0
            r += 1
        return True

    if backtrack(0, 0):
        return rectangles
    return None

def assign_clues(rectangles):
    """
    Assigns a clue to each rectangle. The clue is positioned randomly within
    the rectangle. For Beginner puzzles, shape information is omitted.
    """
    clues = []
    for (r, c, w, h) in rectangles:
        area = w * h
        # Random position within the rectangle
        clue_r = r + random.randint(0, h - 1)
        clue_c = c + random.randint(0, w - 1)
        
        # Beginner: no shape key (omit)
        clues.append({
            "row": clue_r,
            "col": clue_c,
            "area": area
        })
    return clues

def get_candidate_rects(rows, cols, clue, other_clue_positions):
    """
    For a given clue, find all possible rectangles of the specified area
    that cover the clue's position, fit in the grid, and do not cover
    any other clue positions.
    """
    clue_r = clue["row"]
    clue_c = clue["col"]
    area = clue["area"]
    
    candidates = []
    
    # Try all factors of area (w * h = area)
    for w in range(1, area + 1):
        if area % w != 0:
            continue
        h = area // w
        
        if w > cols or h > rows:
            continue
            
        # The rectangle must cover (clue_r, clue_c).
        # This means the top-left corner (r0, c0) of the rectangle must satisfy:
        # clue_r - h + 1 <= r0 <= clue_r
        # clue_c - w + 1 <= c0 <= clue_c
        min_r0 = max(0, clue_r - h + 1)
        max_r0 = min(rows - h, clue_r)
        
        min_c0 = max(0, clue_c - w + 1)
        max_c0 = min(cols - w, clue_c)
        
        for r0 in range(min_r0, max_r0 + 1):
            for c0 in range(min_c0, max_c0 + 1):
                # Verify that this candidate does not cover any OTHER clue position
                valid = True
                for other_r, other_c in other_clue_positions:
                    if r0 <= other_r < r0 + h and c0 <= other_c < c0 + w:
                        valid = False
                        break
                
                if valid:
                    candidates.append((r0, c0, w, h))
                    
    return candidates

def count_solutions(rows, cols, clues):
    """
    Uses backtracking to count the number of valid solutions for a set of clues.
    Returns the solution count (aborts and returns 2 if multiple solutions found).
    """
    clue_positions = {(c["row"], c["col"]) for c in clues}
    
    # Find all candidates for each clue
    clue_candidates = []
    for i, clue in enumerate(clues):
        other_positions = clue_positions - {(clue["row"], clue["col"])}
        candidates = get_candidate_rects(rows, cols, clue, other_positions)
        if not candidates:
            return 0
        clue_candidates.append({
            "index": i,
            "candidates": candidates
        })
        
    # Sort clues by number of candidates (Minimum Remaining Values heuristic)
    clue_candidates.sort(key=lambda x: len(x["candidates"]))
    
    grid = [[False for _ in range(cols)] for _ in range(rows)]
    
    def solve(step):
        if step == len(clues):
            # All clues successfully assigned a rectangle
            return 1
            
        current = clue_candidates[step]
        solutions = 0
        
        for (r0, c0, w, h) in current["candidates"]:
            # Check overlap
            overlap = False
            for r in range(r0, r0 + h):
                for c in range(c0, c0 + w):
                    if grid[r][c]:
                        overlap = True
                        break
                if overlap:
                    break
                    
            if not overlap:
                # Mark as covered
                for r in range(r0, r0 + h):
                    for c in range(c0, c0 + w):
                        grid[r][c] = True
                        
                solutions += solve(step + 1)
                
                # Unmark (backtrack)
                for r in range(r0, r0 + h):
                    for c in range(c0, c0 + w):
                        grid[r][c] = False
                        
                if solutions > 1:
                    # Abort early since we only care about uniqueness
                    return solutions
                    
        return solutions

    return solve(0)

def generate_puzzle(rows, cols, puzzle_id, max_tries=5000):
    """
    Generates a unique Beginner-level Patches puzzle.
    """
    for attempt in range(1, max_tries + 1):
        # 1. Partition the grid
        rectangles = generate_partition(rows, cols)
        if not rectangles:
            continue
            
        # 2. Assign clues
        clues = assign_clues(rectangles)
        
        # 3. Validate uniqueness
        solutions = count_solutions(rows, cols, clues)
        if solutions == 1:
            # Found unique puzzle!
            puzzle = {
                "id": puzzle_id,
                "date": dt_date.today().strftime("%Y-%m-%d"),
                "grid": {
                    "rows": rows,
                    "cols": cols
                },
                "clues": clues,
                "difficulty": "beginner"
            }
            return puzzle
            
    return None

def main():
    parser = argparse.ArgumentParser(description="Offline Patches Puzzle Generator (Beginner Difficulty)")
    parser.add_argument("--rows", type=int, default=5, help="Number of rows in grid (default: 5)")
    parser.add_argument("--cols", type=int, default=5, help="Number of columns in grid (default: 5)")
    parser.add_argument("--id", type=int, default=1, help="Puzzle ID (default: 1)")
    parser.add_argument("--output", type=str, help="Output JSON file path (default: print to stdout)")
    
    args = parser.parse_args()
    
    # Validation
    if args.rows <= 0 or args.cols <= 0:
        print("Error: Grid dimensions must be positive integers.", file=sys.stderr)
        sys.exit(1)
        
    puzzle = generate_puzzle(args.rows, args.cols, args.id)
    
    if puzzle is None:
        print("Error: Failed to generate a unique puzzle within limits.", file=sys.stderr)
        sys.exit(1)
        
    output_json = json.dumps(puzzle, indent=2)
    
    if args.output:
        try:
            with open(args.output, "w") as f:
                f.write(output_json)
            print(f"Puzzle successfully written to {args.output}")
        except Exception as e:
            print(f"Error writing to file: {e}", file=sys.stderr)
            sys.exit(1)
    else:
        print(output_json)

if __name__ == "__main__":
    main()
