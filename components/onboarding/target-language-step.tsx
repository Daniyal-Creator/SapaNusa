"use client";

import { MapPin, ZoomIn } from "lucide-react";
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
import {
  FULL_MODE_LANGUAGES,
  type FullModeLanguage,
  type RegionalLanguage,
} from "@/lib/map/regional-languages";
import type { MascotEvent } from "@/lib/onboarding-mascot";
import {
  findLearnableLanguage,
  getPickedLanguageCode,
  pickLanguage,
  type TargetPick,
} from "@/lib/target-pick";
import { UI_TEXT } from "@/lib/ui-text";
import { ComingSoonDialog } from "./coming-soon-dialog";
import { StepHeading } from "./step-heading";

const text = UI_TEXT.onboarding.target;

export type SaveStatus = "idle" | "saving" | "failed";

type TargetLanguageStepProps = {
  pick: TargetPick | null;
  /** Bahasa di peta yang paling dekat dengan asal daerah pengguna. */
  originLanguage: RegionalLanguage | null;
  /** "Bandung, Jawa Barat"; null bila asal daerah belum diisi. */
  originPlace: string | null;
  saveStatus: SaveStatus;
  onPick: (pick: TargetPick) => void;
  onConfirm: (language: FullModeLanguage) => void;
  onMascotEvent: (event: MascotEvent) => void;
};

function toTargetPick(selection: MapSelection): TargetPick {
  return selection.kind === "language"
    ? pickLanguage(selection.language, selection.provinceId)
    : {
        kind: "province",
        provinceName: selection.provinceName,
        provinceId: selection.provinceId ?? null,
      };
}

function describeChoice(pick: TargetPick) {
  return pick.kind === "language"
    ? {
        button: text.choose(pick.language.name),
        popup: text.comingSoon.languageLabel(pick.language.name),
      }
    : {
        button: text.chooseProvince(pick.provinceName),
        popup: text.comingSoon.provinceLabel(pick.provinceName),
      };
}

// Semua provinsi bisa dipilih. Bahasa yang belum punya Materi Lengkap baru diberi tahu lewat popup
// saat pengguna menekan tombol pilih, supaya mereka tetap bebas menjelajah peta.
export function TargetLanguageStep({
  pick,
  originLanguage,
  originPlace,
  saveStatus,
  onPick,
  onConfirm,
  onMascotEvent,
}: TargetLanguageStepProps) {
  const playback = useSpeechPlayback();
  const learnable = findLearnableLanguage(pick);
  // Bahasa yang dibawa dari landing langsung diperbesar di peta.
  const [zoomedProvinceId, setZoomedProvinceId] = useState<string | null>(
    pick?.provinceId ?? null,
  );
  const [comingSoonLabel, setComingSoonLabel] = useState<string | null>(null);

  function listen(language: FullModeLanguage, rate: SpeechRate) {
    playback.play({
      text: language.greeting,
      languageCode: language.code,
      rate,
    });
  }

  function choose(nextPick: TargetPick) {
    onPick(nextPick);
    setZoomedProvinceId(nextPick.provinceId);
    if (nextPick.kind === "province") {
      onMascotEvent({ kind: "region-unavailable" });
      return;
    }
    const { language } = nextPick;
    onMascotEvent({
      kind: "region-greeted",
      greeting: language.greeting,
      meaning: language.meaning,
      languageCode: language.code,
    });
    if (language.mode === "full") listen(language, "normal");
  }

  function confirm(currentPick: TargetPick) {
    const language = findLearnableLanguage(currentPick);
    if (language) {
      onConfirm(language);
      return;
    }
    setComingSoonLabel(describeChoice(currentPick).popup);
    onMascotEvent({ kind: "region-unavailable" });
  }

  function chooseAlternative(language: FullModeLanguage) {
    setComingSoonLabel(null);
    onPick(pickLanguage(language));
    setZoomedProvinceId(language.provinceIds[0] ?? null);
    onConfirm(language);
  }

  return (
    <div className="flex flex-col gap-5">
      <StepHeading title={text.title} intro={text.intro} />
      <OriginHint
        originLanguage={originLanguage}
        originPlace={originPlace}
        onShow={(language) => choose(pickLanguage(language))}
      />
      <p className="flex items-start gap-2 rounded-2xl bg-highlight px-4 py-3 text-sm font-semibold text-heading">
        <ZoomIn aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        {text.zoomHint}
      </p>
      {/* Peta memakai lebar penuh agar provinsi kecil tetap mudah diketuk di ponsel. */}
      <div className="flex flex-col gap-5">
        <IndonesiaMap
          enableZoom
          selectedCode={getPickedLanguageCode(pick)}
          selectedProvinceId={zoomedProvinceId}
          isZoomed={zoomedProvinceId !== null}
          onSelect={(selection) => choose(toTargetPick(selection))}
          onResetZoom={() => setZoomedProvinceId(null)}
        />
        <div
          aria-live="polite"
          className="mx-auto flex w-full max-w-xl flex-col gap-3"
        >
          {pick ? (
            <>
              <PickSummary pick={pick} />
              {learnable && (
                <div className="flex flex-wrap gap-2">
                  <ListenButton
                    label={text.listen}
                    status={playback.statusOf("normal")}
                    onListen={() => listen(learnable, "normal")}
                  />
                  <ListenButton
                    label={text.listenSlow}
                    status={playback.statusOf("slow")}
                    onListen={() => listen(learnable, "slow")}
                  />
                </div>
              )}
              {saveStatus === "failed" && (
                <p role="alert" className="text-sm font-bold text-danger">
                  {text.failed}
                </p>
              )}
              <Button
                onClick={() => confirm(pick)}
                disabled={saveStatus === "saving"}
              >
                {saveStatus === "saving"
                  ? text.saving
                  : describeChoice(pick).button}
              </Button>
            </>
          ) : (
            <p className="rounded-2xl bg-surface px-4 py-3 font-semibold text-muted">
              {text.emptyHint}
            </p>
          )}
        </div>
      </div>
      <ComingSoonDialog
        pickLabel={comingSoonLabel}
        alternatives={FULL_MODE_LANGUAGES}
        onPickAlternative={chooseAlternative}
        onClose={() => setComingSoonLabel(null)}
      />
    </div>
  );
}

