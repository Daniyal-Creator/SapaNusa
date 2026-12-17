"use client";

import { Book, Gamepad2, Trophy, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import type { GuideTargetId } from "@/lib/dashboard-guide";
import { LEADERBOARD_PATH } from "@/lib/leaderboard";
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
  { href: LEADERBOARD_PATH, label: UI_TEXT.nav.leaderboard, Icon: Trophy },
  {
    href: "/profil",
    label: UI_TEXT.nav.profile,
    Icon: UserRound,
    guideTarget: "nav-profile",
  },
];

// Alamat halaman dinamis (misalnya Profil Publik) baru diketahui saat permintaan, jadi navigasi tanpa penanda halaman aktif tampil lebih dulu.
export function AppNav() {
  return (
    <Suspense fallback={<NavLinks pathname={null} />}>
      <CurrentNavLinks />
    </Suspense>
  );
}

function CurrentNavLinks() {
  return <NavLinks pathname={usePathname()} />;
}

function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label={UI_TEXT.nav.label}>
      <ul className="grid grid-cols-4 gap-1 px-1.5 pt-2 pb-3.5 lg:flex lg:flex-col lg:gap-2 lg:p-0">
        {NAV_ITEMS.map(({ href, label, Icon, guideTarget }) => (
          <li key={href}>
            <Link
              href={href}
              data-guide-target={guideTarget}
              aria-current={pathname?.startsWith(href) ? "page" : undefined}
              className="flex min-h-13 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-bold text-muted transition-colors hover:bg-highlight/60 aria-[current=page]:bg-highlight aria-[current=page]:font-extrabold aria-[current=page]:text-heading lg:min-h-11 lg:flex-row lg:justify-start lg:gap-2.5 lg:px-3 lg:text-sm"
            >
              <Icon className="size-6 lg:size-5" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
