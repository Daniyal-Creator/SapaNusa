import { ApiError, jsonData, respondWith } from "@/lib/api-response";
import { correctSentence } from "@/lib/ai/correct";
import { requireApiUserId } from "@/lib/auth";
import { allowPaidServiceRequest } from "@/lib/rate-limit";
import { correctionRequestSchema } from "@/lib/validators/tutor";

export async function POST(request: Request) {
  return respondWith(async () => {
    const userId = await requireApiUserId();
    if (!allowPaidServiceRequest(userId)) throw new ApiError("rate-limited");
    const body = correctionRequestSchema.safeParse(
      await request.json().catch(() => null),
    );
    if (!body.success) throw new ApiError("invalid-request");

    const { sentence, languageCode } = body.data;
    const correction = await correctSentence(sentence, languageCode).catch(
      () => {
        throw new ApiError("service-failed");
      },
    );
    return jsonData(correction);
  });
}
