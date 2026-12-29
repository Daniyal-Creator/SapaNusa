"use client";

import { Pause, Play, Volume2 } from "lucide-react";
import { useEffect, useState } from "react";
import { SoundWave } from "@/components/ui/sound-wave";
import { useMapAudio } from "@/hooks/use-map-audio";
import type { SpeechRegisterSample } from "@/lib/map/regional-audio";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.landing.panel;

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
  const isCurrentFailed =
    status === "missing" && activeUrl === activeSample.audioUrl;

  function handleSelectRegister(sampleId: string) {
    stop();
    setSelectedId(sampleId);
  }

  return (
    <div
      className={`flex flex-col gap-2.5 rounded-2xl border-[1.5px] p-3.5 transition-colors ${
        isCurrentPlaying
          ? "border-gold bg-highlight/60"
          : "border-border-deco bg-surface/85"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-heading">
          <Volume2 aria-hidden="true" className="size-3.5 text-primary" />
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

      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-pressed={isCurrentPlaying}
          onClick={() => void togglePlay(activeSample.audioUrl)}
          className={`inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-2 px-3.5 text-xs font-bold transition duration-100 ease-out active:translate-y-0.5 active:shadow-none ${
            isCurrentPlaying
              ? "border-heading bg-gold text-heading shadow-button-hover"
              : "border-heading bg-primary text-page shadow-button hover:bg-primary-active"
          }`}
        >
          {isCurrentPlaying ? (
            <Pause aria-hidden="true" className="size-3.5" />
          ) : (
            <Play aria-hidden="true" className="size-3.5" />
          )}
          <span>{isCurrentPlaying ? text.stopSound : text.playSound}</span>
        </button>

        <div className="min-w-0 flex-1">
          <div className="h-2 overflow-hidden rounded-full bg-surface-strong">
            <div
              className="h-full rounded-full bg-gold transition-[width] duration-200"
              style={{ width: `${isCurrentPlaying ? progress : 0}%` }}
            />
          </div>
          {/* Selalu ada di halaman supaya pembaca layar mengumumkan saat suara mulai diputar. */}
          <p
            role="status"
            className="mt-1.5 flex min-h-4 items-center gap-1.5 text-[11px] font-bold text-heading"
          >
            {isCurrentPlaying && (
              <>
                <SoundWave />
                {text.nowPlaying(activeSample.level)}
              </>
            )}
          </p>
        </div>
      </div>

      {isCurrentFailed && (
        <p
          role="alert"
          className="rounded-lg bg-highlight/70 px-2.5 py-1.5 text-[11px] font-semibold text-heading"
        >
          {text.soundFailed}
        </p>
      )}
    </div>
  );
}
