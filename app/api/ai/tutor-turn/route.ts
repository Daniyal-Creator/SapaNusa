import { streamGuideTurn } from "@/lib/ai/guide";
import { ApiError, respondWith } from "@/lib/api-response";
import { requireApiUserId } from "@/lib/auth";
import { findProfile, getTargetLanguageXp } from "@/lib/db/learning";
import { allowPaidServiceRequest } from "@/lib/rate-limit";
import { tutorTurnRequestSchema } from "@/lib/validators/tutor";
import { getLevelProgress } from "@/lib/xp";

const NDJSON_HEADERS = { "Content-Type": "application/x-ndjson" };

// Giliran Nusa di Latihan Bicara: setiap baris NDJSON adalah kalimat yang siap diucapkan, lalu hasil lengkapnya.
export async function POST(request: Request) {
  return respondWith(async () => {
    const userId = await requireApiUserId();
    if (!allowPaidServiceRequest(userId)) throw new ApiError("rate-limited");
    const body = tutorTurnRequestSchema.safeParse(
      await request.json().catch(() => null),
    );
    if (!body.success) throw new ApiError("invalid-request");

    // Nama dan Level dibaca dari database agar tidak bisa diubah dari perangkat.
    const [profile, xp] = await Promise.all([
      findProfile(userId),
      getTargetLanguageXp(userId, body.data.languageCode),
    ]);
    if (!profile) throw new ApiError("unauthorized");
    const learner = {
      nickname: profile.nickname,
      level: getLevelProgress(xp).level,
    };

    const encoder = new TextEncoder();
    const events = streamGuideTurn(body.data, learner);
    const stream = new ReadableStream<Uint8Array>({
      async pull(controller) {
        const next = await events.next();
        if (next.done) {
          controller.close();
          return;
        }
        controller.enqueue(encoder.encode(`${JSON.stringify(next.value)}\n`));
      },
      async cancel() {
        await events.return(undefined);
      },
    });
    return new Response(stream, { headers: NDJSON_HEADERS });
  });
}
