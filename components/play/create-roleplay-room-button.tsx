"use client";

import {
  GateButton,
  GateError,
} from "@/components/gate-transition/gate-button";
import { useGateNavigation } from "@/hooks/use-gate-navigation";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";

type CreateRoleplayRoomButtonProps = {
  languageCode: LanguageCode;
};

// Cari Partner membuka Ruang Tunggu Ruang Peran lewat Gerbang Nusantara, sama seperti Buat Room Adu Kosakata.
// Bahasa dan mode main (Solo, Sama Teman, Matchmaking) dipilih di Ruang Tunggu.
export function CreateRoleplayRoomButton({
  languageCode,
}: CreateRoleplayRoomButtonProps) {
  const { isBusy, errorMessage, enterNewRoleplayRoom } =
    useGateNavigation(languageCode);

  return (
    <div className="flex flex-col gap-2">
      <GateButton
        variant="teal"
        className="w-full"
        isBusy={isBusy}
        onClick={enterNewRoleplayRoom}
      >
        {UI_TEXT.play.roleplay.action}
      </GateButton>
      <GateError message={errorMessage} />
    </div>
  );
}
