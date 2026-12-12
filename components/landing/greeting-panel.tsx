"use client";

import { MapPin, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { MapSelection } from "@/components/map/indonesia-map";
import { Nusa } from "@/components/nusa/nusa";
import { buttonClassName } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Ribbon } from "@/components/ui/ribbon";
import { DEMO_DUEL_PATH, SIGN_UP_PATH } from "@/lib/auth-paths";
import { findRegionalAudioSamples } from "@/lib/map/regional-audio";
import type {
  RegionalCity,
  RegionalLanguage,
} from "@/lib/map/regional-languages";
import { findRegionalScript } from "@/lib/map/regional-scripts";
import { withPreferredLanguage } from "@/lib/language-query";
import { UI_TEXT } from "@/lib/ui-text";
import { AudioRegisterPlayer } from "./audio-register-player";
import { ScriptSnippet } from "./script-snippet";

const text = UI_TEXT.landing.panel;

type GreetingPanelProps = {
  selection: MapSelection | null;
  cities: RegionalCity[];
  selectedCity: RegionalCity | null;
  onSelectCity: (city: RegionalCity) => void;
  onClose?: () => void;
};

export function GreetingPanel({
  selection,
  onClose,
  ...panelProps
}: GreetingPanelProps) {
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const language = selection?.kind === "language" ? selection.language : null;
  const mood = isAudioPlaying ? "talk" : language ? "wave" : "idle";

  return (
    <aside className="card relative flex h-full w-full flex-col gap-4 overflow-y-auto bg-page/98 p-5 shadow-popup backdrop-blur-sm">
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label={UI_TEXT.close}
          className="absolute top-3.5 right-3.5 inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-border-deco bg-surface text-heading transition-colors hover:bg-highlight"
        >
          <X className="size-4" />
        </button>
      )}
      <Nusa
        outfit={language?.code === "su" ? "su" : "jv"}
        mood={mood}
        className="w-28 self-center"
      />
      <div aria-live="polite" className="flex flex-col gap-3">
        {!selection && (
          <div className="flex flex-col gap-2 text-center">
            <h3 className="text-2xl">{text.emptyTitle}</h3>
            <p className="text-muted">{text.emptyBody}</p>
          </div>
        )}
        {selection?.kind === "soon" && (
          <div className="flex flex-col items-center gap-3 text-center">
            <h3>
              <Ribbon size="large">{selection.provinceName}</Ribbon>
            </h3>
            <p className="text-muted">{text.soonBody}</p>
          </div>
        )}
        {language && (
          <SelectedLanguage
            language={language}
            onPlayingChange={setIsAudioPlaying}
            {...panelProps}
          />
        )}
      </div>
    </aside>
  );
}

type SelectedLanguageProps = Omit<
  GreetingPanelProps,
  "selection" | "onClose"
> & {
  language: RegionalLanguage;
  onPlayingChange: (isPlaying: boolean) => void;
};

function SelectedLanguage({
  language,
  cities,
  selectedCity,
  onSelectCity,
  onPlayingChange,
}: SelectedLanguageProps) {
  const hasVoice = language.mode === "full";
  const greetingText = selectedCity?.greeting ?? language.greeting;
  const meaningText = selectedCity?.meaning ?? language.meaning;
  const script = findRegionalScript(language.code);
  const audioSamples = findRegionalAudioSamples(language.code);

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-center">
        <Ribbon size="large">{text.languageName(language.name)}</Ribbon>
      </h3>
      <p className="text-center text-sm font-semibold text-muted">
        {selectedCity
          ? `${selectedCity.name} · ${selectedCity.dialectLabel}`
          : language.area}{" "}
        · {UI_TEXT.map.modes[language.mode]}
      </p>

      {cities.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-muted">
            <MapPin className="size-3.5" />
            {text.citiesLabel}
          </span>
          {cities.map((city) => (
            <Chip
              key={city.id}
              selected={city.id === selectedCity?.id}
              onClick={() => onSelectCity(city)}
            >
              {city.name}
            </Chip>
          ))}
        </div>
      )}

      <div className="rounded-2xl border-[1.5px] border-border-deco bg-surface px-4 py-3.5">
        <p lang={language.code} className="text-xl leading-snug font-bold">
          “{greetingText}”
        </p>
        <p className="mt-1.5 text-sm text-muted">{meaningText}</p>
        {selectedCity && (
          <p className="mt-1.5 text-xs text-muted">{selectedCity.note}</p>
        )}
      </div>

      {audioSamples.length > 0 && (
        <AudioRegisterPlayer
          key={language.code}
          languageCode={language.code}
          samples={audioSamples}
          onPlayingChange={onPlayingChange}
        />
      )}

      {script && <ScriptSnippet script={script} />}

      <p className="text-sm leading-relaxed">{language.fact}</p>
      <Link
        href={withPreferredLanguage(
          hasVoice ? SIGN_UP_PATH : DEMO_DUEL_PATH,
          language.code,
        )}
        className={buttonClassName()}
      >
        {hasVoice ? text.ctaFull(language.name) : text.ctaVocab}
      </Link>
    </div>
  );
}
