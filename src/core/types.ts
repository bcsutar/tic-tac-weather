/** A player's mark. X always starts. */
export type Mark = 'X' | 'O';

/** An empty cell is null. */
export type Cell = Mark | null;

/** board[row][col]. Row 0 is the top row. */
export type Board = Cell[][];

export interface Position {
  row: number;
  col: number;
}
