import { z } from "zod";
import { BASE_LEVEL_GAP, EXPANDED_LEVEL_GAP } from "@/lib/game/matchmaking";
import { languageCodeSchema } from "@/lib/languages";

export const opponentSearchRequestSchema = z.object({
  languageCode: languageCodeSchema,
  maxLevelGap: z.union([
    z.literal(BASE_LEVEL_GAP),
    z.literal(EXPANDED_LEVEL_GAP),
  ]),
});

export type OpponentSearchRequest = z.infer<typeof opponentSearchRequestSchema>;

export const opponentSearchResultSchema = z.discriminatedUnion("status", [
  z.object({ status: z.literal("searching") }),
  z.object({
    status: z.literal("matched"),
    roomCode: z.string(),
    opponent: z.object({ name: z.string(), level: z.int(), area: z.string() }),
  }),
]);
