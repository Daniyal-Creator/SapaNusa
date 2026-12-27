"use client";

import { type RefObject, useCallback, useEffect, useReducer } from "react";
import type { ScreenBox } from "@/lib/invitation-scene/flight";
import {
  advanceScene,
  INITIAL_SCENE_STATE,
  isFinalPhase,
  PHASE_DURATIONS_MS,
  type SceneState,
} from "@/lib/invitation-scene/scene-phase";

type InvitationScene = SceneState & {
  startOpening: () => void;
  receiveVerdict: (isValid: boolean) => void;
  skip: () => void;
};

/** Menjalankan alur adegan dan mencatat letak Nusa tepat sebelum tiap pergantian fase. */
export function useInvitationScene(
  actorRef: RefObject<HTMLElement | null>,
  actorDepartureRef: RefObject<ScreenBox | null>,
): InvitationScene {
  const [state, dispatch] = useReducer(advanceScene, INITIAL_SCENE_STATE);

  useEffect(() => {
    const durationMs = PHASE_DURATIONS_MS[state.phase];
    if (durationMs === undefined) return;
    const timer = window.setTimeout(() => {
      if (!isFinalPhase(state.phase)) {
        actorDepartureRef.current =
          actorRef.current?.getBoundingClientRect() ?? null;
      }
      dispatch({ type: "phase-ended" });
    }, durationMs);
    return () => window.clearTimeout(timer);
  }, [state.phase, actorRef, actorDepartureRef]);

  const startOpening = useCallback(() => dispatch({ type: "art-ready" }), []);
  const receiveVerdict = useCallback(
    (isValid: boolean) => dispatch({ type: "verdict-received", isValid }),
    [],
  );
  const skip = useCallback(() => {
    actorDepartureRef.current = null;
    dispatch({ type: "skipped" });
  }, [actorDepartureRef]);

  return { ...state, startOpening, receiveVerdict, skip };
}
