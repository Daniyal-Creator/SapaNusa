import { useEffect, useState } from "react";

export function useExpiringState<T>(durationMs: number) {
  const [value, setValue] = useState<T | null>(null);

  useEffect(() => {
    if (value === null) return;
    const timeoutId = setTimeout(() => setValue(null), durationMs);
    return () => clearTimeout(timeoutId);
  }, [value, durationMs]);

  return [value, setValue] as const;
}
