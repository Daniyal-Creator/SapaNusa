import { correctSentence } from "@/lib/ai/correct";
import { ApiError, jsonData, respondWith } from "@/lib/api-response";
import { requireApiUserId } from "@/lib/auth";
import {
  requirePairSessionRoom,
  saveChunkCorrection,
  saveTranscriptChunk,
} from "@/lib/db/roleplay-transcripts";
import { TRANSCRIPT_CHUNK_EVENT } from "@/lib/game/roleplay-session-events";
import { allowPaidServiceRequest } from "@/lib/rate-limit";
import { broadcastToRoom } from "@/lib/realtime/broadcast";
import { transcribeWithGroq } from "@/lib/speech/groq";
import { cardTranscriptionHint } from "@/lib/speech/transcription-hint";
import { audioFileSchema } from "@/lib/validators/audio";

// Satu potongan ucapan pemain: ditranskrip, disimpan, dikirim ke kedua pemain,
// lalu dikoreksi. Jumlah koreksi hanya kembali ke pengirimnya lewat jawaban route ini.
export async function POST(
  request: Request,
  { params }: RouteContext<"/api/roleplay/[code]/chunk">,
) {
  return respondWith(async () => {
    const userId = await requireApiUserId();
    const { code } = await params;
    const { roomId, card, languageCode } = await requirePairSessionRoom(
      code,
      userId,
    );
    if (!allowPaidServiceRequest(userId)) throw new ApiError("rate-limited");

    const form = await request.formData().catch(() => null);
    const audio = audioFileSchema.safeParse(form?.get("audio"));
    if (!audio.success) throw new ApiError("invalid-request");

    const { transcript: text } = await transcribeWithGroq({
      audio: audio.data,
      languageCode,
      hint: cardTranscriptionHint(card),
    }).catch(() => {
      throw new ApiError("service-failed");
    });
    if (!text) return jsonData({ chunk: null, correctionCount: 0 });

    const chunk = await saveTranscriptChunk(roomId, userId, text);
    await broadcastToRoom(code, [
      { name: TRANSCRIPT_CHUNK_EVENT, payload: chunk },
    ]);
    // Bila AI gagal, potongan ini dikoreksi ulang saat sesi selesai.
    const correction = await correctSentence(text, languageCode).catch(
      () => null,
    );
    if (correction) await saveChunkCorrection(chunk.id, correction);
    return jsonData({
      chunk,
      correctionCount: correction?.mistakes.length ?? 0,
    });
  });
}
