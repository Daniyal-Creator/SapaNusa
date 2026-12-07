"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useState } from "react";
import {
  IndonesiaMap,
  type MapSelection,
} from "@/components/map/indonesia-map";
import { useSpeechPlayback } from "@/hooks/use-speech-playback";
import type { SpeechRate } from "@/lib/adapters/speech";
import { UI_TEXT } from "@/lib/ui-text";
import { GreetingPanel } from "./greeting-panel";

const text = UI_TEXT.map;

export function LanguageExplorer() {
  const [selection, setSelection] = useState<MapSelection | null>(null);
  const [isSoundOn, setIsSoundOn] = useState(false);
  const playback = useSpeechPlayback();

  const selectedLanguage =
    selection?.kind === "language" ? selection.language : null;

  function speak(rate: SpeechRate, selected: MapSelection | null = selection) {
    if (selected?.kind !== "language" || selected.language.mode !== "full") {
      return;
    }
    const { greeting, code } = selected.language;
    playback.play({ text: greeting, languageCode: code, rate });
  }

  function select(next: MapSelection) {
    setSelection(next);
    if (isSoundOn) speak("normal", next);
  }

  function enableSoundAndPlay() {
    setIsSoundOn(true);
    speak("normal");
  }

  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-stretch">
      <div className="min-w-0 lg:flex-[2]">
        <IndonesiaMap
          selectedCode={selectedLanguage?.code ?? null}
          onSelect={select}
          toolbar={
            <button
              type="button"
              aria-pressed={isSoundOn}
              onClick={() => setIsSoundOn(!isSoundOn)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-primary bg-page px-4 text-sm font-bold text-primary transition-colors hover:bg-highlight aria-pressed:bg-primary aria-pressed:text-page"
            >
              {isSoundOn ? (
                <Volume2 className="size-5" />
              ) : (
                <VolumeX className="size-5" />
              )}
              {isSoundOn ? text.soundOn : text.soundOff}
            </button>
          }
        />
      </div>
      <GreetingPanel
        selection={selection}
        isSoundOn={isSoundOn}
        statusOf={playback.statusOf}
        isPlaying={playback.status === "playing"}
        onListen={speak}
        onEnableSound={enableSoundAndPlay}
      />
    </div>
  );
}
