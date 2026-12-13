"use client";

import { Check, Lock, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type Ref } from "react";
import type { NusaMood } from "@/components/nusa/rigs";
import { Button, buttonClassName } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Ribbon } from "@/components/ui/ribbon";
import { useLearningPathMotion } from "@/hooks/use-learning-path-motion";
import type { LanguageCode } from "@/lib/languages";
import type { LessonStatus, PathLesson, PathUnit } from "@/lib/learning-path";
import { UI_TEXT } from "@/lib/ui-text";
import {
  buildNodePoints,
  buildSegmentPath,
  FIRST_NODE_Y,
  getLandmarkOffsetX,
  getNodeXOffset,
  getHopFacing,
  getSegmentStatus,
  getUnitGatePosition,
  type HopFacing,
  LANDMARK_OFFSET_Y,
  NUSA_FOOT_OFFSET_Y,
  PATH_JUMP_DURATION_MS,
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
} from "./path-geometry";
import { NusaPathJump } from "./nusa-path-jump";
import { StepLandmark } from "./step-landmarks";
import { UnitGate } from "./unit-gate";

const text = UI_TEXT.learn;

// Nusa baru meluncur setelah ancang-ancang dan sudah tiba saat pose turun selesai.
const JUMP_TRAVEL_START_RATIO = 0.3;
const JUMP_TRAVEL_END_RATIO = 0.72;
const JUMP_TRAVEL_TIMING = {
  transitionDelay: `${PATH_JUMP_DURATION_MS * JUMP_TRAVEL_START_RATIO}ms`,
  transitionDuration: `${PATH_JUMP_DURATION_MS * (JUMP_TRAVEL_END_RATIO - JUMP_TRAVEL_START_RATIO)}ms`,
};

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
  languageCode: LanguageCode;
  /** Awal alamat halaman Pelajaran; Belajar Aksara memakai rute Pelajaran Aksara sendiri. */
  lessonBasePath?: string;
};

