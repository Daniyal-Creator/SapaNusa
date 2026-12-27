"use client";

import { useLayoutEffect, useRef, useState } from "react";
import type { PracticeStory, StoryView } from "@/lib/tutor/practice-story";
import {
  PANORAMA_HEIGHT,
  PANORAMA_WIDTH,
  StoryPanorama,
} from "./story-panoramas";
import { StorySky, StoryTimeTint } from "./story-sky";

// Titik fokus adegan diletakkan sedikit di kiri tengah, karena Nusa berdiri di tengah layar.
const FOCUS_SCREEN_POSITION = 0.42;

type StoryBackdropProps = {
  story: PracticeStory;
  /** Adegan yang sedang dimainkan, atau tempat perpisahan di layar hasil. */
  view: StoryView;
};

// Panggung cerita: langit sesuai waktu adegan dan panorama yang digeser seperti kamera berjalan ke adegan berikutnya.
export function StoryBackdrop({ story, view }: StoryBackdropProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () =>
      setStageSize({ width: stage.clientWidth, height: stage.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  // Panorama setinggi panggung; lebarnya mengikuti rasio gambar, lalu digeser agar adegan aktif tampil.
  const panoramaWidth = (stageSize.height * PANORAMA_WIDTH) / PANORAMA_HEIGHT;
  const maxShift = Math.max(panoramaWidth - stageSize.width, 0);
  const shift = Math.min(
    Math.max(
      (view.focus / PANORAMA_WIDTH) * panoramaWidth -
        stageSize.width * FOCUS_SCREEN_POSITION,
      0,
    ),
    maxShift,
  );

  return (
    <div
      ref={stageRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden select-none"
    >
      <StorySky time={view.time} />
      <div
        className="absolute inset-y-0 left-0 transition-transform duration-[1800ms] ease-in-out motion-reduce:transition-none"
        style={{
          width: panoramaWidth || "400%",
          transform: `translateX(${-shift}px)`,
        }}
      >
        <StoryPanorama storyId={story.id} className="h-full w-full" />
      </div>
      <StoryTimeTint time={view.time} />
    </div>
  );
}

// Judul cerita muncul sebentar di awal, seperti pembuka film.
export function StoryTitleCard({ story }: { story: PracticeStory }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-heading/35 motion-safe:animate-story-title motion-reduce:hidden"
    >
      <div className="mx-6 rounded-3xl border-4 border-border-deco bg-card px-8 py-6 text-center shadow-card">
        <p className="text-sm font-extrabold tracking-widest text-muted uppercase">
          {story.scenes[0].title}
        </p>
        <p className="font-heading text-3xl font-extrabold text-heading sm:text-4xl">
          {story.title}
        </p>
      </div>
    </div>
  );
}
