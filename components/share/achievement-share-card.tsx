import type { Ref } from "react";
import { Nusa } from "@/components/nusa/nusa";
import { MegaMendung } from "@/components/ui/ornaments";
import { HaloRays } from "@/components/ui/svg-motifs";
import { getAchievementCopy } from "@/lib/achievement/achievement-copy";
import type { Achievement } from "@/lib/achievement/achievements";
import {
  SHARE_CARD_SIZES,
  type ShareCardFormat,
} from "@/lib/achievement/share-card";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { AchievementEmblem } from "./achievement-emblem";
import { ShareCardBackdrop } from "./share-card-backdrop";

const text = UI_TEXT.achievement;

type CardLayout = {
  padding: string;
  wordmark: string;
  languageChip: string;
  spotlight: string;
  emblem: string;
  nusa: string;
  eyebrow: string;
  title: string;
  byline: string;
  footer: string;
};

// Kartu digambar di ukuran piksel aslinya agar PNG hasil unduhan tajam; pratinjau memperkecilnya dengan transform.
// Margin negatif pada Nusa membuatnya berdiri di bawah sinar lambang, sehingga lambang tetap jadi pusat perhatian.
const CARD_LAYOUTS: Record<ShareCardFormat, CardLayout> = {
  story: {
    padding: "px-[96px] pt-[88px] pb-[200px]",
    wordmark: "text-[72px]",
    languageChip: "px-[36px] py-[14px] text-[36px]",
    spotlight: "size-[620px]",
    emblem: "w-[420px]",
    nusa: "-mt-[120px] w-[440px]",
    eyebrow: "mt-[20px] px-[52px] py-[16px] text-[44px]",
    title: "mt-[20px] text-[112px]",
    byline: "mt-[20px] text-[48px]",
    footer: "text-[38px]",
  },
  square: {
    padding: "px-[80px] pt-[48px] pb-[110px]",
    wordmark: "text-[52px]",
    languageChip: "px-[28px] py-[10px] text-[28px]",
    spotlight: "size-[340px]",
    emblem: "w-[240px]",
    nusa: "-mt-[88px] w-[245px]",
    eyebrow: "mt-[6px] px-[40px] py-[10px] text-[30px]",
    title: "mt-[10px] text-[74px]",
    byline: "mt-[6px] text-[32px]",
    footer: "text-[28px]",
  },
};

type AchievementShareCardProps = {
  achievement: Achievement;
  learnerName: string;
  languageCode: LanguageCode;
  format: ShareCardFormat;
  ref?: Ref<HTMLDivElement>;
};

export function AchievementShareCard({
  achievement,
  learnerName,
  languageCode,
  format,
  ref,
}: AchievementShareCardProps) {
  const layout = CARD_LAYOUTS[format];
  const languageName = LANGUAGE_NAMES[languageCode];
  const copy = getAchievementCopy(achievement, languageName);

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
          {text.languageChip(languageName)}
        </p>
      </header>

      <div className="relative flex flex-1 flex-col items-center justify-center">
        <AchievementStage
          achievement={achievement}
          languageCode={languageCode}
          layout={layout}
        />
        <p
          className={`rounded-full bg-gold font-heading font-extrabold tracking-wider text-heading uppercase ${layout.eyebrow}`}
        >
          {copy.eyebrow}
        </p>
        <h1
          className={`leading-none text-balance text-gold-light ${layout.title}`}
        >
          {copy.cardTitle}
        </h1>
        <p className={`font-bold ${layout.byline}`}>
          {text.cardByline(learnerName)}
        </p>
      </div>

      <p className={`relative font-bold text-surface ${layout.footer}`}>
        {text.cardFooter}
      </p>
    </div>
  );
}

type AchievementStageProps = {
  achievement: Achievement;
  languageCode: LanguageCode;
  layout: CardLayout;
};

/** Lambang pencapaian dibuat besar di tengah sinar halo, dengan Nusa berdiri tepat di bawahnya. */
function AchievementStage({
  achievement,
  languageCode,
  layout,
}: AchievementStageProps) {
  return (
    <div className="relative flex flex-col items-center">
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
        <AchievementEmblem
          achievement={achievement}
          className={`relative z-10 drop-shadow-2xl ${layout.emblem}`}
        />
      </div>
      <Nusa
        outfit={languageCode}
        mood="happy"
        isInteractive={false}
        className={`relative z-20 ${layout.nusa}`}
      />
    </div>
  );
}
