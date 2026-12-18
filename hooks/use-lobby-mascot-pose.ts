"use client";

import { useEffect, useState } from "react";
import {
  areSameSignals,
  LOBBY_JOIN_POSE,
  LOBBY_REST_POSE,
  pickLobbyReaction,
  type MascotSignals,
} from "@/lib/game/lobby-mascot";
import type { NusaPose } from "@/lib/onboarding-mascot";

// Cukup untuk satu gerakan pose penuh sebelum maskot kembali berdiri santai.
const REACTION_DURATION_MS = 2400;

type ReactionState = { pose: NusaPose; count: number };

const JOIN_REACTION: ReactionState = {
  pose: LOBBY_JOIN_POSE,
  count: 0,
};

// Maskot ruang tunggu melambai saat masuk, lalu bereaksi pada status siap dan pemain baru,
// dan kembali berdiri santai (idle) setelah tiap reaksi.
export function useLobbyMascotPose(signals: MascotSignals) {
  const [previousSignals, setPreviousSignals] = useState(signals);
  const [reaction, setReaction] = useState<ReactionState>(JOIN_REACTION);

  if (!areSameSignals(previousSignals, signals)) {
    setPreviousSignals(signals);
    const pose = pickLobbyReaction(previousSignals, signals);
    if (pose) setReaction(({ count }) => ({ pose, count: count + 1 }));
  }

  useEffect(() => {
    if (reaction.pose === LOBBY_REST_POSE) return;
    const timer = window.setTimeout(
      () =>
        setReaction(({ count }) => ({
          pose: LOBBY_REST_POSE,
          count: count + 1,
        })),
      REACTION_DURATION_MS,
    );
    return () => window.clearTimeout(timer);
  }, [reaction]);

  return {
    pose: reaction.pose,
    // Berganti tiap reaksi baru, supaya gerakan pose yang sama tetap diputar ulang.
    reactionKey: String(reaction.count),
  };
}
