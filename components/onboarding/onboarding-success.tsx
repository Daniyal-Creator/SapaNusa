import Link from "next/link";
import { Nusa } from "@/components/nusa/nusa";
import { buttonClassName } from "@/components/ui/button";
import { buildLessonId, buildUnitId } from "@/lib/content-ids";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.onboarding.success;
const FIRST_ORDER = 1;

type OnboardingSuccessProps = {
  languageCode: LanguageCode;
  onChangeLanguage: () => void;
};

export function OnboardingSuccess({
  languageCode,
  onChangeLanguage,
}: OnboardingSuccessProps) {
  const unitId = buildUnitId(languageCode, FIRST_ORDER);
  const firstLessonHref = `/belajar/${unitId}/${buildLessonId(unitId, FIRST_ORDER)}`;

  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <Nusa
        outfit={languageCode}
        mood="happy"
        className="w-48 motion-safe:animate-nusa-float"
      />
      <h1 className="text-3xl">{text.title}</h1>
      <p className="max-w-sm text-muted">
        {text.body(LANGUAGE_NAMES[languageCode])}
      </p>
      <Link
        href={firstLessonHref}
        className={buttonClassName("primary", "w-full max-w-sm")}
      >
        {text.start}
      </Link>
      <button
        type="button"
        onClick={onChangeLanguage}
        className="min-h-11 font-bold text-muted underline hover:text-heading"
      >
        {text.change}
      </button>
    </div>
  );
}
