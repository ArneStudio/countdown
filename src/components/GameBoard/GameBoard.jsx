import Timer from '../Timer/Timer.jsx';
import styles from './GameBoard.module.css';

export default function GameBoard({ state, dispatch }) {
  const { numbers, target, expression, timeLeft } = state;
  const expired = timeLeft === 0;

  function handleSubmit(e) {
    e.preventDefault();
    if (!expired) dispatch({ type: 'SUBMIT_EXPRESSION' });
  }

  return (
    <div className={styles.board}>
      <div className={styles.topRow}>
        <div className={styles.targetWrapper}>
          <span className={styles.targetLabel}>Target</span>
          <span className={styles.target}>{target}</span>
        </div>
        <Timer timeLeft={timeLeft} />
      </div>

      <div className={styles.numbersRow}>
        {numbers.map(n => (
          <span key={n.id} className={styles.chip}>{n.value}</span>
        ))}
      </div>

      <form onSubmit={handleSubmit} className={styles.form}>
        <input
          className={styles.input}
          type="text"
          value={expression}
          placeholder="e.g. 25 * 4 + 50 - 75"
          disabled={expired}
          autoFocus
          onChange={e => dispatch({ type: 'UPDATE_EXPRESSION', payload: e.target.value })}
        />
        <button
          className={styles.submitBtn}
          type="submit"
          disabled={expired || !expression.trim()}
        >
          Submit
        </button>
      </form>

      <p className={styles.hint}>
        Use + − * / and your numbers above. Each number can only be used as many times as drawn.
      </p>
    </div>
  );
}
