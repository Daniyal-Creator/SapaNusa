import { useEffect, useState } from "react";

const ACTIVITY_EVENTS = ["pointerdown", "keydown"] as const;

/** True setelah pemain tidak menyentuh atau mengetik apa pun selama timeoutMs, selama isEnabled. */
export function useInactivity(timeoutMs: number, isEnabled: boolean) {
  const [isInactive, setIsInactive] = useState(false);

  useEffect(() => {
    if (!isEnabled) return;

    const markInactive = () => setIsInactive(true);
    let timeoutId = setTimeout(markInactive, timeoutMs);
    const restartCountdown = () => {
      setIsInactive(false);
      clearTimeout(timeoutId);
      timeoutId = setTimeout(markInactive, timeoutMs);
    };

    for (const eventName of ACTIVITY_EVENTS) {
      window.addEventListener(eventName, restartCountdown);
    }
    return () => {
      clearTimeout(timeoutId);
      for (const eventName of ACTIVITY_EVENTS) {
        window.removeEventListener(eventName, restartCountdown);
      }
      setIsInactive(false);
    };
  }, [timeoutMs, isEnabled]);

  return isInactive;
}
