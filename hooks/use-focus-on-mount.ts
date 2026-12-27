"use client";

import { type RefObject, useEffect } from "react";

/** Memindahkan fokus ke elemen yang baru tampil, misalnya setelah tombol yang ditekan menghilang. */
export function useFocusOnMount(
  elementRef: RefObject<HTMLElement | null>,
  isEnabled: boolean,
) {
  useEffect(() => {
    if (isEnabled) elementRef.current?.focus({ preventScroll: true });
  }, [elementRef, isEnabled]);
}
