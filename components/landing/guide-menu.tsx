"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type FocusEvent } from "react";
import { UI_TEXT } from "@/lib/ui-text";
import type { NavItem } from "./nav-item";

type GuideMenuProps = {
  items: readonly NavItem[];
  activeId?: string;
  hrefPrefix?: string;
};

// Menu "Panduan" di navbar desktop: tombol buka-tutup berisi tautan ke section pendukung.
// Bisa dipakai lewat keyboard (Tab, Enter/Spasi, Esc) dan tertutup sendiri saat fokus atau klik keluar.
export function GuideMenu({
  items,
  activeId,
  hrefPrefix = "",
}: GuideMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const hasActiveItem = items.some((item) => item.id === activeId);

  useEffect(() => {
    if (!isOpen) return;
    function closeOnOutsidePointer(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      triggerRef.current?.focus();
    }
    document.addEventListener("pointerdown", closeOnOutsidePointer);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePointer);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  function closeWhenFocusLeaves(event: FocusEvent<HTMLDivElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
  }

  return (
    <div ref={containerRef} className="relative" onBlur={closeWhenFocusLeaves}>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        data-active={hasActiveItem}
        onClick={() => setIsOpen((open) => !open)}
        className="inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-full px-3 text-sm font-bold text-heading transition duration-150 ease-standard hover:-translate-y-0.5 hover:bg-surface active:translate-y-0.5 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heading data-[active=true]:text-teal lg:text-base"
      >
        {UI_TEXT.landing.guideMenu}
        <ChevronDown
          aria-hidden="true"
          className={`size-4 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      <ul
        id={panelId}
        hidden={!isOpen}
        className="absolute top-[calc(100%+0.75rem)] right-0 z-40 flex w-56 flex-col gap-1 rounded-2xl border-2 border-border-deco/70 bg-card p-2 shadow-popup motion-safe:animate-speech-pop"
      >
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href={`${hrefPrefix}#${item.id}`}
              aria-current={item.id === activeId ? "location" : undefined}
              onClick={() => setIsOpen(false)}
              className="flex min-h-11 items-center gap-2.5 rounded-xl px-3 font-semibold text-heading transition duration-150 ease-standard hover:bg-surface active:scale-[0.97] active:bg-highlight focus-visible:outline-2 focus-visible:outline-heading aria-[current=location]:bg-teal/10 aria-[current=location]:text-teal"
            >
              <span className="text-teal">{item.icon}</span>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
