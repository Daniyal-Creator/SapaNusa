import { randomUUID } from "node:crypto";
import {
  test as base,
  expect,
  type Browser,
  type Page,
} from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { db } from "@/lib/db/client";
import { seedDemoLearner } from "@/lib/db/demo-learner";
import { and, eq } from "drizzle-orm";
import { getRoleplayCards, type RoleplayCard } from "@/lib/db/roleplay-cards";
import {
  lessonProgress,
  profiles,
  roomPlayers,
  rooms,
  userLanguages,
} from "@/lib/db/schema";
import { ROOM_LIFETIME_MS } from "@/lib/game/room";
import {
  GAME_TOUR_CONTEXTS,
  GAME_TOUR_SEEN_VALUE,
  getGameTourStorageKey,
} from "@/lib/game-tour";
import { generateRoomCode } from "@/lib/game/room-code";
import type { LanguageCode } from "@/lib/languages";
import { getLevelProgress } from "@/lib/xp";
import { readEnv } from "@/lib/env";
import { GOOGLE_SIGN_IN_METHOD } from "@/lib/sign-in-methods";
import { UI_TEXT } from "@/lib/ui-text";

// Domain khusus tes; global teardown menghapus semua akun dengan domain ini.
export const TEST_EMAIL_DOMAIN = "@sapanusa.test";
const TEST_PASSWORD = "rahasia-e2e-123";
const TEST_NICKNAME = "Penguji";
const STORAGE_STATE_DIR = "test-results/.auth";

export type TestAccount = {
  id: string;
  email: string;
  password: string;
};

