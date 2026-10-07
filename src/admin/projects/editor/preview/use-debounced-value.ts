import { useEffect, useState } from 'react';

const PREVIEW_DEBOUNCE_MS = 200;

export function useDebouncedValue<T>(value: T, delayMs = PREVIEW_DEBOUNCE_MS): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const handle = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(handle);
  }, [delayMs, value]);

  return debounced;
}