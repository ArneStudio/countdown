import styles from './Timer.module.css';

const RADIUS = 36;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function Timer({ timeLeft, timeLimit }) {
  const unlimited = timeLimit === null;
  const urgent = !unlimited && timeLeft <= 10;
  const progress = unlimited ? 1 : Math.max(0, timeLeft / timeLimit);
  const dashOffset = CIRCUMFERENCE * (1 - progress);
  const arcColor = urgent ? '#ff2200' : '#f5c800';
  const textColor = urgent ? '#ff2200' : '#ffffff';

  return (
    <div className={`${styles.wrapper} ${urgent ? styles.urgent : ''}`}>
      <svg width="88" height="88" viewBox="0 0 88 88">
        <circle cx="44" cy="44" r={RADIUS} fill="#030d2e" stroke="#0f2060" strokeWidth="8" />
        {!unlimited && (
          <circle
            cx="44" cy="44" r={RADIUS}
            fill="none"
            stroke={arcColor}
            strokeWidth="8"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            strokeLinecap="butt"
            transform="rotate(-90 44 44)"
            style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.3s' }}
          />
        )}
        <text
          x="44" y="44"
          textAnchor="middle"
          dominantBaseline="central"
          fill={textColor}
          fontSize={unlimited ? '20' : '22'}
          fontFamily="Oswald, Arial, sans-serif"
          fontWeight="700"
          style={{ transition: 'fill 0.3s' }}
        >
          {unlimited ? '∞' : timeLeft}
        </text>
      </svg>
    </div>
  );
}
