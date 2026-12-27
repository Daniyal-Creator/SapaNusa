"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { addTargetLanguageFromMap } from "@/app/(app)/profil/actions";
import { ListenButton } from "@/components/lesson/listen-button";
import { IndonesiaMap } from "@/components/map/indonesia-map";
import { Nusa } from "@/components/nusa/nusa";
import { ComingSoonDialog } from "@/components/onboarding/coming-soon-dialog";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Ribbon } from "@/components/ui/ribbon";
import { useSpeechPlayback } from "@/hooks/use-speech-playback";
import { LEARN_PATH } from "@/lib/auth-paths";
import type { LanguageCode } from "@/lib/languages";
import {
  FULL_MODE_LANGUAGES,
  type FullModeLanguage,
} from "@/lib/map/regional-languages";
import { buildLanguageHref } from "@/lib/target-language";
import {
  classifyTargetPick,
  findLearnableLanguage,
  getPickedLanguageCode,
  pickLanguage,
  toTargetPick,
  type TargetPick,
} from "@/lib/target-pick";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.profile.addLanguageDialog;
const comingSoonText = UI_TEXT.onboarding.target.comingSoon;

type AddLanguageButtonProps = {
  ownedCodes: LanguageCode[];
  className: string;
  children: ReactNode;
  /** Nama untuk pembaca layar bila isi tombol hanya ikon. */
  accessibleName?: string;
  /** Halaman yang dibuka dengan bahasa baru setelah ditambahkan; dari Main tetap di Main. */
  afterAddPath?: string;
};

/** Tombol yang membuka peta untuk menambah Bahasa Target. Isi dialog dipasang ulang setiap dibuka agar selalu mulai dari peta. */
export function AddLanguageButton({
  ownedCodes,
  className,
  children,
  accessibleName,
  afterAddPath = LEARN_PATH,
}: AddLanguageButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label={accessibleName}
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className={className}
      >
        {children}
      </button>
      {/* Dialog selalu terpasang dan hanya open-nya yang berubah, seperti dialog lain, agar efek showModal tidak bentrok saat dipasang. */}
      <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title={text.title}
        variant="map"
      >
        {isOpen && (
          <AddLanguageFlow
            ownedCodes={ownedCodes}
            afterAddPath={afterAddPath}
            onCancel={() => setIsOpen(false)}
          />
        )}
      </Dialog>
    </>
  );
}

type AddLanguageFlowProps = {
  ownedCodes: LanguageCode[];
  afterAddPath: string;
  onCancel: () => void;
};

function describePick(pick: TargetPick) {
  return pick.kind === "language"
    ? {
        name: pick.language.name,
        button: text.choose(pick.language.name),
        comingSoonLabel: comingSoonText.languageLabel(pick.language.name),
      }
    : {
        name: pick.provinceName,
        button: text.chooseProvince(pick.provinceName),
        comingSoonLabel: comingSoonText.provinceLabel(pick.provinceName),
      };
}

