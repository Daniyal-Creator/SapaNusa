import { z } from "zod";

// Rekaman maksimal 15 detik jauh di bawah 2 MB; batas ini melindungi kuota transkripsi dari unggahan besar.
const MAX_AUDIO_BYTES = 2 * 1024 * 1024;

export const audioFileSchema = z
  .instanceof(Blob)
  .refine((audio) => audio.size > 0 && audio.size <= MAX_AUDIO_BYTES)
  .refine((audio) => audio.type.startsWith("audio/"));
