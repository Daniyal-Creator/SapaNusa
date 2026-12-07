"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  IndonesiaMap,
  type MapSelection,
} from "@/components/map/indonesia-map";
import { buttonClassName } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Ribbon } from "@/components/ui/ribbon";
import { useOpponentSearch } from "@/hooks/use-opponent-search";
import type { RoleplayCard } from "@/lib/db/roleplay-cards";
import { getLevelRange } from "@/lib/game/matchmaking";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { FULL_MODE_LANGUAGES } from "@/lib/map/regional-languages";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";
import { CardPicker } from "./card-picker";
import { FoundPanel } from "./found-panel";
import { SearchPanel } from "./search-panel";
import { SetupPanel } from "./setup-panel";

const text = UI_TEXT.matchmaking;

export type MatchmakingLanguage = {
  code: LanguageCode;
  level: number;
  // Jumlah Unit yang disyaratkan bila Ruang Peran masih terkunci, selain itu null.
  lockedRequirement: number | null;
  cards: RoleplayCard[];
};

type MatchmakingScreenProps = {
  languages: MatchmakingLanguage[];
  initialCode: LanguageCode;
  ownArea: string;
  isCameraOffAtStart: boolean;
};

export function MatchmakingScreen({
  languages,
  initialCode,
  ownArea,
  isCameraOffAtStart,
}: MatchmakingScreenProps) {
  const [languageCode, setLanguageCode] = useState(initialCode);
  const [isCameraOn, setIsCameraOn] = useState(!isCameraOffAtStart);
  const [isPickingCard, setIsPickingCard] = useState(false);
  const language =
    languages.find(({ code }) => code === languageCode) ?? languages[0];
  const search = useOpponentSearch({
    languageCode: language.code,
    level: language.level,
  });
  const languageName = LANGUAGE_NAMES[language.code];
  const range = getLevelRange(language.level, search.isExpanded);
  const isBusy = search.phase !== "idle";

  // Peta hanya penanda bahasa yang dipelajari; memilihnya mengganti bahasa latihan, bukan menyaring wilayah.
  function selectFromMap(selection: MapSelection) {
    if (
      isBusy ||
      selection.kind !== "language" ||
      selection.language.mode !== "full"
    ) {
      return;
    }
    const { code: selectedCode } = selection.language;
    if (languages.some(({ code }) => code === selectedCode)) {
      setLanguageCode(selectedCode);
    }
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
      </header>

      <div className="flex flex-1 flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:gap-6">
        <section className="flex flex-col gap-3">
          <h2>
            <Ribbon size="large">{text.mapHeading[search.phase]}</Ribbon>
          </h2>
          <p className="text-sm text-muted">
            {isBusy
              ? text.searchingIntro(languageName, range.min, range.max)
              : text.mapIntro}
          </p>
          <IndonesiaMap
            languages={FULL_MODE_LANGUAGES.filter(({ code }) =>
              languages.some((learned) => learned.code === code),
            )}
            selectedCode={language.code}
            onSelect={selectFromMap}
          />
        </section>

        <aside className="card -mx-4 rounded-b-none bg-page p-5 lg:mx-0 lg:rounded-b-3xl">
          {search.phase === "idle" && (
            <SetupPanel
              language={language}
              isCameraOn={isCameraOn}
              onCameraChange={setIsCameraOn}
              onSearch={search.start}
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
          {search.phase === "found" && search.opponent && (
            <FoundPanel
              languageCode={language.code}
              ownLevel={language.level}
              ownArea={ownArea}
              opponent={search.opponent}
              onPickCard={() => setIsPickingCard(true)}
              onSearchAgain={search.start}
            />
          )}
        </aside>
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
          href={`/main/ruang-peran/solo?${LANGUAGE_PARAM}=${language.code}`}
          className="min-h-11 self-center text-sm font-bold text-muted underline hover:text-heading"
        >
          {text.expand.solo}
        </Link>
      </Dialog>

      <Dialog
        open={isPickingCard}
        onClose={() => setIsPickingCard(false)}
        title={text.cards.title}
      >
        <CardPicker
          languageCode={language.code}
          cards={language.cards}
          isCameraOn={isCameraOn}
        />
      </Dialog>
    </main>
  );
}
