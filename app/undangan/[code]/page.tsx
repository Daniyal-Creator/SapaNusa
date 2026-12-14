import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import { BadgeEmblem } from "@/components/share/badge-emblem";
import { Logo } from "@/components/shell/logo";
import { StatusMessage } from "@/components/shell/status-message";
import { buttonClassName } from "@/components/ui/button";
import { findCurrentUserId } from "@/lib/auth";
import {
  DEMO_DUEL_PATH,
  HOME_PATH,
  LEARN_PATH,
  SIGN_IN_PATH,
  SIGN_UP_PATH,
} from "@/lib/auth-paths";
import { findInviter, type Inviter } from "@/lib/db/invitations";
import { isValidInviteCode } from "@/lib/invitation";
import { LANGUAGE_NAMES } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.invitation;

export const metadata: Metadata = {
  title: text.pageTitle,
};

export default async function InvitationPage({
  params,
}: PageProps<"/undangan/[code]">) {
  // Akun yang sudah masuk tidak perlu diajak mendaftar.
  if (await findCurrentUserId()) redirect(LEARN_PATH);

  const { code } = await params;
  const inviter = isValidInviteCode(code) ? await findInviter(code) : null;

  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-lesson items-center px-4 py-4">
        <Logo href={HOME_PATH} className="flex" />
      </header>
      {inviter ? (
        <InvitationCard inviter={inviter} />
      ) : (
        <StatusMessage
          mood="think"
          title={text.notFoundTitle}
          description={text.notFoundDescription}
        >
          <Link href={HOME_PATH} className={buttonClassName()}>
            {text.back}
          </Link>
        </StatusMessage>
      )}
    </div>
  );
}

function InvitationCard({ inviter }: { inviter: Inviter }) {
  const badge = inviter.highestBadge;

  return (
    <main className="mx-auto flex w-full max-w-md flex-col items-center gap-5 px-4 pt-4 pb-10 text-center">
      <ProfileAvatar
        outfit={inviter.nusaOutfit}
        photoUrl={inviter.photoUrl}
        name={inviter.nickname}
      />
      <h1 className="text-3xl">{text.heading(inviter.nickname)}</h1>
      <p className="text-muted">{text.intro}</p>

      <dl className="card flex w-full flex-col gap-3 p-4 text-left">
        <div className="flex flex-wrap items-center gap-2">
          <dt className="text-sm font-bold text-muted">{text.learningLabel}</dt>
          {inviter.targetLanguages.map(({ code }) => (
            <dd
              key={code}
              className="rounded-full bg-highlight px-3 py-1 text-sm font-bold text-heading"
            >
              {LANGUAGE_NAMES[code]}
            </dd>
          ))}
        </div>
        {badge && (
          <div className="flex items-center gap-2">
            <dt className="text-sm font-bold text-muted">{text.badgeLabel}</dt>
            <dd className="flex items-center gap-1.5 text-sm font-bold text-primary">
              <BadgeEmblem tierId={badge.id} className="size-7" />
              {UI_TEXT.achievement.badgeNames[badge.id]}
            </dd>
          </div>
        )}
      </dl>

      <Link
        href={SIGN_UP_PATH}
        className={buttonClassName("primary", "w-full")}
      >
        {text.signUp}
      </Link>
      <p className="text-sm text-muted">
        {text.hasAccount}{" "}
        <Link href={SIGN_IN_PATH} className="font-bold text-primary underline">
          {text.signIn}
        </Link>
      </p>
      <Link
        href={DEMO_DUEL_PATH}
        className={buttonClassName("secondary", "w-full")}
      >
        {text.tryDemo}
      </Link>
    </main>
  );
}
