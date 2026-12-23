import { LobbyLandscape } from "@/components/room/lobby-landscape";
import type { LanguageCode } from "@/lib/languages";

type LessonBackdropProps = {
  languageCode: LanguageCode;
};

/** Latar halaman Soal: pemandangan daerah satu layar penuh, diburamkan dan dilapisi krem tipis supaya soal tetap jadi fokus. */
export function LessonBackdrop({ languageCode }: LessonBackdropProps) {
  return (
    <>
      <LobbyLandscape languageCode={languageCode} isBlurred />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-page/12"
      />
    </>
  );
}
