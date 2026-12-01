import React from 'react';
import { getCounterToneClass } from '../../constants/inputLimits';

interface CharCounterProps {
  current: number;
  max: number;
  className?: string;
}

export const CharCounter: React.FC<CharCounterProps> = ({
  current,
  max,
  className = '',
}) => {
  return (
    <span
      aria-live="polite"
      className={`text-[11px] font-medium tabular-nums select-none transition-colors ${getCounterToneClass(
        current,
        max
      )} ${className}`}
    >
      {current}/{max}
    </span>
  );
};
