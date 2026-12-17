"use client";

import { useRouter } from "next/navigation";
import { usePrivateChannel } from "@/hooks/use-private-channel";
import { accountTopic } from "@/lib/realtime/topics";

type NotificationListenerProps = { accountId: string };

/** Mendengar channel Akun di semua halaman; data kabar dibaca server, jadi cukup memuat ulang halaman. */
export function NotificationListener({ accountId }: NotificationListenerProps) {
  const router = useRouter();
  usePrivateChannel(accountTopic(accountId), () => router.refresh());
  return null;
}
