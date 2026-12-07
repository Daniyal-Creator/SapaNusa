"use client";

import { Check, Lock, Play } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Nusa } from "@/components/nusa/nusa";
import { Button, buttonClassName } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Ribbon } from "@/components/ui/ribbon";
import type { LanguageCode } from "@/lib/languages";
import type { LessonStatus, PathLesson, PathUnit } from "@/lib/learning-path";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.learn;

// Tata letak jalur dari mockup: node berkelok kiri-kanan di bidang selebar 320 px.
const PATH_WIDTH = 320;
const NODE_SIZE = 68;
const NODE_GAP = 115;
const FIRST_NODE_Y = 40;
const SPACE_BELOW_LAST_NODE = 70;
const NODE_X_OFFSETS = [0, 67, -75, 67, -35];
// Nusa (tinggi ±130 px) dipasang di celah antara label pelajaran sebelumnya dan titik berikutnya di sisi yang sama.
const NUSA_TOP_OFFSET = 56;

const NODE_STATUS_CLASSES: Record<LessonStatus, string> = {
  completed: "border-border-deco bg-gold text-heading shadow-button-hover",
  current: "border-page bg-primary text-page animate-node-pulse",
  locked: "border-card-shadow bg-surface-strong text-muted shadow-card",
};

type Point = { x: number; y: number };

type LearningPathProps = {
  unit: PathUnit;
  languageCode: LanguageCode;
};

export function LearningPath({ unit, languageCode }: LearningPathProps) {
  const [selectedLesson, setSelectedLesson] = useState<PathLesson | null>(null);
  const points = unit.lessons.map((_, index) => getNodePoint(index));
  const pathHeight =
    FIRST_NODE_Y + (points.length - 1) * NODE_GAP + SPACE_BELOW_LAST_NODE;
  const currentIndex = unit.lessons.findIndex(
    (lesson) => lesson.status === "current",
  );
  const nusaPoint =
    points[currentIndex === -1 ? points.length - 1 : currentIndex];
  const closeDetails = () => setSelectedLesson(null);

  return (
    <section
      aria-labelledby="learning-path-heading"
      className="flex flex-col items-center gap-2"
    >
      <h2 id="learning-path-heading">
        <Ribbon>{text.unitLabel(unit.order, unit.title)}</Ribbon>
      </h2>
      <p className="text-sm text-muted">
        {text.unitProgress(unit.completedCount, unit.lessons.length)}
      </p>

      <div
        className="relative"
        style={{ width: PATH_WIDTH, height: pathHeight }}
      >
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${PATH_WIDTH} ${pathHeight}`}
          className="absolute inset-0 size-full"
        >
          <path
            d={buildTrail(points)}
            fill="none"
            strokeWidth="6"
            strokeDasharray="2 14"
            strokeLinecap="round"
            className="stroke-border-deco"
          />
        </svg>

        <ol>
          {unit.lessons.map((lesson, index) => (
            <li
              key={lesson.id}
              className="absolute flex w-36 -translate-x-1/2 flex-col items-center gap-1.5"
              style={{
                left: points[index].x,
                top: points[index].y - NODE_SIZE / 2,
              }}
            >
              <button
                type="button"
                aria-label={`${lesson.title}, ${text.lessonStatus[lesson.status]}`}
                onClick={() => setSelectedLesson(lesson)}
                className={`flex size-17 cursor-pointer items-center justify-center rounded-full border-3 transition duration-150 ease-standard hover:-translate-y-0.5 active:translate-y-0.5 ${NODE_STATUS_CLASSES[lesson.status]}`}
              >
                <NodeIcon status={lesson.status} />
              </button>
              <span
                aria-hidden="true"
                className="rounded-md bg-page px-1 text-center text-xs font-bold text-muted"
              >
                {lesson.title}
              </span>
            </li>
          ))}
        </ol>

        <div
          className={`absolute ${nusaPoint.x <= PATH_WIDTH / 2 ? "right-0" : "left-0"}`}
          style={{ top: nusaPoint.y - NUSA_TOP_OFFSET }}
        >
          <Nusa
            outfit={languageCode}
            mood={getNusaMood(selectedLesson)}
            className="w-24"
          />
        </div>
      </div>

      <Dialog
        variant="sheet"
        open={selectedLesson !== null}
        onClose={closeDetails}
        title={selectedLesson?.title ?? ""}
      >
        {selectedLesson && (
          <LessonDetails
            lesson={selectedLesson}
            href={`/belajar/${unit.id}/${selectedLesson.id}`}
            onLater={closeDetails}
          />
        )}
      </Dialog>
    </section>
  );
}

type LessonDetailsProps = {
  lesson: PathLesson;
  href: string;
  onLater: () => void;
};

function LessonDetails({ lesson, href, onLater }: LessonDetailsProps) {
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
        <Link href={href} className={buttonClassName("primary", "flex-2 px-4")}>
          {lesson.status === "completed" ? text.repeatLesson : text.startLesson}
        </Link>
      </div>
    </>
  );
}

function NodeIcon({ status }: { status: LessonStatus }) {
  if (status === "completed") return <Check className="size-8 stroke-3" />;
  if (status === "current") return <Play className="size-7 fill-current" />;
  return <Lock className="size-6" />;
}

function getNusaMood(selectedLesson: PathLesson | null) {
  if (!selectedLesson) return "idle";
  return selectedLesson.status === "locked" ? "think" : "happy";
}

function getNodePoint(index: number): Point {
  return {
    x: PATH_WIDTH / 2 + NODE_X_OFFSETS[index % NODE_X_OFFSETS.length],
    y: FIRST_NODE_Y + index * NODE_GAP,
  };
}

// Kurva S antarnode: titik kendali sejajar vertikal di tengah jarak dua node.
function buildTrail(points: Point[]) {
  return points
    .map((point, index) => {
      if (index === 0) return `M ${point.x} ${point.y}`;
      const previous = points[index - 1];
      const middleY = (previous.y + point.y) / 2;
      return `C ${previous.x} ${middleY} ${point.x} ${middleY} ${point.x} ${point.y}`;
    })
    .join(" ");
}
