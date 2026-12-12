"use client";

import { useEffect, useState } from "react";

const ACTIVITY_EVENTS = ["pointerdown", "keydown", "input"] as const;

// Bernilai true bila pengguna tidak mengetuk, mengetik, atau mengisi apa pun selama timeoutMs.
export function useIdle(timeoutMs: number): boolean {
  const [isIdle, setIsIdle] = useState(false);

  useEffect(() => {
    let timer = window.setTimeout(() => setIsIdle(true), timeoutMs);

    function handleActivity() {
      setIsIdle(false);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setIsIdle(true), timeoutMs);
    }

    for (const eventName of ACTIVITY_EVENTS) {
      window.addEventListener(eventName, handleActivity, { passive: true });
    }
    return () => {
      window.clearTimeout(timer);
      for (const eventName of ACTIVITY_EVENTS) {
        window.removeEventListener(eventName, handleActivity);
      }
    };
  }, [timeoutMs]);

  return isIdle;
}
