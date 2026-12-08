import { ApiError, jsonData, respondWith } from "@/lib/api-response";
import { requireApiUserId } from "@/lib/auth";
import { leaveMatchQueue, searchForOpponent } from "@/lib/db/matchmaking";
import { opponentSearchRequestSchema } from "@/lib/validators/matchmaking";

// Satu langkah Cari Lawan: masuk atau memperbarui antrean, lalu dipasangkan bila ada lawan yang cocok.
// Syarat Unit Ruang Peran diperiksa lagi oleh halaman Room yang dibuka setelah cocok.
export async function POST(request: Request) {
  return respondWith(async () => {
    const userId = await requireApiUserId();
    const body = opponentSearchRequestSchema.safeParse(
      await request.json().catch(() => null),
    );
    if (!body.success) throw new ApiError("invalid-request");
    return jsonData(await searchForOpponent({ userId, ...body.data }));
  });
}

export async function DELETE() {
  return respondWith(async () => {
    await leaveMatchQueue(await requireApiUserId());
    return jsonData({ left: true });
  });
}
