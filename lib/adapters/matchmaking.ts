import { z } from "zod";
import {
  opponentSearchResultSchema,
  type OpponentSearchRequest,
} from "@/lib/validators/matchmaking";
import { requestApi } from "./api-client";

const SEARCH_PATH = "/api/matchmaking";
// Server memasangkan pemain saat salah satunya mencari, jadi klien cukup bertanya ulang secara berkala.
const SEARCH_INTERVAL_MS = 3_000;

type SearchResult = z.infer<typeof opponentSearchResultSchema>;
export type FoundMatch = Extract<SearchResult, { status: "matched" }>;
export type FoundOpponent = FoundMatch["opponent"];

// Mencari sampai cocok; signal membatalkan pencarian.
export type OpponentSearcher = (
  request: OpponentSearchRequest,
  signal: AbortSignal,
) => Promise<FoundMatch>;

function waitUnlessAborted(durationMs: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timeoutId = setTimeout(resolve, durationMs);
    signal.addEventListener("abort", () => {
      clearTimeout(timeoutId);
      reject(signal.reason);
    });
  });
}

export const searchOpponentOnServer: OpponentSearcher = async (
  request,
  signal,
) => {
  for (;;) {
    // Gangguan jaringan sesaat tidak menghentikan pencarian; pemain tetap bisa membatalkan kapan saja.
    const result = await requestApi(
      SEARCH_PATH,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
        signal,
      },
      opponentSearchResultSchema,
    ).catch((error: unknown) => {
      if (signal.aborted) throw error;
      return null;
    });
    if (result?.status === "matched") return result;
    await waitUnlessAborted(SEARCH_INTERVAL_MS, signal);
  }
};

// keepalive agar antrean tetap dibersihkan walau pemain langsung menutup halaman.
export function leaveOpponentSearch() {
  void fetch(SEARCH_PATH, { method: "DELETE", keepalive: true }).catch(
    () => undefined,
  );
}
