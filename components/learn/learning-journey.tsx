"use client";

import {
  type ReactNode,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useActiveUnit } from "@/hooks/use-active-unit";
import { useDragScroll } from "@/hooks/use-drag-scroll";
import { useMediaQuery } from "@/hooks/use-media-query";
import { GUIDE_TARGET_REVEAL_EVENT } from "@/lib/dashboard-guide";
import type { LanguageCode } from "@/lib/languages";
import {
  clampUnitIndex,
  findNewlyUnlockedUnitId,
  getPreviousUnitId,
  resolveNusaUnitId,
  WIDE_LAYOUT_QUERY,
} from "@/lib/learning-journey";
import type { PathUnit } from "@/lib/learning-path";
import {
  readPendingLessonCompletionRaw,
  subscribeLearningProgress,
} from "@/lib/learning-progress-storage";
import { getUnitTheme } from "@/lib/unit-theme";
import { CulturalBackdrop } from "./cultural-backdrop";
import { JourneyScrollbar } from "./journey-scrollbar";
import { LearnBanner } from "./learn-banner";
import { LearningPath } from "./learning-path";
import {
  getSegmentStatus,
  parsePendingLessonCompletion,
  type SegmentStatus,
} from "./path-geometry";
import { UnitMilestones } from "./unit-milestones";
import { UnitNavigator } from "./unit-navigator";
import { UnitPagination } from "./unit-pagination";

type LearningJourneyProps = {
  units: PathUnit[];
  languageCode: LanguageCode;
  /** Awal alamat halaman Pelajaran; Belajar Aksara memakai rute Pelajaran Aksara sendiri. */
  lessonBasePath?: string;
  /** Kontrol di atas kanvas, misalnya tab Kosakata | Aksara. */
  toolbar: ReactNode;
  /** Kartu pendamping (misalnya Peringkat) di luar kanvas jalur. */
  companions: ReactNode;
  /** Kontrol pojok kanan atas layar lebar, misalnya bar streak dan pengganti Bahasa Target. */
  headerActions: ReactNode;
};

