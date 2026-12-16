import { useEffect, useState } from "react";

/** Nilai yang kembali ke null sendiri setelah durationMs; initialValue ikut kedaluwarsa juga. */
export function useExpiringState<T>(
  durationMs: number,
  initialValue: T | null = null,
) {
  const [value, setValue] = useState<T | null>(initialValue);

  useEffect(() => {
    if (value === null) return;
    const timeoutId = setTimeout(() => setValue(null), durationMs);
    return () => clearTimeout(timeoutId);
  }, [value, durationMs]);

  return [value, setValue] as const;
}
