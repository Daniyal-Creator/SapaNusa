import { readFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { z } from "zod";
import {
  requirePairSessionRoom,
  saveTranscriptChunk,
} from "@/lib/db/roleplay-transcripts";
import { TRANSCRIPT_CHUNK_EVENT } from "@/lib/game/roleplay-session-events";
import { broadcastToRoom } from "@/lib/realtime/broadcast";
import { compareTranscript } from "@/lib/speech/compare";
import type { Correction } from "@/lib/tutor/correction";
import type { TutorTurnEvent, TutorTurnOutput } from "@/lib/tutor/tutor-turn";

// null berarti layanan gagal (502), seperti saat Deepgram bermasalah.
export type TranscriptAnswer = string | null;

const SERVICE_FAILURE = {
  status: 502,
  json: { error: { code: "service-failed", message: "Layanan gagal." } },
};

// Tes tidak memanggil Deepgram sungguhan: /api/transcribe menjawab berurutan, jawaban terakhir dipakai terus.
export async function mockTranscription(
  page: Page,
  answers: TranscriptAnswer[],
) {
  let callCount = 0;
  await page.route("**/api/transcribe", (route) => {
    const answer = answers[Math.min(callCount, answers.length - 1)];
    callCount += 1;
    return answer === null
      ? route.fulfill(SERVICE_FAILURE)
      : route.fulfill({
          json: { data: { transcript: answer, isUnclear: false } },
        });
  });
}

// Klip "Halo." pendek dari Deepgram Flux, agar tes tidak lama menunggu suara selesai.
const NUSA_VOICE_CLIP = readFileSync("tests/e2e/fixtures/nusa-voice.mp3");

export type SpeechOutcome = "plays" | "fails";

// Tes tidak memanggil Deepgram sungguhan: /api/tts menjawab klip pendek atau gagal (502). Rute terakhir yang dipasang menang.
export async function mockSpeech(page: Page, outcome: SpeechOutcome) {
  await page.route("**/api/tts", (route) =>
    outcome === "plays"
      ? route.fulfill({ contentType: "audio/mpeg", body: NUSA_VOICE_CLIP })
      : route.fulfill(SERVICE_FAILURE),
  );
}

// Cari Lawan tanpa antrean sungguhan: server selalu menjawab "masih mencari",
// agar tes tampilan tidak dipasangkan dengan pemain dari tes lain yang berjalan bersamaan.
export async function mockOpponentSearch(page: Page) {
  await page.route("**/api/matchmaking", (route) =>
    route.fulfill({
      json: {
        data:
          route.request().method() === "DELETE"
            ? { left: true }
            : { status: "searching" },
      },
    }),
  );
}

// Ucapan yang kehilangan kata di akhir sampai pasti di bawah ambang lulus.
export function dropLastWordsUntilFailing(sentence: string): string {
  const words = sentence.split(" ");
  for (let heardCount = words.length - 1; heardCount > 0; heardCount -= 1) {
    const heard = words.slice(0, heardCount).join(" ");
    if (!compareTranscript(sentence, heard).passed) return heard;
  }
  return "";
}

// Catatan Koreksi tetap untuk kalimat tertentu; kalimat lain dianggap benar.
export type CorrectionsBySentence = Record<string, Correction>;

type TutorMock = {
  // null berarti balasan gagal (502).
  replies: (string | null)[];
  corrections?: CorrectionsBySentence;
};

// Tes tidak memanggil Netra sungguhan: /api/ai/chat menjawab berurutan, /api/ai/correct dari daftar kalimat.
export async function mockTutor(
  page: Page,
  { replies, corrections = {} }: TutorMock,
) {
  let replyCount = 0;
  await page.route("**/api/ai/chat", (route) => {
    const reply = replies[Math.min(replyCount, replies.length - 1)];
    replyCount += 1;
    return reply === null
      ? route.fulfill(SERVICE_FAILURE)
      : route.fulfill({ contentType: "text/plain", body: reply });
  });
  await page.route("**/api/ai/correct", (route) => {
    const { sentence } = z
      .object({ sentence: z.string() })
      .parse(route.request().postDataJSON());
    const correction = corrections[sentence] ?? {
      learnerSentence: sentence,
      mistakes: [],
      correctedSentence: sentence,
    };
    return route.fulfill({ json: { data: correction } });
  });
}

// Tes tidak memanggil Netra sungguhan: /api/ai/tutor-turn menjawab giliran Nusa berurutan sebagai NDJSON,
// giliran terakhir dipakai terus. null berarti layanan gagal (502).
export async function mockGuide(page: Page, turns: (TutorTurnOutput | null)[]) {
  let turnCount = 0;
  await page.route("**/api/ai/tutor-turn", (route) => {
    const output = turns[Math.min(turnCount, turns.length - 1)];
    turnCount += 1;
    if (output === null) return route.fulfill(SERVICE_FAILURE);
    const events: TutorTurnEvent[] = [
      ...output.lines.map((line) => ({ type: "line" as const, line })),
      { type: "result", output },
    ];
    return route.fulfill({
      contentType: "application/x-ndjson",
      body: events.map((event) => JSON.stringify(event)).join("\n") + "\n",
    });
  });
}

// Tes tidak tersambung ke LiveKit: token ditolak, jadi sesi berjalan tanpa suara antarpemain dan transkrip tetap jalan.
export async function mockCallToken(page: Page) {
  await page.route("**/api/livekit/token", (route) =>
    route.fulfill(SERVICE_FAILURE),
  );
}

type SpokenChunks = {
  roomCode: string;
  speakerId: string;
  lines: string[];
  correctionCount?: number;
};

// Pengganti Groq untuk potongan ucapan: setiap potongan dari mikrofon palsu dijawab kalimat berikutnya,
// lalu disimpan dan disiarkan seperti route aslinya agar pemain lain dan laporan ikut menerimanya.
// Setelah kalimatnya habis, potongan dianggap hening.
export async function mockSpokenChunks(
  page: Page,
  { roomCode, speakerId, lines, correctionCount = 0 }: SpokenChunks,
) {
  let nextLine = 0;
  await page.route("**/api/roleplay/*/chunk", async (route) => {
    const text = lines[nextLine];
    nextLine += 1;
    if (text === undefined) {
      return route.fulfill({
        json: { data: { chunk: null, correctionCount: 0 } },
      });
    }
    const { roomId } = await requirePairSessionRoom(roomCode, speakerId);
    const chunk = await saveTranscriptChunk(roomId, speakerId, text);
    await broadcastToRoom(roomCode, [
      { name: TRANSCRIPT_CHUNK_EVENT, payload: chunk },
    ]);
    return route.fulfill({ json: { data: { chunk, correctionCount } } });
  });
}
