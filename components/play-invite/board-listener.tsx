"use client";

import { useRouter } from "next/navigation";
import { usePrivateChannel } from "@/hooks/use-private-channel";
import { boardTopic, type BoardKey } from "@/lib/play-board";

/** Memuat ulang isi papan saat ada kartu baru atau Room di papan ini terisi. */
export function BoardListener({ boardKey }: { boardKey: BoardKey }) {
  const router = useRouter();
  usePrivateChannel(boardTopic(boardKey), () => router.refresh());
  return null;
}
