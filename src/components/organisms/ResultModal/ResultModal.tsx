/* Custom: the result popup. It pops up over the board, with confetti for a win, the points
   and the factor tags. Closing it only closes it; the player stays on the board. */
import type { Mark } from '../../../core/types';
import { Button } from '../../atoms/Button';
import { Mark as MarkSprite } from '../../atoms/Mark';
import { Modal } from '../../molecules/Modal';
import { ValueChip } from '../../molecules/ValueChip';
import styles from './ResultModal.module.css';

export interface Factor {
  label: string;
  text: string;
}

export interface ResultModalProps {
  open: boolean;
  onClose: () => void;
  /** Null for a draw. */
  winnerMark: Mark | null;
  winnerName: string | null;
  /** Points for a scored win, or null when the win does not count. */
  points: number | null;
  factors: Factor[];
  text: string;
  /** Leave these out when a rematch or a board change does not apply. */
  onRematch?: () => void;
  onChangeBoard?: () => void;
  onTop10: () => void;
}

export function ResultModal({
  open,
  onClose,
  winnerMark,
  winnerName,
  points,
  factors,
  text,
  onRematch,
  onChangeBoard,
  onTop10,
}: ResultModalProps) {
  const title = winnerName ? `${winnerName} wins!` : 'Draw';
  const lead = winnerMark ? (
    <span className={winnerMark === 'X' ? styles.tileX : styles.tileO}>
      <MarkSprite mark={winnerMark} size={48} label={winnerMark} />
    </span>
  ) : null;

  return (
    <Modal open={open} title={title} lead={lead} onClose={onClose}>
      <p className={styles.text}>{text}</p>
      {points !== null && <p className={styles.points}>+{points}</p>}
      {factors.length > 0 && (
        <div className={styles.factors}>
          {factors.map((factor) => (
            <ValueChip key={factor.label} label={factor.label} text={factor.text} stacked />
          ))}
        </div>
      )}
      <div className={styles.actions}>
        {onRematch && <Button onClick={onRematch}>Rematch</Button>}
        {onChangeBoard && (
          <Button variant="secondary" onClick={onChangeBoard}>
            Board
          </Button>
        )}
        <Button variant="secondary" onClick={onTop10}>
          Leaderboard
        </Button>
      </div>
    </Modal>
  );
}
