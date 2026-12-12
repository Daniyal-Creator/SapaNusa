"use client";

import { Volume2, VolumeX } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useNearViewport } from "@/hooks/use-near-viewport";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.landing.duelShowcase;

// Dirender dari folder video/ (Remotion); WebM lebih kecil, MP4 untuk Safari lama.
const TEASER_SOURCES = [
  { src: "/video/adu-kosakata.webm", type: "video/webm" },
  { src: "/video/adu-kosakata.mp4", type: "video/mp4" },
];
const TEASER_POSTER = "/video/adu-kosakata-poster.webp";
const TEASER_WIDTH = 1280;
const TEASER_HEIGHT = 720;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function DuelTeaserVideo() {
  const prefersReducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { observeRef, isNear } = useNearViewport<HTMLDivElement>();
  const [isMuted, setIsMuted] = useState(true);

  // Browser hanya mengizinkan putar otomatis tanpa suara, jadi suara dinyalakan lewat tombol.
  function toggleSound() {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !isMuted;
    setIsMuted(!isMuted);
  }

  const frameClasses =
    "relative aspect-video w-full overflow-hidden rounded-3xl border-[3px] border-heading bg-surface shadow-button";

  if (prefersReducedMotion) {
    return (
      <div className={frameClasses}>
        <Image
          src={TEASER_POSTER}
          alt={text.videoLabel}
          width={TEASER_WIDTH}
          height={TEASER_HEIGHT}
          className="size-full object-cover"
        />
      </div>
    );
  }

  // Sumber video baru dipasang saat bagian ini mendekati layar, jadi muatan awal landing tetap ringan.
  return (
    <div ref={observeRef} className={frameClasses}>
      <video
        ref={videoRef}
        aria-label={text.videoLabel}
        poster={TEASER_POSTER}
        width={TEASER_WIDTH}
        height={TEASER_HEIGHT}
        autoPlay
        muted
        loop
        playsInline
        className="size-full object-cover"
      >
        {isNear &&
          TEASER_SOURCES.map((source) => (
            <source key={source.type} src={source.src} type={source.type} />
          ))}
      </video>
      <button
        type="button"
        onClick={toggleSound}
        aria-label={isMuted ? text.unmute : text.mute}
        aria-pressed={!isMuted}
        className="absolute bottom-3 left-3 inline-flex size-11 items-center justify-center rounded-full border-2 border-heading bg-page/90 text-heading transition hover:bg-gold"
      >
        {isMuted ? (
          <VolumeX aria-hidden className="size-5" />
        ) : (
          <Volume2 aria-hidden className="size-5" />
        )}
      </button>
    </div>
  );
}
