import { useEffect, useState } from "react";

/** Mengikuti nilai terbaru setelah jeda, misalnya untuk menahan sebuah ekspresi sebentar sebelum berganti. */
export function useDelayedValue<T>(value: T, delayMs: number): T {
  const [delayedValue, setDelayedValue] = useState(value);

  useEffect(() => {
    const timeoutId = setTimeout(() => setDelayedValue(value), delayMs);
    return () => clearTimeout(timeoutId);
  }, [value, delayMs]);

  return delayedValue;
}
