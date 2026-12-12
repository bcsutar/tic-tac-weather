/* Custom: the score formula, as a row of factor tags, so a player can see what goes into a score. */
import styles from './IndexExplainer.module.css';

const FACTORS: [string, string][] = [
  ['Base', '100'],
  ['Grid', 'board size, up to ×2'],
  ['Line', 'marks to win'],
  ['Speed', 'fewer moves'],
  ['Streak', 'wins in a row'],
  ['Opponent', 'couch co-op ×1, easy ×0.6, medium ×1, hard ×1 to ×1.5 by board'],
];

export function IndexExplainer() {
  return (
    <section className={styles.card} aria-labelledby="index-title">
      <h2 id="index-title" className={styles.title}>
        How the index works
      </h2>
      <ol className={styles.row}>
        {FACTORS.map(([name, meaning], index) => (
          <li key={name} className={styles.item}>
            {index > 0 && (
              <span className={styles.times} aria-hidden="true">
                ×
              </span>
            )}
            <span className={styles.tag}>
              <b>{name}</b> {meaning}
            </span>
          </li>
        ))}
      </ol>
      <p className={styles.note}>
        Ranked by this index, so a quick win on a big board beats an easy one on 3×3. Weather is not
        part of it: players cannot choose the weather.
      </p>
    </section>
  );
}
