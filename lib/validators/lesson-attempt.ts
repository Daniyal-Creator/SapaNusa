import { z } from "zod";

export const lessonAttemptSchema = z.object({
  unitId: z.string().min(1),
  lessonId: z.string().min(1),
  correctCount: z.int().min(0),
});

export type LessonAttempt = z.infer<typeof lessonAttemptSchema>;
