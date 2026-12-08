import { z } from "zod";

// Suara Bahasa Indonesia Deepgram Flux yang membacakan Nusa (ADR 0003); pengguna memilih di Profil.
export const NUSA_VOICES = ["dewi", "rizky"] as const;

export type NusaVoice = (typeof NUSA_VOICES)[number];

export const DEFAULT_NUSA_VOICE: NusaVoice = "dewi";

export const nusaVoiceSchema = z.enum(NUSA_VOICES);
