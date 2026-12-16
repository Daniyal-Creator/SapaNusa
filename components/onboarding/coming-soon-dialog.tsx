"use client";

import { MapIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import type { FullModeLanguage } from "@/lib/map/regional-languages";
import { UI_TEXT } from "@/lib/ui-text";
import { ComingSoonNusa } from "./coming-soon-nusa";

const text = UI_TEXT.onboarding.target.comingSoon;

type ComingSoonDialogProps = {
  /** "Bahasa Batak" atau "Bahasa dari Papua Tengah"; null berarti popup tertutup. */
  pickLabel: string | null;
  /** Bahasa yang sudah punya Materi Lengkap, ditawarkan sebagai gantinya. */
  alternatives: FullModeLanguage[];
  onPickAlternative: (language: FullModeLanguage) => void;
  onClose: () => void;
};

// Dialog bawaan browser sudah menutup dengan Esc, menahan fokus di dalam, dan menutup saat backdrop diklik.
export function ComingSoonDialog({
  pickLabel,
  alternatives,
  onPickAlternative,
  onClose,
}: ComingSoonDialogProps) {
  return (
    <Dialog open={pickLabel !== null} onClose={onClose} title={text.title}>
      {pickLabel && (
        <div className="flex flex-col gap-4">
          <ComingSoonNusa />
          <p className="relative rounded-2xl border-[1.5px] border-border-deco bg-surface px-4 py-3 text-center leading-snug font-bold motion-safe:animate-speech-pop">
            {text.body(pickLabel)}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {alternatives.map((language) => (
              <Button
                key={language.code}
                className="px-3 whitespace-nowrap"
                onClick={() => onPickAlternative(language)}
              >
                {text.pick(language.name)}
              </Button>
            ))}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full font-bold text-muted underline-offset-4 hover:text-heading hover:underline"
          >
            <MapIcon aria-hidden="true" className="size-4" />
            {text.backToMap}
          </button>
        </div>
      )}
    </Dialog>
  );
}
