"use client";

import { Menu, UserRound, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonClassName } from "@/components/ui/button";
import { UI_TEXT } from "@/lib/ui-text";
import type { NavItem } from "./nav-item";

const text = UI_TEXT.landing;

type MobileNavMenuProps = {
  mainItems: readonly NavItem[];
  guideItems: readonly NavItem[];
  hrefPrefix?: string;
};

type MenuLinkProps = {
  item: NavItem;
  hrefPrefix: string;
  onNavigate: () => void;
};

function MenuLink({ item, hrefPrefix, onNavigate }: MenuLinkProps) {
  return (
    <Link
      href={`${hrefPrefix}#${item.id}`}
      onClick={onNavigate}
      className="flex min-h-11 items-center gap-2.5 rounded-xl px-3 font-semibold text-heading transition duration-150 ease-standard hover:bg-surface active:scale-[0.97] active:bg-highlight"
    >
      <span className="text-teal">{item.icon}</span>
      {item.label}
    </Link>
  );
}

// Menu navbar di HP (< md): panel mengambang di bawah kapsul navbar, berisi menu utama,
// kelompok Panduan, lalu tombol Masuk.
export function MobileNavMenu({
  mainItems,
  guideItems,
  hrefPrefix = "",
}: MobileNavMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="mobile-landing-nav"
        aria-label={isOpen ? text.menuClose : text.menuOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border-2 border-primary bg-surface text-primary transition hover:bg-highlight active:translate-y-0.5 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heading"
      >
        {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>

      {isOpen && (
        <div
          id="mobile-landing-nav"
          className="absolute top-[calc(100%+0.5rem)] right-0 left-0 z-40 rounded-3xl border-2 border-border-deco/70 bg-card p-3 shadow-popup motion-safe:animate-speech-pop"
        >
          <nav aria-label={text.navLabel} className="flex flex-col gap-1">
            {mainItems.map((item) => (
              <MenuLink
                key={item.id}
                item={item}
                hrefPrefix={hrefPrefix}
                onNavigate={close}
              />
            ))}
            <p className="mt-2 border-t border-border-deco/60 px-3 pt-3 text-xs font-bold tracking-wide text-muted uppercase">
              {text.guideMenu}
            </p>
            {guideItems.map((item) => (
              <MenuLink
                key={item.id}
                item={item}
                hrefPrefix={hrefPrefix}
                onNavigate={close}
              />
            ))}
            <Link
              href="/masuk"
              onClick={close}
              className={buttonClassName("secondary", "mt-2 min-h-11 w-full")}
            >
              <UserRound aria-hidden="true" className="size-4" />
              {text.signIn}
            </Link>
          </nav>
        </div>
      )}
    </div>
  );
}
