import React from 'react';
import { useThemeStore } from '../../store/useThemeStore';
import './ThemeDayNightSwitch.css';

export interface ThemeDayNightSwitchProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  title?: string;
  stopPropagation?: boolean;
  onAfterToggle?: () => void;
}

export const ThemeDayNightSwitch: React.FC<ThemeDayNightSwitchProps> = ({
  size = 'sm',
  className = '',
  title = 'Chuyển chế độ Sáng / Tối',
  stopPropagation = false,
  onAfterToggle,
}) => {
  const theme = useThemeStore((s) => s.theme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);
  const isDark = theme === 'dark';

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (stopPropagation) {
      e.stopPropagation();
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const origin =
      rect.width > 0 && rect.height > 0
        ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
        : undefined;
    toggleTheme(origin);
    onAfterToggle?.();
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Chuyển chế độ Sáng / Tối"
      title={title}
      onClick={handleClick}
      className={`u447-b u447--${size} ${className}`.trim()}
    >
      {/* Day sky gradient */}
      <span className="u447-sky" aria-hidden="true" />

      {/* Night sky overlay */}
      <span className="u447-night" aria-hidden="true" />

      {/* Twinkling stars */}
      <span className="u447-sr" aria-hidden="true">
        <span className="u447-s u447-s1" />
        <span className="u447-s u447-s--spark u447-s2" />
        <span className="u447-s u447-s3" />
        <span className="u447-s u447-s4" />
        <span className="u447-s u447-s--spark u447-s5" />
        <span className="u447-s u447-s6" />
      </span>

      {/* Concentric translucent halos clipped strictly inside .u447-b */}
      <span className="u447-halos" aria-hidden="true">
        <span className="u447-halo u447-halo-3" />
        <span className="u447-halo u447-halo-2" />
        <span className="u447-halo u447-halo-1" />
      </span>

      {/* Drifting dual-layer clouds */}
      <span className="u447-cl" aria-hidden="true">
        <span className="u447-cloud-back" />
        <span className="u447-cloud-front" />
      </span>

      {/* 3D Rotating Sun <-> Cratered Silver Moon Orb */}
      <span className="u447-th" aria-hidden="true">
        <span className="u447-sun" />
        <span className="u447-moon">
          <svg
            viewBox="0 0 62 62"
            width="100%"
            height="100%"
            className="u447-craters"
            aria-hidden="true"
          >
            <circle cx="19" cy="27" r="7.5" fill="#9AA8B8" />
            <circle cx="19" cy="27.8" r="6.4" fill="#AEBBD0" opacity="0.42" />
            <circle cx="38" cy="17" r="4.5" fill="#9AA8B8" />
            <circle cx="38" cy="17.6" r="3.6" fill="#AEBBD0" opacity="0.4" />
            <circle cx="36" cy="40" r="5.5" fill="#9AA8B8" />
            <circle cx="36" cy="40.7" r="4.5" fill="#AEBBD0" opacity="0.4" />
          </svg>
        </span>
      </span>
    </button>
  );
};
