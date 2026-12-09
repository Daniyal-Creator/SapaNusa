import { expect, type Browser, type Page } from "@playwright/test";
import type { RoleplayCard } from "@/lib/db/roleplay-cards";
import { UI_TEXT } from "@/lib/ui-text";
import { ROOM_PATHS } from "@/lib/game/room";
import {
  insertPairRoleplayRoom,
  openSecondPlayer,
  type TestAccount,
} from "./accounts";
import { mockCallToken, mockSpokenChunks, mockTutor } from "./service-mocks";

const matchmaking = UI_TEXT.matchmaking;

export const REPORT_URL = /\/main\/ruang-peran\/[A-Z2-9]{6}\/laporan$/;

// Peta baru tampil setelah efek klien berjalan, jadi menunggunya memastikan halaman sudah terhidrasi.
// Tanpa itu, klik sebelum hidrasi bisa diputar ulang React setelah jam dipercepat.
// Halaman harus memasang page.clock lebih dulu agar penantian 30 detik bisa dipercepat.
export async function searchUntilExpansionOffer(page: Page) {
  await expect(
    page.getByRole("img", { name: UI_TEXT.map.label }),
  ).toBeVisible();
  await page.getByRole("button", { name: matchmaking.setup.search }).click();
  await expect(
    page.getByRole("heading", { name: matchmaking.search.title }),
  ).toBeVisible();
  await page.clock.fastForward("00:31");
  const offer = page.getByRole("dialog", { name: matchmaking.expand.title });
  await expect(offer).toBeVisible();
  return offer;
}

type PairSessionOptions = {
  learnerLines?: (card: RoleplayCard) => string[];
  correctionCount?: number;
};

// Dua pemain langsung masuk sesi berpasangan; pemilihan kartu lewat Room dites sendiri di ruang-peran.spec.ts.
// Mikrofon palsu pemain pertama "mengucapkan" learnerLines dari kartu Room berurutan; pasangannya diam.
export async function startPairSession(
  page: Page,
  browser: Browser,
  baseURL: string | undefined,
  learner: TestAccount,
  { learnerLines = () => [], correctionCount }: PairSessionOptions = {},
) {
  let partner: TestAccount | undefined;
  const partnerPage = await openSecondPlayer(
    browser,
    baseURL,
    async (account) => {
      partner = account;
    },
  );
  if (!partner) throw new Error("Akun pasangan belum dibuat.");
  const { code, card } = await insertPairRoleplayRoom([learner, partner], "jv");

  await mockCallToken(page);
  await mockCallToken(partnerPage);
  await mockSpokenChunks(page, {
    roomCode: code,
    speakerId: learner.id,
    lines: learnerLines(card),
    correctionCount,
  });
  await mockSpokenChunks(partnerPage, {
    roomCode: code,
    speakerId: partner.id,
    lines: [],
  });
  await page.goto(ROOM_PATHS.roleplay(code));
  await partnerPage.goto(ROOM_PATHS.roleplay(code));
  return { partnerPage, card };
}

export const SOLO_SENTENCE_WITH_MISTAKE = "Nyuwun sewu, Pak. Aku arep takon.";
export const SOLO_NUSA_REPLY =
  "Sekul goreng setunggal nggih. Ngunjukipun menapa?";

// Nusa di Mode Latihan Solo menjawab dari daftar tetap, dan satu kalimat pemain punya satu kesalahan tingkat tutur.
export function mockSoloNusa(page: Page) {
  return mockTutor(page, {
    replies: [SOLO_NUSA_REPLY],
    corrections: {
      [SOLO_SENTENCE_WITH_MISTAKE]: {
        learnerSentence: SOLO_SENTENCE_WITH_MISTAKE,
        mistakes: [
          {
            word: "Aku",
            correction: "Kula",
            explanation: "Kata “saya” dalam krama.",
            type: "politeness",
          },
        ],
        correctedSentence: "Nyuwun sewu, Pak. Kula arep takon.",
      },
    },
  });
}
