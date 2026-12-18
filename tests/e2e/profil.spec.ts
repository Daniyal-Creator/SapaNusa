import { expect, test } from "./accounts";
import { UI_TEXT } from "@/lib/ui-text";
import { isDesktop } from "./viewport";

const text = UI_TEXT.profile;

test("changes Nusa's outfit right away and confirms the save", async ({
  page,
}) => {
  await page.goto("/profil");
  await page.getByRole("tab", { name: text.tabs.nusa }).click();
  await expect(page).toHaveURL(/\/profil\?tab=nusa$/);

  const sunda = page.getByRole("button", {
    name: `${text.wearOutfit} ${text.outfits.su.name}`,
  });
  const jawa = page.getByRole("button", {
    name: `${text.wearOutfit} ${text.outfits.jv.name}`,
  });

  await sunda.click();
  await expect(sunda).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByText(text.wearing(text.outfits.su.name)),
  ).toBeVisible();
  const toast = page.getByText(text.saved);
  await expect(toast).toBeVisible();

  if (!isDesktop(page)) {
    const navTop = (
      await page
        .getByRole("navigation", { name: UI_TEXT.nav.label })
        .boundingBox()
    )?.y;
    const toastBox = await toast.boundingBox();
    expect((toastBox?.y ?? 0) + (toastBox?.height ?? 0)).toBeLessThan(
      navTop ?? 0,
    );
  }

  await page.reload();
  await expect(sunda).toHaveAttribute("aria-pressed", "true");

  await jawa.click();
  await expect(jawa).toHaveAttribute("aria-pressed", "true");
});

test("chooses Nusa's voice and keeps it after reloading", async ({ page }) => {
  await page.goto("/profil");
  await page.getByRole("tab", { name: text.tabs.nusa }).click();
  const rizky = page.getByRole("button", {
    name: `${text.chooseVoice} ${text.voices.rizky.name}`,
  });
  const dewi = page.getByRole("button", {
    name: `${text.chooseVoice} ${text.voices.dewi.name}`,
  });

  await rizky.click();
  await expect(rizky).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText(text.saved)).toBeVisible();
  await page.reload();
  await expect(rizky).toHaveAttribute("aria-pressed", "true");

  await dewi.click();
  await expect(dewi).toHaveAttribute("aria-pressed", "true");
});

test.describe("a learner who has not played yet", () => {
  // Akun worker bisa sudah punya riwayat dari tes Adu Kosakata.
  test.use({ freshAccount: true });

  test("shows friendly empty states and no badges or friend count", async ({
    page,
  }) => {
    await page.goto("/profil");
    const historyScroll = page.getByRole("button", {
      name: text.historyOpen(0),
    });
    await expect(historyScroll).toHaveAttribute("aria-expanded", "false");
    await historyScroll.click();
    await expect(page.getByText(text.historyEmpty)).toBeVisible();
    await expect(
      page.getByRole("link", { name: text.historyAction }),
    ).toHaveAttribute("href", "/main");
    await expect(page.getByText(/lencana|teman bicara/i)).toHaveCount(0);
    await expect(page.getByText(text.allLanguagesAdded)).toBeVisible();
  });
});

test("toggles a setting", async ({ page }) => {
  await page.goto("/profil");
  await page.getByRole("tab", { name: text.tabs.pengaturan }).click();
  await expect(page).toHaveURL(/\/profil\?tab=pengaturan$/);

  const mascot = page.getByRole("switch", {
    name: text.settings.hasMascotEffects.label,
  });
  const initial = await mascot.getAttribute("aria-checked");
  await mascot.click();
  await expect(mascot).not.toHaveAttribute("aria-checked", initial ?? "");
  await mascot.click();
  await expect(mascot).toHaveAttribute("aria-checked", initial ?? "");
});
