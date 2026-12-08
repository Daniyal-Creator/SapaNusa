import { z } from "zod";
import { languageCodeSchema } from "@/lib/languages";
import { TUTOR_MODES } from "@/lib/tutor/modes";

// Riwayat yang dikirim ke AI dibatasi agar hemat token (tech-spec 2.9).
export const MAX_HISTORY_TURNS = 10;
const MAX_TURN_CHARACTERS = 500;
const MAX_TOPIC_CHARACTERS = 300;
const MAX_SESSION_TURNS = 200;

export const tutorTurnSchema = z.object({
  role: z.enum(["learner", "tutor"]),
  text: z.string().max(MAX_TURN_CHARACTERS),
});

export const tutorModeSchema = z.enum(TUTOR_MODES);

export const tutorReplyRequestSchema = z.object({
  mode: tutorModeSchema,
  languageCode: languageCodeSchema,
  topic: z.string().min(1).max(MAX_TOPIC_CHARACTERS),
  history: z.array(tutorTurnSchema).min(1).max(MAX_HISTORY_TURNS),
});

export const correctionRequestSchema = z.object({
  sentence: z.string().trim().min(1).max(MAX_TURN_CHARACTERS),
  languageCode: languageCodeSchema,
});

export const finishedTutorSessionSchema = z.object({
  languageCode: languageCodeSchema,
  mode: tutorModeSchema,
  turns: z.array(tutorTurnSchema).max(MAX_SESSION_TURNS),
});

export type TutorTurn = z.infer<typeof tutorTurnSchema>;
export type TutorReplyRequest = z.infer<typeof tutorReplyRequestSchema>;
