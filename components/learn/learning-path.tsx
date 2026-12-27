"use client";

import { Check, ChevronRight, Lock, Play } from "lucide-react";
import Link from "next/link";
import {
  type CSSProperties,
  type ReactNode,
  type Ref,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";
import type { NusaMood } from "@/components/nusa/rigs";
import { Button, buttonClassName } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useLearningPathMotion } from "@/hooks/use-learning-path-motion";
import type { CssVariables } from "@/lib/css-variables";
import type { LanguageCode } from "@/lib/languages";
import type { LessonStatus, PathLesson, PathUnit } from "@/lib/learning-path";
import { UI_TEXT } from "@/lib/ui-text";
import {
  buildHorizontalNodePoints,
  buildHorizontalSegmentPath,
  buildIncomingBridgePath,
  buildNodePoints,
  buildSegmentPath,
  ENTRY_STEP_INDEX,
  FIRST_NODE_Y,
  getDepthLayer,
  getDepthScale,
  getEntryPoint,
  getExitPoint,
  getHopDurationMs,
  getHopFacing,
  getHorizontalGatePosition,
  getHorizontalHopFacing,
  getHorizontalLandmarkPosition,
  getHorizontalPathWidth,
  getLandmarkOffsetX,
  getNodeXOffset,
  getSegmentStatus,
  getUnitGatePosition,
  HORIZONTAL_BASELINE_Y,
  HORIZONTAL_BRIDGE_EXTENSION,
  HORIZONTAL_GATE_OFFSET_Y,
  HORIZONTAL_TRACK_HEIGHT,
  type HopKind,
  LANDMARK_OFFSET_Y,
  NUSA_FOOT_OFFSET_Y,
  PEDESTAL_HEIGHT,
  type Point,
  type SegmentStatus,
  SPACE_BELOW_LAST_NODE,
  STOP_CONNECTOR_CURVE_OFFSET_Y,
  STOP_CONNECTOR_START_OFFSET_Y,
  STOP_PAD_OFFSET_Y,
  STOP_PAD_RADIUS_X,
  STOP_PAD_RADIUS_Y,
  TRAIL_WIDTH,
  type UnitCelebrationStage,
} from "./path-geometry";
import { LockedUnitCover } from "./locked-unit-cover";
import { NusaPathJump, type ResponsiveFacing } from "./nusa-path-jump";
import { StepLandmark } from "./step-landmarks";
import {
  UnitLandingCelebration,
  UnitLeapTrail,
} from "./unit-celebration-burst";
import { UnitGate } from "./unit-gate";

const text = UI_TEXT.learn;

// Nusa baru meluncur setelah ancang-ancang dan sudah tiba saat pose turun selesai.
const JUMP_TRAVEL_START_RATIO = 0.3;
const JUMP_TRAVEL_END_RATIO = 0.72;

function getJumpTravelTiming(hopKind: HopKind): CSSProperties {
  const durationMs = getHopDurationMs(hopKind);
  return {
    transitionDelay: `${durationMs * JUMP_TRAVEL_START_RATIO}ms`,
    transitionDuration: `${durationMs * (JUMP_TRAVEL_END_RATIO - JUMP_TRAVEL_START_RATIO)}ms`,
    // Menyeberang unit berangkat pelan, bukan melesat di awal seperti lompatan pendek.
    ...(hopKind === "cross-unit" && {
      transitionTimingFunction: "ease-in-out",
    }),
  };
}

// Setiap elemen jalur punya dua posisi: tegak di layar sempit dan mendatar mulai `lg`.
const RESPONSIVE_POSITION_CLASS =
  "left-(--compact-left) top-(--compact-top) lg:left-(--wide-left) lg:top-(--wide-top)";
// Perspektif 2.5D khusus layar lebar: skala & lapisan z mengikuti kedalaman posisi Y.
const RESPONSIVE_DEPTH_CLASS = "lg:scale-(--wide-scale) lg:z-(--wide-z)";

const LOCKED_UNIT_PATH_CLASS = "opacity-70 saturate-[0.35]";