export function createAdminClient() {
  return createClient(
    readEnv("NEXT_PUBLIC_SUPABASE_URL"),
    readEnv("SUPABASE_SECRET_KEY"),
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}

export function uniqueTestEmail() {
  return `e2e-${randomUUID()}${TEST_EMAIL_DOMAIN}`;
}

export async function createTestAccount(): Promise<TestAccount> {
  const email = uniqueTestEmail();
  const { data, error } = await createAdminClient().auth.admin.createUser({
    email,
    password: TEST_PASSWORD,
    email_confirm: true,
    user_metadata: { nickname: TEST_NICKNAME },
  });
  if (error) throw error;
  return { id: data.user.id, email, password: TEST_PASSWORD };
}

export const GOOGLE_GIVEN_NAME = "Muhammad";
const GOOGLE_FULL_NAME = "Muhammad Daniyal";

// Halaman Google tidak bisa dilewati tes, jadi Cara Masuk Google dicatat langsung lewat admin API.
// Kata sandinya hanya agar tes bisa masuk; app_metadata tetap mencatat Google sebagai satu-satunya Cara Masuk,
// dan nama panggilan diisi seperti hasil penukaran kode Google.
export async function createGoogleTestAccount(): Promise<TestAccount> {
  const email = uniqueTestEmail();
  const { data, error } = await createAdminClient().auth.admin.createUser({
    email,
    password: TEST_PASSWORD,
    email_confirm: true,
    app_metadata: {
      provider: GOOGLE_SIGN_IN_METHOD,
      providers: [GOOGLE_SIGN_IN_METHOD],
    },
    user_metadata: {
      given_name: GOOGLE_GIVEN_NAME,
      full_name: GOOGLE_FULL_NAME,
    },
  });
  if (error) throw error;
  await db
    .update(profiles)
    .set({ nickname: GOOGLE_GIVEN_NAME })
    .where(eq(profiles.id, data.user.id));
  return { id: data.user.id, email, password: TEST_PASSWORD };
}

// Akun tes yang sudah onboarding dengan data pelajar demo, untuk tes halaman berakun.
export async function createDemoTestAccount(): Promise<TestAccount> {
  const account = await createTestAccount();
  await seedDemoLearner(account.id);
  return account;
}

async function signInOnPage(page: Page, account: TestAccount) {
  await page.goto("/masuk");
  // Klik sebelum halaman selesai hydrate tidak memanggil server action, jadi tes tertahan di /masuk.
  await page.waitForLoadState("networkidle");
  await page.getByLabel(UI_TEXT.auth.email).fill(account.email);
  await page.getByLabel(UI_TEXT.auth.password).fill(account.password);
  await page
    .getByRole("button", { name: UI_TEXT.auth.signInAction, exact: true })
    .click();
  await expect(page).toHaveURL(/\/belajar$/);
  await markGameToursSeen(page, account);
}

// Tur game pertama kali menutup layar; tes lain menganggap pemain sudah pernah melihatnya.
async function markGameToursSeen(page: Page, account: TestAccount) {
  const storageKeys = GAME_TOUR_CONTEXTS.map((context) =>
    getGameTourStorageKey(context, account.id),
  );
  await page.evaluate(
    ({ keys, value }) =>
      keys.forEach((key) => localStorage.setItem(key, value)),
    { keys: storageKeys, value: GAME_TOUR_SEEN_VALUE },
  );
}

async function saveSignedInState(
  browser: Browser,
  account: TestAccount,
  baseURL: string | undefined,
  path: string,
): Promise<string> {
  const page = await browser.newPage({ baseURL });
  await signInOnPage(page, account);
  await page.context().storageState({ path });
  await page.close();
  return path;
}

// Tes yang mengubah progres memakai akun sendiri lewat test.use({ freshAccount: true }) agar tidak mengganggu tes lain.
export async function markLessonsCompleted(
  account: TestAccount,
  lessonIds: string[],
): Promise<void> {
  await db
    .insert(lessonProgress)
    .values(
      lessonIds.map((lessonId) => ({
        userId: account.id,
        lessonId,
        bestScore: 0,
        questionCount: 0,
      })),
    )
    .onConflictDoNothing();
}

// Akun tanpa Pelajaran selesai, untuk menguji pintu masuk yang tidak memeriksa syarat Pelajaran.
export async function clearLessonProgress(account: TestAccount): Promise<void> {
  await db.delete(lessonProgress).where(eq(lessonProgress.userId, account.id));
}

async function resetActiveLanguage(account: TestAccount): Promise<void> {
  await db
    .update(profiles)
    .set({ activeLanguageCode: null })
    .where(eq(profiles.id, account.id));
}

// Akun demo mempelajari Jawa dan Sunda; tes tambah bahasa butuh Akun yang baru punya satu Bahasa Target.
export async function removeTargetLanguage(
  account: TestAccount,
  languageCode: LanguageCode,
): Promise<void> {
  await db
    .delete(userLanguages)
    .where(
      and(
        eq(userLanguages.userId, account.id),
        eq(userLanguages.languageCode, languageCode),
        eq(userLanguages.role, "learning"),
      ),
    );
}

export async function setTargetLanguageXp(
  account: TestAccount,
  languageCode: string,
  xp: number,
): Promise<void> {
  await db
    .update(userLanguages)
    .set({ xp })
    .where(
      and(
        eq(userLanguages.userId, account.id),
        eq(userLanguages.languageCode, languageCode),
      ),
    );
}

export function resetTargetLanguageXp(
  account: TestAccount,
  languageCode: string,
): Promise<void> {
  return setTargetLanguageXp(account, languageCode, 0);
}

// XP awal Level yang diminta, dihitung dengan aturan Level yang sama dengan aplikasi.
export async function setTargetLanguageLevel(
  account: TestAccount,
  languageCode: string,
  level: number,
): Promise<void> {
  let xp = 0;
  while (getLevelProgress(xp).level < level) {
    const { xpForNextLevel, xpIntoLevel } = getLevelProgress(xp);
    xp += xpForNextLevel - xpIntoLevel;
  }
  await setTargetLanguageXp(account, languageCode, xp);
}

const ROOM_AGE_MS = 60 * 60 * 1000;

// Room milik akun lain yang sudah lewat masa berlakunya, untuk menguji pesan kedaluwarsa.
export async function insertExpiredRoom(host: TestAccount): Promise<string> {
  const code = generateRoomCode(Math.random);
  await db.insert(rooms).values({
    code,
    game: "duel",
    languageCode: "su",
    hostId: host.id,
    expiresAt: new Date(Date.now() - ROOM_AGE_MS),
  });
  return code;
}

export const SECOND_PLAYER_NAME = "Sekar";

async function createSecondPlayerAccount(): Promise<TestAccount> {
  const account = await createDemoTestAccount();
  await db
    .update(profiles)
    .set({ nickname: SECOND_PLAYER_NAME })
    .where(eq(profiles.id, account.id));
  return account;
}

// Room Ruang Peran yang kartunya sudah terpilih, agar tes sesi berpasangan langsung mulai.
export async function insertPairRoleplayRoom(
  players: [TestAccount, TestAccount],
  languageCode: LanguageCode,
): Promise<{ code: string; card: RoleplayCard }> {
  const [host] = players;
  const [xp] = await db
    .select({ xp: userLanguages.xp })
    .from(userLanguages)
    .where(
      and(
        eq(userLanguages.userId, host.id),
        eq(userLanguages.languageCode, languageCode),
      ),
    );
  const [card] = await getRoleplayCards(
    languageCode,
    getLevelProgress(xp?.xp ?? 0).level,
  );
  const code = generateRoomCode(Math.random);
  const [room] = await db
    .insert(rooms)
    .values({
      code,
      game: "roleplay",
      languageCode,
      hostId: host.id,
      status: "playing",
      cardId: card.id,
      expiresAt: new Date(Date.now() + ROOM_LIFETIME_MS),
    })
    .returning({ id: rooms.id });
  await db
    .insert(roomPlayers)
    .values(players.map(({ id }) => ({ roomId: room.id, userId: id })));
  return { code, card };
}

// Pemain kedua di konteks browser terpisah, sudah masuk dengan akun demo baru bernama Sekar.
// prepare dijalankan sebelum masuk, misalnya untuk mengatur Level pemain kedua.
export async function openSecondPlayer(
  browser: Browser,
  baseURL: string | undefined,
  prepare?: (account: TestAccount) => Promise<void>,
): Promise<Page> {
  const account = await createSecondPlayerAccount();
  await prepare?.(account);
  const context = await browser.newContext({ baseURL });
  const page = await context.newPage();
  await signInOnPage(page, account);
  return page;
}

type TestFixtures = { freshAccount: boolean; learnerAccount: TestAccount };
type WorkerFixtures = {
  workerAccount: TestAccount;
  workerStorageState: string;
};

// Bawaannya satu akun per worker yang masuk sekali, lalu sesinya dipakai ulang oleh semua tes di worker itu.
export const test = base.extend<TestFixtures, WorkerFixtures>({
  freshAccount: [false, { option: true }],
  workerAccount: [
    async ({}, provide) => provide(await createDemoTestAccount()),
    { scope: "worker" },
  ],
  workerStorageState: [
    async ({ browser, workerAccount }, provide, workerInfo) =>
      provide(
        await saveSignedInState(
          browser,
          workerAccount,
          workerInfo.project.use.baseURL,
          `${STORAGE_STATE_DIR}/${workerInfo.project.name}-${workerInfo.workerIndex}.json`,
        ),
      ),
    { scope: "worker" },
  ],
  learnerAccount: async ({ freshAccount, workerAccount }, provide) => {
    if (freshAccount) return provide(await createDemoTestAccount());
    // Bahasa Aktif diingat antar-kunjungan, jadi setiap tes di akun worker mulai dari Bahasa Target pertama.
    await resetActiveLanguage(workerAccount);
    return provide(workerAccount);
  },
  storageState: async (
    { freshAccount, learnerAccount, workerStorageState, browser },
    provide,
    testInfo,
  ) =>
    provide(
      freshAccount
        ? await saveSignedInState(
            browser,
            learnerAccount,
            testInfo.project.use.baseURL,
            testInfo.outputPath("auth.json"),
          )
        : workerStorageState,
    ),
});

export { expect };
