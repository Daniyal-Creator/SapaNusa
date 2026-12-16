"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useActiveSection } from "@/hooks/use-active-section";
import type { NavItem } from "./nav-item";

type DesktopNavLinksProps = {
  items: readonly NavItem[];
  hrefPrefix?: string;
};

// Menu section di navbar desktop; menu milik section yang sedang dibaca diberi garis emas.
export function DesktopNavLinks({
  items,
  hrefPrefix = "",
}: DesktopNavLinksProps) {
  const sectionIds = useMemo(() => items.map((item) => item.id), [items]);
  const activeId = useActiveSection(sectionIds);

  return items.map((item) => (
    <Link
      key={item.id}
      href={`${hrefPrefix}#${item.id}`}
      aria-current={item.id === activeId ? "location" : undefined}
      className="relative py-1 text-muted transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:scale-x-0 after:rounded-full after:bg-gold after:transition-transform after:duration-250 after:ease-standard hover:text-heading aria-[current=location]:text-heading aria-[current=location]:after:scale-x-100"
    >
      {item.label}
    </Link>
  ));
}