/** Posisi tegak memakai geseran dari tengah kotak jalur; posisi mendatar memakai koordinat dari kiri dan kedalaman 2.5D. */
function responsivePosition(
  compact: { offsetX: number; top: number },
  wide: Point,
  wideDepthY: number = wide.y,
): CssVariables {
  return {
    "--compact-left": `calc(50% + ${compact.offsetX}px)`,
    "--compact-top": `${compact.top}px`,
    "--wide-left": `${wide.x}px`,
    "--wide-top": `${wide.y}px`,
    "--wide-scale": String(getDepthScale(wideDepthY)),
    "--wide-z": String(getDepthLayer(wideDepthY)),
  };
}

const PEDESTAL_STATUS_CLASSES: Record<LessonStatus, string> = {
  completed:
    "border-gold-light bg-gold text-heading shadow-[0_7px_0_var(--color-map-mid),0_12px_18px_-4px_rgb(122_55_2/0.24)] hover:-translate-y-0.5 active:translate-y-1 active:shadow-[0_3px_0_var(--color-map-mid)]",
  current:
    "border-gold bg-primary text-page shadow-[0_8px_0_var(--color-heading)] motion-safe:animate-pedestal-pulse hover:-translate-y-0.5 active:translate-y-1 active:shadow-[0_3px_0_var(--color-heading)]",
  locked:
    "border-card-shadow bg-surface-strong text-muted shadow-[0_6px_0_var(--color-card-shadow)] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[0_3px_0_var(--color-card-shadow)]",
};

const INNER_RIM_CLASSES: Record<LessonStatus, string> = {
  completed: "border-page/45",
  current: "border-gold/55",
  locked: "border-card-shadow/55",
};

const LABEL_STATUS_CLASSES: Record<LessonStatus, string> = {
  completed: "border-border-deco/60 bg-page/92 text-heading",
  current: "border-primary/40 bg-highlight/95 text-heading shadow-xs",
  locked: "border-border-deco/35 bg-page/80 text-muted",
};

const STOP_PAD_CLASSES: Record<LessonStatus, string> = {
  completed: "fill-surface/90 stroke-border-deco/45",
  current: "fill-highlight/55 stroke-gold/65",
  locked: "fill-surface/55 stroke-border-deco/25",
};

type LearningPathProps = {
  unit: PathUnit;
  unitIndex: number;
  nusaUnitIndex: number;
  /** Elemen pijakan terakhir tempat Nusa berdiri, dibagi antarunit agar lompatan lintas unit berangkat tepat dari pijakan itu. */
  nusaPedestalRef: RefObject<HTMLElement | null>;
  scrollerRef: RefObject<HTMLDivElement | null>;
  panelRefs: RefObject<Array<HTMLLIElement | null>>;
  /** Peta pijakan terakhir (Tes Unit) tiap unit untuk titik awal lompatan pembukaan unit baru. */
  unitLastPedestalRefs: RefObject<Record<string, HTMLLIElement | null>>;
  previousUnitId: string | null;
  /** Status sambungan jalur masuk dari Tes Unit sebelumnya. */
  incomingBridgeStatus: SegmentStatus | null;
  /** Status sambungan jalur keluar menuju pijakan pertama unit berikutnya. */
  outgoingBridgeStatus: SegmentStatus | null;
  isNusaUnit: boolean;
  isWideLayout: boolean;
  /** Hanya ada saat Tes Unit unit ini baru lulus di layar sempit dan unit berikutnya menunggu dibuka. */
  onOpenNextUnit?: () => void;
  onChooseUnit: (unitId: string) => void;
  languageCode: LanguageCode;
  /** Awal alamat halaman Pelajaran; Belajar Aksara memakai rute Pelajaran Aksara sendiri. */
  lessonBasePath?: string;
};

