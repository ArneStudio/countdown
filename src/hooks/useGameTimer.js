import { useEffect, useRef } from 'react';

export function useGameTimer(timerRunning, onTick) {
  const tickRef = useRef(onTick);
  tickRef.current = onTick;

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => tickRef.current(), 1000);
    return () => clearInterval(id);
  }, [timerRunning]);
}
