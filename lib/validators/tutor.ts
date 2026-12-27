import { z } from "zod";
import { languageCodeSchema } from "@/lib/languages";
import { TUTOR_MODES } from "@/lib/tutor/modes";
import {
  PRACTICE_METHODS,
  TASK_OUTCOMES,
  TASKS_PER_SESSION,
  TUTOR_TURN_KINDS,
} from "@/lib/tutor/practice-session";
import { PRACTICE_STORY_IDS } from "@/lib/tutor/practice-story";

// Riwayat yang dikirim ke AI dibatasi agar hemat token (tech-spec 2.9).
export const MAX_HISTORY_TURNS = 10;
const MAX_TURN_CHARACTERS = 500;
const MAX_TOPIC_CHARACTERS = 300;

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

export const tutorTurnRequestSchema = z
  .object({
    languageCode: languageCodeSchema,
    topic: z.string().trim().min(1).max(MAX_TOPIC_CHARACTERS),
    task: z.string().trim().min(1).max(MAX_TURN_CHARACTERS).nullable(),
    turn: z.enum(TUTOR_TURN_KINDS),
    previousOutcome: z.enum(TASK_OUTCOMES).optional(),
    learnerText: z.string().trim().min(1).max(MAX_TURN_CHARACTERS).optional(),
    history: z.array(tutorTurnSchema).max(MAX_HISTORY_TURNS),
    // Cerita dan adegan dikirim sebagai kunci; naskahnya dibaca server agar tidak bisa disisipi dari perangkat.
    storyId: z.enum(PRACTICE_STORY_IDS).optional(),
    sceneIndex: z
      .number()
      .int()
      .min(0)
      .max(TASKS_PER_SESSION - 1)
      .optional(),
  })
  // Giliran menilai jawaban butuh jawaban pelajar dan Tugas Bicara yang sedang dijawab.
  .refine(
    ({ turn, learnerText, task }) =>
      turn !== "answer" || (learnerText !== undefined && task !== null),
  );

export type TutorTurnRequest = z.infer<typeof tutorTurnRequestSchema>;

export const correctionRequestSchema = z.object({
  sentence: z.string().trim().min(1).max(MAX_TURN_CHARACTERS),
  languageCode: languageCodeSchema,
});

export const finishedPracticeSessionSchema = z.object({
  languageCode: languageCodeSchema,
  method: z.enum(PRACTICE_METHODS),
  topic: z.string().trim().min(1).max(MAX_TOPIC_CHARACTERS),
  completedTasks: z.number().int().min(0).max(TASKS_PER_SESSION),
});

export type FinishedPracticeSession = z.infer<
  typeof finishedPracticeSessionSchema
>;

export type TutorTurn = z.infer<typeof tutorTurnSchema>;
export type TutorReplyRequest = z.infer<typeof tutorReplyRequestSchema>;
