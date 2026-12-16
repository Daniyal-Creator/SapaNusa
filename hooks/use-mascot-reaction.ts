"use client";

import { useCallback, useState } from "react";
import { useIdle } from "@/hooks/use-idle";
import {
  getMascotReaction,
  type MascotEvent,
  type MascotReaction,
} from "@/lib/onboarding-mascot";

// Cukup lama untuk membaca dan memilih dengan tenang; baru setelah itu Nusa tampak bosan menunggu.
const IDLE_TIMEOUT_MS = 15000;
const IDLE_REACTION = getMascotReaction({ kind: "idle" });
const IDLE_REACTION_KEY = "idle";

type MascotState = { reaction: MascotReaction; count: number };

export function useMascotReaction(initialEvent: MascotEvent) {
  const [state, setState] = useState<MascotState>(() => ({
    reaction: getMascotReaction(initialEvent),
    count: 0,
  }));
  const isIdle = useIdle(IDLE_TIMEOUT_MS);

  const react = useCallback((event: MascotEvent | null) => {
    if (!event) return;
    setState(({ count }) => ({
      reaction: getMascotReaction(event),
      count: count + 1,
    }));
  }, []);

  return {
    reaction: isIdle ? IDLE_REACTION : state.reaction,
    // Berganti tiap reaksi baru, termasuk reaksi yang sama berturut-turut, supaya balon bicara muncul ulang.
    reactionKey: isIdle ? IDLE_REACTION_KEY : String(state.count),
    react,
  };
}
