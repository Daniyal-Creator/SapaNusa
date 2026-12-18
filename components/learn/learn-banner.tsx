import { CircleCheck } from "lucide-react";
import { KawungPatch } from "@/components/landing/nusantara-ornaments";
import { MegaMendung } from "@/components/ui/ornaments";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import type { PathUnit } from "@/lib/learning-path";
import { REGIONAL_CULTURES, type RegionalMotif } from "@/lib/regional-culture";
import { UI_TEXT } from "@/lib/ui-text";
import { RegionalEmblem } from "./regional-emblem";

const text = UI_TEXT.learn;

const MOTIF_FADE_CLASS =
  "pointer-events-none absolute inset-y-0 right-0 w-44 opacity-40 [mask-image:linear-gradient(to_left,black_40%,transparent)]";

type LearnBannerProps = {
  languageCode: LanguageCode;
  /** Unit yang sedang tampil di kanvas; labelnya ikut berganti saat kanvas digeser. */
  unit: PathUnit | undefined;
};

/** Banner judul halaman Belajar dengan lambang dan motif kain daerah Bahasa Target. */
export function LearnBanner({ languageCode, unit }: LearnBannerProps) {
  const culture = REGIONAL_CULTURES[languageCode];

  return (
    <div className="flex items-center">
      <RegionalEmblem
        emblem={culture.emblem}
        className="relative z-10 size-16 shrink-0 drop-shadow-[0_3px_0_var(--color-card-shadow)] lg:size-20"
      />
      <div className="relative -ml-7 flex min-w-0 flex-col justify-center overflow-hidden rounded-2xl border-2 border-border-deco bg-card/95 py-2 pr-6 pl-10 shadow-card backdrop-blur-[2px] lg:-ml-9 lg:min-h-18 lg:pr-28 lg:pl-12">
        <RegionalMotifBand motif={culture.motif} />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-1 rounded-xl border border-dashed border-border-deco"
        />
        {unit && (
          <p className="relative flex flex-wrap items-center gap-x-2 text-xs font-bold text-muted lg:text-sm">
            {text.unitLabel(unit.order, unit.title)}
            {unit.status === "completed" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-success-tint px-2 py-0.5 text-xs text-success">
                <CircleCheck aria-hidden="true" className="size-3.5" />
                {text.unitCompleted}
              </span>
            )}
          </p>
        )}
        <h1 className="relative font-heading text-xl leading-tight font-extrabold text-heading lg:text-3xl">
          {text.title(LANGUAGE_NAMES[languageCode])}
        </h1>
      </div>
    </div>
  );
}

function RegionalMotifBand({ motif }: { motif: RegionalMotif }) {
  if (motif === "kawung") {
    return <KawungPatch className={`h-full ${MOTIF_FADE_CLASS}`} />;
  }
  return (
    <div aria-hidden="true" className={MOTIF_FADE_CLASS}>
      <MegaMendung className="absolute -top-3 -right-4 w-32" />
      <MegaMendung className="absolute -bottom-5 right-14 w-28" />
    </div>
  );
}
