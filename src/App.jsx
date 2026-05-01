import { useReducer } from 'react';
import { SMALL_PILE, drawFromPile, generateTarget } from './gameLogic/pools.js';
import { validateExpression } from './gameLogic/validator.js';
import { scoreResult } from './gameLogic/scorer.js';
import { useGameTimer } from './hooks/useGameTimer.js';
import NumberPicker from './components/NumberPicker/NumberPicker.jsx';
import GameBoard from './components/GameBoard/GameBoard.jsx';
import ResultScreen from './components/ResultScreen/ResultScreen.jsx';
import styles from './App.module.css';

const TIMER_SECONDS = 30;

const initialState = {
  phase: 'picking',
  largeCount: 0,
  smallCount: 0,
  numbers: [],
  target: null,
  expression: '',
  timeLeft: TIMER_SECONDS,
  timerRunning: false,
  result: null,
};

function gameReducer(state, action) {
  switch (action.type) {
    case 'PICK_LARGE': {
      if (state.largeCount + state.smallCount >= 5) return state;
      const { value } = action;
      if (state.numbers.some(n => n.value === value)) return state;
      return {
        ...state,
        numbers: [...state.numbers, { value, id: crypto.randomUUID() }],
        largeCount: state.largeCount + 1,
      };
    }

    case 'PICK_SMALL': {
      if (state.largeCount + state.smallCount >= 5) return state;
      const drawn = drawFromPile(SMALL_PILE, state.numbers);
      if (!drawn) return state;
      return {
        ...state,
        numbers: [...state.numbers, drawn],
        smallCount: state.smallCount + 1,
      };
    }

    case 'START_GAME': {
      if (state.largeCount + state.smallCount !== 5) return state;
      return {
        ...state,
        phase: 'playing',
        target: generateTarget(),
        timerRunning: true,
        expression: '',
      };
    }

    case 'TICK': {
      const newTime = state.timeLeft - 1;
      if (newTime <= 0) {
        if (!state.expression.trim()) {
          return {
            ...state,
            timeLeft: 0,
            timerRunning: false,
            phase: 'result',
            result: { score: 0, diff: null, value: null, error: null },
          };
        }
        const { valid, value, error } = validateExpression(state.expression, state.numbers);
        const scored = valid
          ? scoreResult(value, state.target)
          : { score: 0, diff: null };
        return {
          ...state,
          timeLeft: 0,
          timerRunning: false,
          phase: 'result',
          result: { ...scored, value: valid ? value : null, error: valid ? null : error },
        };
      }
      return { ...state, timeLeft: newTime };
    }

    case 'UPDATE_EXPRESSION':
      return { ...state, expression: action.payload };

    case 'SUBMIT_EXPRESSION': {
      if (!state.expression.trim()) return state;
      const { valid, value, error } = validateExpression(state.expression, state.numbers);
      const scored = valid
        ? scoreResult(value, state.target)
        : { score: 0, diff: null };
      return {
        ...state,
        timerRunning: false,
        phase: 'result',
        result: { ...scored, value: valid ? value : null, error: valid ? null : error },
      };
    }

    case 'RESET':
      return { ...initialState };

    default:
      return state;
  }
}

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  useGameTimer(state.timerRunning, () => dispatch({ type: 'TICK' }));

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1 className={styles.title}>COUNTDOWN</h1>
      </header>
      {state.phase === 'picking' && (
        <NumberPicker state={state} dispatch={dispatch} />
      )}
      {state.phase === 'playing' && (
        <GameBoard state={state} dispatch={dispatch} />
      )}
      {state.phase === 'result' && (
        <ResultScreen state={state} dispatch={dispatch} />
      )}
    </div>
  );
}
