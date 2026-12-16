import Link from "next/link";
import { OutfitStill } from "@/components/nusa/outfit-still";
import { buttonClassName } from "@/components/ui/button";
import { SIGN_UP_PATH } from "@/lib/auth-paths";
import { LANDING_SECTION_OUTFITS } from "@/lib/landing-outfits";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.landing;

// Ajakan daftar kedua memakai oranye CTA yang sama dengan hero, supaya "oranye = mulai" konsisten.
// Cincin krem memisahkan tombol dari latar cokelat, karena oranye di atas cokelat kontrasnya rendah.
export function SignUpBanner() {
  return (
    <div className="flex flex-col items-center gap-6 rounded-[28px] border-[3px] border-border-deco bg-primary p-8 text-center text-page shadow-button md:flex-row md:text-left">
      <OutfitStill
        outfit={LANDING_SECTION_OUTFITS.signUpBanner}
        sizes="(min-width: 768px) 176px, 160px"
        className="w-40 shrink-0 motion-safe:animate-nusa-float md:w-44"
      />
      <div className="flex flex-1 flex-col gap-2">
        <h2 className="text-3xl text-page md:text-4xl">{text.signupTitle}</h2>
        <p className="leading-relaxed text-surface">{text.signupBody}</p>
      </div>
      <Link
        href={SIGN_UP_PATH}
        className={buttonClassName("cta", "ring-3 ring-page")}
      >
        {text.signupAction}
      </Link>
    </div>
  );
}
