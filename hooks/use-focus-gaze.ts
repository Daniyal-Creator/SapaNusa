"use client";

import { useEffect, useState, type RefObject } from "react";
import { getGazeToward } from "@/lib/nusa-gaze";
import { LOOK_AHEAD } from "@/lib/nusa-puppet";
import type { RigPoint } from "@/lib/nusa-rig";

const FIELD_SELECTOR = "input, select, textarea, button, [role='radio']";

/** Arah lirikan Nusa ke field yang sedang aktif; kembali menatap lurus saat tidak ada fokus. */
export function useFocusGaze(
  nusaRef: RefObject<HTMLElement | null>,
  isEnabled: boolean,
): RigPoint {
  const [gaze, setGaze] = useState(LOOK_AHEAD);

  useEffect(() => {
    if (!isEnabled) return;
    function lookAtFocus(event: FocusEvent) {
      const nusa = nusaRef.current;
      const field = event.target;
      if (
        !nusa ||
        !(field instanceof Element) ||
        !field.matches(FIELD_SELECTOR)
      )
        return;
      setGaze(
        getGazeToward(
          nusa.getBoundingClientRect(),
          field.getBoundingClientRect(),
          { width: window.innerWidth, height: window.innerHeight },
        ),
      );
    }
    function lookAhead(event: FocusEvent) {
      // Fokus pindah ke field lain: biarkan focusin berikutnya yang menentukan arah.
      if (event.relatedTarget) return;
      setGaze(LOOK_AHEAD);
    }
    document.addEventListener("focusin", lookAtFocus);
    document.addEventListener("focusout", lookAhead);
    return () => {
      document.removeEventListener("focusin", lookAtFocus);
      document.removeEventListener("focusout", lookAhead);
    };
  }, [nusaRef, isEnabled]);

  return isEnabled ? gaze : LOOK_AHEAD;
}
