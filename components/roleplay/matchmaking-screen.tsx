"use client";

import { ChevronLeft, ZoomIn, ZoomOut } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { createRoleplayRoom } from "@/app/main/ruang-peran/actions";
import {
  IndonesiaMap,
  type MapExplorerTarget,
  type MapSelection,
} from "@/components/map/indonesia-map";
import { buttonClassName } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { GameTourButton } from "@/components/guide/game-tour-button";
import { GameTourOverlay } from "@/components/guide/game-tour-overlay";
import { JoinRoomForm } from "@/components/play/join-room-form";
import { Ribbon } from "@/components/ui/ribbon";
import { useGameTour } from "@/hooks/use-game-tour";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useOpponentSearch } from "@/hooks/use-opponent-search";
import { getLevelRange } from "@/lib/game/matchmaking";
import { roleplayRoomPath, soloRoleplayPath } from "@/lib/game/room";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { FULL_MODE_LANGUAGES } from "@/lib/map/regional-languages";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";
import { FoundPanel } from "./found-panel";
import { SearchPanel } from "./search-panel";
import { SetupPanel } from "./setup-panel";
import { SetupSidebar } from "./setup-sidebar";

const text = UI_TEXT.matchmaking;
// Breakpoint lg, tempat panel melayang di atas peta, bukan muncul dari bawah layar.
const WIDE_LAYOUT_QUERY = "(min-width: 64rem)";
// Kira-kira lebar panel (24rem) dibanding lebar peta di layar lebar.
const SIDEBAR_WIDTH_RATIO = 0.36;

function languageExplorerTarget(code: LanguageCode): MapExplorerTarget | null {
  const regional = FULL_MODE_LANGUAGES.find(
    (language) => language.code === code,
  );
  if (!regional) return null;
  return {
    provinceId: regional.provinceIds[0],
    message: text.explorer.arrived(regional.name),
    outfit: code,
  };
}

export type MatchmakingLanguage = {
  code: LanguageCode;
  level: number;
  // Jumlah Unit yang disyaratkan bila Ruang Peran masih terkunci, selain itu null.
  lockedRequirement: number | null;
};

type MatchmakingScreenProps = {
  learnerId: string;
  languages: MatchmakingLanguage[];
  initialCode: LanguageCode;
  ownArea: string;
  isCameraOffAtStart: boolean;
};

