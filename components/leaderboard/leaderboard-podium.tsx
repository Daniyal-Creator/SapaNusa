import { Crown, UserRound } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { QuickFriendButton } from "@/components/player/quick-friend-button";
import { gameButtonClassName } from "@/components/ui/game-button";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import type { LeaderboardEntry } from "@/lib/db/leaderboard";
import type { FriendshipState } from "@/lib/friendship";
import {
  PODIUM_ENTRANCE_DELAY_MS,
  PODIUM_NUSA_LAND_OFFSET_MS,
  type PodiumRank,
} from "@/lib/leaderboard-podium";
import { publicProfilePath } from "@/lib/player";
import { PROFILE_PATH } from "@/lib/profile-tabs";
import { UI_TEXT } from "@/lib/ui-text";
import { LeaderboardBadge } from "./leaderboard-badge";
import { PodiumNusa } from "./podium-nusa";
import {
  ChampionConfetti,
  ChampionSpotlight,
  StageHorizonBackdrop,
} from "./podium-stage-art";
import { ViewerPill } from "./viewer-pill";
import { XpTag } from "./xp-tag";

const text = UI_TEXT.leaderboard;

type PodiumSlotConfig = {
  rank: PodiumRank;
  orderClass: string;
  nusaWidthClass: string;
  blockMinHeightClass: string;
  capClass: string;
  faceClass: string;
  medalClass: string;
  xpClass: string;
  shadowClass: string;
};

// Urutan DOM tetap 1, 2, 3 untuk pembaca layar & urutan klasemen; tampilan menempatkan Juara 1 di tengah paling tinggi.
const PODIUM_SLOTS: readonly PodiumSlotConfig[] = [
  {
    rank: 1,
    orderClass: "order-2 z-10",
    nusaWidthClass:
      "w-26 sm:w-40 md:w-46 short-desktop:w-34 compact-desktop:w-26",
    blockMinHeightClass:
      "min-h-80 sm:min-h-96 short-desktop:min-h-72 compact-desktop:min-h-62",
    capClass:
      "border-map-mid/80 bg-gradient-to-b from-page via-gold-light to-gold",
    faceClass:
      "border-map-mid/90 bg-gradient-to-b from-gold-light via-gold/80 to-map-mid/75",
    medalClass:
      "border-page bg-gradient-to-b from-gold to-map-mid text-heading shadow-[0_3px_0_var(--color-map-dark)]",
    xpClass: "border border-map-mid/50 bg-page/95 shadow-xs",
    shadowClass:
      "shadow-[0_10px_0_var(--color-map-dark),0_20px_36px_-8px_rgb(253_177_44/0.48)]",
  },
  {
    rank: 2,
    orderClass: "order-1",
    nusaWidthClass:
      "w-20 sm:w-32 md:w-36 short-desktop:w-28 compact-desktop:w-22",
    blockMinHeightClass:
      "min-h-69 sm:min-h-80 short-desktop:min-h-60 compact-desktop:min-h-54",
    capClass:
      "border-silver bg-gradient-to-b from-card via-silver-light to-silver/80",
    faceClass:
      "border-silver bg-gradient-to-b from-silver-light via-silver-light/95 to-silver/60",
    medalClass:
      "border-page bg-gradient-to-b from-silver-light to-silver text-heading shadow-[0_3px_0_var(--color-silver-dark)]",
    xpClass: "border border-silver/70 bg-page/90 shadow-xs",
    shadowClass:
      "shadow-[0_7px_0_var(--color-silver-dark),0_12px_20px_-10px_rgb(75_32_2/0.18)]",
  },
  {
    rank: 3,
    orderClass: "order-3",
    nusaWidthClass:
      "w-20 sm:w-30 md:w-34 short-desktop:w-26 compact-desktop:w-20",
    blockMinHeightClass:
      "min-h-57 sm:min-h-64 short-desktop:min-h-50 compact-desktop:min-h-46",
    capClass:
      "border-bronze bg-gradient-to-b from-surface via-bronze-light to-bronze/80",
    faceClass:
      "border-bronze bg-gradient-to-b from-bronze-light via-bronze-light/90 to-bronze/65",
    medalClass:
      "border-page bg-gradient-to-b from-bronze-light to-bronze text-page shadow-[0_3px_0_var(--color-bronze-dark)]",
    xpClass: "border border-bronze/55 bg-page/90 shadow-xs",
    shadowClass:
      "shadow-[0_6px_0_var(--color-bronze-dark),0_10px_18px_-10px_rgb(75_32_2/0.18)]",
  },
] as const;

