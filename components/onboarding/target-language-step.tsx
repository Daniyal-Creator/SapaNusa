"use client";

import { ZoomIn } from "lucide-react";
import { useState } from "react";
import { ListenButton } from "@/components/lesson/listen-button";
import {
  IndonesiaMap,
  type MapSelection,
} from "@/components/map/indonesia-map";
import { Button } from "@/components/ui/button";
import { Ribbon } from "@/components/ui/ribbon";
import { useSpeechPlayback } from "@/hooks/use-speech-playback";
import type { SpeechRate } from "@/lib/adapters/speech";
import type { LanguageCode } from "@/lib/languages";
import {
  FULL_MODE_LANGUAGES,
  type FullModeLanguage,
  type RegionalLanguage,
} from "@/lib/map/regional-languages";
import type { MascotEvent } from "@/lib/onboarding-mascot";
import { UI_TEXT } from "@/lib/ui-text";
import { StepHeading } from "./step-heading";

const text = UI_TEXT.onboarding.target;

export type SaveStatus = "idle" | "saving" | "failed";

type TargetLanguageStepProps = {
  selectedCode: LanguageCode | null;
  /** Bahasa dari peta landing; bisa saja belum punya Materi Lengkap. */
  requestedLanguage: RegionalLanguage | null;
  saveStatus: SaveStatus;
  onSelect: (code: LanguageCode) => void;
  onConfirm: () => void;
  onMascotEvent: (event: MascotEvent) => void;
};

export function TargetLanguageStep({
  selectedCode,
  requestedLanguage,
  saveStatus,
  onSelect,
  onConfirm,
  onMascotEvent,
}: TargetLanguageStepProps) {
  const playback = useSpeechPlayback();
  const selected = FULL_MODE_LANGUAGES.find(
    ({ code }) => code === selectedCode,
  );
  // Bahasa yang dibawa dari landing langsung diperbesar di peta.
  const [zoomedProvinceId, setZoomedProvinceId] = useState<string | null>(
    selected?.provinceIds[0] ?? null,
  );
  const [soonNotice, setSoonNotice] = useState<string | null>(
    requestedLanguage?.mode === "vocab"
      ? text.vocabOnly(requestedLanguage.name)
      : null,
  );

  function listen(language: FullModeLanguage, rate: SpeechRate) {
    playback.play({
      text: language.greeting,
      languageCode: language.code,
      rate,
    });
  }

  function selectFromMap(selection: MapSelection) {
    if (selection.kind === "soon") {
      setSoonNotice(text.soonProvince(selection.provinceName));
      onMascotEvent({ kind: "region-unavailable" });
      return;
    }
    const { language } = selection;
    if (language.mode !== "full") {
      setSoonNotice(text.vocabOnly(language.name));
      onMascotEvent({ kind: "region-unavailable" });
      return;
    }
    setSoonNotice(null);
    onSelect(language.code);
    onMascotEvent({
      kind: "region-greeted",
      greeting: language.greeting,
      meaning: language.meaning,
      languageCode: language.code,
    });
    setZoomedProvinceId(
      selection.provinceId ?? language.provinceIds[0] ?? null,
    );
    listen(language, "normal");
  }

  return (
    <div className="flex flex-col gap-5">
      <StepHeading title={text.title} intro={text.intro} />
      <p className="flex items-start gap-2 rounded-2xl bg-highlight px-4 py-3 text-sm font-semibold text-heading">
        <ZoomIn aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        {text.zoomHint}
      </p>
      {soonNotice && (
        <p
          role="status"
          className="rounded-2xl border-[1.5px] border-border-deco bg-surface px-4 py-3 text-sm font-semibold text-heading"
        >
          {soonNotice}
        </p>
      )}
      {/* Peta memakai lebar penuh agar wilayah kecil di Jawa mudah diketuk di ponsel. */}
      <div className="flex flex-col gap-5">
        <IndonesiaMap
          view="java"
          enableZoom
          languages={FULL_MODE_LANGUAGES}
          selectedCode={selectedCode}
          selectedProvinceId={zoomedProvinceId}
          isZoomed={zoomedProvinceId !== null}
          onSelect={selectFromMap}
          onResetZoom={() => setZoomedProvinceId(null)}
        />
        <div
          aria-live="polite"
          className="mx-auto flex w-full max-w-xl flex-col gap-3"
        >
          {selected ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Ribbon size="large">{selected.name}</Ribbon>
                <span className="text-sm font-bold text-muted">
                  {selected.area}
                </span>
              </div>
              <div className="rounded-2xl border-[1.5px] border-border-deco bg-surface px-4 py-3">
                <p lang={selected.code} className="leading-snug font-bold">
                  “{selected.greeting}”
                </p>
                <p className="mt-1 text-sm text-muted">{selected.meaning}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <ListenButton
                  label={text.listen}
                  status={playback.statusOf("normal")}
                  onListen={() => listen(selected, "normal")}
                />
                <ListenButton
                  label={text.listenSlow}
                  status={playback.statusOf("slow")}
                  onListen={() => listen(selected, "slow")}
                />
              </div>
              {saveStatus === "failed" && (
                <p role="alert" className="text-sm font-bold text-danger">
                  {text.failed}
                </p>
              )}
              <Button onClick={onConfirm} disabled={saveStatus === "saving"}>
                {saveStatus === "saving"
                  ? text.saving
                  : text.choose(selected.name)}
              </Button>
            </>
          ) : (
            <p className="rounded-2xl bg-surface px-4 py-3 font-semibold text-muted">
              {text.emptyHint}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