// Tidak ada yang tersimpan sebelum Mulai belajar ditekan, jadi Batal dan Kembali aman di setiap langkah.
function AddLanguageFlow({
  ownedCodes,
  afterAddPath,
  onCancel,
}: AddLanguageFlowProps) {
  const [pick, setPick] = useState<TargetPick | null>(null);
  const [zoomedProvinceId, setZoomedProvinceId] = useState<string | null>(null);
  const [languageToConfirm, setLanguageToConfirm] =
    useState<FullModeLanguage | null>(null);
  const [comingSoonLabel, setComingSoonLabel] = useState<string | null>(null);
  const addableLanguages = FULL_MODE_LANGUAGES.filter(
    ({ code }) => !ownedCodes.includes(code),
  );

  function choose(nextPick: TargetPick) {
    setPick(nextPick);
    setZoomedProvinceId(nextPick.provinceId);
  }

  function continueWith(currentPick: TargetPick) {
    const language = findLearnableLanguage(currentPick);
    if (classifyTargetPick(currentPick, ownedCodes) === "addable" && language) {
      setLanguageToConfirm(language);
      return;
    }
    setComingSoonLabel(describePick(currentPick).comingSoonLabel);
  }

  function confirmAlternative(language: FullModeLanguage) {
    setComingSoonLabel(null);
    setPick(pickLanguage(language));
    setLanguageToConfirm(language);
  }

  return (
    <>
      {languageToConfirm ? (
        <div className="mx-auto w-full max-w-xl">
          <ConfirmStep
            afterAddPath={afterAddPath}
            language={languageToConfirm}
            onBack={() => setLanguageToConfirm(null)}
          />
        </div>
      ) : (
        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start lg:gap-5">
          <div className="min-w-0">
            <IndonesiaMap
              isCompact
              enableZoom
              selectedCode={getPickedLanguageCode(pick)}
              selectedProvinceId={zoomedProvinceId}
              isZoomed={zoomedProvinceId !== null}
              onSelect={(selection) => choose(toTargetPick(selection))}
              onResetZoom={() => setZoomedProvinceId(null)}
            />
          </div>
          {/* Di ponsel isinya mengalir di atas dan di bawah peta; di layar lebar menjadi satu kolom di samping peta. */}
          <div className="contents lg:flex lg:flex-col lg:gap-4">
            <p className="-order-1 text-sm font-semibold text-muted lg:order-none">
              {text.intro}
            </p>
            <div aria-live="polite" className="flex flex-col gap-3">
              {pick ? (
                <PickActions
                  pick={pick}
                  ownedCodes={ownedCodes}
                  onContinue={() => continueWith(pick)}
                />
              ) : (
                <p className="rounded-2xl bg-surface px-4 py-3 text-sm font-semibold text-muted">
                  {text.emptyHint}
                </p>
              )}
              <Button variant="secondary" onClick={onCancel}>
                {text.cancel}
              </Button>
            </div>
          </div>
        </div>
      )}
      <ComingSoonDialog
        pickLabel={comingSoonLabel}
        alternatives={addableLanguages}
        onPickAlternative={confirmAlternative}
        onClose={() => setComingSoonLabel(null)}
      />
    </>
  );
}

type PickActionsProps = {
  pick: TargetPick;
  ownedCodes: LanguageCode[];
  onContinue: () => void;
};

function PickActions({ pick, ownedCodes, onContinue }: PickActionsProps) {
  const status = classifyTargetPick(pick, ownedCodes);
  const description = describePick(pick);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Ribbon size="large">{description.name}</Ribbon>
        {status === "alreadyLearning" && (
          <span className="rounded-full bg-success-tint px-3 py-1 text-xs font-bold text-success">
            {text.alreadyLearning}
          </span>
        )}
      </div>
      <Button onClick={onContinue} disabled={status === "alreadyLearning"}>
        {status === "alreadyLearning"
          ? text.alreadyLearning
          : description.button}
      </Button>
    </>
  );
}

type ConfirmStepProps = {
  language: FullModeLanguage;
  afterAddPath: string;
  onBack: () => void;
};

function ConfirmStep({ language, afterAddPath, onBack }: ConfirmStepProps) {
  const router = useRouter();
  const playback = useSpeechPlayback();
  const [isSaving, startSaving] = useTransition();
  const [hasFailed, setHasFailed] = useState(false);

  function start() {
    setHasFailed(false);
    startSaving(async () => {
      const isAdded = await addTargetLanguageFromMap(language.code).then(
        (result) => result.ok,
        // Jaringan putus juga ditampilkan sebagai gagal agar Akun bisa mencoba lagi.
        () => false,
      );
      if (!isAdded) {
        setHasFailed(true);
        return;
      }
      router.push(buildLanguageHref(afterAddPath, language.code));
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end gap-3">
        <Nusa
          outfit={language.code}
          mood="talk"
          isInteractive={false}
          className="w-24 shrink-0"
        />
        <div className="flex-1 rounded-2xl border-[1.5px] border-border-deco bg-surface px-4 py-3">
          <p lang={language.code} className="leading-snug font-bold">
            “{language.greeting}”
          </p>
          <p className="mt-1 text-sm text-muted">{language.meaning}</p>
        </div>
      </div>
      <ListenButton
        status={playback.statusOf("normal")}
        onListen={() =>
          playback.play({
            text: language.greeting,
            languageCode: language.code,
            rate: "normal",
          })
        }
      />
      <div>
        <h3 className="text-xl">{text.confirmTitle(language.name)}</h3>
        <p className="mt-1 text-sm text-muted">
          {text.confirmBody(language.name)}
        </p>
      </div>
      {hasFailed && (
        <p role="alert" className="text-sm font-bold text-danger">
          {text.failed}
        </p>
      )}
      <div className="grid gap-2 sm:grid-cols-2">
        <Button variant="secondary" onClick={onBack} disabled={isSaving}>
          {text.back}
        </Button>
        <Button onClick={start} disabled={isSaving}>
          {isSaving ? text.saving : text.start}
        </Button>
      </div>
    </div>
  );
}
