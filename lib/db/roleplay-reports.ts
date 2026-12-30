import { and, desc, eq } from "drizzle-orm";
import { peerRatingSchema, type PeerRating } from "@/lib/game/peer-rating";
import {
  countMistakes,
  scoreReport,
  type ReportScores,
} from "@/lib/game/roleplay-report";
import type { RoleplayOutcome } from "@/lib/game/room";
import { languageCodeSchema, type LanguageCode } from "@/lib/languages";
import type { Correction } from "@/lib/tutor/correction";
import { UI_TEXT } from "@/lib/ui-text";
import { getRoleplayXp } from "@/lib/xp";
import { db } from "./client";
import { awardXp } from "./progress";
import { getRoleplayCard, type RoleplayCard } from "./roleplay-cards";
import { findPartner } from "./roleplay-room";
import { roleplayReports, roomPlayers, rooms } from "./schema";

export type RoleplayReport = {
  roomCode: string;
  card: RoleplayCard;
  languageCode: LanguageCode;
  partnerName: string;
  /** Akun lawan untuk Menu Pemain; null untuk Laporan Koreksi Solo versi lama atau lawan yang sudah dihapus. */
  partnerId: string | null;
  isSolo: boolean;
  outcome: RoleplayOutcome;
  goalsCompleted: number;
  sentences: Correction[];
  scores: ReportScores;
  correctionCount: number;
  xp: number;
  peerRating: PeerRating | null;
  isSavedToProfile: boolean;
};

export type FinishedRoleplay = {
  outcome: RoleplayOutcome;
  goalsCompleted: number;
  sentences: Correction[];
  warningCount: number;
};

// Laporan dan XP disimpan bersama. Laporan yang sudah ada tidak ditimpa, jadi XP sesi hanya diberikan sekali.
export async function saveRoleplayReport(
  roomCode: string,
  userId: string,
  finished: FinishedRoleplay,
): Promise<void> {
  await db.transaction(async (transaction) => {
    const [room] = await transaction
      .select({ id: rooms.id, languageCode: rooms.languageCode })
      .from(rooms)
      .where(eq(rooms.code, roomCode));
    if (!room) return;

    const inserted = await transaction
      .insert(roleplayReports)
      .values({ roomId: room.id, userId, ...finished })
      .onConflictDoNothing()
      .returning({ roomId: roleplayReports.roomId });
    if (inserted.length === 0) return;

    await transaction
      .update(rooms)
      .set({ status: "finished" })
      .where(eq(rooms.id, room.id));
    await awardXp(transaction, {
      userId,
      languageCode: room.languageCode,
      source: "roleplay",
      amount: getRoleplayXp(finished.outcome),
      referenceId: roomCode,
    });
  });
}

// Laporan hanya dikembalikan untuk pemiliknya, sehingga koreksi tidak pernah terlihat oleh lawan.
export async function getRoleplayReport(
  roomCode: string,
  learnerId: string,
): Promise<RoleplayReport | undefined> {
  const [row] = await db
    .select({ room: rooms, report: roleplayReports, player: roomPlayers })
    .from(roleplayReports)
    .innerJoin(rooms, eq(rooms.id, roleplayReports.roomId))
    .leftJoin(
      roomPlayers,
      and(
        eq(roomPlayers.roomId, rooms.id),
        eq(roomPlayers.userId, roleplayReports.userId),
      ),
    )
    .where(
      and(eq(rooms.code, roomCode), eq(roleplayReports.userId, learnerId)),
    );
  const card = row?.room.cardId && (await getRoleplayCard(row.room.cardId));
  if (!row || !card) return;

  const { room, report, player } = row;
  const languageCode = languageCodeSchema.parse(room.languageCode);
  const partner = room.isBot
    ? undefined
    : await findPartner(room.id, learnerId);
  const partnerName = room.isBot
    ? UI_TEXT.nusaName
    : (partner?.nickname ?? UI_TEXT.report.unknownPartner);

  return {
    roomCode: room.code,
    card,
    languageCode,
    partnerName,
    partnerId: partner?.id ?? null,
    isSolo: room.isBot,
    outcome: report.outcome,
    goalsCompleted: report.goalsCompleted,
    sentences: report.sentences,
    scores: scoreReport(report.sentences),
    correctionCount: countMistakes(report.sentences),
    xp: getRoleplayXp(report.outcome),
    peerRating:
      peerRatingSchema.safeParse({
        stars: player?.peerRatingStars,
        tags: player?.peerRatingTags,
      }).data ?? null,
    isSavedToProfile: report.isSavedToProfile,
  };
}

export type SavedReportSummary = {
  roomCode: string;
  title: string;
  languageCode: LanguageCode;
  correctionCount: number;
};

export async function listSavedReports(
  learnerId: string,
): Promise<SavedReportSummary[]> {
  const rows = await db
    .select({ room: rooms, sentences: roleplayReports.sentences })
    .from(roleplayReports)
    .innerJoin(rooms, eq(rooms.id, roleplayReports.roomId))
    .where(
      and(
        eq(roleplayReports.userId, learnerId),
        eq(roleplayReports.isSavedToProfile, true),
      ),
    )
    .orderBy(desc(roleplayReports.createdAt));

  const summaries = await Promise.all(
    rows.map(async ({ room, sentences }) => {
      const card = room.cardId ? await getRoleplayCard(room.cardId) : undefined;
      return card
        ? [
            {
              roomCode: room.code,
              title: card.title,
              languageCode: languageCodeSchema.parse(room.languageCode),
              correctionCount: countMistakes(sentences),
            },
          ]
        : [];
    }),
  );
  return summaries.flat();
}

async function findRoomId(roomCode: string) {
  const [room] = await db
    .select({ id: rooms.id })
    .from(rooms)
    .where(eq(rooms.code, roomCode));
  return room?.id;
}

export async function markReportSavedToProfile(
  roomCode: string,
  learnerId: string,
): Promise<boolean> {
  const roomId = await findRoomId(roomCode);
  if (!roomId) return false;
  const updated = await db
    .update(roleplayReports)
    .set({ isSavedToProfile: true })
    .where(
      and(
        eq(roleplayReports.roomId, roomId),
        eq(roleplayReports.userId, learnerId),
      ),
    )
    .returning({ roomId: roleplayReports.roomId });
  return updated.length > 0;
}

// Penilaian Sesama disimpan di baris pemain yang menilai, tidak pernah dikirim ke yang dinilai.
export async function savePeerRating(
  roomCode: string,
  learnerId: string,
  { stars, tags }: PeerRating,
): Promise<boolean> {
  const roomId = await findRoomId(roomCode);
  if (!roomId) return false;
  const updated = await db
    .update(roomPlayers)
    .set({ peerRatingStars: stars, peerRatingTags: tags })
    .where(
      and(eq(roomPlayers.roomId, roomId), eq(roomPlayers.userId, learnerId)),
    )
    .returning({ roomId: roomPlayers.roomId });
  return updated.length > 0;
}
