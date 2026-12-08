import { MAX_HEALTH } from "./health";

export const ROUND_COUNT = 15;
export const ROUND_DURATION_MS = 10_000;
export const ATTACK_DAMAGE = 20;

type PlayerId = string;
type PlayerPair = readonly [PlayerId, PlayerId];

type DuelPhase = "answering" | "round-over" | "finished";
export type DuelOutcome = "win" | "lose" | "draw";
export type RoundStatus = "open" | "locked" | "won" | "lost" | "no-winner";

export type DuelState = {
  playerIds: PlayerPair;
  phase: DuelPhase;
  roundNumber: number;
  health: Record<PlayerId, number>;
  roundWinnerId: PlayerId | null;
  // Nomor Ronde tempat tiap pemain menjawab salah. Di Ronde berjalan, ini juga tanda pemain terkunci.
  wrongRounds: Record<PlayerId, number[]>;
};

export type DuelEvent =
  | {
      type: "answer";
      playerId: PlayerId;
      isCorrect: boolean;
      elapsedMs: number;
    }
  | { type: "timeout" }
  | { type: "next-round" }
  // Server mengumumkan Ronde baru; Ronde yang tertinggal di perangkat ini dianggap selesai.
  | { type: "start-round"; roundNumber: number };

export function createDuel(playerIds: PlayerPair): DuelState {
  return {
    playerIds,
    phase: "answering",
    roundNumber: 1,
    health: Object.fromEntries(playerIds.map((id) => [id, MAX_HEALTH])),
    roundWinnerId: null,
    wrongRounds: Object.fromEntries(playerIds.map((id) => [id, []])),
  };
}

function getOpponentId(state: DuelState, playerId: PlayerId): PlayerId {
  const [firstId, secondId] = state.playerIds;
  return playerId === firstId ? secondId : firstId;
}

export function isLocked(state: DuelState, playerId: PlayerId): boolean {
  return state.wrongRounds[playerId].includes(state.roundNumber);
}

function isMatchOver(state: DuelState): boolean {
  return (
    state.roundNumber >= ROUND_COUNT ||
    state.playerIds.some((id) => state.health[id] <= 0)
  );
}

function canAnswer(
  state: DuelState,
  playerId: PlayerId,
  elapsedMs: number,
): boolean {
  return (
    state.phase === "answering" &&
    state.playerIds.includes(playerId) &&
    elapsedMs <= ROUND_DURATION_MS &&
    !isLocked(state, playerId)
  );
}

function winRound(state: DuelState, winnerId: PlayerId): DuelState {
  const targetId = getOpponentId(state, winnerId);

  return {
    ...state,
    phase: "round-over",
    roundWinnerId: winnerId,
    health: {
      ...state.health,
      [targetId]: Math.max(0, state.health[targetId] - ATTACK_DAMAGE),
    },
  };
}

function lockPlayer(state: DuelState, playerId: PlayerId): DuelState {
  const locked: DuelState = {
    ...state,
    wrongRounds: {
      ...state.wrongRounds,
      [playerId]: [...state.wrongRounds[playerId], state.roundNumber],
    },
  };
  const everyoneLocked = locked.playerIds.every((id) => isLocked(locked, id));

  return everyoneLocked ? { ...locked, phase: "round-over" } : locked;
}

function startNextRound(state: DuelState): DuelState {
  if (isMatchOver(state)) return { ...state, phase: "finished" };

  return {
    ...state,
    phase: "answering",
    roundNumber: state.roundNumber + 1,
    roundWinnerId: null,
  };
}

function catchUpToRound(state: DuelState, roundNumber: number): DuelState {
  let current = state;
  while (current.roundNumber < roundNumber && current.phase !== "finished") {
    const roundOver =
      current.phase === "answering"
        ? { ...current, phase: "round-over" as const }
        : current;
    current = startNextRound(roundOver);
  }
  return current;
}

export function reduceDuel(state: DuelState, event: DuelEvent): DuelState {
  switch (event.type) {
    case "answer":
      if (!canAnswer(state, event.playerId, event.elapsedMs)) return state;
      return event.isCorrect
        ? winRound(state, event.playerId)
        : lockPlayer(state, event.playerId);
    case "timeout":
      return state.phase === "answering"
        ? { ...state, phase: "round-over" }
        : state;
    case "next-round":
      return state.phase === "round-over" ? startNextRound(state) : state;
    case "start-round":
      return catchUpToRound(state, event.roundNumber);
  }
}

export function getRoundStatus(
  state: DuelState,
  playerId: PlayerId,
): RoundStatus {
  if (state.phase === "answering") {
    return isLocked(state, playerId) ? "locked" : "open";
  }
  if (state.roundWinnerId === null) return "no-winner";
  return state.roundWinnerId === playerId ? "won" : "lost";
}

export function getDuelOutcome(
  state: DuelState,
  playerId: PlayerId,
): DuelOutcome {
  const ownHealth = state.health[playerId];
  const opponentHealth = state.health[getOpponentId(state, playerId)];

  if (ownHealth === opponentHealth) return "draw";
  return ownHealth > opponentHealth ? "win" : "lose";
}
