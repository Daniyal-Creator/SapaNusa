import { z } from "zod";
import {
  duelProgressSchema,
  matchEndSchema,
  type DuelProgress,
  type MatchEnd,
} from "@/lib/game/duel-events";
import { requestApi } from "./api-client";

function postJson(body?: object): RequestInit {
  return {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  };
}

function duelPath(roomCode: string, action: string) {
  return `/api/duel/${roomCode}/${action}`;
}

export function startDuelMatch(roomCode: string): Promise<DuelProgress> {
  return requestApi(
    duelPath(roomCode, "start"),
    postJson(),
    duelProgressSchema,
  );
}

export function answerDuelRound(
  roomCode: string,
  round: number,
  optionIndex: number,
): Promise<{ isCorrect: boolean }> {
  return requestApi(
    duelPath(roomCode, "answer"),
    postJson({ round, optionIndex }),
    z.object({ isCorrect: z.boolean() }),
  );
}

export function advanceDuelMatch(
  roomCode: string,
  finishedRound: number,
): Promise<DuelProgress> {
  return requestApi(
    duelPath(roomCode, "advance"),
    postJson({ finishedRound }),
    duelProgressSchema,
  );
}

export type ReceivedRoomEvent = { name: string; payload: unknown };

export async function settleDuelBot(
  roomCode: string,
): Promise<ReceivedRoomEvent[]> {
  const { events } = await requestApi(
    duelPath(roomCode, "settle-bot"),
    postJson(),
    z.object({
      events: z.array(z.object({ name: z.string(), payload: z.unknown() })),
    }),
  );
  return events;
}

export async function forfeitDuelOpponent(roomCode: string): Promise<MatchEnd> {
  const { matchEnd } = await requestApi(
    duelPath(roomCode, "forfeit"),
    postJson(),
    z.object({ matchEnd: matchEndSchema }),
  );
  return matchEnd;
}
