import { z } from "zod";

// Dikirim server ke channel Room setiap kali potongan ucapan seorang pemain selesai ditranskrip.
export const TRANSCRIPT_CHUNK_EVENT = "transcript:chunk";

export const transcriptChunkSchema = z.object({
  id: z.string(),
  speakerId: z.string(),
  text: z.string(),
});

export type TranscriptChunk = z.infer<typeof transcriptChunkSchema>;

export const chunkResponseSchema = z.object({
  chunk: transcriptChunkSchema.nullable(),
  correctionCount: z.int().min(0),
});

// Pemeriksaan topik hanya membaca percakapan terakhir, agar hemat token.
export const MAX_TOPIC_CHECK_LINES = 8;
export const MAX_TRANSCRIPT_LINE_CHARACTERS = 500;

export const topicCheckSchema = z.object({
  onTopic: z.boolean(),
  hint: z.string(),
});

export type TopicCheck = z.infer<typeof topicCheckSchema>;
