"use client";

import { useEffect, useState } from "react";
import {
  findActiveSectionId,
  type SectionPosition,
} from "@/lib/landing-header";

// Section dianggap aktif setelah bagian atasnya melewati sepertiga atas layar, bukan saat baru mengintip.
const ACTIVATION_LINE_RATIO = 0.3;
// Toleransi pembulatan piksel saat mengecek apakah halaman sudah di dasar.
const PAGE_BOTTOM_TOLERANCE_PX = 2;

function readSectionPositions(
  sectionIds: readonly string[],
): SectionPosition[] {
  return sectionIds.flatMap((id) => {
    const section = document.getElementById(id);
    return section ? [{ id, top: section.getBoundingClientRect().top }] : [];
  });
}

function isPageScrolledToBottom() {
  const scrolledTo = window.scrollY + window.innerHeight;
  return (
    scrolledTo >=
    document.documentElement.scrollHeight - PAGE_BOTTOM_TOLERANCE_PX
  );
}

// Id section landing yang sedang dibaca, untuk menandai menu navbar yang sesuai.
export function useActiveSection(sectionIds: readonly string[]) {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    let frameId: number | null = null;

    function updateActiveId() {
      frameId = null;
      setActiveId(
        findActiveSectionId(
          readSectionPositions(sectionIds),
          window.innerHeight * ACTIVATION_LINE_RATIO,
          isPageScrolledToBottom(),
        ),
      );
    }

    function scheduleUpdate() {
      if (frameId === null) frameId = requestAnimationFrame(updateActiveId);
    }

    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (frameId !== null) cancelAnimationFrame(frameId);
    };
  }, [sectionIds]);

  return activeId;
}
