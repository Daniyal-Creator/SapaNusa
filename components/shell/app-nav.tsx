"use client";

import { Book, Gamepad2, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UI_TEXT } from "@/lib/ui-text";

const NAV_ITEMS = [
  { href: "/belajar", label: UI_TEXT.nav.learn, Icon: Book },
  { href: "/main", label: UI_TEXT.nav.play, Icon: Gamepad2 },
  { href: "/profil", label: UI_TEXT.nav.profile, Icon: UserRound },
];

export function AppNav() {
  const pathname = usePathname();

  return (
    <nav aria-label={UI_TEXT.nav.label}>
      <ul className="grid grid-cols-3 gap-1 px-1.5 pt-2 pb-3.5 lg:flex lg:flex-col lg:gap-1.5 lg:p-0">
        {NAV_ITEMS.map(({ href, label, Icon }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={pathname.startsWith(href) ? "page" : undefined}
              className="flex min-h-13 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-bold text-muted transition-colors hover:bg-highlight/60 aria-[current=page]:bg-highlight aria-[current=page]:font-extrabold aria-[current=page]:text-heading lg:flex-row lg:justify-start lg:gap-3 lg:px-4 lg:text-base"
            >
              <Icon className="size-6" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
