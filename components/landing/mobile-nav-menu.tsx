"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonClassName } from "@/components/ui/button";
import { UI_TEXT } from "@/lib/ui-text";
import type { NavItem } from "./nav-item";

const text = UI_TEXT.landing;

type MobileNavMenuProps = {
  items: readonly NavItem[];
  hrefPrefix?: string;
};

export function MobileNavMenu({ items, hrefPrefix = "" }: MobileNavMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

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
        className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border-2 border-primary bg-surface text-primary transition-colors hover:bg-highlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heading"
      >
        {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>

      {isOpen && (
        <div
          id="mobile-landing-nav"
          className="absolute top-full right-0 left-0 z-40 border-b-2 border-border-deco bg-page px-5 pt-3 pb-5 shadow-popup"
        >
          <nav
            aria-label={text.navLabel}
            className="mx-auto flex max-w-content flex-col gap-1.5"
          >
            {items.map((item) => (
              <Link
                key={item.id}
                href={`${hrefPrefix}#${item.id}`}
                onClick={() => setIsOpen(false)}
                className="flex min-h-11 items-center rounded-xl px-3 font-semibold text-heading transition-colors hover:bg-surface"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 border-t border-border-deco/60 pt-3">
              <Link
                href="/masuk"
                onClick={() => setIsOpen(false)}
                className={buttonClassName("secondary", "min-h-11 w-full")}
              >
                {text.signIn}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}
