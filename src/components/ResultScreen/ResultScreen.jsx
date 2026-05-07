import { useMemo } from 'react';
import { tokensToDisplay } from '../../gameLogic/tokens.js';
import { findBestSolution } from '../../gameLogic/solver.js';
import styles from './ResultScreen.module.css';

const SCORE_LABELS = {
  10: { label: 'Perfect!',  className: 'perfect' },
  7:  { label: 'Close!',    className: 'close' },
  5:  { label: 'Near!',     className: 'near' },
  0:  { label: 'No score',  className: 'miss' },
};

export default function ResultScreen({ state, dispatch }) {
  const { target, tokens, result, numbers } = state;
  const expression = tokensToDisplay(tokens);
  const { score, diff, value, error } = result ?? {};
  const scoreInfo = SCORE_LABELS[score] ?? SCORE_LABELS[0];

  const solution = useMemo(() => {
    if (score === 10) return null;
    return findBestSolution(numbers, target);
  }, [numbers, target, score]);

  return (
    <div className={styles.screen}>
      <div className={styles.targetRow}>
        <span className={styles.targetLabel}>Target was</span>
        <span className={styles.target}>{target}</span>
      </div>

      <div className={`${styles.scoreBadge} ${styles[scoreInfo.className]}`}>
        {scoreInfo.label} — {score} {score === 1 ? 'point' : 'points'}
      </div>

      <div className={styles.details}>
        {error && !value ? (
          <>
            <p className={styles.expressionLine}>
              <span className={styles.dimLabel}>You entered:</span>{' '}
              <span className={styles.expressionValue}>{expression || '(nothing)'}</span>
            </p>
            <p className={styles.error}>{error}</p>
          </>
        ) : value !== null ? (
          <>
            <p className={styles.expressionLine}>
              <span className={styles.dimLabel}>Your expression:</span>{' '}
              <span className={styles.expressionValue}>{expression}</span>
              {' = '}
              <strong>{value}</strong>
            </p>
            {diff === 0 ? (
              <p className={styles.diffLine}>Exact match!</p>
            ) : (
              <p className={styles.diffLine}>Off by {diff}</p>
            )}
          </>
        ) : (
          <p className={styles.expressionLine}>Time ran out with no valid answer.</p>
        )}
      </div>

      {solution && (
        <div className={styles.solutionBox}>
          <span className={styles.solutionLabel}>
            {solution.diff === 0 ? 'A solution:' : `Closest possible (off by ${solution.diff}):`}
          </span>
          <span className={styles.solutionExpr}>
            {solution.expr} = {solution.value}
          </span>
        </div>
      )}

      <div className={styles.numbersUsed}>
        <span className={styles.dimLabel}>Your numbers were:</span>
        <div className={styles.chips}>
          {numbers.map(n => (
            <span key={n.id} className={styles.chip}>{n.value}</span>
          ))}
        </div>
      </div>

      <button
        className={styles.playAgainBtn}
        onClick={() => dispatch({ type: 'RESET' })}
      >
        Play Again
      </button>
    </div>
  );
}
