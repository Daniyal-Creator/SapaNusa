import { streamText } from "ai";
import { ApiError, respondWith } from "@/lib/api-response";
import { getTutorModel } from "@/lib/ai/model";
import { buildTutorInstructions } from "@/lib/ai/prompts";
import { requireApiUserId } from "@/lib/auth";
import { getTargetLanguageXp } from "@/lib/db/learning";
import { allowPaidServiceRequest } from "@/lib/rate-limit";
import { tutorReplyRequestSchema } from "@/lib/validators/tutor";
import { getLevelProgress } from "@/lib/xp";

// Token keluaran cukup untuk balasan sekitar 300 karakter.
const MAX_REPLY_TOKENS = 200;

// Balasan Nusa dialirkan sebagai teks. Hanya transkrip yang dikirim ke AI, tidak pernah audio.
export async function POST(request: Request) {
  return respondWith(async () => {
    const userId = await requireApiUserId();
    if (!allowPaidServiceRequest(userId)) throw new ApiError("rate-limited");
    const body = tutorReplyRequestSchema.safeParse(
      await request.json().catch(() => null),
    );
    if (!body.success) throw new ApiError("invalid-request");

    const { mode, languageCode, topic, history } = body.data;
    // Level dibaca dari database, bukan dari perangkat, agar AI menyesuaikan kosakata dengan progres sebenarnya.
    const level = getLevelProgress(
      await getTargetLanguageXp(userId, languageCode),
    ).level;
    const result = streamText({
      model: getTutorModel(),
      instructions: buildTutorInstructions({
        mode,
        languageCode,
        level,
        topic,
      }),
      messages: history.map(({ role, text }) => ({
        role: role === "learner" ? ("user" as const) : ("assistant" as const),
        content: text,
      })),
      maxOutputTokens: MAX_REPLY_TOKENS,
    });
    return result.toTextStreamResponse();
  });
}
