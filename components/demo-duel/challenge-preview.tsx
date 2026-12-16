import { OutfitStill } from "@/components/nusa/outfit-still";
import { Button } from "@/components/ui/button";
import type { DemoIsland } from "@/lib/game/demo-language-groups";
import type { RegionalLanguage } from "@/lib/map/regional-languages";
import type { NusaOutfit } from "@/lib/nusa-outfit";
import { UI_TEXT } from "@/lib/ui-text";
import { ISLAND_TONES } from "./island-tones";
import { MysteryAvatar } from "./demo-scoreboard";

const text = UI_TEXT.demoDuel;

export type ChallengeChoice = {
  language: RegionalLanguage;
  island: DemoIsland;
  outfit: NusaOutfit;
};

type ChallengePreviewProps = {
  choice: ChallengeChoice | null;
  onStart: () => void;
};

// Panel "arena" di layar lebar: memperlihatkan lawan, sapaan khas, dan tombol mulai.
export function ChallengePreview({ choice, onStart }: ChallengePreviewProps) {
  return (
    <aside className="card sticky top-4 flex flex-col gap-4 p-5">
      <p className="text-center font-heading text-sm font-extrabold tracking-widest text-muted uppercase">
        {text.preview.heading}
      </p>
      {choice ? (
        <ChosenArena choice={choice} />
      ) : (
        <div className="flex flex-col gap-1.5 text-center">
          <p className="font-heading text-2xl font-extrabold">
            {text.preview.emptyTitle}
          </p>
          <p className="text-sm text-muted">{text.preview.emptyBody}</p>
        </div>
      )}
      <StartButton choice={choice} onStart={onStart} />
    </aside>
  );
}

function ChosenArena({ choice }: { choice: ChallengeChoice }) {
  const { language, island, outfit } = choice;
  const tone = ISLAND_TONES[island];

  return (
    <>
      <div
        className={`relative flex items-end justify-between rounded-2xl px-4 pt-3 ${tone.soft}`}
      >
        <MysteryAvatar />
        <span className="mb-6 rotate-[-8deg] rounded-xl border-2 border-heading bg-danger px-2.5 py-0.5 font-heading text-xl font-extrabold text-page shadow-button">
          {text.preview.versus}
        </span>
        <OutfitStill outfit={outfit} sizes="112px" className="w-24" />
      </div>
      <div className="flex flex-col items-start gap-1.5">
        <span
          className={`rounded-full px-3 py-0.5 text-xs font-extrabold ${tone.solid}`}
        >
          {text.islands[island]}
        </span>
        <p className="font-heading text-3xl leading-none font-extrabold">
          {language.name}
        </p>
        <p className="text-xs text-muted">{language.area}</p>
      </div>
      <div className="rounded-2xl border-2 border-dashed border-border-deco bg-surface px-3.5 py-2.5">
        <p className="text-xs font-bold text-muted">
          {text.preview.greetingLabel}
        </p>
        <p lang={language.code} className="font-bold leading-snug">
          “{language.greeting}”
        </p>
        <p className="mt-0.5 text-sm text-muted">{language.meaning}</p>
      </div>
    </>
  );
}

export function StartButton({
  choice,
  onStart,
  className = "",
}: ChallengePreviewProps & { className?: string }) {
  return (
    <Button disabled={!choice} onClick={onStart} className={className}>
      {choice ? text.start(choice.language.name) : text.pickFirst}
    </Button>
  );
}
