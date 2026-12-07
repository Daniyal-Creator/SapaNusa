import { expect, test } from "@playwright/test";
import { DEMO_ACCOUNT } from "@/lib/db/fixtures";
import { UI_TEXT } from "@/lib/ui-text";
import { isDesktop } from "./viewport";

const text = UI_TEXT.profile;

test("changes Nusa's outfit right away and confirms the save", async ({
  page,
}) => {
  await page.goto("/profil");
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

  await jawa.click();
  await expect(jawa).toHaveAttribute("aria-pressed", "true");
});

test("shows friendly empty states and no badges or friend count", async ({
  page,
}) => {
  await page.goto("/profil");
  await expect(page.getByText(text.historyEmpty)).toBeVisible();
  await expect(
    page.getByRole("link", { name: text.historyAction }),
  ).toHaveAttribute("href", "/main");
  await expect(page.getByText(/lencana|teman bicara/i)).toHaveCount(0);
  await expect(page.getByText(text.allLanguagesAdded)).toBeVisible();
});

test("toggles a setting", async ({ page }) => {
  await page.goto("/profil");
  const mascot = page.getByRole("switch", {
    name: text.settings.hasMascotEffects.label,
  });
  const initial = await mascot.getAttribute("aria-checked");
  await mascot.click();
  await expect(mascot).not.toHaveAttribute("aria-checked", initial ?? "");
  await mascot.click();
  await expect(mascot).toHaveAttribute("aria-checked", initial ?? "");
});

test("signs out back to the landing page", async ({ page }) => {
  await page.goto("/masuk");
  await page.getByLabel(UI_TEXT.auth.email).fill(DEMO_ACCOUNT.email);
  await page.getByLabel(UI_TEXT.auth.password).fill(DEMO_ACCOUNT.password);
  await page.getByRole("button", { name: UI_TEXT.auth.signInAction }).click();
  await expect(page).toHaveURL(/\/belajar$/);

  await page.goto("/profil");
  await page.getByRole("button", { name: text.signOut }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(
    page.getByRole("heading", { name: UI_TEXT.landing.title }),
  ).toBeVisible();
});
