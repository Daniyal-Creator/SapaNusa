import type { Ref } from "react";
import { StreakTierBadge } from "@/components/learn/streak-tier-badge";
import { Nusa } from "@/components/nusa/nusa";
import type { NusaOutfit } from "@/components/nusa/rigs";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import { getLanguageAchievements } from "@/lib/achievement/achievements";
import {
  SHARE_CARD_SIZES,
  type ShareCardFormat,
} from "@/lib/achievement/share-card";
import type { TargetLanguage } from "@/lib/db/learning";
import { LANGUAGE_NAMES } from "@/lib/languages";
import { getStreakMilestoneProgress } from "@/lib/streak-milestones";
import { UI_TEXT } from "@/lib/ui-text";
import { BadgeEmblem } from "./badge-emblem";
import { LevelEmblem } from "./milestone-emblems";
import { ShareCardScene } from "./share-card-scene";

const text = UI_TEXT.invitation.card;

// Nama panggilan paling panjang 20 huruf; di atas batas ini hurufnya dikecilkan agar tetap satu baris.
const LONG_NAME_LENGTH = 12;

type CardLayout = {
  header: string;
  wordmark: string;
  profile: string;
  identity: string;
  avatar: "share-landscape" | "share-story" | "share-square";
  name: string;
  longName: string;
  streak: string;
  streakBadge: "share" | "share-small";
  streakText: string;
  panel: string;
  panelHeading: string;
  rows: string;
  /** Baris satu bahasa: medali mengapit teks (inline), atau medali di atas teks (stacked). */
  row: string;
  rowText: string;
  emblems: string;
  emblem: string;
  /** Letak medali Lencana; di story ia pindah ke ujung kanan baris. */
  badgeEmblem: string;
  languageName: string;
  level: string;
  badgeName: string;
  /** Sepasang Nusa di kaki kartu: busana Jawa di kiri, Sunda di kanan. */
  nusaLeft: string;
  nusaRight: string;
};

// Kartu digambar di ukuran piksel aslinya agar PNG hasil unduhan tajam; pratinjau memperkecilnya dengan transform.
// Story menumpuk foto lalu bahasa; persegi menjajarkan foto dengan nama karena tingginya terbatas. Ruang kosong sengaja dibiarkan agar kartu tidak padat.
// Landscape menaruh foto dan nama di kiri, bahasa di kanan.
const CARD_LAYOUTS: Record<ShareCardFormat, CardLayout> = {
  landscape: {
    header: "top-[56px] px-[44px]",
    wordmark: "text-[40px]",
    profile:
      "top-[100px] left-[50px] w-[470px] flex-col items-center gap-[10px]",
    identity: "flex-col items-center gap-[10px]",
    avatar: "share-landscape",
    name: "text-[60px]",
    longName: "text-[42px]",
    streak: "gap-[9px] px-[20px] py-[4px]",
    streakBadge: "share-small",
    streakText: "text-[22px]",
    panel: "top-[120px] right-[50px] w-[600px] gap-[9px] px-[28px] py-[18px]",
    panelHeading: "text-[20px]",
    rows: "flex flex-col gap-[10px]",
    row: "flex items-center gap-[16px] text-left",
    rowText: "min-w-0 flex-1",
    emblems: "contents",
    emblem: "w-[88px]",
    badgeEmblem: "order-last",
    languageName: "text-[32px]",
    level: "text-[24px]",
    badgeName: "text-[19px]",
    nusaLeft: "bottom-[22px] left-[22px] w-[130px]",
    nusaRight: "right-[22px] bottom-[22px] w-[130px]",
  },
  story: {
    header: "top-[104px] px-[72px]",
    wordmark: "text-[76px]",
    profile: "inset-x-0 top-[250px] flex-col items-center gap-[24px]",
    identity: "flex-col items-center gap-[24px]",
    avatar: "share-story",
    name: "text-[112px]",
    longName: "text-[80px]",
    streak: "gap-[16px] px-[36px] py-[10px]",
    streakBadge: "share",
    streakText: "text-[40px]",
    panel:
      "top-[880px] left-1/2 w-[920px] -translate-x-1/2 gap-[16px] px-[44px] py-[32px]",
    panelHeading: "text-[36px]",
    rows: "flex flex-col gap-[20px]",
    row: "flex items-center gap-[24px] text-left",
    rowText: "min-w-0 flex-1",
    emblems: "contents",
    emblem: "w-[150px]",
    badgeEmblem: "order-last",
    languageName: "text-[54px]",
    level: "text-[40px]",
    badgeName: "text-[32px]",
    nusaLeft: "bottom-[48px] left-[40px] w-[360px]",
    nusaRight: "right-[40px] bottom-[48px] w-[360px]",
  },
  square: {
    header: "top-[72px] px-[56px]",
    wordmark: "text-[54px]",
    profile: "inset-x-[56px] top-[150px] flex-row items-center gap-[36px]",
    identity: "flex-col items-start gap-[18px]",
    avatar: "share-square",
    name: "text-[76px]",
    longName: "text-[54px]",
    streak: "gap-[10px] px-[26px] py-[6px]",
    streakBadge: "share",
    streakText: "text-[28px]",
    panel: "top-[380px] inset-x-[56px] gap-[10px] px-[32px] py-[22px]",
    panelHeading: "text-[28px]",
    rows: "grid auto-cols-fr grid-flow-col gap-[24px]",
    row: "flex flex-col items-center gap-[8px] text-center",
    rowText: "",
    emblems: "flex gap-[12px]",
    emblem: "w-[116px]",
    badgeEmblem: "",
    languageName: "text-[38px]",
    level: "text-[28px]",
    badgeName: "text-[24px]",
    nusaLeft: "bottom-[36px] left-[40px] w-[220px]",
    nusaRight: "right-[40px] bottom-[36px] w-[220px]",
  },
};