export function LearningPath({
  unit,
  languageCode,
  lessonBasePath = "/belajar",
}: LearningPathProps) {
  const [selectedLesson, setSelectedLesson] = useState<PathLesson | null>(null);
  const gateRef = useRef<HTMLDivElement>(null);
  const pedestalRefs = useRef<Array<HTMLLIElement | null>>([]);

  const points = buildNodePoints(unit.lessons);
  const lastPoint = points[points.length - 1];
  const pathHeight = (lastPoint?.y ?? FIRST_NODE_Y) + SPACE_BELOW_LAST_NODE;
  const unitTestIndex = unit.lessons.findIndex((lesson) => lesson.isUnitTest);
  const hasUnitGate = unitTestIndex > 0;
  const gatePosition = hasUnitGate
    ? getUnitGatePosition(points, unit.lessons, unitTestIndex)
    : null;

  const motion = useLearningPathMotion(
    unit,
    unitTestIndex,
    gateRef,
    pedestalRefs,
  );
  const { centerStep } = motion;
  const selectedLessonIndex = selectedLesson
    ? unit.lessons.findIndex((lesson) => lesson.id === selectedLesson.id)
    : -1;

  // Jalankan scroll setelah Dialog memanggil showModal() agar overflow lock tidak memutus animasi scroll.
  useEffect(() => {
    if (selectedLessonIndex < 0) return;
    centerStep(selectedLessonIndex);
  }, [selectedLessonIndex, centerStep]);

  const nusaPoint = points[motion.activeNusaIndex];
  const nusaOffset = getNodeXOffset(motion.activeNusaIndex, unit.lessons);

  function handleSelectLesson(lesson: PathLesson, index: number) {
    setSelectedLesson(lesson);
    motion.moveNusaToStep(lesson, index);
  }

  function handleStartLesson() {
    setSelectedLesson(null);
    motion.recordBeforeStart();
  }

  return (
    <section
      aria-labelledby="learning-path-heading"
      className="flex flex-col items-center gap-2"
    >
      <h2 id="learning-path-heading">
        <Ribbon>{text.unitLabel(unit.order, unit.title)}</Ribbon>
      </h2>
      <p className="rounded-full bg-page/85 px-3 py-0.5 text-sm font-semibold text-muted backdrop-blur-[2px]">
        {text.unitProgress(unit.completedCount, unit.lessons.length)}
      </p>

      <div
        className="relative w-[328px] sm:w-[440px]"
        style={{ height: pathHeight }}
      >
        <TrailSvg points={points} lessons={unit.lessons} height={pathHeight} />

        {unit.lessons.map((lesson, index) => {
          if (lesson.isUnitTest) return null;
          return (
            <div
              key={`landmark-${lesson.id}`}
              className="absolute z-10 w-20 -translate-x-1/2 sm:w-24"
              style={{
                left: `calc(50% + ${getLandmarkOffsetX(index, unit.lessons)}px)`,
                top: points[index].y - LANDMARK_OFFSET_Y,
              }}
            >
              <StepLandmark
                languageCode={languageCode}
                stepIndex={index}
                status={lesson.status}
              />
            </div>
          );
        })}

        {gatePosition && (
          <div
            ref={gateRef}
            className="pointer-events-none absolute z-15 w-30 -translate-x-1/2 sm:w-34"
            style={{
              left: `calc(50% + ${gatePosition.offsetX}px)`,
              top: gatePosition.top,
            }}
          >
            <UnitGate
              languageCode={languageCode}
              status={unit.lessons[unitTestIndex].status}
              phase={motion.gatePhase}
            />
          </div>
        )}

        <ol>
          {unit.lessons.map((lesson, index) => (
            <PedestalNode
              key={lesson.id}
              nodeRef={(node) => {
                pedestalRefs.current[index] = node;
              }}
              lesson={lesson}
              offsetX={getNodeXOffset(index, unit.lessons)}
              centerY={points[index].y}
              isNusaHere={index === motion.activeNusaIndex}
              onSelect={() => handleSelectLesson(lesson, index)}
            />
          ))}
        </ol>

        {nusaPoint && (
          <NusaOverlay
            languageCode={languageCode}
            mood={getNusaMood(selectedLesson)}
            offsetX={nusaOffset}
            centerY={nusaPoint.y}
            facing={getHopFacing(
              getNodeXOffset(motion.hopFromIndex, unit.lessons),
              nusaOffset,
            )}
            hopCount={motion.hopCount}
            isTransitionEnabled={motion.isTransitionEnabled}
          />
        )}
      </div>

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
  offsetX: number;
  centerY: number;
  isNusaHere: boolean;
  onSelect: () => void;
};

function PedestalNode({
  nodeRef,
  lesson,
  offsetX,
  centerY,
  isNusaHere,
  onSelect,
}: PedestalNodeProps) {
  return (
    <li
      ref={nodeRef}
      data-guide-target={isNusaHere ? "learning-path" : undefined}
      className={`absolute flex w-36 -translate-x-1/2 flex-col items-center ${isNusaHere ? "z-20" : "z-15"}`}
      style={{
        left: `calc(50% + ${offsetX}px)`,
        top: centerY - PEDESTAL_HEIGHT / 2,
      }}
    >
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
  offsetX: number;
  centerY: number;
  facing: HopFacing;
  hopCount: number;
  isTransitionEnabled: boolean;
};

function NusaOverlay({
  languageCode,
  mood,
  offsetX,
  centerY,
  facing,
  hopCount,
  isTransitionEnabled,
}: NusaOverlayProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute top-0 left-1/2 z-30 ${
        isTransitionEnabled ? "transition-transform ease-standard" : ""
      }`}
      style={{
        transform: `translate3d(${offsetX}px, ${centerY + NUSA_FOOT_OFFSET_Y}px, 0)`,
        ...(isTransitionEnabled && JUMP_TRAVEL_TIMING),
      }}
    >
      <div className="w-[78px] -translate-x-1/2 -translate-y-full sm:w-[86px]">
        <NusaPathJump
          key={hopCount}
          outfit={languageCode}
          mood={mood}
          facing={facing}
          hopCount={hopCount}
        />
      </div>
    </div>
  );
}

type TrailSvgProps = {
  points: Point[];
  lessons: PathLesson[];
  height: number;
};

function TrailSvg({ points, lessons, height }: TrailSvgProps) {
  return (
    <svg
      aria-hidden="true"
      width={TRAIL_WIDTH}
      height={height}
      viewBox={`0 0 ${TRAIL_WIDTH} ${height}`}
      className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 overflow-visible"
    >
      {lessons.map((lesson, index) => {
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
      })}

      {points.slice(1).map((point, index) => (
        <TrailSegment
          key={lessons[index + 1].id}
          pathData={buildSegmentPath(points[index], point)}
          status={getSegmentStatus(lessons[index], lessons[index + 1])}
        />
      ))}
    </svg>
  );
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
