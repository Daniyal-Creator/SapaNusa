import type { FileChooser, Page } from "@playwright/test";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { profiles } from "@/lib/db/schema";
import { UI_TEXT } from "@/lib/ui-text";
import { SOURCE_PHOTO_MAX_BYTES } from "@/lib/validators/profile-photo";
import { expect, setTargetLanguageXp, test } from "./accounts";
import { TOP_XP, uniqueNickname } from "./leaderboard-helpers";

const text = UI_TEXT.profile.photo;
const PHOTO_FIXTURE = "public/images/cara-kerja/step-2-book.png";
const DEMO_NICKNAME = "Arya";

type PhotoFile = Parameters<FileChooser["setFiles"]>[0];
const FILE_CHOOSER_TIMEOUT_MS = 2000;

// Tombol baru membuka pemilih file setelah halaman ter-hydrate, jadi klik diulang sampai pemilihnya muncul.
async function choosePhoto(page: Page, file: PhotoFile) {
  await expect(async () => {
    const chooser = page.waitForEvent("filechooser", {
      timeout: FILE_CHOOSER_TIMEOUT_MS,
    });
    await page.getByRole("button", { name: text.change }).click();
    await (await chooser).setFiles(file);
  }).toPass();
}

function profilePhoto(page: Page, name: string) {
  return page.getByRole("main").getByRole("img", { name, exact: true });
}

async function uploadPhoto(page: Page) {
  await choosePhoto(page, PHOTO_FIXTURE);
  const dialog = page.getByRole("dialog", { name: text.cropTitle });
  await expect(dialog).toBeVisible();
  await dialog.getByLabel(text.zoom).fill("2");
  const frame = dialog.getByRole("img", { name: text.cropFrameLabel });
  const box = await frame.boundingBox();
  if (box) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 3, box.y + box.height / 3);
    await page.mouse.up();
  }
  await dialog.getByRole("button", { name: text.save }).click();
  await expect(page.getByText(text.saved)).toBeVisible();
}

test("cancelling the crop keeps the current avatar", async ({ page }) => {
  await page.goto("/profil");
  await choosePhoto(page, PHOTO_FIXTURE);
  const dialog = page.getByRole("dialog", { name: text.cropTitle });
  await dialog.getByRole("button", { name: text.cancel }).click();
  await expect(dialog).toBeHidden();
  await expect(profilePhoto(page, DEMO_NICKNAME)).toHaveCount(0);
});

test("rejects files that are not JPG, PNG, or WebP, or are over 2 MB", async ({
  page,
}) => {
  await page.goto("/profil");
  await choosePhoto(page, {
    name: "animasi.gif",
    mimeType: "image/gif",
    buffer: Buffer.from("GIF89a"),
  });
  await expect(page.getByText(text.invalidFile)).toBeVisible();

  await choosePhoto(page, {
    name: "besar.png",
    mimeType: "image/png",
    buffer: Buffer.alloc(SOURCE_PHOTO_MAX_BYTES + 1),
  });
  await expect(page.getByText(text.invalidFile)).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

// Satu tes dengan akun sendiri, karena setiap akun baru berarti satu kali masuk ke Supabase yang dibatasi lajunya.
test.describe("with an account of its own", () => {
  test.use({ freshAccount: true });

  test("uploads, keeps, shows on the podium, replaces, and removes a Foto Profil", async ({
    page,
    learnerAccount,
  }) => {
    const nickname = uniqueNickname("Berfoto");
    await db
      .update(profiles)
      .set({ nickname })
      .where(eq(profiles.id, learnerAccount.id));
    // Di atas Akun tes lain agar pasti di podium, termasuk saat tes Papan Peringkat berjalan bersamaan.
    await setTargetLanguageXp(learnerAccount, "su", TOP_XP * 2);

    await page.goto("/profil");
    await expect(profilePhoto(page, nickname)).toHaveCount(0);
    await uploadPhoto(page);
    await expect(profilePhoto(page, nickname)).toBeVisible();
    const firstSrc = await profilePhoto(page, nickname).getAttribute("src");

    await page.reload();
    await expect(profilePhoto(page, nickname)).toBeVisible();

    await page.goto("/peringkat");
    const podium = page.getByRole("list", {
      name: UI_TEXT.leaderboard.podiumLabel,
    });
    await expect(podium.getByRole("img", { name: nickname })).toBeVisible();

    await page.goto("/profil");
    await uploadPhoto(page);
    await expect(profilePhoto(page, nickname)).not.toHaveAttribute(
      "src",
      firstSrc ?? "",
    );

    await page.getByRole("button", { name: text.remove }).click();
    await expect(page.getByText(text.removed)).toBeVisible();
    await expect(profilePhoto(page, nickname)).toHaveCount(0);
  });
});
