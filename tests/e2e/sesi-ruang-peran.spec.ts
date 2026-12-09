import {
  expect,
  insertPairRoleplayRoom,
  openSecondPlayer,
  test,
  type TestAccount,
} from "./accounts";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";
import {
  mockSoloNusa,
  REPORT_URL,
  SOLO_NUSA_REPLY,
  SOLO_SENTENCE_WITH_MISTAKE,
  startPairSession,
} from "./roleplay-helpers";

const text = UI_TEXT.roleplay;

test("connects two players with a shared transcript and goals", async ({
  page,
  browser,
  baseURL,
  learnerAccount,
}) => {
  const { partnerPage, card } = await startPairSession(
    page,
    browser,
    baseURL,
    learnerAccount,
    {
      learnerLines: ({ goals }) => [goals[0].keyPhrase],
      correctionCount: 2,
    },
  );
  const firstLine = card.goals[0].keyPhrase;
  await expect(
    page.getByRole("button", { name: /laporkan|blokir/i }),
  ).toHaveCount(0);
  await expect(page.getByText(text.callFailed)).toBeVisible();

  const transcript = (target: typeof page) =>
    target.getByRole("region", { name: text.transcriptHeading });
  await expect(transcript(page).getByText(firstLine)).toBeVisible();
  await expect(page.getByText(text.card.goalsProgress(1, 3))).toBeVisible();
  await expect(page.getByText(text.corrections(2))).toBeVisible();
  await expect(page.getByRole("timer")).not.toHaveText("05:00");

  // Pasangan melihat ucapan itu di transkripnya, tetapi tidak melihat jumlah koreksi pemain lain.
  await expect(transcript(partnerPage).getByText(firstLine)).toBeVisible();
  await expect(partnerPage.getByText(text.corrections(0))).toBeVisible();

  // Lewat keyboard: di 360 px lencana dev-tools Next menutupi tombol ini di mode dev.
  await page.getByRole("button", { name: text.controls.micOn }).press("Enter");
  await expect(page.getByLabel(text.micOff).first()).toBeVisible();

  await page.getByRole("button", { name: text.controls.end }).press("Enter");
  await page
    .getByRole("dialog", { name: text.endDialog.title })
    .getByRole("button", { name: text.endDialog.confirm })
    .click();
  await expect(page).toHaveURL(REPORT_URL);
});

test("warns both players when nobody speaks", async ({
  page,
  browser,
  baseURL,
  learnerAccount,
}) => {
  test.slow();
  await startPairSession(page, browser, baseURL, learnerAccount);
  const warning = page.getByRole("alert").filter({
    hasText: text.warnings.silence.title,
  });
  await expect(warning).toBeVisible({ timeout: 30_000 });
  await expect(warning).toContainText(text.warnings.count(1, 3));
});

test("plays the same card with Nusa in solo practice", async ({ page }) => {
  await mockSoloNusa(page);
  await page.goto(`/main/ruang-peran/solo?${LANGUAGE_PARAM}=jv`);
  const input = page.getByLabel(UI_TEXT.tutor.inputLabel);

  await input.fill(SOLO_SENTENCE_WITH_MISTAKE);
  await page.getByRole("button", { name: UI_TEXT.tutor.send }).click();

  await expect(page.getByText(SOLO_NUSA_REPLY)).toBeVisible();
  await expect(page.getByText(text.card.goalsProgress(1, 3))).toBeVisible();
  await expect(page.getByText(text.corrections(1))).toBeVisible();
});

test("ends the session without XP after three warnings", async ({ page }) => {
  await mockSoloNusa(page);
  await page.goto(`/main/ruang-peran/solo?${LANGUAGE_PARAM}=jv`);
  const input = page.getByLabel(UI_TEXT.tutor.inputLabel);
  const send = page.getByRole("button", { name: UI_TEXT.tutor.send });

  for (const word of ["goblok", "bangsat", "kehed"]) {
    await input.fill(word);
    await send.click();
    await expect(input).toHaveValue("");
    await expect(page.getByLabel(UI_TEXT.tutor.inputLabel)).toBeEditable();
  }

  await expect(page.getByText(text.finished.forfeited)).toBeVisible();
  await expect(page).toHaveURL(REPORT_URL);
});

test("gives a call token only to players of the room", async ({
  page,
  browser,
  baseURL,
  learnerAccount,
}) => {
  let partner: TestAccount | undefined;
  await openSecondPlayer(browser, baseURL, async (account) => {
    partner = account;
  });
  if (!partner) throw new Error("Akun pasangan belum dibuat.");
  const { code } = await insertPairRoleplayRoom(
    [learnerAccount, partner],
    "jv",
  );
  const stranger = await openSecondPlayer(browser, baseURL);
  const requestToken = (target: typeof page) =>
    target.request.post("/api/livekit/token", { data: { roomCode: code } });

  const own = await requestToken(page);
  expect(own.status()).toBe(200);
  expect((await own.json()).data.token).toEqual(expect.any(String));
  expect((await requestToken(stranger)).status()).toBe(403);
});
