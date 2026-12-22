"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useActiveSection } from "@/hooks/use-active-section";
import { GuideMenu } from "./guide-menu";
import type { NavItem } from "./nav-item";

type DesktopNavLinksProps = {
  mainItems: readonly NavItem[];
  guideItems: readonly NavItem[];
  hrefPrefix?: string;
};

// Tab naik sedikit saat disorot dan turun saat ditekan, senada dengan tombol di hero.
// Tab aktif memakai teal yang sama dengan kata "daerahmu" di judul hero.
const TAB_CLASSES =
  "inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-bold whitespace-nowrap text-heading transition duration-150 ease-standard hover:-translate-y-0.5 hover:bg-surface active:translate-y-px aria-[current=location]:bg-teal aria-[current=location]:text-page aria-[current=location]:shadow-[0_3px_0_var(--color-teal-dark)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heading lg:px-4 lg:text-base";

// Menu utama di tengah navbar desktop plus menu Panduan. Tab milik section yang sedang dibaca
// diberi warna teal; di puncak beranda (hero) belum ada section aktif, jadi menu pertama yang menyala.
export function DesktopNavLinks({
  mainItems,
  guideItems,
  hrefPrefix = "",
}: DesktopNavLinksProps) {
  const sectionIds = useMemo(
    () => [...mainItems, ...guideItems].map((item) => item.id),
    [mainItems, guideItems],
  );
  const scrolledSectionId = useActiveSection(sectionIds);
  const isOnLandingPage = hrefPrefix === "";
  const activeId =
    scrolledSectionId ?? (isOnLandingPage ? mainItems[0]?.id : undefined);

  return (
    <>
      <ul className="mx-auto flex items-center gap-1 lg:gap-2">
        {mainItems.map((item) => (
          <li key={item.id}>
            <Link
              href={`${hrefPrefix}#${item.id}`}
              aria-current={item.id === activeId ? "location" : undefined}
              className={TAB_CLASSES}
            >
              <span className="max-lg:hidden">{item.icon}</span>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
      <GuideMenu
        items={guideItems}
        activeId={activeId}
        hrefPrefix={hrefPrefix}
      />
    </>
  );
}
