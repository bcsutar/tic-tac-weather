/* Custom: pixel confetti falling across the whole screen. It sits behind the popup and does not
   block clicks. It stops with reduced motion (see the global rule in tokens.css). */
import styles from './Confetti.module.css';

const PIECES = Array.from({ length: 60 }, (_, index) => ({
  left: `${(index * 37) % 100}%`,
  delay: `${((index * 13) % 20) / 10}s`,
  duration: `${(2 + ((index * 7) % 5) / 2).toFixed(1)}s`,
  tone: index % 3 === 0 ? 'x' : index % 3 === 1 ? 'o' : 'gold',
}));

export function Confetti() {
  return (
    <div className={styles.overlay} aria-hidden="true">
      {PIECES.map((piece, index) => (
        <span
          key={index}
          className={`${styles.piece} ${styles[piece.tone]}`}
          style={{
            left: piece.left,
            animationDelay: piece.delay,
            animationDuration: piece.duration,
          }}
        />
      ))}
    </div>
  );
}
