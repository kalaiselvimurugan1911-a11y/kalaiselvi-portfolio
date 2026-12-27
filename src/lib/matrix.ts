export type Cell = 0 | 1;

export function emptyGrid(): Cell[][] {
  return Array.from({ length: 7 }, () => Array.from({ length: 7 }, () => 0 as Cell));
}

export function sampleGrid(): Cell[][] {
  const grid = emptyGrid();
  const pattern = [
    "0100010",
    "1110111",
    "0100010",
    "0001000",
    "0100010",
    "1110111",
    "0100010",
  ];
  pattern.forEach((row, r) => {
    [...row].forEach((cell, c) => {
      grid[r][c] = cell === "1" ? 1 : 0;
    });
  });
  return grid;
}

export function countColor(grid: Cell[][], color: Cell) {
  return grid.flat().filter((cell) => cell === color).length;
}

export function rowCounts(grid: Cell[][], color: Cell) {
  return grid.map((row) => row.filter((cell) => cell === color).length);
}

export function columnCounts(grid: Cell[][], color: Cell) {
  return grid[0].map((_, column) => grid.filter((row) => row[column] === color).length);
}

export function isVerticallySymmetric(grid: Cell[][]) {
  return grid.every((row) => row.every((cell, column) => cell === row[row.length - 1 - column]));
}

export function isHorizontallySymmetric(grid: Cell[][]) {
  return grid.every((row, index) => row.every((cell, column) => cell === grid[grid.length - 1 - index][column]));
}

export function rotateClockwise(grid: Cell[][]) {
  const size = grid.length;
  const next = emptyGrid();
  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) {
      next[column][size - 1 - row] = grid[row][column];
    }
  }
  return next;
}

export function largestBlueRegion(grid: Cell[][]) {
  const seen = grid.map((row) => row.map(() => false));
  let largest = 0;
  const size = grid.length;

  function walk(row: number, column: number): number {
    if (row < 0 || column < 0 || row >= size || column >= size) return 0;
    if (seen[row][column] || grid[row][column] !== 0) return 0;
    seen[row][column] = true;
    return (
      1 +
      walk(row + 1, column) +
      walk(row - 1, column) +
      walk(row, column + 1) +
      walk(row, column - 1)
    );
  }

  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) {
      if (!seen[row][column] && grid[row][column] === 0) {
        largest = Math.max(largest, walk(row, column));
      }
    }
  }
  return largest;
}