type OriginHintProps = {
  originLanguage: RegionalLanguage | null;
  originPlace: string | null;
  onShow: (language: RegionalLanguage) => void;
};

// Menyambungkan langkah asal daerah dengan peta: pengguna langsung ditawari bahasa daerahnya sendiri.
function OriginHint({ originLanguage, originPlace, onShow }: OriginHintProps) {
  if (!originPlace) return null;
  return (
    <div className="flex flex-col gap-3 rounded-2xl border-[1.5px] border-teal/40 bg-teal/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-start gap-2 text-sm font-semibold text-heading">
        <MapPin
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-teal"
        />
        <span>
          {text.fromOrigin(originPlace)}{" "}
          {originLanguage
            ? text.originLanguage(originLanguage.name)
            : text.originExplore}
        </span>
      </p>
      {originLanguage && (
        <Button
          variant="teal"
          className="min-h-11 shrink-0 px-5 text-sm"
          onClick={() => onShow(originLanguage)}
        >
          {text.showOrigin(originLanguage.name)}
        </Button>
      )}
    </div>
  );
}

function PickSummary({ pick }: { pick: TargetPick }) {
  if (pick.kind === "province") {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Ribbon size="large">{pick.provinceName}</Ribbon>
          <AvailabilityBadge isReady={false} />
        </div>
        <p className="rounded-2xl border-[1.5px] border-border-deco bg-surface px-4 py-3 text-sm font-semibold">
          {text.provinceSoon}
        </p>
      </div>
    );
  }

  const { language } = pick;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Ribbon size="large">{language.name}</Ribbon>
        <AvailabilityBadge isReady={language.mode === "full"} />
      </div>
      <p className="text-sm font-bold text-muted">{language.area}</p>
      <div className="rounded-2xl border-[1.5px] border-border-deco bg-surface px-4 py-3">
        <p lang={language.code} className="leading-snug font-bold">
          “{language.greeting}”
        </p>
        <p className="mt-1 text-sm text-muted">{language.meaning}</p>
      </div>
    </div>
  );
}

function AvailabilityBadge({ isReady }: { isReady: boolean }) {
  return isReady ? (
    <span className="rounded-full bg-success-tint px-3 py-1 text-xs font-bold text-success">
      {text.readyBadge}
    </span>
  ) : (
    <span className="rounded-full bg-cta/10 px-3 py-1 text-xs font-bold text-cta-dark">
      {text.soonBadge}
    </span>
  );
}
