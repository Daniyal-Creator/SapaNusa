import type { Page } from "@playwright/test";
import { UI_TEXT } from "@/lib/ui-text";

const origin = UI_TEXT.onboarding.origin;

/** Mengetik nama kabupaten/kota di kolom pencarian lalu memilihnya dari daftar. */
export async function chooseRegency(page: Page, regency: string) {
  await page.getByRole("combobox", { name: origin.regency }).fill(regency);
  await page.getByRole("option", { name: regency, exact: true }).click();
}
