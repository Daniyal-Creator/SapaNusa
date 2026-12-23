import type { LanguageCode } from "@/lib/languages";
import { LanguageScene } from "./scenery/language-scene";
import { SCENE_HEIGHT, SCENE_WIDTH } from "./scenery/scenery-parts";

type LobbyLandscapeProps = {
  languageCode: LanguageCode;
  /** Sedikit diburamkan saat bermain, supaya perhatian tetap pada kotak soal. */
  isBlurred?: boolean;
};

// Pemandangan daerah bahasa yang dimainkan, mengikuti jam di perangkat pemain. Pemandangan ditambatkan
// ke tepi bawah layar supaya tanah lapang tempat maskot berdiri selalu terlihat. Hiasan saja.
export function LobbyLandscape({
  languageCode,
  isBlurred = false,
}: LobbyLandscapeProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-page"
    >
      <LanguageScene
        languageCode={languageCode}
        viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
        // Diperbesar sedikit saat buram supaya tepi layar tidak ikut memudar.
        className={isBlurred ? "scale-[1.03] blur-[3px]" : ""}
      />
    </div>
  );
}
