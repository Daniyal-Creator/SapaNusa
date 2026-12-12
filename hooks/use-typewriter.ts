"use client";

import { useEffect, useState } from "react";
import { prefersReducedMotion } from "@/lib/reduced-motion";

const CHARACTER_INTERVAL_MS = 18;
const CHARACTERS_PER_TICK = 2;

type TypewriterState = {
  text: string;
  visibleCount: number;
};

export function useTypewriter(text: string): {
  displayedText: string;
  isTyping: boolean;
  revealAll: () => void;
} {
  const [state, setState] = useState<TypewriterState>({
    text,
    visibleCount: 0,
  });

  const activeCount = state.text === text ? state.visibleCount : 0;

  useEffect(() => {
    if (prefersReducedMotion()) {
      const frame = window.requestAnimationFrame(() => {
        setState({ text, visibleCount: text.length });
      });
      return () => window.cancelAnimationFrame(frame);
    }

    const timer = window.setInterval(() => {
      setState((previous) => {
        const current = previous.text === text ? previous.visibleCount : 0;
        const next = Math.min(current + CHARACTERS_PER_TICK, text.length);
        if (next >= text.length) {
          window.clearInterval(timer);
        }
        return { text, visibleCount: next };
      });
    }, CHARACTER_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [text]);

  const isTyping = activeCount < text.length;
  const displayedText = isTyping ? text.slice(0, activeCount) : text;

  function revealAll() {
    setState({ text, visibleCount: text.length });
  }

  return { displayedText, isTyping, revealAll };
}
