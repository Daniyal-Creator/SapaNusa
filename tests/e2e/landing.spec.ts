import { expect, test, type Page } from "@playwright/test";
import { getOutfitStillSrc } from "@/lib/nusa-outfit";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.landing;

// Peta digambar setelah halaman siap di browser; memilih lebih awal tidak didengar React.
async function pickMapLanguage(page: Page, languageName: string) {
  await expect(
    page.getByRole("img", { name: UI_TEXT.map.label }),
  ).toBeVisible();
  await page
    .getByRole("combobox", { name: UI_TEXT.map.chipsLabel })
    .selectOption({ label: languageName });
}

test("choosing a language shows its greeting panel", async ({ page }) => {
  await page.goto("/");

  await pickMapLanguage(page, "Sunda");

  await expect(
    page.getByRole("heading", {
      name: `${UI_TEXT.map.nameplateKicker} Sunda`,
    }),
  ).toBeVisible();
  await expect(
    page.getByText("“Wilujeng enjing, kumaha damang?”"),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: text.panel.ctaFull("Sunda") }),
  ).toBeVisible();
});

test("dresses the panel Nusa in the chosen region's outfit", async ({
  page,
}) => {
  await page.goto("/");

  await pickMapLanguage(page, "Bali");

  const baliStillSrc = encodeURIComponent(getOutfitStillSrc("bali"));
  // Dibatasi ke panel peta, karena deretan Koleksi Baju Adat juga memuat gambar Nusa Bali.
  await expect(
    page.getByRole("complementary").locator(`img[src*="${baliStillSrc}"]`),
  ).toBeVisible();
});

test("hero pins switch Nusa's greeting between Jawa and Sunda", async ({
  page,
}) => {
  await page.goto("/");

  const pins = page.getByRole("list", { name: text.hero.pinsLabel });
  await expect(pins.getByRole("button", { name: "Jawa" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByText("Sugeng rawuh!")).toBeVisible();

  await pins.getByRole("button", { name: "Sunda" }).click();

  await expect(page.getByText("Wilujeng sumping!")).toBeVisible();
  await expect(page.getByText(text.hero.greetingLabel("Sunda"))).toBeVisible();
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

test("greets with the layered Jawa Nusa in the hero, which cheers when tapped", async ({
  page,
}) => {
  await page.goto("/");
  const heroNusa = page.getByRole("button", { name: UI_TEXT.nusa.jv }).first();
  await expect(heroNusa.locator("[data-outfit]")).toHaveAttribute(
    "data-outfit",
    "jawa",
  );

  await heroNusa.click();

  await expect(page).toHaveURL("/");
});
