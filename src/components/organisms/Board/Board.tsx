/* Custom: the grid. It draws cells and reports clicks. It does not know the rules.
   Small boards fill the frame. Big boards keep each cell readable and scroll inside the frame. */
import type { CSSProperties } from 'react';
import type { Board as BoardValue, Mark } from '../../../core/types';
import { Cell } from '../../molecules/Cell';
import styles from './Board.module.css';

export interface BoardProps {
  board: BoardValue;
  disabled: boolean;
  /** The mark whose turn it is; its ghost shows on hover. */
  ghostMark?: Mark;
  onPlay: (row: number, col: number) => void;
}

export function Board({ board, disabled, ghostMark, onPlay }: BoardProps) {
  const rows = board.length;
  const cols = board[0].length;
  const style = { gridTemplateColumns: `repeat(${cols}, minmax(36px, 1fr))` } as CSSProperties;

  return (
    <div className={styles.frame}>
      <div className={styles.scroll}>
        <div
          className={styles.board}
          style={style}
          role="grid"
          aria-label={`${rows} by ${cols} board`}
        >
          {board.map((row, rowIndex) =>
            row.map((value, colIndex) => (
              <Cell
                key={`${rowIndex}-${colIndex}`}
                value={value}
                label={`row ${rowIndex + 1}, column ${colIndex + 1}`}
                disabled={disabled}
                ghostMark={ghostMark}
                onSelect={() => onPlay(rowIndex, colIndex)}
              />
            )),
          )}
        </div>
      </div>
    </div>
  );
}
