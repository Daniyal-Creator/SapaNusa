"use client";

import { createContext, useContext, useEffect } from "react";
import type { Inviter } from "@/lib/db/invitations";

type ReportInvitation = (inviter: Inviter | null) => void;

export const ReportInvitationContext = createContext<ReportInvitation>(
  () => undefined,
);

// Dirender server setelah undangan selesai diperiksa. Tidak menggambar apa pun; hanya memberi tahu
// adegan yang sudah berjalan apakah suratnya ada.
export function InvitationVerdict({ inviter }: { inviter: Inviter | null }) {
  const reportInvitation = useContext(ReportInvitationContext);

  useEffect(() => {
    reportInvitation(inviter);
  }, [inviter, reportInvitation]);

  return null;
}