type LeaderboardPodiumProps = {
  /** Tepat tiga slot berurutan Peringkat 1–3; null berarti slot kosong. */
  podium: (LeaderboardEntry | null)[];
  friendships: Record<string, FriendshipState>;
};

export function LeaderboardPodium({
  podium,
  friendships,
}: LeaderboardPodiumProps) {
  return (
    <div className="relative overflow-hidden rounded-3xl border-2 border-border-deco/80 bg-surface/55 px-2 pt-8 pb-5 shadow-card sm:px-6 sm:pt-10 sm:pb-6 short-desktop:pt-5 short-desktop:pb-4 compact-desktop:pt-3 compact-desktop:pb-3">
      <StageHorizonBackdrop />

      <div className="relative z-10">
        <ol
          aria-label={text.podiumLabel}
          className="grid grid-cols-3 items-end gap-1.5 sm:gap-4"
        >
          {PODIUM_SLOTS.map((slot, index) => {
            const entry = podium[index];
            const blockDelayMs = PODIUM_ENTRANCE_DELAY_MS[slot.rank];
            const nusaDelayMs = blockDelayMs + PODIUM_NUSA_LAND_OFFSET_MS;

            return (
              <li
                key={slot.rank}
                className={`relative flex min-w-0 flex-col items-center ${slot.orderClass}`}
              >
                <span className="sr-only">{text.rank(slot.rank)}</span>

                {/* Area maskot berdiri di atas puncak podium */}
                <div className="relative z-20 -mb-2.5 flex w-full justify-center sm:-mb-3.5">
                  {slot.rank === 1 && entry && (
                    <>
                      <ChampionSpotlight />
                      <ChampionConfetti />
                    </>
                  )}
                  {entry ? (
                    <div
                      className="origin-bottom motion-safe:animate-podium-nusa-land"
                      style={
                        {
                          animationDelay: `${nusaDelayMs}ms`,
                        } as CSSProperties
                      }
                    >
                      <PodiumNusa
                        outfit={entry.nusaOutfit}
                        rank={slot.rank}
                        nickname={entry.nickname}
                        className={slot.nusaWidthClass}
                      />
                    </div>
                  ) : (
                    <EmptyMascotSpot rank={slot.rank} />
                  )}
                </div>

                {/* Balok Podium Nusantara 3D bertingkat */}
                <div
                  className={`relative flex w-full flex-col overflow-hidden rounded-t-2xl rounded-b-xl border-2 text-center motion-safe:animate-podium-rise ${slot.faceClass} ${slot.shadowClass} ${slot.blockMinHeightClass} ${entry?.isViewer ? "ring-2 ring-primary/55 ring-offset-2 ring-offset-page" : ""}`}
                  style={
                    {
                      animationDelay: `${blockDelayMs}ms`,
                    } as CSSProperties
                  }
                >
                  {/* Bibir atas 3D tempat kaki Nusa menapak */}
                  <div
                    aria-hidden="true"
                    className={`h-2.5 w-full shrink-0 border-b-2 sm:h-3.5 ${slot.capClass}`}
                  />
                  {/* Lis ornamen tumpal tipis */}
                  <div
                    aria-hidden="true"
                    className="ornament-tumpal h-2 w-full shrink-0 opacity-50"
                  />

                  {/* Medali nomor peringkat + isi kartu pemain */}
                  <div className="relative flex flex-1 flex-col items-center justify-between gap-1.5 px-1.5 pt-2.5 pb-3 sm:gap-2 sm:px-3 sm:pt-3.5 sm:pb-4 short-desktop:gap-1 short-desktop:pt-2 short-desktop:pb-2.5">
                    <div className="flex flex-wrap items-center justify-center gap-1">
                      <span
                        aria-hidden="true"
                        className={`inline-flex items-center gap-1 rounded-full border-2 px-2.5 py-0.5 font-heading text-xs font-extrabold sm:px-3 sm:text-sm ${slot.medalClass}`}
                      >
                        {slot.rank === 1 && (
                          <Crown className="size-3.5 sm:size-4" />
                        )}
                        <span>#{slot.rank}</span>
                      </span>
                      {entry?.isViewer && <ViewerPill />}
                    </div>

                    {entry ? (
                      <PodiumPlaque
                        entry={entry}
                        rank={slot.rank}
                        xpClass={slot.xpClass}
                        friendship={friendships[entry.userId]}
                      />
                    ) : (
                      <p className="my-auto font-heading text-xs font-extrabold text-muted sm:text-sm">
                        {text.emptySlot}
                      </p>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        {/* Garis lantai panggung */}
        <div
          aria-hidden="true"
          className="mx-auto mt-2.5 h-2 w-[96%] rounded-full bg-border-deco/35"
        />
      </div>
    </div>
  );
}

function PodiumPlaque({
  entry,
  rank,
  xpClass,
  friendship,
}: {
  entry: LeaderboardEntry;
  rank: PodiumRank;
  xpClass: string;
  friendship?: FriendshipState;
}) {
  const isChampion = rank === 1;
  return (
    <div className="flex w-full min-w-0 flex-1 flex-col items-center justify-between gap-1.5">
      <div className="flex w-full min-w-0 flex-col items-center gap-0.5">
        <div className="flex max-w-full items-center justify-center gap-1.5">
          <span className="line-clamp-2 font-heading text-xs leading-tight break-words font-extrabold text-heading sm:line-clamp-1 sm:text-base">
            {entry.nickname}
          </span>
          {!entry.isViewer && (
            // Kunci ikut keadaan dari server agar tombol tidak basi setelah pertemanan diubah di halaman lain.
            <QuickFriendButton
              key={`${entry.userId}:${friendship}`}
              player={{ id: entry.userId, nickname: entry.nickname }}
              friendship={friendship}
              size="coin"
            />
          )}
        </div>
        <p className="w-full truncate text-[0.6875rem] text-muted sm:text-xs">
          {entry.region}
        </p>
      </div>

      <PodiumProfileLink entry={entry} isChampion={isChampion} />

      {/* Peringkat 2 dan 3 menyejajarkan Lencana dan XP agar baloknya tetap lebih pendek dari Juara 1. */}
      <div
        className={`flex items-center ${isChampion ? "flex-col gap-1.5 short-desktop:flex-row short-desktop:gap-3" : "gap-1 sm:gap-3"}`}
      >
        <LeaderboardBadge
          topLanguageXp={entry.topLanguageXp}
          isCompact={!isChampion}
        />
        <XpTag xp={entry.xp} className={xpClass} />
      </div>
    </div>
  );
}

/** Foto Profil yang membuka halaman profil pemain; milik sendiri membuka Profil sendiri. */
function PodiumProfileLink({
  entry,
  isChampion,
}: {
  entry: LeaderboardEntry;
  isChampion: boolean;
}) {
  return (
    <Link
      href={entry.isViewer ? PROFILE_PATH : publicProfilePath(entry.userId)}
      aria-label={UI_TEXT.player.visitProfileOf(entry.nickname)}
      title={UI_TEXT.player.visitProfile}
      className="group relative inline-flex rounded-full bg-page/75 p-0.5 shadow-xs transition duration-150 ease-out hover:-translate-y-0.5 hover:scale-105 hover:bg-page focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-95"
    >
      <ProfileAvatar
        outfit={entry.nusaOutfit}
        photoUrl={entry.photoUrl}
        name={entry.nickname}
        size={isChampion ? "podium-stage" : "podium-runner-up-stage"}
      />
      {/* Lencana kecil penanda foto bisa diketuk untuk membuka profil. */}
      <span
        aria-hidden="true"
        className="absolute -right-1 -bottom-1 transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-12"
      >
        <span
          className={gameButtonClassName({
            tone: "profile",
            sizeClassName: "size-5 sm:size-6",
            isPressable: false,
            isCoin: true,
          })}
        >
          <UserRound className="size-3" />
        </span>
      </span>
    </Link>
  );
}

function EmptyMascotSpot({ rank }: { rank: PodiumRank }) {
  const sizeClass = rank === 1 ? "size-16 sm:size-22" : "size-14 sm:size-18";
  return (
    <span
      aria-hidden="true"
      className={`mb-4 flex items-center justify-center rounded-full border-[3px] border-dashed border-disabled/80 bg-page/75 ${sizeClass}`}
    >
      <UserRound className="size-7 text-disabled sm:size-9" />
    </span>
  );
}