export function LearningPath({
  unit,
  unitIndex,
  nusaUnitIndex,
  nusaPedestalRef,
  scrollerRef,
  panelRefs,
  unitLastPedestalRefs,
  previousUnitId,
  incomingBridgeStatus,
  outgoingBridgeStatus,
  isNusaUnit,
  isWideLayout,
  onOpenNextUnit,
  onChooseUnit,
  languageCode,
  lessonBasePath = "/belajar",
}: LearningPathProps) {
  const [selectedLesson, setSelectedLesson] = useState<PathLesson | null>(null);
  const gateRef = useRef<HTMLDivElement>(null);
  const entryRef = useRef<HTMLDivElement>(null);
  const coverLockRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const pedestalRefs = useRef<Array<HTMLLIElement | null>>([]);

  const points = buildNodePoints(unit.lessons);
  const widePoints = buildHorizontalNodePoints(unit.lessons);
  const entryPoint = getEntryPoint();
  const lastPoint = points[points.length - 1];
  const lastWidePoint = widePoints.at(-1);
  const pathHeight = (lastPoint?.y ?? FIRST_NODE_Y) + SPACE_BELOW_LAST_NODE;
  const pathWidth = getHorizontalPathWidth(widePoints);
  const exitPoint = getExitPoint(lastPoint?.y ?? FIRST_NODE_Y, pathWidth);
  const unitTestIndex = unit.lessons.findIndex((lesson) => lesson.isUnitTest);
  const hasUnitGate = unitTestIndex > 0;
  const gatePosition = hasUnitGate
    ? getUnitGatePosition(points, unit.lessons, unitTestIndex)
    : null;
  const wideGatePosition = hasUnitGate
    ? getHorizontalGatePosition(widePoints, unitTestIndex)
    : null;
  const isLockedUnit = unit.status === "locked";
  const pathSize: CssVariables = {
    "--compact-height": `${pathHeight}px`,
    "--wide-height": `${HORIZONTAL_TRACK_HEIGHT}px`,
    "--wide-width": `${pathWidth}px`,
  };

  const motion = useLearningPathMotion({
    unit,
    unitIndex,
    nusaUnitIndex,
    previousUnitId,
    isNusaUnit,
    isWideLayout,
    isAwaitingNextUnit: onOpenNextUnit !== undefined,
    unitTestIndex,
    gateRef,
    entryRef,
    coverLockRef,
    trackRef,
    nusaPedestalRef,
    scrollerRef,
    panelRefs,
    unitLastPedestalRefs,
    pedestalRefs,
  });
  const { centerStep } = motion;
  const selectedLessonIndex = selectedLesson
    ? unit.lessons.findIndex((lesson) => lesson.id === selectedLesson.id)
    : -1;

  // Jalankan scroll setelah Dialog memanggil showModal() agar overflow lock tidak memutus animasi scroll.
  useEffect(() => {
    if (selectedLessonIndex < 0) return;
    centerStep(selectedLessonIndex);
  }, [selectedLessonIndex, centerStep]);

  const nusaIndex = motion.activeNusaIndex;
  const isNusaAtEntry = nusaIndex === ENTRY_STEP_INDEX;
  const isNusaAtExit = nusaIndex >= unit.lessons.length;

  useEffect(() => {
    if (!isNusaUnit) return;
    const pedestal = pedestalRefs.current[nusaIndex];
    if (pedestal) nusaPedestalRef.current = pedestal;
  }, [isNusaUnit, nusaIndex, nusaPedestalRef]);

  const measuredOrigin = motion.isPlacingCrossUnit
    ? motion.crossUnitOrigin
    : motion.isPlacingUnitUnlock
      ? motion.unitUnlockOrigin
      : null;
  const nusaCompactOffsetX = measuredOrigin
    ? measuredOrigin.compact.offsetX
    : getNodeXOffset(nusaIndex, unit.lessons);
  const nusaVerticalY = measuredOrigin
    ? measuredOrigin.compact.y
    : isNusaAtEntry
      ? entryPoint.vertical.y
      : isNusaAtExit
        ? exitPoint.vertical.y
        : points[nusaIndex]?.y;
  const nusaWidePoint = measuredOrigin
    ? measuredOrigin.wide
    : isNusaAtEntry
      ? entryPoint.horizontal
      : isNusaAtExit
        ? exitPoint.horizontal
        : widePoints[nusaIndex];

  function handleSelectLesson(lesson: PathLesson, index: number) {
    setSelectedLesson(lesson);
    motion.moveNusaToStep(lesson, index);
    if (!isNusaUnit && lesson.status !== "locked") onChooseUnit(unit.id);
  }

  function handleStartLesson() {
    setSelectedLesson(null);
    motion.recordBeforeStart();
  }

  return (
    <section
      aria-labelledby={`unit-heading-${unit.id}`}
      className="relative flex flex-col items-center gap-2 lg:h-full lg:w-full lg:items-start lg:gap-0"
    >
      <h2 id={`unit-heading-${unit.id}`} className="sr-only">
        {text.unitLabel(unit.order, unit.title)}
      </h2>

      <div className="relative flex w-full justify-center lg:flex-1 lg:items-center">
        {/* Lapisan jalur mendatar dipotong khusus di tepi slide agar sambungan mulus tanpa memotong Nusa saat melompat antarunit. */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 hidden lg:flex lg:items-center lg:justify-center lg:overflow-x-clip ${isLockedUnit ? LOCKED_UNIT_PATH_CLASS : ""}`}
        >
          <div
            className="relative h-(--wide-height) w-(--wide-width)"
            style={pathSize}
          >
            <TrailSvg
              width={pathWidth}
              height={HORIZONTAL_TRACK_HEIGHT}
              className="left-0"
              variant="road"
              segments={[
                ...(incomingBridgeStatus && widePoints[0]
                  ? [
                      {
                        key: "incoming-bridge",
                        pathData: buildIncomingBridgePath(widePoints[0]),
                        status: incomingBridgeStatus,
                      },
                    ]
                  : []),
                ...buildTrailSegments(
                  widePoints,
                  unit.lessons,
                  buildHorizontalSegmentPath,
                ),
                ...(outgoingBridgeStatus && lastWidePoint
                  ? [
                      {
                        key: "outgoing-bridge",
                        pathData: buildHorizontalSegmentPath(lastWidePoint, {
                          x: pathWidth + HORIZONTAL_BRIDGE_EXTENSION,
                          y: lastWidePoint.y,
                        }),
                        status: outgoingBridgeStatus,
                      },
                    ]
                  : []),
              ]}
            />
          </div>
        </div>

        <div
          ref={trackRef}
          className={`relative h-(--compact-height) w-[328px] transition-[opacity,filter] duration-500 ease-standard sm:w-[440px] lg:h-(--wide-height) lg:w-(--wide-width) ${isLockedUnit ? LOCKED_UNIT_PATH_CLASS : ""}`}
          style={pathSize}
        >
          <TrailSvg
            width={TRAIL_WIDTH}
            height={pathHeight}
            className="left-1/2 -translate-x-1/2 lg:hidden"
            segments={buildTrailSegments(
              points,
              unit.lessons,
              buildSegmentPath,
            )}
          >
            <StopPads points={points} lessons={unit.lessons} />
          </TrailSvg>

          {previousUnitId && (
            <div
              ref={entryRef}
              aria-hidden="true"
              className={`pointer-events-none absolute size-px ${RESPONSIVE_POSITION_CLASS}`}
              style={responsivePosition(
                { offsetX: 0, top: entryPoint.vertical.y },
                entryPoint.horizontal,
              )}
            />
          )}

          {unit.lessons.map((lesson, index) => {
            if (lesson.isUnitTest) return null;
            const wideLandmark = getHorizontalLandmarkPosition(
              index,
              widePoints,
              unit.lessons,
            );
            const isDistantLandmark = wideLandmark.y < HORIZONTAL_BASELINE_Y;
            return (
              <div
                key={`landmark-${lesson.id}`}
                className={`absolute z-10 w-20 -translate-x-1/2 origin-bottom sm:w-24 lg:w-28 ${RESPONSIVE_POSITION_CLASS} ${RESPONSIVE_DEPTH_CLASS} ${isDistantLandmark ? "lg:opacity-85" : ""}`}
                style={responsivePosition(
                  {
                    offsetX: getLandmarkOffsetX(index, unit.lessons),
                    top: points[index].y - LANDMARK_OFFSET_Y,
                  },
                  wideLandmark,
                )}
              >
                <StepLandmark
                  languageCode={languageCode}
                  stepIndex={index}
                  status={lesson.status}
                />
              </div>
            );
          })}

          {gatePosition && wideGatePosition && (
            <div
              ref={gateRef}
              className={`pointer-events-none absolute z-15 w-30 -translate-x-1/2 origin-bottom sm:w-34 lg:w-32 ${RESPONSIVE_POSITION_CLASS} ${RESPONSIVE_DEPTH_CLASS}`}
              style={responsivePosition(
                { offsetX: gatePosition.offsetX, top: gatePosition.top },
                wideGatePosition,
                wideGatePosition.y + HORIZONTAL_GATE_OFFSET_Y,
              )}
            >
              <UnitGate
                languageCode={languageCode}
                status={unit.lessons[unitTestIndex].status}
                phase={motion.gatePhase}
              />
            </div>
          )}

          {/* Pijakan di balik awan tidak bisa ditekan atau difokus sampai unitnya terbuka. */}
          <ol inert={motion.coverPhase !== "hidden"}>
            {unit.lessons.map((lesson, index) => (
              <PedestalNode
                key={lesson.id}
                nodeRef={(node) => {
                  pedestalRefs.current[index] = node;
                  if (index === unit.lessons.length - 1) {
                    unitLastPedestalRefs.current[unit.id] = node;
                  }
                }}
                lesson={lesson}
                position={responsivePosition(
                  {
                    offsetX: getNodeXOffset(index, unit.lessons),
                    top: points[index].y - PEDESTAL_HEIGHT / 2,
                  },
                  {
                    x: widePoints[index].x,
                    y: widePoints[index].y - PEDESTAL_HEIGHT / 2,
                  },
                  widePoints[index].y,
                )}
                isNusaHere={isNusaUnit && index === nusaIndex}
                onSelect={() => handleSelectLesson(lesson, index)}
              />
            ))}
          </ol>

          {isNusaUnit && nusaVerticalY !== undefined && nusaWidePoint && (
            <NusaOverlay
              languageCode={languageCode}
              mood={
                motion.celebrationStage === "landed"
                  ? "happy"
                  : getNusaMood(selectedLesson)
              }
              celebrationStage={motion.celebrationStage}
              position={responsivePosition(
                {
                  offsetX: nusaCompactOffsetX,
                  top: nusaVerticalY + NUSA_FOOT_OFFSET_Y,
                },
                {
                  x: nusaWidePoint.x,
                  y: nusaWidePoint.y + NUSA_FOOT_OFFSET_Y,
                },
                nusaWidePoint.y,
              )}
              facing={{
                compact: getHopFacing(
                  motion.crossUnitOrigin
                    ? motion.crossUnitOrigin.compact.offsetX
                    : getNodeXOffset(motion.hopFromIndex, unit.lessons),
                  getNodeXOffset(nusaIndex, unit.lessons),
                ),
                wide: motion.crossUnitOrigin
                  ? getHopFacing(motion.crossUnitOrigin.wide.x, nusaWidePoint.x)
                  : getHorizontalHopFacing(motion.hopFromIndex, nusaIndex),
              }}
              hopCount={motion.hopCount}
              hopKind={motion.hopKind}
              isTransitionEnabled={motion.isTransitionEnabled}
              isBehindCover={motion.coverPhase !== "hidden"}
            />
          )}
        </div>

        {motion.coverPhase !== "hidden" && (
          <LockedUnitCover
            phase={motion.coverPhase}
            previousUnitOrder={unit.order - 1}
            lockRef={coverLockRef}
          />
        )}
      </div>

      {onOpenNextUnit && (
        <Button
          variant="gold"
          className="relative z-30 motion-safe:animate-speech-pop"
          onClick={onOpenNextUnit}
        >
          {text.openUnit(unit.order + 1)}
          <ChevronRight aria-hidden="true" className="size-5" />
        </Button>
      )}

      <Dialog
        variant="sheet"
        open={selectedLesson !== null}
        onClose={() => setSelectedLesson(null)}
        title={selectedLesson?.title ?? ""}
      >
        {selectedLesson && (
          <LessonDetails
            lesson={selectedLesson}
            href={`${lessonBasePath}/${unit.id}/${selectedLesson.id}`}
            onStart={handleStartLesson}
            onLater={() => setSelectedLesson(null)}
          />
        )}
      </Dialog>
    </section>
  );
}

type PedestalNodeProps = {
  nodeRef?: Ref<HTMLLIElement>;
  lesson: PathLesson;
  position: CssVariables;
  isNusaHere: boolean;
  onSelect: () => void;
};

function PedestalNode({
  nodeRef,
  lesson,
  position,
  isNusaHere,
  onSelect,
}: PedestalNodeProps) {
  return (
    <li
      ref={nodeRef}
      data-guide-target={isNusaHere ? "learning-path" : undefined}
      className={`absolute flex w-36 -translate-x-1/2 origin-top flex-col items-center ${RESPONSIVE_POSITION_CLASS} ${RESPONSIVE_DEPTH_CLASS} ${isNusaHere ? "z-25" : "z-15"}`}
      style={position}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[46px] hidden h-3.5 w-[94px] rounded-full bg-heading/14 blur-[2px] lg:block"
      />
      <button
        type="button"
        aria-label={`${lesson.title}, ${text.lessonStatus[lesson.status]}`}
        onClick={onSelect}
        className={`relative flex h-[54px] w-[88px] cursor-pointer items-center justify-center rounded-full border-2 transition duration-150 ease-standard ${PEDESTAL_STATUS_CLASSES[lesson.status]}`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-1.5 rounded-full border border-dashed ${INNER_RIM_CLASSES[lesson.status]}`}
        />
        {isNusaHere ? (
          <StepActionBadge status={lesson.status} />
        ) : (
          <NodeIcon status={lesson.status} />
        )}
      </button>

      <span
        aria-hidden="true"
        className={`mt-3 rounded-full border px-2.5 py-0.5 text-center text-xs font-extrabold backdrop-blur-[2px] ${LABEL_STATUS_CLASSES[lesson.status]}`}
      >
        {lesson.title}
      </span>
    </li>
  );
}

