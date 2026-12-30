import { Lock, Target, Users } from "lucide-react";
import type { RoleplayCard } from "@/lib/db/roleplay-cards";
import type { PickStage } from "@/lib/game/roleplay-card-choice";
import type { NusaOutfit } from "@/lib/nusa-outfit";
import { UI_TEXT } from "@/lib/ui-text";
import { NusaHeadStamp } from "./nusa-head-stamp";

const text = UI_TEXT.matchmaking.cards;

/** Keadaan kartu setelah kedua pemain mengunci: disorot saat undian, menang, atau tersisih. */
export type CardRevealState = "none" | "highlighted" | "winner" | "dimmed";

type RoleCardOptionProps = {
  card: RoleplayCard;
  number: number;
  isSelected: boolean;
  isSelfLocked: boolean;
  /** Tahap partner bila ia sedang melirik atau mengunci kartu ini; null bila ia di kartu lain. */
  partnerStage: PickStage | null;
  partnerName: string;
  selfOutfit: NusaOutfit;
  partnerOutfit: NusaOutfit;
  isDisabled: boolean;
  revealState: CardRevealState;
  onSelect: () => void;
};

// Kartu muncul bergiliran dari kiri ke kanan, seperti dibagikan di atas meja.
const CARD_ENTRY_STAGGER_MS = 90;

const REVEAL_CLASSES: Record<CardRevealState, string> = {
  none: "",
  highlighted:
    "-translate-y-2 ring-4 ring-gold shadow-[0_8px_0_var(--color-heading)]",
  winner:
    "-translate-y-3 scale-[1.03] ring-4 ring-gold shadow-[0_10px_0_var(--color-heading)]",
  dimmed: "translate-y-2 scale-95 opacity-45 saturate-50",
};

// Warna bingkai menandai siapa yang sedang memilih kartu ini: cokelat untukmu, hijau toska untuk partner.
function getFrameClass(isSelected: boolean, hasPartner: boolean): string {
  if (isSelected && hasPartner) return "border-gold bg-gold-light";
  if (isSelected) return "border-primary-active bg-highlight";
  if (hasPartner) return "border-teal bg-surface";
  return "border-card bg-card/95";
}

/** Satu Kartu Roleplay di meja pilihan, lengkap dengan penanda pemain yang sedang memilihnya. */
export function RoleCardOption({
  card,
  number,
  isSelected,
  isSelfLocked,
  partnerStage,
  partnerName,
  selfOutfit,
  partnerOutfit,
  isDisabled,
  revealState,
  onSelect,
}: RoleCardOptionProps) {
  const hasPartner = partnerStage !== null;
  const isPartnerLocked = partnerStage === "locked";

  return (
    <label
      className={`group relative flex min-w-0 cursor-pointer flex-col rounded-3xl border-4 text-heading shadow-[0_6px_0_var(--color-heading)] transition duration-300 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold has-disabled:cursor-default motion-safe:animate-rise ${isDisabled ? "" : "hover:-translate-y-1"} ${getFrameClass(isSelected, hasPartner)} ${REVEAL_CLASSES[revealState]}`}
      style={{ animationDelay: `${number * CARD_ENTRY_STAGGER_MS}ms` }}
    >
      <input
        type="radio"
        name="roleplay-card"
        value={card.id}
        checked={isSelected}
        disabled={isDisabled}
        onChange={onSelect}
        className="sr-only"
      />
      <div className="relative flex h-14 items-center justify-between gap-2 overflow-hidden rounded-t-[1.25rem] bg-primary px-3.5 lg:h-16">
        <span
          aria-hidden="true"
          className="ornament-kawung absolute inset-0 opacity-20"
        />
        <span className="relative rounded-full bg-page px-2.5 py-0.5 text-xs font-extrabold tracking-wider text-primary uppercase">
          {text.cardNumber(number)}
        </span>
        <span className="relative flex min-w-0 items-center gap-1">
          {hasPartner && (
            <span
              title={
                isPartnerLocked
                  ? text.lockedBy(partnerName)
                  : text.lookingBy(partnerName)
              }
              className={`flex max-w-28 min-w-0 items-center gap-1 rounded-full border-2 border-page bg-teal px-2 py-0.5 text-xs font-extrabold text-page motion-safe:animate-speech-pop ${isPartnerLocked ? "" : "motion-safe:animate-pulse"}`}
            >
              {isPartnerLocked && (
                <Lock aria-hidden="true" className="size-3 shrink-0" />
              )}
              <span className="truncate">{partnerName}</span>
              <span className="sr-only">
                {isPartnerLocked
                  ? text.lockedBy(partnerName)
                  : text.lookingBy(partnerName)}
              </span>
            </span>
          )}
          {isSelected && (
            <span className="flex shrink-0 items-center gap-1 rounded-full border-2 border-page bg-gold px-2 py-0.5 text-xs font-extrabold text-heading motion-safe:animate-speech-pop">
              {isSelfLocked && <Lock aria-hidden="true" className="size-3" />}
              {text.you}
            </span>
          )}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3.5 max-lg:pr-28 lg:p-4">
        <b className="font-heading text-lg leading-tight lg:text-xl">
          {card.title}
        </b>
        <span className="text-sm text-muted">{card.situation}</span>
        <span className="mt-auto flex flex-wrap gap-1.5 pt-1 text-xs font-bold">
          <span className="flex items-center gap-1 rounded-full bg-page/80 px-2 py-1">
            <Users aria-hidden="true" className="size-3.5 shrink-0" />
            {text.roles(card.roleA, card.roleB)}
          </span>
          <span className="flex items-center gap-1 rounded-full bg-page/80 px-2 py-1">
            <Target aria-hidden="true" className="size-3.5 shrink-0" />
            {text.goalCount(card.goals.length)}
          </span>
        </span>
      </div>

      {/* Di layar sempit Nusa tidak berdiri di panggung, jadi pilihan ditandai cap kepala Nusa. */}
      <span className="pointer-events-none absolute right-2.5 bottom-3 flex -space-x-9 lg:hidden">
        {hasPartner && (
          <NusaHeadStamp
            outfit={partnerOutfit}
            tone="partner"
            isPressed={isPartnerLocked}
          />
        )}
        {isSelected && (
          <NusaHeadStamp
            outfit={selfOutfit}
            tone="self"
            isPressed={isSelfLocked}
          />
        )}
      </span>

      {isSelected && hasPartner && revealState === "none" && (
        <span className="absolute -top-4 left-1/2 z-10 -translate-x-1/2 rotate-[-4deg] rounded-full border-2 border-page bg-cta px-3 py-0.5 text-xs font-extrabold tracking-wider text-page uppercase shadow-[0_3px_0_var(--color-heading)] motion-safe:animate-speech-pop">
          {text.together}
        </span>
      )}
    </label>
  );
}
