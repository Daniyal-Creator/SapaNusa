import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { LEARN_PATH } from "@/lib/auth";
import { isCurrentUserOnboarded } from "@/lib/db/learning";
import { UI_TEXT } from "@/lib/ui-text";

export const metadata: Metadata = {
  title: UI_TEXT.onboarding.pageTitle,
};

export default async function OnboardingPage() {
  if (await isCurrentUserOnboarded()) redirect(LEARN_PATH);

  return (
    <div className="flex min-h-dvh flex-col">
      <main className="flex flex-1 items-start justify-center px-4 py-6 md:items-center md:py-10">
        <div className="card w-full max-w-5xl bg-page p-5 md:p-8">
          <OnboardingWizard />
        </div>
      </main>
      <div className="ornament-tumpal" />
    </div>
  );
}
