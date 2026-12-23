"use client";

import {
  GateButton,
  GateError,
} from "@/components/gate-transition/gate-button";
import { useGateNavigation } from "@/hooks/use-gate-navigation";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";

type CreateDuelRoomButtonProps = {
  languageCode: LanguageCode;
};

// Buat Room Adu Kosakata lewat Gerbang Nusantara: gerbang menutup selama Room dibuat,
// lalu terbuka ke Ruang Tunggu, atau kembali ke halaman ini dengan pesan bila gagal.
export function CreateDuelRoomButton({
  languageCode,
}: CreateDuelRoomButtonProps) {
  const { isBusy, errorMessage, enterNewDuelRoom } =
    useGateNavigation(languageCode);

  return (
    <div className="flex flex-col gap-2">
      <GateButton
        variant="gold"
        className="w-full"
        isBusy={isBusy}
        onClick={enterNewDuelRoom}
      >
        {UI_TEXT.play.duel.action}
      </GateButton>
      <GateError message={errorMessage} />
    </div>
  );
}
