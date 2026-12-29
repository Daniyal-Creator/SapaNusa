"use client";

import Link from "next/link";
import { useMemo, useRef } from "react";
import { useActiveSection } from "@/hooks/use-active-section";
import {
  type TabIndicatorBox,
  useActiveTabIndicator,
} from "@/hooks/use-active-tab-indicator";
import { GuideMenu } from "./guide-menu";
import type { NavItem } from "./nav-item";

type DesktopNavLinksProps = {
  mainItems: readonly NavItem[];
  guideItems: readonly NavItem[];
  hrefPrefix?: string;
};

// Tab naik sedikit saat disorot, lalu turun dan mengecil sekejap saat ditekan, senada dengan tombol di hero.
// Latar teal tab aktif tidak dipasang per tab, tetapi digambar ActiveTabPill yang bergeser di belakangnya.
const TAB_CLASSES =
  "relative z-10 inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-bold whitespace-nowrap text-heading transition duration-150 ease-standard hover:-translate-y-0.5 hover:bg-surface active:translate-y-0.5 active:scale-95 aria-[current=location]:text-page aria-[current=location]:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heading lg:px-4 lg:text-base";

// Menu utama di tengah navbar desktop plus menu Panduan. Tab milik section yang sedang dibaca
// diberi warna teal; di puncak beranda (hero) belum ada section aktif, jadi menu pertama yang menyala.
export function DesktopNavLinks({
  mainItems,
  guideItems,
  hrefPrefix = "",
}: DesktopNavLinksProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const sectionIds = useMemo(
    () => [...mainItems, ...guideItems].map((item) => item.id),
    [mainItems, guideItems],
  );
  const scrolledSectionId = useActiveSection(sectionIds);
  const isOnLandingPage = hrefPrefix === "";
  const activeId =
    scrolledSectionId ?? (isOnLandingPage ? mainItems[0]?.id : undefined);
  const pillBox = useActiveTabIndicator(listRef, activeId);

  return (
    <>
      <ul
        ref={listRef}
        className="relative mx-auto flex items-center gap-1 lg:gap-2"
      >
        <ActiveTabPill box={pillBox} />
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

// Penanda tab aktif yang meluncur ke tab baru. Saat section aktif ada di menu Panduan, penandanya memudar.
function ActiveTabPill({ box }: { box: TabIndicatorBox | null }) {
  if (!box) return null;
  return (
    <li
      aria-hidden="true"
      data-visible={box.isVisible}
      data-slide={box.canSlide}
      style={{ translate: `${box.left}px -50%`, width: box.width }}
      className="pointer-events-none absolute top-1/2 left-0 h-11 rounded-full bg-teal shadow-[0_3px_0_var(--color-teal-dark)] transition-opacity duration-300 ease-standard data-[slide=true]:transition-[translate,width,opacity] data-[visible=false]:opacity-0"
    />
  );
}
