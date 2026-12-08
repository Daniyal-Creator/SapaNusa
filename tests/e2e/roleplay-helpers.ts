import { expect, type Page } from "@playwright/test";
import { UI_TEXT } from "@/lib/ui-text";
import { ROOM_PATHS } from "@/lib/game/room";
import { insertPairRoleplayRoom, type TestAccount } from "./accounts";
import { mockTutor } from "./service-mocks";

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

// Langsung ke sesi berpasangan; pemilihan kartu lewat Room dites sendiri di ruang-peran.spec.ts.
export async function startPairSession(page: Page, learner: TestAccount) {
  await page.clock.install();
  await page.goto(
    ROOM_PATHS.roleplay(await insertPairRoleplayRoom(learner, "jv")),
  );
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
