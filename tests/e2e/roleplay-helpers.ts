import { expect, type Page } from "@playwright/test";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";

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

export async function startPairSession(page: Page) {
  await page.clock.install();
  await page.goto(`/main/ruang-peran?${LANGUAGE_PARAM}=jv`);
  await (
    await searchUntilExpansionOffer(page)
  )
    .getByRole("button", { name: matchmaking.expand.agree })
    .click();
  await page.clock.fastForward("00:03");
  await page.getByRole("button", { name: matchmaking.found.pickCard }).click();
  const cards = page.getByRole("dialog", { name: matchmaking.cards.title });
  await cards.getByRole("button", { name: matchmaking.cards.choose }).click();
  await cards.getByRole("link", { name: matchmaking.cards.start }).click();
  await expect(page).toHaveURL(/\/main\/ruang-peran\/[A-Z2-9]{6}$/);
}
