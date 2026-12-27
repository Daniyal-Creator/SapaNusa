"use client";

import {
  ChevronRight,
  Flame,
  LayoutGrid,
  MapPin,
  Mic,
  Plus,
  ScrollText,
  Settings,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState, useTransition, type ReactNode } from "react";
import { savePreferences, signOut } from "@/app/(app)/profil/actions";
import { ReplayGuideButton } from "@/components/guide/replay-guide-button";
import { LanguageProgress } from "@/components/learn/language-progress";
import { Nusa } from "@/components/nusa/nusa";
import type { NusaOutfit } from "@/components/nusa/rigs";
import { AchievementRoadmapButton } from "@/components/profile/achievement-roadmap-dialog";
import { AddLanguageButton } from "@/components/profile/add-language-dialog";
import { FriendList } from "@/components/profile/friend-list";
import { InviteFriends } from "@/components/profile/invite-friends";
import { LanguageAchievements } from "@/components/profile/language-achievements";
import { PlayHistoryScroll } from "@/components/profile/play-history-scroll";
import { ProfilePhotoEditor } from "@/components/profile/profile-photo-editor";
import {
  findExpressionAvatarSrc,
  type ProfilePicture,
} from "@/lib/nusa-avatar";
import { ProfileBannerOrnament } from "@/components/profile/profile-banner-ornament";
import { Toast } from "@/components/ui/toast";
import { useToast } from "@/hooks/use-toast";
import type { InvitedFriend } from "@/lib/db/invitations";
import type { Learner } from "@/lib/db/learning";
import type { PlayerCard } from "@/lib/db/player-cards";
import type { PlayHistoryEntry } from "@/lib/play-history";
import type { SavedReportSummary } from "@/lib/db/roleplay-reports";
import {
  GUIDE_TARGET_REVEAL_EVENT,
  type GuideTargetId,
} from "@/lib/dashboard-guide";
import { roleplayReportPath } from "@/lib/game/room";
import {
  LANGUAGE_CODES,
  LANGUAGE_NAMES,
  type LanguageCode,
} from "@/lib/languages";
import { NUSA_VOICES, type NusaVoice } from "@/lib/nusa-voice";
import {
  estimateOverviewSectionHeights,
  splitOverviewIntoColumns,
  type ProfileOverviewSectionId,
} from "@/lib/profile-layout";
import {
  getProfileTabHref,
  PROFILE_TABS,
  type ProfileTab,
} from "@/lib/profile-tabs";
import { canAddTargetLanguage, LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";
import type { Preferences } from "@/lib/validators/preferences";

const text = UI_TEXT.profile;
type ToggleSetting = "isCameraOffAtStart" | "hasMascotEffects";
const TOGGLE_SETTINGS: ToggleSetting[] = [
  "isCameraOffAtStart",
  "hasMascotEffects",
];
const TAB_ICONS: Record<ProfileTab, LucideIcon> = {
  ringkasan: LayoutGrid,
  nusa: Sparkles,
  pengaturan: Settings,
};

type ProfileViewProps = {
  learner: Learner;
  preferences: Preferences;
  history: PlayHistoryEntry[];
  savedReports: SavedReportSummary[];
  initialTab: ProfileTab;
  picture: ProfilePicture;
  inviteCode: string;
  invitedFriends: InvitedFriend[];
  friends: PlayerCard[];
};

export function ProfileView({
  learner,
  preferences: initialPreferences,
  history,
  savedReports,
  initialTab,
  picture,
  inviteCode,
  invitedFriends,
  friends,
}: ProfileViewProps) {
  const [preferences, setPreferences] = useState(initialPreferences);
  const [activeTab, setActiveTab] = useState<ProfileTab>(initialTab);
  const [, startTransition] = useTransition();
  const { message, showToast } = useToast();
  const ownedLanguageCodes = learner.targetLanguages.map(({ code }) => code);
  const canAddLanguage = canAddTargetLanguage(ownedLanguageCodes);

  function selectTab(tab: ProfileTab) {
    setActiveTab(tab);
    window.history.replaceState(null, "", getProfileTabHref(tab));
  }

  // Saat Panduan Nusa menyorot Pencapaian, pindah ke tab Ringkasan supaya bagiannya terlihat.
  useEffect(() => {
    function handleRevealTarget(event: Event) {
      const detail = (event as CustomEvent<{ targetId?: string }>).detail;
      if (detail?.targetId !== "profile-achievements") return;
      setActiveTab("ringkasan");
      window.history.replaceState(null, "", getProfileTabHref("ringkasan"));
    }

    window.addEventListener(GUIDE_TARGET_REVEAL_EVENT, handleRevealTarget);
    return () =>
      window.removeEventListener(GUIDE_TARGET_REVEAL_EVENT, handleRevealTarget);
  }, []);

  // Perubahan tampil langsung; bila gagal disimpan, kembalikan ke nilai sebelumnya.
  function update(patch: Partial<Preferences>) {
    const previous = preferences;
    setPreferences({ ...previous, ...patch });
    startTransition(async () => {
      const isSaved = await savePreferences(patch);
      if (!isSaved) setPreferences(previous);
      showToast(isSaved ? text.saved : text.saveFailed);
    });
  }

  return (
    <main className="flex w-full flex-col gap-5 pb-6 lg:pl-sidebar-offset">
      <div className="lg:mx-auto lg:w-full lg:max-w-content lg:px-8">
        <header className="relative overflow-hidden rounded-b-[2rem] border-b-[3px] border-border-deco bg-primary text-page lg:mt-6 lg:rounded-[2rem] lg:border-[3px]">
          <ProfileBannerOrnament />
          <div className="relative mx-auto flex max-w-content items-center gap-4 px-5 py-5">
            <ProfilePhotoEditor
              outfit={preferences.nusaOutfit}
              picture={picture}
              name={learner.nickname}
            />
            <div className="flex min-w-0 flex-col items-start gap-1.5">
              <h1 className="text-4xl leading-none text-page">
                {learner.nickname}
              </h1>
              <p className="flex items-center gap-1 rounded-full border-[1.5px] border-gold/50 bg-page/15 px-2.5 py-1 text-xs font-bold">
                <MapPin className="size-3.5 text-gold" />
                {learner.province}
              </p>
              <p className="flex items-center gap-1 text-sm font-extrabold text-gold">
                <Flame className="size-4 fill-gold" />
                {UI_TEXT.streak(learner.streakDays)}
              </p>
              <p aria-live="polite" className="text-xs text-surface">
                {text.wearing(text.outfits[preferences.nusaOutfit].name)}
              </p>
            </div>
          </div>
        </header>
      </div>

      <div className="mx-auto w-full max-w-content px-4 lg:px-8">
        <div
          role="tablist"
          aria-label={text.tabsLabel}
          data-guide-target="profile-overview"
          className="flex w-full rounded-full border-[1.5px] border-border-deco/60 bg-surface-strong p-1 sm:inline-flex sm:w-auto"
        >
          {PROFILE_TABS.map((tab) => {
            const isSelected = activeTab === tab;
            const Icon = TAB_ICONS[tab];
            return (
              <button
                key={tab}
                id={`profile-tab-${tab}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`profile-panel-${tab}`}
                onClick={() => selectTab(tab)}
                className="flex min-h-11 flex-auto cursor-pointer items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-bold whitespace-nowrap text-primary transition-colors hover:bg-surface/60 aria-selected:bg-primary aria-selected:text-page aria-selected:shadow-xs sm:flex-initial sm:gap-2 sm:px-6 sm:text-sm"
              >
                <Icon
                  className="size-3.5 shrink-0 sm:size-4"
                  aria-hidden="true"
                />
                {text.tabs[tab]}
              </button>
            );
          })}
        </div>
      </div>

      <div
        role="tabpanel"
        id={`profile-panel-${activeTab}`}
        aria-labelledby={`profile-tab-${activeTab}`}
        className="mx-auto w-full max-w-content px-4 lg:px-8"
      >
        {activeTab === "ringkasan" && (
          <OverviewColumns
            learner={learner}
            canAddLanguage={canAddLanguage}
            ownedLanguageCodes={ownedLanguageCodes}
            history={history}
            nusaOutfit={preferences.nusaOutfit}
            pictureUrl={
              picture.expression
                ? findExpressionAvatarSrc(
                    preferences.nusaOutfit,
                    picture.expression,
                  )
                : picture.url
            }
            savedReports={savedReports}
            inviteCode={inviteCode}
            invitedFriends={invitedFriends}
            friends={friends}
          />
        )}

        {activeTab === "nusa" && (
          <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
            <Section title={text.wardrobeHeading} hint={text.wardrobeHint}>
              <div className="grid grid-cols-2 gap-2.5">
                {LANGUAGE_CODES.map((outfit) => (
                  <OutfitButton
                    key={outfit}
                    outfit={outfit}
                    isWorn={preferences.nusaOutfit === outfit}
                    onWear={() => update({ nusaOutfit: outfit })}
                  />
                ))}
              </div>
            </Section>

            <Section title={text.voiceHeading} hint={text.voiceHint}>
              <div className="grid grid-cols-2 gap-2.5">
                {NUSA_VOICES.map((voice) => (
                  <VoiceButton
                    key={voice}
                    voice={voice}
                    isChosen={preferences.nusaVoice === voice}
                    onChoose={() => update({ nusaVoice: voice })}
                  />
                ))}
              </div>
            </Section>
          </div>
        )}

        {activeTab === "pengaturan" && (
          <div className="max-w-2xl">
            <Section title={text.settingsHeading}>
              <div className="card divide-y-[1.5px] divide-surface-strong">
                {TOGGLE_SETTINGS.map((setting) => (
                  <SettingSwitch
                    key={setting}
                    label={text.settings[setting].label}
                    hint={text.settings[setting].hint}
                    isOn={preferences[setting]}
                    onToggle={() =>
                      update({ [setting]: !preferences[setting] })
                    }
                  />
                ))}
                <ReplayGuideButton variant="setting" />
                <Link
                  href="/onboarding"
                  className="flex min-h-12 items-center justify-between px-3.5 text-sm font-bold transition-colors hover:bg-surface"
                >
                  {text.editOnboarding}
                  <ChevronRight className="size-5 text-primary" />
                </Link>
                <form action={signOut}>
                  <button
                    type="submit"
                    className="flex min-h-12 w-full items-center rounded-b-[calc(var(--radius-3xl)-1.5px)] px-3.5 text-sm font-bold text-danger transition-colors hover:bg-danger-tint"
                  >
                    {text.signOut}
                  </button>
                </form>
              </div>
            </Section>
          </div>
        )}
      </div>
      <Toast message={message} />
    </main>
  );
}

type OverviewColumnsProps = {
  learner: Learner;
  canAddLanguage: boolean;
  ownedLanguageCodes: LanguageCode[];
  history: PlayHistoryEntry[];
  nusaOutfit: NusaOutfit;
  /** Foto Profil atau Avatar Ekspresi yang sedang dipakai, untuk kartu bagikan profil. */
  pictureUrl: string | null;
  savedReports: SavedReportSummary[];
  inviteCode: string;
  invitedFriends: InvitedFriend[];
  friends: PlayerCard[];
};

function OverviewColumns({
  learner,
  canAddLanguage,
  ownedLanguageCodes,
  history,
  nusaOutfit,
  pictureUrl,
  savedReports,
  inviteCode,
  invitedFriends,
  friends,
}: OverviewColumnsProps) {
  const columns = splitOverviewIntoColumns(
    estimateOverviewSectionHeights({
      languageCount: learner.targetLanguages.length,
      canAddLanguage,
      friendCount: friends.length,
      invitedFriendCount: invitedFriends.length,
      savedReportCount: savedReports.length,
    }),
  );

  const sectionNodes: Record<ProfileOverviewSectionId, ReactNode> = {
    languages: (
      <Section key="languages" title={text.languagesHeading}>
        <ul className="flex flex-col gap-2">
          {learner.targetLanguages.map(({ code, xp }) => (
            <li key={code}>
              <Link
                href={`/belajar?${LANGUAGE_PARAM}=${code}`}
                className="card flex items-center gap-3 p-3 transition-colors hover:bg-surface"
              >
                <div className="min-w-0 flex-1">
                  <LanguageProgress languageCode={code} xp={xp} />
                </div>
                <ChevronRight className="size-5 shrink-0 text-primary" />
              </Link>
            </li>
          ))}
        </ul>
        {canAddLanguage ? (
          <AddLanguageButton
            ownedCodes={ownedLanguageCodes}
            className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-border-deco text-sm font-extrabold text-primary hover:bg-surface"
          >
            <Plus className="size-4" />
            {text.addLanguage}
          </AddLanguageButton>
        ) : (
          <p className="rounded-2xl bg-surface px-3 py-2.5 text-sm text-muted">
            {text.allLanguagesAdded}
          </p>
        )}
      </Section>
    ),
    achievements: (
      <Section
        key="achievements"
        title={text.achievementsHeading}
        hint={text.achievementsHint}
        guideTarget="profile-achievements"
      >
        <ul className="flex flex-col gap-2">
          {learner.targetLanguages.map(({ code, xp }) => (
            <li key={code}>
              <LanguageAchievements
                languageCode={code}
                languageXp={xp}
                learnerName={learner.nickname}
              />
            </li>
          ))}
        </ul>
        <AchievementRoadmapButton targetLanguages={learner.targetLanguages} />
      </Section>
    ),
    friends: (
      <Section
        key="friends"
        title={UI_TEXT.friends.friendsHeading(friends.length)}
      >
        <FriendList friends={friends} />
      </Section>
    ),
    invite: (
      <Section
        key="invite"
        title={UI_TEXT.invitation.sectionTitle}
        hint={UI_TEXT.invitation.sectionHint}
      >
        <InviteFriends
          inviteCode={inviteCode}
          inviter={{
            name: learner.nickname,
            outfit: nusaOutfit,
            pictureUrl,
            streakDays: learner.streakDays,
            targetLanguages: learner.targetLanguages,
          }}
          friends={invitedFriends}
        />
      </Section>
    ),
    playRecords: (
      <div key="playRecords" className="flex flex-col gap-6">
        <Section title={text.historyHeading}>
          <PlayHistoryScroll history={history} outfit={nusaOutfit} />
        </Section>
        <Section title={text.reportsHeading}>
          {savedReports.length === 0 ? (
            <EmptyState message={text.reportsEmpty} />
          ) : (
            <ul className="flex flex-col gap-2">
              {savedReports.map((report) => (
                <li key={report.roomCode}>
                  <Link
                    href={roleplayReportPath(report.roomCode)}
                    className="card flex items-center gap-3 p-3 hover:bg-surface"
                  >
                    <ScrollText className="size-7 shrink-0 text-primary" />
                    <div className="min-w-0 flex-1">
                      <b className="block text-sm">{report.title}</b>
                      <span className="text-xs text-muted">
                        {text.reportMeta(
                          LANGUAGE_NAMES[report.languageCode],
                          report.correctionCount,
                        )}
                      </span>
                    </div>
                    <ChevronRight className="size-5 text-primary" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    ),
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
      <div className="flex flex-col gap-6">
        {columns.left.map((id) => sectionNodes[id])}
      </div>
      {columns.right.length > 0 && (
        <div className="flex flex-col gap-6">
          {columns.right.map((id) => sectionNodes[id])}
        </div>
      )}
    </div>
  );
}

type SectionProps = {
  title: string;
  hint?: string;
  guideTarget?: GuideTargetId;
  children: ReactNode;
};

function Section({ title, hint, guideTarget, children }: SectionProps) {
  return (
    <section data-guide-target={guideTarget} className="flex flex-col gap-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-xl">{title}</h2>
        {hint && <span className="text-xs text-muted">{hint}</span>}
      </div>
      {children}
    </section>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed border-border-deco bg-surface px-4 py-5 text-center">
      <p className="text-sm text-muted">{message}</p>
    </div>
  );
}

type OutfitButtonProps = {
  outfit: LanguageCode;
  isWorn: boolean;
  onWear: () => void;
};

function OutfitButton({ outfit, isWorn, onWear }: OutfitButtonProps) {
  const { name, detail } = text.outfits[outfit];

  return (
    <button
      type="button"
      aria-pressed={isWorn}
      onClick={onWear}
      className="flex flex-col items-center gap-0.5 rounded-2xl border-2 border-border-deco bg-card px-2 py-3 text-heading transition-colors hover:bg-surface aria-pressed:border-primary aria-pressed:bg-highlight"
    >
      <Nusa outfit={outfit} isInteractive={false} className="w-16" />
      <b className="font-heading text-base">
        <span className="sr-only">{text.wearOutfit} </span>
        {name}
      </b>
      <span className="text-[0.65rem] font-semibold text-muted">{detail}</span>
    </button>
  );
}

type VoiceButtonProps = {
  voice: NusaVoice;
  isChosen: boolean;
  onChoose: () => void;
};

function VoiceButton({ voice, isChosen, onChoose }: VoiceButtonProps) {
  const { name, detail } = text.voices[voice];

  return (
    <button
      type="button"
      aria-pressed={isChosen}
      onClick={onChoose}
      className="flex min-h-12 items-center gap-2.5 rounded-2xl border-2 border-border-deco bg-card px-3 py-2.5 text-left text-heading transition-colors hover:bg-surface aria-pressed:border-primary aria-pressed:bg-highlight"
    >
      <Mic className="size-5 shrink-0 text-primary" />
      <span className="flex flex-col">
        <b className="font-heading text-base">
          <span className="sr-only">{text.chooseVoice} </span>
          {name}
        </b>
        <span className="text-[0.65rem] font-semibold text-muted">
          {detail}
        </span>
      </span>
    </button>
  );
}

type SettingSwitchProps = {
  label: string;
  hint: string;
  isOn: boolean;
  onToggle: () => void;
};

function SettingSwitch({ label, hint, isOn, onToggle }: SettingSwitchProps) {
  return (
    <div className="flex items-center gap-3 px-3.5 py-3">
      <div className="min-w-0 flex-1">
        <b className="block text-sm">{label}</b>
        <span className="text-xs text-muted">{hint}</span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={isOn}
        aria-label={label}
        onClick={onToggle}
        className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${isOn ? "bg-success" : "bg-disabled"}`}
      >
        <span
          className={`absolute top-1 left-1 size-6 rounded-full bg-card shadow transition-transform duration-200 ease-standard ${isOn ? "translate-x-6" : ""}`}
        />
      </button>
    </div>
  );
}
