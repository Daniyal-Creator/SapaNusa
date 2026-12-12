"use client";

import { useEffect, useState } from "react";

// Bernilai true bila halaman lebih tinggi dari layar, jadi memang ada yang bisa di-scroll.
export function usePageScrollable() {
  const [isScrollable, setIsScrollable] = useState(false);

  useEffect(() => {
    function checkScrollable() {
      setIsScrollable(
        document.documentElement.scrollHeight > window.innerHeight,
      );
    }

    checkScrollable();
    const layoutObserver = new ResizeObserver(checkScrollable);
    layoutObserver.observe(document.body);
    window.addEventListener("resize", checkScrollable);
    return () => {
      layoutObserver.disconnect();
      window.removeEventListener("resize", checkScrollable);
    };
  }, []);

  return isScrollable;
}
