import { UI_TEXT } from "@/lib/ui-text";
import { expect, test } from "./accounts";
import {
  createRankedAccount,
  TOP_XP,
  uniqueNickname,
  type RankedAccount,
} from "./leaderboard-helpers";

const playerText = UI_TEXT.player;

let rival: RankedAccount;

test.beforeAll(async () => {
  rival = await createRankedAccount({
    nickname: uniqueNickname("Rival"),
    regency: "Kota Malang",
    xp: { jv: TOP_XP + 500 },
  });
});

test("opens a public profile from the Menu Pemain on the leaderboard", async ({
  page,
}) => {
  await page.goto("/peringkat");
  await page
    .getByRole("button", { name: playerText.menuLabel(rival.nickname) })
    .click();
  await page.getByRole("link", { name: playerText.visitProfile }).click();

  await expect(page).toHaveURL(new RegExp(`/profil/${rival.id}$`));
  // Next menyimpan Papan Peringkat yang tersembunyi, jadi pemeriksaan dibatasi pada halaman yang tampil.
  const profile = page.getByRole("main");
  await expect(
    profile.getByRole("heading", { name: rival.nickname }),
  ).toBeVisible();
  await expect(profile.getByText("Kota Malang")).toBeVisible();
  await expect(profile.getByText(rival.email)).toHaveCount(0);
});

test("shows a friendly message for an unknown profile", async ({ page }) => {
  await page.goto("/profil/bukan-id");
  await expect(
    page.getByRole("heading", { name: playerText.notFoundTitle }),
  ).toBeVisible();
});
