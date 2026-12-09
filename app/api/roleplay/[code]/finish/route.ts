import { z } from "zod";
import { completeCorrections } from "@/lib/ai/correct";
import { ApiError, jsonData, respondWith } from "@/lib/api-response";
import { requireApiUserId } from "@/lib/auth";
import { saveRoleplayReport } from "@/lib/db/roleplay-reports";
import {
  deleteOwnTranscript,
  listOwnTranscript,
  requirePairSessionRoom,
} from "@/lib/db/roleplay-transcripts";
import { getCompletedGoals } from "@/lib/game/roleplay-goals";
import { MAX_WARNINGS } from "@/lib/game/roleplay-warnings";
import { roleplayReportPath } from "@/lib/game/room";

const finishRequestSchema = z.object({
  outcome: z.enum(["completed", "forfeited"]),
  warningCount: z.int().min(0).max(MAX_WARNINGS),
});

// Laporan Koreksi pribadi dari transkrip pemain itu sendiri di database, lalu transkrip mentahnya dihapus.
export async function POST(
  request: Request,
  { params }: RouteContext<"/api/roleplay/[code]/finish">,
) {
  return respondWith(async () => {
    const userId = await requireApiUserId();
    const body = finishRequestSchema.safeParse(
      await request.json().catch(() => null),
    );
    if (!body.success) throw new ApiError("invalid-request");

    const { code } = await params;
    const { roomId, card, languageCode } = await requirePairSessionRoom(
      code,
      userId,
    );
    const transcript = await listOwnTranscript(roomId, userId);
    const sentences = await completeCorrections(transcript, languageCode);
    const goals = getCompletedGoals(
      card.goals,
      transcript.map(({ text }) => text),
    );

    await saveRoleplayReport(code, userId, {
      ...body.data,
      goalsCompleted: goals.filter(Boolean).length,
      sentences,
    });
    await deleteOwnTranscript(roomId, userId);
    return jsonData({ reportPath: roleplayReportPath(code) });
  });
}
