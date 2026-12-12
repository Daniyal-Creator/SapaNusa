import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { LEARN_PATH } from "@/lib/auth";
import { isCurrentUserOnboarded } from "@/lib/db/learning";
import { LANGUAGE_QUERY_PARAM } from "@/lib/language-query";
import { findPreferredLanguage } from "@/lib/preferred-language";
import { UI_TEXT } from "@/lib/ui-text";

export const metadata: Metadata = {
  title: UI_TEXT.onboarding.pageTitle,
};

export default async function OnboardingPage({
  searchParams,
}: PageProps<"/onboarding">) {
  if (await isCurrentUserOnboarded()) redirect(LEARN_PATH);
  const preferredLanguage = findPreferredLanguage(
    (await searchParams)[LANGUAGE_QUERY_PARAM],
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <main className="flex flex-1 items-start justify-center px-4 py-6 md:items-center md:py-10 lg:block lg:p-0">
        <div className="w-full max-w-6xl lg:max-w-none">
          <OnboardingWizard preferredLanguageCode={preferredLanguage?.code} />
        </div>
      </main>
      <div className="ornament-tumpal" />
    </div>
  );
}
