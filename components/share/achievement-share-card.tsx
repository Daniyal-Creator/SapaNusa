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
import { ShareCardNameplate } from "./share-card-nameplate";
import { ShareCardScene } from "./share-card-scene";

const text = UI_TEXT.achievement;

// Judul yang panjang (nama unit) memakai huruf lebih kecil agar tidak mendorong medali dan Nusa.
const LONG_TITLE_LENGTH = 18;

type CardLayout = {
  header: string;
  wordmark: string;
  languageChip: string;
  heading: string;
  eyebrow: string;
  title: string;
  longTitle: string;
  spotlight: string;
  emblem: string;
  nusa: string;
  nameplate: string;
};

// Kartu digambar di ukuran piksel aslinya agar PNG hasil unduhan tajam; pratinjau memperkecilnya dengan transform.
// Story menumpuk medali di atas Nusa; persegi menjajarkan keduanya karena tingginya terbatas.
// Landscape menaruh medali di kiri dan Nusa di kanan, dengan judul di atas dan papan nama di bawah tengah.
const CARD_LAYOUTS: Record<ShareCardFormat, CardLayout> = {
  landscape: {
    header: "top-[56px] px-[44px]",
    wordmark: "text-[40px]",
    languageChip: "px-[22px] py-[8px] text-[22px]",
    heading: "top-[92px] h-[140px] px-[300px]",
    eyebrow: "px-[22px] py-[5px] text-[20px]",
    title: "mt-[8px] text-[64px]",
    longTitle: "mt-[10px] text-[42px]",
    spotlight: "top-[128px] left-[70px] size-[290px]",
    emblem: "w-[216px]",
    nusa: "top-[190px] left-[900px] w-[190px]",
    nameplate: "bottom-[52px]",
  },
  story: {
    header: "top-[104px] px-[72px]",
    wordmark: "text-[76px]",
    languageChip: "px-[40px] py-[14px] text-[38px]",
    heading: "top-[240px] h-[310px] px-[72px]",
    eyebrow: "px-[44px] py-[10px] text-[42px]",
    title: "mt-[16px] max-w-[800px] text-[132px]",
    longTitle: "mt-[24px] text-[92px]",
    spotlight: "top-[470px] left-[245px] size-[590px]",
    emblem: "w-[440px]",
    nusa: "top-[1010px] left-[362px] w-[356px]",
    nameplate: "bottom-[104px]",
  },
  square: {
    header: "top-[92px] px-[56px]",
    wordmark: "text-[54px]",
    languageChip: "px-[30px] py-[10px] text-[28px]",
    heading: "top-[176px] h-[180px] px-[56px]",
    eyebrow: "px-[32px] py-[6px] text-[28px]",
    title: "mt-[14px] text-[96px]",
    longTitle: "mt-[14px] text-[58px]",
    spotlight: "top-[336px] left-[524px] size-[440px]",
    emblem: "w-[390px]",
    nusa: "top-[376px] left-[210px] w-[288px]",
    nameplate: "bottom-[84px]",
  },
};

type AchievementShareCardProps = {
  achievement: Achievement;
  learnerName: string;
  languageCode: LanguageCode;
  format: ShareCardFormat;
  ref?: Ref<HTMLDivElement>;
};

/** Kartu gambar pencapaian: Nusa bersorak di alam daerahnya, medali bersinar, dan papan nama peraihnya. */
export function AchievementShareCard({
  achievement,
  learnerName,
  languageCode,
  format,
  ref,
}: AchievementShareCardProps) {
  const layout = CARD_LAYOUTS[format];
  const languageName = LANGUAGE_NAMES[languageCode];
  const { eyebrow, cardTitle } = getAchievementCopy(achievement, languageName);
  const titleClassName =
    cardTitle.length > LONG_TITLE_LENGTH ? layout.longTitle : layout.title;

  return (
    <div
      ref={ref}
      style={SHARE_CARD_SIZES[format]}
      className="relative overflow-hidden bg-page text-center text-heading"
    >
      <ShareCardScene languageCode={languageCode} format={format} />

      <header
        className={`absolute inset-x-0 flex items-center justify-between ${layout.header}`}
      >
        <p
          className={`font-heading leading-none font-extrabold text-primary ${layout.wordmark}`}
        >
          {UI_TEXT.appName}
        </p>
        <p
          className={`rounded-full bg-ribbon font-bold text-page ${layout.languageChip}`}
        >
          {text.languageChip(languageName)}
        </p>
      </header>

      <AchievementSpotlight
        achievement={achievement}
        learnerName={learnerName}
        layout={layout}
      />

      <div
        className={`absolute inset-x-0 flex flex-col items-center justify-center ${layout.heading}`}
      >
        <p
          className={`rounded-full bg-gold font-heading font-extrabold ${layout.eyebrow}`}
        >
          {eyebrow}
        </p>
        <h1 className={`leading-[0.92] text-balance ${titleClassName}`}>
          {cardTitle}
        </h1>
      </div>

      <Nusa
        outfit={languageCode}
        mood="happy"
        isInteractive={false}
        className={`absolute! ${layout.nusa}`}
      />

      <ShareCardNameplate
        learnerName={learnerName}
        format={format}
        className={layout.nameplate}
      />
    </div>
  );
}

type AchievementSpotlightProps = {
  achievement: Achievement;
  learnerName: string;
  layout: CardLayout;
};

/** Medali pencapaian di tengah cahaya dan sinar halo, diapit awan mega mendung. */
function AchievementSpotlight({
  achievement,
  learnerName,
  layout,
}: AchievementSpotlightProps) {
  return (
    <div
      className={`absolute flex items-center justify-center ${layout.spotlight}`}
    >
      <span className="absolute inset-0 rounded-full bg-radial from-card from-40% to-transparent to-70%" />
      <svg viewBox="0 0 200 200" className="absolute inset-0 size-full">
        <HaloRays
          centerX={100}
          centerY={100}
          innerRadius={74}
          outerRadius={96}
          count={24}
          strokeWidth={3}
          className="stroke-gold"
        />
      </svg>
      <MegaMendung className="absolute top-[4%] -left-[22%] w-[32%]" />
      <MegaMendung className="absolute top-[10%] -right-[24%] w-[28%] -scale-x-100" />
      <AchievementEmblem
        achievement={achievement}
        isLarge
        learnerName={learnerName}
        className={`relative drop-shadow-lg ${layout.emblem}`}
      />
    </div>
  );
}
