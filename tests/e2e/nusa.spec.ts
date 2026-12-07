import { expect, test } from "@playwright/test";
import { UI_TEXT } from "@/lib/ui-text";

test("tapping Nusa makes it happy for a moment", async ({ page }) => {
  await page.goto("/katalog");
  const nusa = page.getByRole("button", { name: UI_TEXT.nusa.jv }).first();
  await expect(nusa).toHaveAttribute("data-mood", "idle");

  await nusa.click();
  await expect(nusa).toHaveAttribute("data-mood", "happy");
  await expect(nusa).toHaveAttribute("data-mood", "idle");
});

test("keeps Nusa still when reduced motion is requested", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/katalog");
  const mascots = page.getByRole("button", { name: /^Nusa/ });
  await expect(mascots.first()).toBeVisible();

  await expect
    .poll(() =>
      mascots.evaluateAll(
        (elements) =>
          elements.flatMap((element) =>
            element.getAnimations({ subtree: true }),
          ).length,
      ),
    )
    .toBe(0);
});
