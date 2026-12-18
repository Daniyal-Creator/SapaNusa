import { z } from "zod";
import { PROFILE_PATH } from "@/lib/profile-tabs";

export const accountIdSchema = z.uuid();

/** Akun lain sebagaimana tampil di Menu Pemain. */
export type PlayerIdentity = { id: string; nickname: string };

export function publicProfilePath(accountId: string): string {
  return `${PROFILE_PATH}/${accountId}`;
}
