import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import {
  currentUserHasGoogleSignInMethod,
  LEARN_PATH,
  requireCurrentUserId,
} from "@/lib/auth";
import { findProfile, isCurrentUserOnboarded } from "@/lib/db/learning";
import {
  findRoomPath,
  ROOM_RETURN_COOKIE,
  ROOM_RETURN_PARAM,
} from "@/lib/game/room";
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
  const params = await searchParams;
  const preferredLanguage = findPreferredLanguage(params[LANGUAGE_QUERY_PARAM]);
  const googleNickname = await findGoogleNickname();
  const roomReturnParam = params[ROOM_RETURN_PARAM];
  const roomPath =
    findRoomPath(
      typeof roomReturnParam === "string" ? roomReturnParam : undefined,
    ) ?? findRoomPath((await cookies()).get(ROOM_RETURN_COOKIE)?.value);

  return (
    <div className="flex min-h-dvh flex-col">
      <main className="flex flex-1 items-start justify-center px-4 py-6 md:items-center md:py-10 lg:block lg:p-0">
        <div className="w-full max-w-6xl lg:max-w-none">
          <OnboardingWizard
            preferredLanguageCode={preferredLanguage?.code}
            googleNickname={googleNickname}
            roomPath={roomPath}
          />
        </div>
      </main>
      <div className="ornament-tumpal" />
    </div>
  );
}

// Nama dari Google diambil otomatis, jadi Akun dengan Cara Masuk Google diminta memastikannya.
// null berarti nama panggilan tidak ditanyakan.
async function findGoogleNickname(): Promise<string | null> {
  if (!(await currentUserHasGoogleSignInMethod())) return null;
  const profile = await findProfile(await requireCurrentUserId());
  return profile?.nickname ?? "";
}
