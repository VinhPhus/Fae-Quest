import { useCallback, useRef } from 'react';
import type React from 'react';

/**
 * Prevents modal/overlay dismissal when a user starts selecting text inside the
 * modal (e.g. highlighting input or paragraph text) and releases the pointer
 * outside onto the backdrop.
 */
export function useBackdropClose(
  onClose?: () => void,
  disabled: boolean = false
) {
  const startedOnBackdropRef = useRef(false);

  const handlePointerDown = useCallback(
    (e: React.SyntheticEvent<HTMLElement>) => {
      startedOnBackdropRef.current =
        !disabled && e.target === e.currentTarget;
    },
    [disabled]
  );

  const handleMouseDown = useCallback(
    (e: React.SyntheticEvent<HTMLElement>) => {
      startedOnBackdropRef.current =
        !disabled && e.target === e.currentTarget;
    },
    [disabled]
  );

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      const startedOnBackdrop = startedOnBackdropRef.current;
      startedOnBackdropRef.current = false;

      if (disabled || !onClose) return;
      if (!startedOnBackdrop || e.target !== e.currentTarget) return;

      const selectedText =
        typeof window !== 'undefined'
          ? window.getSelection()?.toString() ?? ''
          : '';
      if (selectedText.length > 0) return;

      onClose();
    },
    [disabled, onClose]
  );

  return {
    onPointerDown: handlePointerDown,
    onMouseDown: handleMouseDown,
    onClick: handleClick,
  };
}
