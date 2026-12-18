import Link from "next/link";
import { OutfitStill } from "@/components/nusa/outfit-still";
import { buttonClassName } from "@/components/ui/button";
import { HOME_PATH, SIGN_UP_PATH } from "@/lib/auth-paths";
import { withPreferredLanguage } from "@/lib/language-query";
import type { NusaOutfit } from "@/lib/nusa-outfit";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.demoDuel.locked;

const LOCKED_OUTFIT: NusaOutfit = "betawi";

type DemoLockedProps = {
  languageCode?: string;
};

/** Pengganti pemilih bahasa setelah demo dimainkan sekali: ajakan daftar supaya bisa tanding lagi. */
export function DemoLocked({ languageCode }: DemoLockedProps) {
  return (
    <section className="mx-auto flex w-full max-w-lesson flex-col items-center gap-4 py-6 text-center">
      <OutfitStill outfit={LOCKED_OUTFIT} sizes="160px" className="w-36" />
      <h1 className="text-3xl md:text-4xl">{text.heading}</h1>
      <p className="text-muted">{text.body}</p>
      <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <Link
          href={withPreferredLanguage(SIGN_UP_PATH, languageCode)}
          className={buttonClassName("cta")}
        >
          {text.signUp}
        </Link>
        <Link href={HOME_PATH} className={buttonClassName("secondary")}>
          {text.home}
        </Link>
      </div>
    </section>
  );
}
