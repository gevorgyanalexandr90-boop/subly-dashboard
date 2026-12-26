import { useState } from 'react';

/** Keeps the last non-null value, so a closing dialog does not go blank while it animates out. */
export function useLastValue<T>(value: T | null | undefined): T | null {
  const [last, setLast] = useState<T | null>(value ?? null);
  if (value !== null && value !== undefined && value !== last) setLast(value);
  return value ?? last;
}
