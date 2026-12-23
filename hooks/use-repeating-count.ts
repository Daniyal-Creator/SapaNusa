import { useEffect, useState } from "react";

/** Bertambah satu tiap interval selama aktif, misalnya untuk memutar ulang gerakan maskot. */
export function useRepeatingCount(isActive: boolean, intervalMs: number) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isActive) return;
    const timer = window.setInterval(
      () => setCount((current) => current + 1),
      intervalMs,
    );
    return () => window.clearInterval(timer);
  }, [isActive, intervalMs]);

  return count;
}
