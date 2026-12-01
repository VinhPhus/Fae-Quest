import { useCallback, useRef, useState } from 'react';
import type React from 'react';

interface UseImeLimitOptions {
  maxLength: number;
  onChangeValue: (nextValue: string) => void;
}

/**
 * Vietnamese IME-safe input/textarea change & composition handler.
 * Does not truncate mid-composition so Telex/VNI diacritics remain intact,
 * then enforces maxLength cleanly upon compositionEnd and normal typing/paste.
 */
export function useImeLimit({ maxLength, onChangeValue }: UseImeLimitOptions) {
  const isComposingRef = useRef(false);
  const [isComposing, setIsComposing] = useState(false);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const raw = e.target.value;
      const nativeComposing = Boolean(
        (e.nativeEvent as InputEvent | undefined)?.isComposing
      );

      if (isComposingRef.current || nativeComposing) {
        onChangeValue(raw);
        return;
      }

      onChangeValue(raw.slice(0, maxLength));
    },
    [maxLength, onChangeValue]
  );

  const handleCompositionStart = useCallback(() => {
    isComposingRef.current = true;
    setIsComposing(true);
  }, []);

  const handleCompositionEnd = useCallback(
    (e: React.CompositionEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      isComposingRef.current = false;
      setIsComposing(false);
      onChangeValue(e.currentTarget.value.slice(0, maxLength));
    },
    [maxLength, onChangeValue]
  );

  return {
    isComposing,
    bind: {
      maxLength: isComposing ? undefined : maxLength,
      onChange: handleChange,
      onCompositionStart: handleCompositionStart,
      onCompositionEnd: handleCompositionEnd,
    },
  };
}

const INVALID_INT_KEYS = new Set(['-', '+', 'e', 'E', '.', ',']);

/**
 * Blocks scientific notation, decimals, and negative/plus signs in integer inputs.
 */
export function blockInvalidIntegerKey(
  e: React.KeyboardEvent<HTMLInputElement>
) {
  if (INVALID_INT_KEYS.has(e.key)) {
    e.preventDefault();
  }
}

/**
 * Sanitizes string input into a strictly bounded positive integer string (or empty while typing).
 */
export function sanitizeIntegerRangeInput(
  raw: string,
  min: number,
  max: number
): string {
  const digitsOnly = raw.replace(/\D/g, '');
  if (!digitsOnly) return '';
  const parsed = Number.parseInt(digitsOnly, 10);
  if (Number.isNaN(parsed)) return '';
  if (parsed > max) return String(max);
  if (parsed < 0) return String(min);
  return String(parsed);
}
