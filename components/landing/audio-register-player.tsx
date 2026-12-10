"use client";

import { Pause, Play, Volume2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useMapAudio } from "@/hooks/use-map-audio";
import type { SpeechRegisterSample } from "@/lib/map/regional-audio";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.landing.panel;
const MIN_PLAYING_BAR_PERCENT = 15;

type AudioRegisterPlayerProps = {
  languageCode: string;
  samples: SpeechRegisterSample[];
  onPlayingChange?: (isPlaying: boolean) => void;
};

export function AudioRegisterPlayer({
  languageCode,
  samples,
  onPlayingChange,
}: AudioRegisterPlayerProps) {
  const [selectedId, setSelectedId] = useState(samples[0]?.id ?? "");
  const { status, progress, activeUrl, togglePlay, stop } = useMapAudio();

  const activeSample =
    samples.find((sample) => sample.id === selectedId) ?? samples[0] ?? null;

  useEffect(() => {
    onPlayingChange?.(status === "playing");
  }, [status, onPlayingChange]);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  if (!activeSample) return null;

  const isCurrentPlaying =
    status === "playing" && activeUrl === activeSample.audioUrl;
  const isCurrentMissing =
    status === "missing" && activeUrl === activeSample.audioUrl;

  function handleSelectRegister(sampleId: string) {
    stop();
    setSelectedId(sampleId);
  }

  return (
    <div className="flex flex-col gap-2.5 rounded-2xl border-[1.5px] border-border-deco bg-surface/85 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-heading">
          <Volume2 className="size-3.5 text-primary" />
          {text.registerHeading}
        </span>
        <span className="text-[11px] font-semibold text-muted">
          {text.registerAudience(activeSample.audience)}
        </span>
      </div>

      {/* Tab pilihan Tingkat Tutur (2–3 ragam per bahasa daerah) */}
      <div
        role="tablist"
        aria-label={text.registerHeading}
        className="flex flex-wrap gap-1.5"
      >
        {samples.map((sample) => {
          const isSelected = sample.id === activeSample.id;
          return (
            <button
              key={sample.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleSelectRegister(sample.id)}
              className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                isSelected
                  ? "bg-primary text-page"
                  : "border border-border-deco bg-page text-heading hover:bg-highlight"
              }`}
            >
              {sample.level}
            </button>
          );
        })}
      </div>

      {/* Kalimat & arti sesuai Tingkat Tutur yang dipilih */}
      <div className="rounded-xl border border-border-deco/70 bg-page px-3 py-2.5">
        <p
          lang={languageCode}
          className="text-base leading-snug font-bold text-heading"
        >
          “{activeSample.phrase}”
        </p>
        <p className="mt-1 text-xs text-muted">{activeSample.meaning}</p>
      </div>

      {/* Tombol Play/Pause MP3 + Progress Bar */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => void togglePlay(activeSample.audioUrl)}
          className={`inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-2 px-3.5 text-xs font-bold transition-colors ${
            isCurrentPlaying
              ? "border-heading bg-gold text-heading shadow-button-hover"
              : "border-heading bg-primary text-page shadow-button hover:bg-primary-active"
          }`}
        >
          {isCurrentPlaying ? (
            <Pause className="size-3.5" />
          ) : (
            <Play className="size-3.5" />
          )}
          <span>{isCurrentPlaying ? text.stopMp3 : text.playMp3}</span>
        </button>

        <div className="min-w-0 flex-1">
          <div className="h-2 overflow-hidden rounded-full bg-surface-strong">
            <div
              className="h-full rounded-full bg-gold transition-[width] duration-200"
              style={{
                width: `${
                  isCurrentPlaying
                    ? Math.max(progress, MIN_PLAYING_BAR_PERCENT)
                    : 0
                }%`,
              }}
            />
          </div>
          <p className="mt-1 truncate font-mono text-[10px] text-muted">
            {activeSample.audioUrl}
          </p>
        </div>
      </div>

      {isCurrentMissing && (
        <p
          role="status"
          className="rounded-lg bg-highlight/70 px-2.5 py-1.5 text-[11px] font-semibold text-heading"
        >
          {text.missingMp3(activeSample.audioUrl)}
        </p>
      )}
    </div>
  );
}
