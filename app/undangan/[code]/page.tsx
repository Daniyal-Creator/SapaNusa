import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { InvitationScene } from "@/components/invitation/invitation-scene";
import { InvitationVerdict } from "@/components/invitation/invitation-verdict";
import { findCurrentUserId } from "@/lib/auth";
import { LEARN_PATH } from "@/lib/auth-paths";
import { findInviter } from "@/lib/db/invitations";
import { isValidInviteCode } from "@/lib/invitation";
import { UI_TEXT } from "@/lib/ui-text";

export const metadata: Metadata = {
  title: UI_TEXT.invitation.pageTitle,
};

type InvitationPageProps = PageProps<"/undangan/[code]">;

// Adegannya ikut kerangka statis, jadi Nusa mulai membuka amplop selagi undangan masih diperiksa.
export default function InvitationPage({ params }: InvitationPageProps) {
  return (
    <InvitationScene>
      <Suspense fallback={null}>
        <InvitationCheck params={params} />
      </Suspense>
    </InvitationScene>
  );
}

async function InvitationCheck({
  params,
}: Pick<InvitationPageProps, "params">) {
  // Akun yang sudah masuk tidak perlu diajak mendaftar.
  if (await findCurrentUserId()) redirect(LEARN_PATH);

  const { code } = await params;
  const inviter = isValidInviteCode(code) ? await findInviter(code) : null;
  return <InvitationVerdict inviter={inviter} />;
}