/** Kanvas Jalur Belajar: semua unit berjajar mendatar di layar lebar dan tampil satu unit per halaman di layar sempit. */
export function LearningJourney({
  units,
  languageCode,
  lessonBasePath,
  toolbar,
  companions,
  headerActions,
}: LearningJourneyProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<Array<HTMLLIElement | null>>([]);
  const nusaPedestalRef = useRef<HTMLElement | null>(null);
  const unitLastPedestalRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const [chosenUnitId, setChosenUnitId] = useState<string | null>(null);
  const [openedUnitId, setOpenedUnitId] = useState<string | null>(null);
  const isWideLayout = useMediaQuery(WIDE_LAYOUT_QUERY);

  const rawPendingCompletion = useSyncExternalStore(
    subscribeLearningProgress,
    readPendingLessonCompletionRaw,
    () => null,
  );
  const pendingCompletion = parsePendingLessonCompletion(rawPendingCompletion);
  const pendingUnitId = pendingCompletion?.unitId ?? null;
  const unlockedUnitId = findNewlyUnlockedUnitId(units, pendingCompletion);
  // Di layar sempit Nusa bersorak dulu di Tes Unit; unit baru dibuka setelah pengguna menekan tombolnya.
  const isAwaitingUnlock =
    !isWideLayout && unlockedUnitId !== null && openedUnitId !== unlockedUnitId;
  const nusaUnitId = isAwaitingUnlock
    ? pendingUnitId
    : (unlockedUnitId ??
      resolveNusaUnitId({ units, chosenUnitId, pendingUnitId }));
  // Ingat unit yang baru terbuka atau unit dari pelajaran yang baru diulang, supaya Nusa tetap di sana setelah catatan pelajaran dihapus.
  const isUnitWorthRemembering =
    chosenUnitId === null || unlockedUnitId !== null;
  if (
    !isAwaitingUnlock &&
    pendingUnitId !== null &&
    nusaUnitId !== null &&
    isUnitWorthRemembering &&
    chosenUnitId !== nusaUnitId
  ) {
    setChosenUnitId(nusaUnitId);
  }
  const nusaUnitIndex = Math.max(
    0,
    units.findIndex((unit) => unit.id === nusaUnitId),
  );

  useDragScroll(scrollerRef);
  const { activeIndex, goToUnit } = useActiveUnit({
    rootRef,
    scrollerRef,
    panelRefs,
    initialIndex: nusaUnitIndex,
    unitCount: units.length,
  });
  const hasSeveralUnits = units.length > 1;
  const activeUnit = units[clampUnitIndex(activeIndex, units.length)];

  function showUnit(index: number) {
    if (isAwaitingUnlock && units[index]?.id === unlockedUnitId) {
      setOpenedUnitId(unlockedUnitId);
    }
    goToUnit(index);
  }

  const goToUnitRef = useRef(goToUnit);
  useEffect(() => {
    goToUnitRef.current = goToUnit;
  });

  // Saat Panduan Nusa menyorot pijakan aktif, otomatis geser ke unit tempat Nusa berdiri.
  useEffect(() => {
    function handleRevealTarget(event: Event) {
      const detail = (event as CustomEvent<{ targetId?: string }>).detail;
      if (detail?.targetId !== "learning-path") return;
      if (activeIndex === nusaUnitIndex) return;
      goToUnitRef.current(nusaUnitIndex);
      if (window.matchMedia(WIDE_LAYOUT_QUERY).matches) {
        event.preventDefault();
      }
    }

    window.addEventListener(GUIDE_TARGET_REVEAL_EVENT, handleRevealTarget);
    return () =>
      window.removeEventListener(GUIDE_TARGET_REVEAL_EVENT, handleRevealTarget);
  }, [activeIndex, nusaUnitIndex]);

  return (
    <div
      ref={rootRef}
      className="relative flex flex-1 flex-col overflow-clip lg:min-h-0"
    >
      <CulturalBackdrop theme={getUnitTheme(activeUnit?.title ?? "")} />
      <div className="relative z-10 flex min-w-0 flex-col gap-5 pt-6 pb-30 lg:min-h-0 lg:flex-1 lg:gap-2 lg:py-4">
        <div className="contents lg:flex lg:shrink-0 lg:items-start lg:justify-between lg:gap-4 lg:pr-8 lg:pl-sidebar-offset">
          <div className="contents lg:flex lg:flex-col lg:items-start lg:gap-3">
            <div className="px-4 lg:px-0">
              <LearnBanner languageCode={languageCode} unit={activeUnit} />
            </div>
            <div className="order-1 flex justify-center px-4 lg:order-none lg:px-0">
              {toolbar}
            </div>
          </div>
          <div className="contents lg:flex lg:flex-col lg:items-end lg:gap-3">
            <div className="hidden lg:block">{headerActions}</div>
            <div className="contents lg:flex lg:flex-row lg:flex-wrap lg:items-center lg:justify-end lg:gap-2.5">
              <div className="order-4 flex w-full flex-col gap-4 px-4 lg:order-none lg:w-auto lg:flex-row lg:items-center lg:gap-2.5 lg:px-0">
                {companions}
              </div>
            </div>
          </div>
        </div>

        {/* Kanvas membentang sampai tepi layar supaya jalan dan awan tidak terpotong. Ruang di kiri (selebar sidebar)
            dan kanan hanya berupa padding, jadi pijakan unit yang tampil tidak pernah berhenti di belakang monumen. */}
        <div className="relative order-3 lg:order-none lg:flex lg:min-h-0 lg:flex-1">
          <div
            ref={scrollerRef}
            className="relative lg:@container lg:flex lg:min-w-0 lg:flex-1 lg:scroll-pr-8 lg:scroll-pl-sidebar-offset lg:cursor-grab lg:snap-x lg:snap-mandatory lg:items-stretch lg:overflow-x-auto lg:overflow-y-hidden lg:overscroll-x-contain lg:[scrollbar-width:none] lg:data-[dragging=true]:cursor-grabbing lg:data-[dragging=true]:snap-none lg:data-[dragging=true]:select-none lg:data-[panning=true]:snap-none lg:[&::-webkit-scrollbar]:hidden"
          >
            <ol className="flex flex-col items-center lg:h-full lg:w-max lg:flex-row lg:items-stretch lg:gap-0 lg:pr-8 lg:pl-sidebar-offset">
              {units.map((unit, index) => (
                <li
                  key={unit.id}
                  ref={(panel) => {
                    panelRefs.current[index] = panel;
                  }}
                  aria-current={index === activeIndex ? "step" : undefined}
                  className={`${index === activeIndex ? "" : "hidden "}lg:flex lg:min-w-[calc(100cqw-var(--spacing-sidebar-offset)-2rem)] lg:shrink-0 lg:snap-start lg:snap-always lg:flex-col`}
                >
                  <LearningPath
                    unit={unit}
                    unitIndex={index}
                    nusaUnitIndex={nusaUnitIndex}
                    nusaPedestalRef={nusaPedestalRef}
                    scrollerRef={scrollerRef}
                    panelRefs={panelRefs}
                    unitLastPedestalRefs={unitLastPedestalRefs}
                    previousUnitId={getPreviousUnitId(units, index)}
                    incomingBridgeStatus={getBridgeStatus(units, index - 1)}
                    outgoingBridgeStatus={getBridgeStatus(units, index)}
                    isNusaUnit={unit.id === nusaUnitId}
                    isWideLayout={isWideLayout}
                    onOpenNextUnit={
                      isAwaitingUnlock && unit.id === pendingUnitId
                        ? () => showUnit(index + 1)
                        : undefined
                    }
                    onChooseUnit={setChosenUnitId}
                    languageCode={languageCode}
                    lessonBasePath={lessonBasePath}
                  />
                </li>
              ))}
            </ol>
          </div>
          {hasSeveralUnits && (
            <>
              <UnitNavigator
                unitCount={units.length}
                activeIndex={activeIndex}
                onGoToUnit={showUnit}
              />
              <UnitPagination
                units={units}
                activeIndex={activeIndex}
                onGoToUnit={showUnit}
                className="sticky bottom-22 z-40 mx-auto mt-4 w-fit lg:hidden"
              />
            </>
          )}
        </div>

        <JourneyScrollbar
          scrollerRef={scrollerRef}
          outfit={languageCode}
          milestones={
            <UnitMilestones
              units={units}
              activeIndex={activeIndex}
              languageCode={languageCode}
              onGoToUnit={showUnit}
            />
          }
          className="hidden shrink-0 lg:mr-8 lg:ml-sidebar-offset lg:block"
        />
      </div>
    </div>
  );
}

// Sambungan jalur dari Tes Unit ke pijakan pertama unit berikutnya.
function getBridgeStatus(
  units: PathUnit[],
  fromUnitIndex: number,
): SegmentStatus | null {
  const fromLesson = units[fromUnitIndex]?.lessons.at(-1);
  const toLesson = units[fromUnitIndex + 1]?.lessons[0];
  if (!fromLesson || !toLesson) return null;
  return getSegmentStatus(fromLesson, toLesson);
}
