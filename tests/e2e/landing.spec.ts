import { expect, test } from "@playwright/test";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.landing;

test("choosing a language chip shows its greeting panel", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: text.panel.emptyTitle }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Sunda", exact: true }).click();

  await expect(
    page.getByRole("heading", { name: text.panel.languageName("Sunda") }),
  ).toBeVisible();
  await expect(page.getByText("Wilujeng sumping!")).toBeVisible();
  await expect(
    page.getByRole("link", { name: text.panel.ctaFull("Sunda") }),
  ).toBeVisible();
});

test("draws the province map after loading", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("img", { name: UI_TEXT.map.label }),
  ).toBeVisible();
});

test("lets visitors hear only the greetings, not any text", async ({
  request,
}) => {
  const response = await request.post("/api/tts", {
    data: { text: "Teks bebas apa saja", languageCode: "su", rate: "normal" },
  });
  expect(response.status()).toBe(401);
});
