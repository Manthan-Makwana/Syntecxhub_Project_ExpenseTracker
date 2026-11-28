import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useFinance } from '../../hooks/useFinance';
import { formatINR } from '../../utils/formatters';

export const AnimatedNumber = React.memo(function AnimatedNumber({
  value,
  compact = false,
  format = 'inr',
  suffix = '',
  duration = 260,
}) {
  const { settings } = useFinance();
  void settings?.privacyMode;
  const numericTarget = Number(value) || 0;
  const shouldReduceMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(numericTarget);
  const prevValueRef = useRef(numericTarget);

  useEffect(() => {
    if (shouldReduceMotion || duration <= 0 || typeof window === 'undefined') {
      setDisplayValue(numericTarget);
      prevValueRef.current = numericTarget;
      return;
    }

    const startValue = prevValueRef.current;
    const diff = numericTarget - startValue;
    if (Math.abs(diff) < 0.01) {
      setDisplayValue(numericTarget);
      prevValueRef.current = numericTarget;
      return;
    }

    let frameId = null;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(startValue + diff * eased);
      if (progress < 1) {
        frameId = window.requestAnimationFrame(step);
      } else {
        setDisplayValue(numericTarget);
        prevValueRef.current = numericTarget;
      }
    };

    frameId = window.requestAnimationFrame(step);
    return () => {
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      prevValueRef.current = numericTarget;
    };
  }, [numericTarget, duration, shouldReduceMotion]);

  if (format === 'inr') {
    return <span>{formatINR(displayValue, compact)}</span>;
  }

  if (format === 'percent') {
    return <span>{displayValue.toFixed(1)}%</span>;
  }

  return (
    <span>
      {Math.round(displayValue).toLocaleString('en-IN')}
      {suffix}
    </span>
  );
});
