import { ExpressiveNusa } from "@/components/nusa/expressive-nusa";
import { getTalkDurationMs } from "@/lib/nusa-face";
import type { NusaOutfit } from "@/lib/nusa-outfit";
import type { MascotReaction } from "@/lib/onboarding-mascot";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.onboarding.mascot;

// Tinggi Nusa dibatasi sekitar 560 px (lebar 400 px, atau 70% tinggi layar bila lebih pendek):
// lebih besar dari itu gambar sumbernya mulai kurang tajam.
const LARGE_NUSA_WIDTH_CLASS = "lg:w-[min(25rem,50dvh)]";

type OnboardingMascotProps = {
  /** Busana daerah asal yang dipilih pengguna. */
  outfit: NusaOutfit;
  reaction: MascotReaction;
  /** Berganti tiap reaksi baru supaya balon bicara muncul ulang dan Nusa bergerak lagi walau isinya sama. */
  reactionKey: string;
};

// Di HP dan tablet Nusa kecil di atas kartu dengan balon di sampingnya. Mulai layar lebar Nusa mengisi
// panel kiri setinggi layar yang tidak ikut di-scroll: berdiri di dasar panel dengan balon di atas kepala.
export function OnboardingMascot({
  outfit,
  reaction,
  reactionKey,
}: OnboardingMascotProps) {
  const { speech } = reaction;

  return (
    <aside
      aria-label={text.label}
      className="flex items-center gap-3 lg:sticky lg:top-0 lg:h-dvh lg:flex-col-reverse lg:gap-3 lg:border-r-2 lg:border-border-deco lg:px-10 lg:pt-10 lg:ornament-kawung"
    >
      <ExpressiveNusa
        outfit={outfit}
        pose={reaction.pose}
        cue={reaction.cue}
        reactionKey={reactionKey}
        talkDurationMs={getTalkDurationMs(speech.text)}
        followsFocus
        className={`w-24 shrink-0 ${LARGE_NUSA_WIDTH_CLASS}`}
      />
      <div
        aria-live="polite"
        className="min-w-0 flex-1 lg:w-full lg:max-w-sm lg:flex-none"
      >
        <div
          key={reactionKey}
          className="relative rounded-2xl border-[1.5px] border-border-deco bg-card px-4 py-3 motion-safe:animate-speech-pop"
        >
          <span
            aria-hidden="true"
            className="absolute top-1/2 -left-[7px] size-3 -translate-y-1/2 rotate-45 border-b-[1.5px] border-l-[1.5px] border-border-deco bg-card lg:top-auto lg:-bottom-[7px] lg:left-1/2 lg:-translate-x-1/2 lg:translate-y-0 lg:border-l-0 lg:border-r-[1.5px]"
          />
          <p lang={speech.languageCode} className="leading-snug font-bold">
            {speech.text}
          </p>
          {speech.translation && (
            <p className="mt-1 text-sm text-muted">{speech.translation}</p>
          )}
        </div>
      </div>
    </aside>
  );
}
