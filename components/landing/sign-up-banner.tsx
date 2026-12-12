import Link from "next/link";
import { Nusa } from "@/components/nusa/nusa";
import { SIGN_UP_PATH } from "@/lib/auth-paths";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.landing;

export function SignUpBanner() {
  return (
    <div className="flex flex-col items-center gap-6 rounded-[28px] border-[3px] border-border-deco bg-primary p-8 text-center text-page shadow-button md:flex-row md:text-left">
      <Nusa
        outfit="su"
        mood="happy"
        className="w-40 shrink-0 motion-safe:animate-nusa-float md:w-44"
      />
      <div className="flex flex-1 flex-col gap-2">
        <h2 className="text-3xl text-page md:text-4xl">{text.signupTitle}</h2>
        <p className="leading-relaxed text-surface">{text.signupBody}</p>
      </div>
      <Link
        href={SIGN_UP_PATH}
        className="inline-flex min-h-13 items-center rounded-full bg-gold px-7 font-bold text-heading transition-colors hover:bg-gold-light"
      >
        {text.signupAction}
      </Link>
    </div>
  );
}