export type ProfileShareCardProps = {
  name: string;
  outfit: NusaOutfit;
  /** Foto Profil atau Avatar Ekspresi; null memakai kepala Nusa berbaju adat. */
  pictureUrl: string | null;
  streakDays: number;
  targetLanguages: TargetLanguage[];
  format: ShareCardFormat;
  ref?: Ref<HTMLDivElement>;
};

/** Kartu gambar profil yang dibagikan bersama link undangan: siapa pengundangnya dan apa saja yang sedang ia pelajari. */
export function ProfileShareCard({
  name,
  outfit,
  pictureUrl,
  streakDays,
  targetLanguages,
  format,
  ref,
}: ProfileShareCardProps) {
  const layout = CARD_LAYOUTS[format];
  const { tier } = getStreakMilestoneProgress(streakDays);
  const nameClassName =
    name.length > LONG_NAME_LENGTH ? layout.longName : layout.name;

  return (
    <div
      ref={ref}
      style={SHARE_CARD_SIZES[format]}
      className="relative overflow-hidden bg-page text-center text-heading"
    >
      <ShareCardScene languageCode={outfit} format={format} />

      <header className={`absolute inset-x-0 ${layout.header}`}>
        <p
          className={`font-heading leading-none font-extrabold text-primary ${layout.wordmark}`}
        >
          {UI_TEXT.appName}
        </p>
      </header>

      <div className={`absolute flex ${layout.profile}`}>
        <ProfileAvatar
          outfit={outfit}
          photoUrl={pictureUrl}
          name={name}
          size={layout.avatar}
        />
        <div className={`flex ${layout.identity}`}>
          <p
            className={`font-heading leading-none font-extrabold whitespace-nowrap ${nameClassName}`}
          >
            {name}
          </p>
          <p
            className={`flex items-center rounded-full border-[5px] border-gold bg-card font-extrabold text-primary ${layout.streak}`}
          >
            <StreakTierBadge tier={tier} size={layout.streakBadge} />
            <span className={layout.streakText}>
              {UI_TEXT.streak(streakDays)}
            </span>
          </p>
        </div>
      </div>

      <section
        className={`absolute flex flex-col rounded-[44px] border-[6px] border-ribbon bg-card/95 shadow-card ${layout.panel}`}
      >
        <h2 className={`text-left font-bold text-muted ${layout.panelHeading}`}>
          {text.learningHeading}
        </h2>
        <ul className={layout.rows}>
          {targetLanguages.map((language) => (
            <LanguageRow
              key={language.code}
              language={language}
              layout={layout}
            />
          ))}
        </ul>
      </section>

      <Nusa
        outfit="jv"
        mood="happy"
        isInteractive={false}
        className={`absolute! ${layout.nusaLeft}`}
      />
      <Nusa
        outfit="su"
        mood="happy"
        isInteractive={false}
        className={`absolute! -scale-x-100 ${layout.nusaRight}`}
      />
    </div>
  );
}

type LanguageRowProps = {
  language: TargetLanguage;
  layout: CardLayout;
};

/** Satu bahasa yang dipelajari: medali Level, nama bahasa, dan Lencana tertinggi bila sudah ada. */
function LanguageRow({ language, layout }: LanguageRowProps) {
  const { level, badge } = getLanguageAchievements(language.xp);
  const levelNumber = level.kind === "level" ? level.level : 1;

  return (
    <li className={layout.row}>
      <div className={layout.emblems}>
        <LevelEmblem
          level={levelNumber}
          isLarge
          className={`shrink-0 ${layout.emblem}`}
        />
        {badge?.kind === "badge" && (
          <BadgeEmblem
            tierId={badge.tierId}
            isLarge
            className={`shrink-0 ${layout.emblem} ${layout.badgeEmblem}`}
          />
        )}
      </div>
      <div className={layout.rowText}>
        <p
          className={`font-heading leading-none font-extrabold whitespace-nowrap ${layout.languageName}`}
        >
          {text.language(LANGUAGE_NAMES[language.code])}
        </p>
        <p className={`mt-[0.2em] font-extrabold text-primary ${layout.level}`}>
          {text.level(levelNumber)}
        </p>
        <p className={`font-bold text-muted ${layout.badgeName}`}>
          {badge?.kind === "badge"
            ? UI_TEXT.achievement.badgeNames[badge.tierId]
            : text.noBadge}
        </p>
      </div>
    </li>
  );
}
