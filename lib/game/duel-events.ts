import { z } from "zod";

// Kontrak event Adu Kosakata (tech-spec bagian 7). Semua event dikirim server; klien memeriksa bentuknya.
export const DUEL_EVENTS = {
  roundStart: "round:start",
  roundLocked: "round:locked",
  roundResult: "round:result",
  matchEnd: "match:end",
} as const;

// Kunci jawaban tidak ikut dikirim saat Ronde dimulai, baru di round:result.
export const roundStartSchema = z.object({
  round: z.int(),
  direction: z.enum(["to-regional", "to-indonesian"]),
  prompt: z.string(),
  options: z.array(z.string()),
  // Hanya di pertandingan melawan Bot Latihan: kapan perangkat meminta server menerapkan jawaban bot.
  botAnswerMs: z.int().optional(),
});

export const roundLockedSchema = z.object({
  round: z.int(),
  playerId: z.string(),
});

export const roundResultSchema = z.object({
  round: z.int(),
  winnerId: z.string().nullable(),
  correctOptionIndex: z.int(),
});

const vocabularyEntrySchema = z.object({
  word: z.string(),
  indonesianMeaning: z.string(),
});

export const matchEndSchema = z.object({
  results: z.record(
    z.string(),
    z.object({
      outcome: z.enum(["win", "lose", "draw"]),
      xp: z.int(),
      missedWords: z.array(vocabularyEntrySchema),
    }),
  ),
});

// Jawaban start dan advance: Ronde yang sedang berjalan, atau hasil akhir bila pertandingan sudah selesai.
export const duelProgressSchema = z.union([
  z.object({ round: roundStartSchema }),
  z.object({ matchEnd: matchEndSchema }),
]);

export type RoundStart = z.infer<typeof roundStartSchema>;
export type RoundLocked = z.infer<typeof roundLockedSchema>;
export type RoundResult = z.infer<typeof roundResultSchema>;
export type MatchEnd = z.infer<typeof matchEndSchema>;
export type DuelProgress = z.infer<typeof duelProgressSchema>;
