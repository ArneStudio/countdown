import { useState } from 'react';
import { validateExpression } from '../../gameLogic/validator.js';
import { tokensToExpr, tokensToDisplay } from '../../gameLogic/tokens.js';
import Timer from '../Timer/Timer.jsx';
import styles from './GameBoard.module.css';

const OPS = [
  { label: '+', value: '+' },
  { label: '−', value: '-' },
  { label: '×', value: '*' },
  { label: '÷', value: '/' },
  { label: '(', value: '(' },
  { label: ')', value: ')' },
];

export default function GameBoard({ state, dispatch }) {
  const { numbers, target, tokens, timeLeft, timeLimit } = state;
  const [showSum, setShowSum] = useState(false);

  const expired = timeLeft === 0;

  const usedIds = new Set(
    tokens.filter(t => typeof t === 'object').map(t => t.id)
  );

  const exprStr = tokensToExpr(tokens);
  const exprDisplay = tokensToDisplay(tokens);

  const { valid: sumValid, value: sumValue } =
    tokens.length > 0
      ? validateExpression(exprStr, numbers)
      : { valid: false, value: null };

  return (
    <div className={styles.board}>
      <div className={styles.topRow}>
        <div className={styles.targetWrapper}>
          <span className={styles.targetLabel}>Target</span>
          <span className={styles.target}>{target}</span>
        </div>
        <Timer timeLeft={timeLeft} timeLimit={timeLimit} />
      </div>

      <div className={styles.exprDisplay}>
        {exprDisplay
          ? <span className={styles.exprText}>{exprDisplay}</span>
          : <span className={styles.placeholder}>Pick numbers and operations…</span>
        }
      </div>

      <div className={styles.numberButtons}>
        {numbers.map(n => (
          <button
            key={n.id}
            className={`${styles.numBtn} ${usedIds.has(n.id) ? styles.numBtnUsed : ''}`}
            disabled={expired || usedIds.has(n.id)}
            onClick={() => dispatch({ type: 'APPEND_TOKEN', token: { value: n.value, id: n.id } })}
          >
            {n.value}
          </button>
        ))}
      </div>

      <div className={styles.opButtons}>
        {OPS.map(op => (
          <button
            key={op.value}
            className={styles.opBtn}
            disabled={expired}
            onClick={() => dispatch({ type: 'APPEND_TOKEN', token: op.value })}
          >
            {op.label}
          </button>
        ))}
        <button
          className={styles.deleteBtn}
          disabled={expired || tokens.length === 0}
          onClick={() => dispatch({ type: 'DELETE_TOKEN' })}
        >
          ⌫
        </button>
        <button
          className={styles.clearBtn}
          disabled={expired || tokens.length === 0}
          onClick={() => dispatch({ type: 'CLEAR_TOKENS' })}
        >
          Clear
        </button>
      </div>

      <button
        className={styles.submitBtn}
        disabled={expired || tokens.length === 0}
        onClick={() => dispatch({ type: 'SUBMIT_EXPRESSION' })}
      >
        Submit
      </button>

      <div className={styles.sumSection}>
        <button className={styles.sumToggle} onClick={() => setShowSum(s => !s)}>
          {showSum ? '▲ Hide sum' : '▼ Show sum'}
        </button>
        {showSum && (
          <div className={styles.sumBox}>
            {sumValid ? `= ${sumValue}` : '—'}
          </div>
        )}
      </div>
    </div>
  );
}
