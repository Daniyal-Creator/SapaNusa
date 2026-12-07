import { SIMULATED_OPPONENTS } from "@/lib/adapters/matchmaking";
import { correctWithSimulatedRules } from "@/lib/adapters/tutor";
import type { PeerRating } from "@/lib/game/peer-rating";
import type { RoleplayOutcome } from "@/lib/game/room";
import {
  countMistakes,
  scoreReport,
  type ReportScores,
} from "@/lib/game/roleplay-report";
import type { LanguageCode } from "@/lib/languages";
import type { Correction } from "@/lib/tutor/correction";
import { UI_TEXT } from "@/lib/ui-text";
import { getRoleplayXp } from "@/lib/xp";
import { getRoleplayCard, type RoleplayCard } from "./roleplay-cards";
import { findRoom, listRooms } from "./rooms";

// shortcut: skor Pelafalan tetap karena simulasi tidak mendengar audio; ganti dengan keyakinan kata dari Deepgram.
const SIMULATED_PRONUNCIATION_SCORE = 86;

export type RoleplayReport = {
  roomCode: string;
  card: RoleplayCard;
  languageCode: LanguageCode;
  partnerName: string;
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

// Laporan hanya dikembalikan untuk pemiliknya, sehingga koreksi tidak pernah terlihat oleh lawan.
export async function getRoleplayReport(
  roomCode: string,
  learnerId: string,
): Promise<RoleplayReport | undefined> {
  const room = await findRoom(roomCode);
  if (room?.game !== "roleplay" || !room.result || !room.cardId) return;
  if (room.hostId !== learnerId) return;
  const card = await getRoleplayCard(room.cardId);
  if (!card) return;

  const { result } = room;
  const sentences = result.ownLines.map((line) =>
    correctWithSimulatedRules(line, room.languageCode),
  );

  return {
    roomCode: room.code,
    card,
    languageCode: room.languageCode,
    partnerName: room.isBot
      ? UI_TEXT.nusaName
      : SIMULATED_OPPONENTS[room.languageCode].name,
    isSolo: room.isBot === true,
    outcome: result.outcome,
    goalsCompleted: result.goalsCompleted,
    sentences,
    scores: scoreReport(sentences, SIMULATED_PRONUNCIATION_SCORE),
    correctionCount: countMistakes(sentences),
    xp: getRoleplayXp(result.outcome),
    peerRating: result.peerRating ?? null,
    isSavedToProfile: result.isSavedToProfile === true,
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
  const savedRooms = (await listRooms()).filter(
    (room) => room.hostId === learnerId && room.result?.isSavedToProfile,
  );
  const reports = await Promise.all(
    savedRooms.map((room) => getRoleplayReport(room.code, learnerId)),
  );
  return reports.flatMap((report) =>
    report
      ? [
          {
            roomCode: report.roomCode,
            title: report.card.title,
            languageCode: report.languageCode,
            correctionCount: report.correctionCount,
          },
        ]
      : [],
  );
}
