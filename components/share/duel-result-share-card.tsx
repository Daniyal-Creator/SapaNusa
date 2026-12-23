import type { Ref } from "react";
import { Keris } from "@/components/duel/keris";
import { Nusa } from "@/components/nusa/nusa";
import type { NusaMood } from "@/components/nusa/rigs";
import { MegaMendung } from "@/components/ui/ornaments";
import { HaloRays } from "@/components/ui/svg-motifs";
import {
  SHARE_CARD_SIZES,
  type ShareCardFormat,
} from "@/lib/achievement/share-card";
import type { DuelOutcome } from "@/lib/game/duel";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { getDuelXpReward } from "@/lib/xp";
import { ShareCardBackdrop } from "./share-card-backdrop";

const text = UI_TEXT.duel.share;

// Ekspresi Nusa di kartu sama dengan suasana hasilnya, seperti maskot di arena.
const OUTCOME_MOODS: Record<DuelOutcome, NusaMood> = {
  win: "happy",
  lose: "sad",
  draw: "idle",
};

type CardLayout = {
  padding: string;
  wordmark: string;
  languageChip: string;
  spotlight: string;
  keris: string;
  eyebrowRow: string;
  nusa: string;
  eyebrow: string;
  title: string;
  matchup: string;
  xp: string;
  footer: string;
};

// Ukuran piksel asli agar PNG tajam; pratinjau di dialog memperkecilnya dengan transform.
const CARD_LAYOUTS: Record<ShareCardFormat, CardLayout> = {
  story: {
    padding: "px-[96px] pt-[88px] pb-[200px]",
    wordmark: "text-[72px]",
    languageChip: "px-[36px] py-[14px] text-[36px]",
    spotlight: "size-[640px]",
    keris: "w-[200px]",
    eyebrowRow: "mt-[24px] gap-[20px]",
    nusa: "w-[420px]",
    eyebrow: "px-[52px] py-[16px] text-[44px]",
    title: "mt-[24px] text-[120px]",
    matchup: "mt-[24px] text-[52px]",
    xp: "mt-[32px] px-[56px] py-[18px] text-[60px]",
    footer: "text-[38px]",
  },
  square: {
    padding: "px-[80px] pt-[48px] pb-[110px]",
    wordmark: "text-[52px]",
    languageChip: "px-[28px] py-[10px] text-[28px]",
    spotlight: "size-[360px]",
    keris: "w-[140px]",
    eyebrowRow: "mt-[8px] gap-[14px]",
    nusa: "w-[230px]",
    eyebrow: "px-[40px] py-[10px] text-[30px]",
    title: "mt-[10px] text-[76px]",
    matchup: "mt-[8px] text-[34px]",
    xp: "mt-[14px] px-[40px] py-[10px] text-[40px]",
    footer: "text-[28px]",
  },
};

type DuelResultShareCardProps = {
  outcome: DuelOutcome;
  languageCode: LanguageCode;
  playerName: string;
  opponentName: string;
  format: ShareCardFormat;
  ref?: Ref<HTMLDivElement>;
};

/** Kartu gambar hasil Adu Kosakata: Nusa dengan ekspresi sesuai hasil, label berapit keris, lawan, dan XP. */
export function DuelResultShareCard({
  outcome,
  languageCode,
  playerName,
  opponentName,
  format,
  ref,
}: DuelResultShareCardProps) {
  const layout = CARD_LAYOUTS[format];

  return (
    <div
      ref={ref}
      style={SHARE_CARD_SIZES[format]}
      className={`relative flex flex-col items-center overflow-hidden bg-primary text-center text-page ${layout.padding}`}
    >
      <ShareCardBackdrop />

      <header className="relative flex w-full items-center justify-between">
        <p
          className={`font-heading font-extrabold text-gold ${layout.wordmark}`}
        >
          {UI_TEXT.appName}
        </p>
        <p
          className={`rounded-full border-[3px] border-gold/60 bg-page/10 font-bold ${layout.languageChip}`}
        >
          {UI_TEXT.achievement.languageChip(LANGUAGE_NAMES[languageCode])}
        </p>
      </header>

      <div className="relative flex flex-1 flex-col items-center justify-center">
        <div
          className={`relative flex items-center justify-center ${layout.spotlight}`}
        >
          <span className="absolute inset-[4%] rounded-full bg-gold/15" />
          <span className="absolute inset-[16%] rounded-full bg-gold/25" />
          <svg viewBox="0 0 200 200" className="absolute inset-0 size-full">
            <HaloRays
              centerX={100}
              centerY={100}
              innerRadius={72}
              outerRadius={99}
              count={28}
              strokeWidth={3}
              className="stroke-gold/60"
            />
          </svg>
          <MegaMendung className="absolute top-[6%] -left-[14%] w-[34%] opacity-60" />
          <MegaMendung className="absolute top-[14%] -right-[12%] w-[28%] -scale-x-100 opacity-50" />
          <Nusa
            outfit={languageCode}
            mood={OUTCOME_MOODS[outcome]}
            isInteractive={false}
            className={`relative z-10 ${layout.nusa}`}
          />
        </div>
        {/* Dua keris mengapit label permainan, menunjuk ke luar seperti lambang Adu Kosakata di arena. */}
        <div className={`flex items-center ${layout.eyebrowRow}`}>
          <Keris className={`-scale-x-100 drop-shadow-lg ${layout.keris}`} />
          <p
            className={`rounded-full bg-gold font-heading font-extrabold tracking-wider text-heading uppercase ${layout.eyebrow}`}
          >
            {text.eyebrow}
          </p>
          <Keris className={`drop-shadow-lg ${layout.keris}`} />
        </div>
        <h1
          className={`leading-none text-balance text-gold-light ${layout.title}`}
        >
          {text.cardTitle[outcome]}
        </h1>
        <p className={`font-bold ${layout.matchup}`}>
          {text.matchup(playerName, opponentName)}
        </p>
        <p
          className={`rounded-full border-[4px] border-gold bg-page/10 font-heading font-extrabold text-gold ${layout.xp}`}
        >
          {UI_TEXT.xpReward(getDuelXpReward(outcome))}
        </p>
      </div>

      <p className={`relative font-bold text-surface ${layout.footer}`}>
        {UI_TEXT.achievement.cardFooter}
      </p>
    </div>
  );
}
