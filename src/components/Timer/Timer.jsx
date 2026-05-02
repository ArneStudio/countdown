import styles from './Timer.module.css';

export default function Timer({ timeLeft }) {
  const urgent = timeLeft !== null && timeLeft <= 10;
  return (
    <div className={`${styles.timer} ${urgent ? styles.urgent : ''}`}>
      {timeLeft === null ? '∞' : timeLeft}
    </div>
  );
}
