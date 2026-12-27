"use client";

import { Book, Gamepad2, Trophy, UserRound, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { findActiveNavHref, isPublicProfilePath } from "@/lib/active-nav";
import type { GuideTargetId } from "@/lib/dashboard-guide";
import { FRIENDS_PATH } from "@/lib/friendship";
import { LEADERBOARD_PATH } from "@/lib/leaderboard";
import { buildLanguageHref, LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";

type NavItem = {
  href: string;
  label: string;
  Icon: typeof Book;
  guideTarget?: GuideTargetId;
};

const NAV_ITEMS: readonly NavItem[] = [
  { href: "/belajar", label: UI_TEXT.nav.learn, Icon: Book },
  {
    href: "/main",
    label: UI_TEXT.nav.play,
    Icon: Gamepad2,
    guideTarget: "nav-play",
  },
  { href: FRIENDS_PATH, label: UI_TEXT.nav.friends, Icon: Users },
  { href: LEADERBOARD_PATH, label: UI_TEXT.nav.leaderboard, Icon: Trophy },
  {
    href: "/profil",
    label: UI_TEXT.nav.profile,
    Icon: UserRound,
    guideTarget: "nav-profile",
  },
];

// Belajar dan Main berbagi Bahasa Aktif: pindah di antara keduanya membawa bahasa yang sedang dibuka,
// supaya halaman tujuan langsung ikut walau penyimpanan Bahasa Aktif belum selesai.
const LANGUAGE_SYNCED_PATHS = new Set(["/belajar", "/main"]);

type AppNavProps = {
  /** Permintaan Pertemanan dan Ajakan Main yang menunggu, tampil sebagai badge di item Teman. */
  notificationCount: number;
};

// Alamat halaman dinamis (misalnya Profil Publik) baru diketahui saat permintaan, jadi navigasi tanpa penanda halaman aktif tampil lebih dulu.
export function AppNav({ notificationCount }: AppNavProps) {
  return (
    <Suspense
      fallback={
        <NavLinks activeHref={null} notificationCount={notificationCount} />
      }
    >
      <CurrentNavLinks notificationCount={notificationCount} />
    </Suspense>
  );
}

function CurrentNavLinks({ notificationCount }: AppNavProps) {
  const pathname = usePathname();
  const languageParam = useSearchParams().get(LANGUAGE_PARAM);
  const currentHref = findActiveNavHref(
    pathname,
    NAV_ITEMS.map(({ href }) => href),
  );
  const isVisitingProfile = isPublicProfilePath(pathname);
  // Profil hanya aktif untuk profil sendiri; saat mengunjungi profil orang lain, item terakhir tetap aktif.
  const [lastActiveHref, setLastActiveHref] = useState(
    isVisitingProfile ? null : currentHref,
  );
  if (!isVisitingProfile && currentHref !== lastActiveHref) {
    setLastActiveHref(currentHref);
  }
  return (
    <NavLinks
      activeHref={isVisitingProfile ? lastActiveHref : currentHref}
      syncedLanguage={
        LANGUAGE_SYNCED_PATHS.has(pathname) ? languageParam : null
      }
      notificationCount={notificationCount}
    />
  );
}

function NavLinks({
  activeHref,
  syncedLanguage = null,
  notificationCount,
}: AppNavProps & {
  activeHref: string | null;
  /** Bahasa yang dibawa ke Belajar/Main; null memakai Bahasa Aktif tersimpan. */
  syncedLanguage?: string | null;
}) {
  return (
    <nav aria-label={UI_TEXT.nav.label}>
      <ul className="grid grid-cols-5 gap-1 px-1.5 pt-2 pb-3.5 lg:flex lg:flex-col lg:gap-2 lg:p-0">
        {NAV_ITEMS.map(({ href, label, Icon, guideTarget }) => (
          <li key={href}>
            <Link
              href={
                syncedLanguage && LANGUAGE_SYNCED_PATHS.has(href)
                  ? buildLanguageHref(href, syncedLanguage)
                  : href
              }
              data-guide-target={guideTarget}
              aria-current={href === activeHref ? "page" : undefined}
              className="relative flex min-h-13 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-bold text-muted transition-colors hover:bg-highlight/60 aria-[current=page]:bg-highlight aria-[current=page]:font-extrabold aria-[current=page]:text-heading lg:min-h-11 lg:flex-row lg:justify-start lg:gap-2.5 lg:px-3 lg:text-sm"
            >
              <Icon className="size-6 lg:size-5" />
              {label}
              {href === FRIENDS_PATH && notificationCount > 0 && (
                <span className="absolute top-1 right-[calc(50%-1.5rem)] grid min-w-5 place-items-center rounded-full bg-cta px-1 text-xs font-extrabold text-white lg:static lg:ml-auto">
                  <span aria-hidden="true">{notificationCount}</span>
                  <span className="sr-only">
                    {UI_TEXT.nav.unread(notificationCount)}
                  </span>
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
