import { useEffect, useRef, useState } from 'react';

export function useAnimationLoop({ running, speed = 1, onTick, minFrameMs = 32 }) {
  const [simTime, setSimTime] = useState(0);
  const rafRef = useRef(null);
  const lastRef = useRef(null);
  const lastCommitRef = useRef(null);

  useEffect(() => {
    if (!running) {
      lastRef.current = null;
      lastCommitRef.current = null;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    const step = (ts) => {
      if (typeof document !== 'undefined' && document.hidden) {
        lastRef.current = ts;
        rafRef.current = requestAnimationFrame(step);
        return;
      }
      if (lastRef.current === null) lastRef.current = ts;
      if (lastCommitRef.current === null) lastCommitRef.current = ts;

      if (ts - lastCommitRef.current >= minFrameMs) {
        const dt = Math.min(0.08, (ts - lastRef.current) / 1000) * speed;
        lastRef.current = ts;
        lastCommitRef.current = ts;
        setSimTime((prev) => {
          const next = prev + dt;
          if (onTick) onTick(next, dt);
          return next;
        });
      }
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [running, speed, onTick, minFrameMs]);

  const resetTime = () => setSimTime(0);
  return { simTime, resetTime };
}