export function MatchmakingScreen({
  learnerId,
  languages,
  initialCode,
  ownArea,
  isCameraOffAtStart,
}: MatchmakingScreenProps) {
  const [languageCode, setLanguageCode] = useState(initialCode);
  const [isCameraOn, setIsCameraOn] = useState(!isCameraOffAtStart);
  const [isJavaFocused, setIsJavaFocused] = useState(true);
  // Panel persiapan baru muncul setelah pemain memilih wilayah bahasa di peta.
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const isWideLayout = useMediaQuery(WIDE_LAYOUT_QUERY);
  const [explorer, setExplorer] = useState(() =>
    languageExplorerTarget(initialCode),
  );
  const language =
    languages.find(({ code }) => code === languageCode) ?? languages[0];
  const search = useOpponentSearch({ languageCode: language.code });
  const [, startTransition] = useTransition();
  const languageName = LANGUAGE_NAMES[language.code];
  const range = getLevelRange(language.level, search.isExpanded);
  const isBusy = search.phase !== "idle";
  const tour = useGameTour({
    learnerId,
    context: "roleplay-setup",
    canAutoStart: !isBusy && isPanelOpen,
    unavailableTargets: !isPanelOpen
      ? ["roleplay-language", "roleplay-mode"]
      : language.lockedRequirement === null
        ? []
        : ["roleplay-mode"],
  });

  // Peta hanya penanda bahasa yang dipelajari; memilihnya mengganti bahasa latihan, bukan menyaring wilayah.
  function selectFromMap(selection: MapSelection) {
    if (isBusy) return;
    if (selection.kind === "soon") {
      setIsJavaFocused(false);
      exploreProvince(
        selection.provinceId,
        text.explorer.soon(selection.provinceName),
        language.code,
      );
      return;
    }
    if (selection.language.mode !== "full") return;
    const { code: selectedCode, name } = selection.language;
    if (languages.some(({ code }) => code === selectedCode)) {
      setLanguageCode(selectedCode);
      setIsJavaFocused(true);
      setIsPanelOpen(true);
      exploreProvince(
        selection.provinceId ?? selection.language.provinceIds[0],
        text.explorer.arrived(name),
        selectedCode,
      );
    }
  }

  function exploreProvince(
    provinceId: string | undefined,
    message: string,
    outfit: LanguageCode,
  ) {
    if (provinceId) setExplorer({ provinceId, message, outfit });
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-content flex-col gap-4 px-4 py-4 lg:px-8 lg:py-6">
      <header className="flex items-center gap-2">
        <Link
          href={`/main?${LANGUAGE_PARAM}=${language.code}`}
          aria-label={text.back}
          className="grid size-11 place-items-center rounded-full text-primary hover:bg-highlight"
        >
          <ChevronLeft className="size-6" />
        </Link>
        <h1 className="text-2xl lg:text-3xl">{UI_TEXT.play.roleplay.title}</h1>
        <GameTourButton onClick={tour.replay} className="ml-auto" />
      </header>

      <div className="flex flex-1 flex-col gap-4 lg:gap-6">
        <section className="flex flex-col gap-3">
          <h2>
            <Ribbon size="large">{text.mapHeading[search.phase]}</Ribbon>
          </h2>
          <p className="text-sm text-muted">
            {isBusy
              ? text.searchingIntro(languageName, range.min, range.max)
              : text.mapIntro}
          </p>
          <div className="relative lg:overflow-hidden lg:rounded-3xl">
            <IndonesiaMap
              focusView={isJavaFocused ? "java" : null}
              languages={FULL_MODE_LANGUAGES.filter(({ code }) =>
                languages.some((learned) => learned.code === code),
              )}
              selectedCode={language.code}
              onSelect={selectFromMap}
              explorer={explorer}
              focusInsetRight={
                isPanelOpen && isWideLayout ? SIDEBAR_WIDTH_RATIO : 0
              }
              toolbar={
                <button
                  type="button"
                  aria-pressed={!isJavaFocused}
                  onClick={() => setIsJavaFocused((focused) => !focused)}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-primary bg-page px-4 text-sm font-bold text-primary transition-colors hover:bg-highlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heading"
                >
                  {isJavaFocused ? (
                    <>
                      <ZoomOut className="size-4" aria-hidden="true" />
                      <span>{UI_TEXT.map.zoomOutIndonesia}</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn className="size-4" aria-hidden="true" />
                      <span>{UI_TEXT.map.zoomInJava}</span>
                    </>
                  )}
                </button>
              }
            />
            <SetupSidebar
              isOpen={isPanelOpen}
              canClose={!isBusy}
              onClose={() => setIsPanelOpen(false)}
            >
              {search.phase === "idle" && (
                <SetupPanel
                  language={language}
                  isCameraOn={isCameraOn}
                  onCameraChange={setIsCameraOn}
                  onSearch={search.start}
                  onCreateRoom={() =>
                    startTransition(() =>
                      createRoleplayRoom(language.code, isCameraOn),
                    )
                  }
                />
              )}
              {search.phase === "searching" && (
                <SearchPanel
                  languageCode={language.code}
                  description={text.searchingIntro(
                    languageName,
                    range.min,
                    range.max,
                  )}
                  elapsedMs={search.elapsedMs}
                  onCancel={search.cancel}
                />
              )}
              {search.phase === "found" && search.match && (
                <FoundPanel
                  languageCode={language.code}
                  ownLevel={language.level}
                  ownArea={ownArea}
                  opponent={search.match.opponent}
                  roomPath={roleplayRoomPath(search.match.roomCode, isCameraOn)}
                  onSearchAgain={search.start}
                />
              )}
            </SetupSidebar>
          </div>
        </section>

        <section className="flex flex-col gap-2">
          <p className="text-sm font-bold text-muted">{text.setup.orJoin}</p>
          <JoinRoomForm />
        </section>
      </div>

      <Dialog
        open={search.isOfferOpen}
        onClose={search.keepWaiting}
        title={text.expand.title}
      >
        <p className="text-muted">{text.expand.body}</p>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={search.keepWaiting}
            className={buttonClassName("secondary", "flex-1 px-3")}
          >
            {text.expand.keepWaiting}
          </button>
          <button
            type="button"
            onClick={search.expand}
            className={buttonClassName("primary", "flex-1 px-3")}
          >
            {text.expand.agree}
          </button>
        </div>
        <Link
          href={soloRoleplayPath(language.code)}
          className="min-h-11 self-center text-sm font-bold text-muted underline hover:text-heading"
        >
          {text.expand.solo}
        </Link>
      </Dialog>
      {search.phase === "idle" && (
        <GameTourOverlay tour={tour} outfit={language.code} />
      )}
    </main>
  );
}
