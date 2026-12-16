import { useEffect, useState } from "react";

/** Indeks yang maju sendiri tiap intervalMs dan kembali ke 0 setelah item terakhir; diam bila isRunning false. */
export function useRotatingIndex(
  itemCount: number,
  intervalMs: number,
  isRunning: boolean,
) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!isRunning || itemCount < 2) return;
    const intervalId = setInterval(
      () => setIndex((current) => (current + 1) % itemCount),
      intervalMs,
    );
    return () => clearInterval(intervalId);
  }, [itemCount, intervalMs, isRunning]);

  return index;
}
