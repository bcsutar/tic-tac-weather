/* Custom: the room code as four big tiles, so it can be read out to a friend. */
import styles from './RoomCode.module.css';

export interface RoomCodeProps {
  code: string;
}

export function RoomCode({ code }: RoomCodeProps) {
  return (
    <div className={styles.row} role="img" aria-label={`Room code ${code.split('').join(' ')}`}>
      {code.split('').map((letter, index) => (
        <span key={index} className={styles.tile} aria-hidden="true">
          {letter}
        </span>
      ))}
    </div>
  );
}
