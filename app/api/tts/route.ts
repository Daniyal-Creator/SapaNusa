import { ApiError, respondWith } from "@/lib/api-response";
import { findCurrentUserId } from "@/lib/auth";
import { getTargetLanguageXp } from "@/lib/db/learning";
import { getPreferences } from "@/lib/db/profile";
import { FULL_MODE_LANGUAGES } from "@/lib/map/regional-languages";
import { DEFAULT_NUSA_VOICE } from "@/lib/nusa-voice";
import { allowPaidServiceRequest } from "@/lib/rate-limit";
import {
  SpeechSynthesisError,
  synthesizeWithDeepgram,
} from "@/lib/speech/deepgram";
import { getSpeechSpeed } from "@/lib/speech/speech-speed";
import { speechRequestSchema } from "@/lib/validators/speech";
import { getLevelProgress } from "@/lib/xp";

// Pengunjung tanpa akun hanya boleh mendengar sapaan di halaman depan, agar kredit suara tidak bisa dihabiskan orang luar.
const PUBLIC_SPEECH_TEXTS = new Set(
  FULL_MODE_LANGUAGES.map(({ greeting }) => greeting),
);
// shortcut: semua pengunjung berbagi satu jatah pembatas laju; pisahkan per alamat IP bila halaman depan ramai.
const VISITOR_RATE_LIMIT_KEY = "visitor";
const VISITOR_LEVEL = 1;

// Teks menjadi aliran suara Nusa (MP3) dengan suara pilihan pengguna, dan sedikit lebih lambat untuk pemula.
export async function POST(request: Request) {
  return respondWith(async () => {
    const body = speechRequestSchema.safeParse(
      await request.json().catch(() => null),
    );
    if (!body.success) throw new ApiError("invalid-request");
    const { text, languageCode, rate } = body.data;

    const userId = await findCurrentUserId();
    if (!userId && !PUBLIC_SPEECH_TEXTS.has(text)) {
      throw new ApiError("unauthorized");
    }
    if (!allowPaidServiceRequest(userId ?? VISITOR_RATE_LIMIT_KEY)) {
      throw new ApiError("rate-limited");
    }

    const voice = userId
      ? (await getPreferences(userId)).nusaVoice
      : DEFAULT_NUSA_VOICE;
    const level = userId
      ? getLevelProgress(await getTargetLanguageXp(userId, languageCode)).level
      : VISITOR_LEVEL;

    try {
      const audio = await synthesizeWithDeepgram({
        text,
        voice,
        speed: getSpeechSpeed(rate, level),
      });
      return new Response(audio, { headers: { "Content-Type": "audio/mpeg" } });
    } catch (error) {
      if (error instanceof SpeechSynthesisError) {
        throw new ApiError("service-failed");
      }
      throw error;
    }
  });
}