type NusaOverlayProps = {
  languageCode: LanguageCode;
  mood: NusaMood;
  celebrationStage: UnitCelebrationStage;
  position: CssVariables;
  facing: ResponsiveFacing;
  hopCount: number;
  hopKind: HopKind;
  isTransitionEnabled: boolean;
  /** Di layar sempit Nusa baru muncul setelah awan unitnya pergi; di layar lebar ia masih berdiri di unit lama. */
  isBehindCover: boolean;
};

function NusaOverlay({
  languageCode,
  mood,
  celebrationStage,
  position,
  facing,
  hopCount,
  hopKind,
  isTransitionEnabled,
  isBehindCover,
}: NusaOverlayProps) {
  const travelTiming = isTransitionEnabled
    ? getJumpTravelTiming(hopKind)
    : undefined;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute z-30 ${RESPONSIVE_POSITION_CLASS} ${isBehindCover ? "max-lg:invisible" : ""} ${
        isTransitionEnabled ? "transition-[left,top] ease-standard" : ""
      }`}
      style={{
        ...position,
        ...travelTiming,
      }}
    >
      <div
        className={`relative w-[78px] -translate-x-1/2 -translate-y-full origin-bottom sm:w-[86px] lg:scale-(--wide-scale) ${
          isTransitionEnabled ? "transition-[scale] ease-standard" : ""
        }`}
        style={travelTiming}
      >
        {celebrationStage === "leaping" && <UnitLeapTrail />}
        {celebrationStage === "landed" && <UnitLandingCelebration />}
        <NusaPathJump
          key={hopCount}
          outfit={languageCode}
          mood={mood}
          facing={facing}
          hopCount={hopCount}
          hopKind={hopKind}
        />
      </div>
    </div>
  );
}

type TrailSegmentSpec = {
  key: string;
  pathData: string;
  status: SegmentStatus;
};

function buildTrailSegments(
  points: Point[],
  lessons: PathLesson[],
  buildPath: (previous: Point, point: Point) => string,
): TrailSegmentSpec[] {
  return points.slice(1).map((point, index) => ({
    key: lessons[index + 1].id,
    pathData: buildPath(points[index], point),
    status: getSegmentStatus(lessons[index], lessons[index + 1]),
  }));
}

type TrailSvgProps = {
  width: number;
  height: number;
  className: string;
  variant?: "compact" | "road";
  segments: TrailSegmentSpec[];
  children?: ReactNode;
};

function TrailSvg({
  width,
  height,
  className,
  variant = "compact",
  segments,
  children,
}: TrailSvgProps) {
  return (
    <svg
      aria-hidden="true"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={`pointer-events-none absolute top-0 overflow-visible ${className}`}
    >
      {children}
      {variant === "road" ? (
        <ScenicRoadLayers segments={segments} />
      ) : (
        segments.map((segment) => (
          <TrailSegment
            key={segment.key}
            pathData={segment.pathData}
            status={segment.status}
          />
        ))
      )}
    </svg>
  );
}

// Jalan setapak berlapis di layar lebar: bayangan tanah, tepian jalan, permukaan krem/emas, lalu garis progres di tengah.
function ScenicRoadLayers({ segments }: { segments: TrailSegmentSpec[] }) {
  return (
    <>
      <g transform="translate(0 7)">
        {segments.map(({ key, pathData, status }) => (
          <path
            key={`${key}-shadow`}
            d={pathData}
            fill="none"
            strokeWidth={status === "locked" ? "24" : "30"}
            strokeLinecap="round"
            className={
              status === "locked" ? "stroke-heading/6" : "stroke-heading/12"
            }
          />
        ))}
      </g>
      <g>
        {segments.map(({ key, pathData, status }) => (
          <path
            key={`${key}-bank`}
            d={pathData}
            fill="none"
            strokeWidth={status === "locked" ? "22" : "26"}
            strokeLinecap="round"
            className={
              status === "locked"
                ? "stroke-border-deco/30"
                : "stroke-border-deco/55"
            }
          />
        ))}
      </g>
      <g>
        {segments.map(({ key, pathData, status }) => (
          <path
            key={`${key}-surface`}
            d={pathData}
            fill="none"
            strokeWidth={status === "locked" ? "15" : "18"}
            strokeLinecap="round"
            className={
              status === "completed"
                ? "stroke-highlight/95"
                : status === "active"
                  ? "stroke-surface/95"
                  : "stroke-surface/75"
            }
          />
        ))}
      </g>
      <g>
        {segments.map(({ key, pathData, status }) => (
          <path
            key={`${key}-guide`}
            d={pathData}
            fill="none"
            strokeWidth={
              status === "completed"
                ? "6.5"
                : status === "active"
                  ? "5.5"
                  : "4.5"
            }
            strokeDasharray={
              status === "active"
                ? "9 12"
                : status === "locked"
                  ? "2 12"
                  : undefined
            }
            strokeLinecap="round"
            className={
              status === "completed"
                ? "stroke-gold"
                : status === "active"
                  ? "motion-safe:animate-trail-flow stroke-accent-brown"
                  : "stroke-border-deco/65"
            }
          />
        ))}
      </g>
    </>
  );
}

function StopPads({
  points,
  lessons,
}: {
  points: Point[];
  lessons: PathLesson[];
}) {
  return lessons.map((lesson, index) => {
    if (lesson.isUnitTest) return null;
    const point = points[index];
    const landmarkX = TRAIL_WIDTH / 2 + getLandmarkOffsetX(index, lessons);
    const midX = (point.x + landmarkX) / 2;

    return (
      <g key={`stop-${lesson.id}`}>
        <ellipse
          cx={midX}
          cy={point.y + STOP_PAD_OFFSET_Y}
          rx={STOP_PAD_RADIUS_X}
          ry={STOP_PAD_RADIUS_Y}
          strokeWidth="1.5"
          strokeDasharray="4 5"
          className={STOP_PAD_CLASSES[lesson.status]}
        />
        <path
          d={`M ${point.x} ${point.y + STOP_CONNECTOR_START_OFFSET_Y} Q ${midX} ${point.y + STOP_CONNECTOR_CURVE_OFFSET_Y} ${landmarkX} ${point.y + STOP_PAD_OFFSET_Y}`}
          fill="none"
          strokeWidth="3"
          strokeDasharray="3 6"
          strokeLinecap="round"
          className="stroke-border-deco/75"
        />
      </g>
    );
  });
}

function TrailSegment({
  pathData,
  status,
}: {
  pathData: string;
  status: SegmentStatus;
}) {
  if (status === "locked") {
    return (
      <path
        d={pathData}
        fill="none"
        strokeWidth="5"
        strokeDasharray="2 12"
        strokeLinecap="round"
        className="stroke-border-deco/65"
      />
    );
  }

  return (
    <g>
      <path
        d={pathData}
        fill="none"
        strokeWidth="12"
        strokeLinecap="round"
        className="stroke-surface-strong/90"
      />
      <path
        d={pathData}
        fill="none"
        strokeWidth={status === "completed" ? "6" : "5.5"}
        strokeDasharray={status === "active" ? "8 12" : undefined}
        strokeLinecap="round"
        className={
          status === "completed"
            ? "stroke-gold"
            : "motion-safe:animate-trail-flow stroke-accent-brown"
        }
      />
    </g>
  );
}

function StepActionBadge({ status }: { status: LessonStatus }) {
  const isCompleted = status === "completed";
  return (
    <span
      aria-hidden="true"
      className={`absolute -right-1 -bottom-1.5 flex size-7 items-center justify-center rounded-full border-2 border-page shadow-xs ${
        isCompleted ? "bg-success text-page" : "bg-gold text-heading"
      }`}
    >
      {isCompleted ? (
        <Check className="size-4 stroke-3" />
      ) : (
        <Play className="size-3.5 translate-x-0.5 fill-current" />
      )}
    </span>
  );
}

type LessonDetailsProps = {
  lesson: PathLesson;
  href: string;
  onStart: () => void;
  onLater: () => void;
};

function LessonDetails({ lesson, href, onStart, onLater }: LessonDetailsProps) {
  if (lesson.status === "locked") {
    return (
      <>
        <p className="flex items-start gap-2 text-muted">
          <Lock className="mt-1 size-4 shrink-0" />
          {lesson.isUnitTest ? text.lockedUnitTest : text.lockedLesson}
        </p>
        <Button variant="secondary" onClick={onLater}>
          {text.understood}
        </Button>
      </>
    );
  }

  return (
    <>
      <p className="text-muted">{lesson.description}</p>
      <span className="self-start rounded-full bg-highlight px-3 py-1 text-sm font-bold">
        {UI_TEXT.xpReward(lesson.xpReward)}
      </span>
      <div className="flex gap-2">
        <Button variant="secondary" className="flex-1 px-4" onClick={onLater}>
          {text.later}
        </Button>
        <Link
          href={href}
          onClick={onStart}
          className={buttonClassName("primary", "flex-2 px-4")}
        >
          {lesson.status === "completed" ? text.repeatLesson : text.startLesson}
        </Link>
      </div>
    </>
  );
}

function NodeIcon({ status }: { status: LessonStatus }) {
  if (status === "completed") return <Check className="size-7 stroke-3" />;
  if (status === "current") return <Play className="size-6 fill-current" />;
  return <Lock className="size-5" />;
}

// Melambai adalah tampilan diam Nusa; ia baru bersorak setelah sebuah babak dipilih.
function getNusaMood(selectedLesson: PathLesson | null): NusaMood {
  if (selectedLesson === null) return "wave";
  return selectedLesson.status === "locked" ? "think" : "happy";
}
