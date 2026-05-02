import { LARGE_PILE } from '../../gameLogic/pools.js';
import styles from './NumberPicker.module.css';

const TIME_OPTIONS = [15, 30, 45, 60, null];

export default function NumberPicker({ state, dispatch }) {
  const { numbers, largeCount, smallCount, timeLimit } = state;
  const total = largeCount + smallCount;
  const remaining = 5 - total;

  const drawnLargeValues = numbers
    .filter(n => LARGE_PILE.includes(n.value))
    .map(n => n.value);

  return (
    <div className={styles.picker}>
      <p className={styles.instruction}>
        Pick <strong>5 numbers</strong> from the large and small piles.
        <span className={styles.remaining}> {remaining} remaining</span>
      </p>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Large Numbers</h2>
        <p className={styles.sectionHint}>25 · 50 · 75 · 100 — one of each</p>
        <div className={styles.largeCards}>
          {LARGE_PILE.map(val => {
            const drawn = drawnLargeValues.includes(val);
            return (
              <button
                key={val}
                className={`${styles.largeCard} ${drawn ? styles.drawn : ''}`}
                disabled={drawn || total >= 5}
                onClick={() => dispatch({ type: 'PICK_LARGE', value: val })}
              >
                {drawn ? '✓' : val}
              </button>
            );
          })}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Small Numbers</h2>
        <p className={styles.sectionHint}>1–10 (two of each available)</p>
        <button
          className={styles.smallBtn}
          disabled={total >= 5}
          onClick={() => dispatch({ type: 'PICK_SMALL' })}
        >
          Draw Small Number
        </button>
      </section>

      {numbers.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Your Numbers</h2>
          <div className={styles.chips}>
            {numbers.map(n => (
              <span key={n.id} className={styles.chip}>{n.value}</span>
            ))}
            {Array.from({ length: remaining }).map((_, i) => (
              <span key={`empty-${i}`} className={`${styles.chip} ${styles.chipEmpty}`}>?</span>
            ))}
          </div>
        </section>
      )}

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Time Limit</h2>
        <div className={styles.timeOptions}>
          {TIME_OPTIONS.map(s => (
            <button
              key={s ?? 'none'}
              className={`${styles.timeBtn} ${timeLimit === s ? styles.timeBtnActive : ''}`}
              onClick={() => dispatch({ type: 'SET_TIME_LIMIT', seconds: s })}
            >
              {s === null ? '∞' : `${s}s`}
            </button>
          ))}
        </div>
      </section>

      <button
        className={styles.startBtn}
        disabled={total !== 5}
        onClick={() => dispatch({ type: 'START_GAME' })}
      >
        Start Game
      </button>
    </div>
  );
}
