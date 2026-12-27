import { MicOff, VideoOff } from "lucide-react";
import { useEffect, useRef } from "react";
import { Nusa } from "@/components/nusa/nusa";
import type { NusaMood } from "@/components/nusa/rigs";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.roleplay;
const SPEAKING_BAR_DELAYS_SECONDS = [0, 0.15, 0.3];

export type StageSide = "left" | "right";

export type StageActorProps = {
  side: StageSide;
  name: string;
  roleName: string;
  outfit: LanguageCode;
  /** Kalimat terakhir pemain ini, tampil sebagai gelembung di atas Nusa-nya. */
  line: string | null;
  languageCode: LanguageCode;
  isSpeaking: boolean;
  videoTrack: MediaStreamTrack | null;
  isMicOn: boolean;
  mood: NusaMood;
  isMirrored?: boolean;
};

// Ekor gelembung mengarah ke Nusa pemiliknya; Nusa di kanan dibalik supaya keduanya saling berhadapan.
const SIDE_CLASSES: Record<StageSide, { bubble: string; mascot: string }> = {
  left: { bubble: "rounded-[18px_18px_18px_4px] self-start", mascot: "" },
  right: {
    bubble: "rounded-[18px_18px_4px_18px] self-end",
    mascot: "-scale-x-100",
  },
};

/** Satu pemain di panggung sesi: gelembung ucapan, foto kamera (kalau nyala), Nusa berbaju adat, dan papan nama. */
export function StageActor({
  side,
  name,
  roleName,
  outfit,
  line,
  languageCode,
  isSpeaking,
  videoTrack,
  isMicOn,
  mood,
  isMirrored = false,
}: StageActorProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const isCameraOn = videoTrack !== null;
  const sideClasses = SIDE_CLASSES[side];

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.srcObject = videoTrack ? new MediaStream([videoTrack]) : null;
  }, [videoTrack]);

  return (
    <figure
      aria-label={name}
      className="relative flex w-36 min-w-0 flex-col items-center sm:w-44 lg:w-60 xl:w-68"
    >
      <div className="flex min-h-16 w-full flex-col justify-end lg:min-h-24">
        {line && (
          <p
            key={line}
            lang={languageCode}
            className={`line-clamp-4 max-w-full border-2 border-card bg-card/95 px-3 py-2 text-xs font-bold text-heading shadow-[0_4px_0_var(--color-heading)] motion-safe:animate-speech-pop lg:px-4 lg:py-2.5 lg:text-base ${sideClasses.bubble}`}
          >
            {line}
          </p>
        )}
      </div>

      {isCameraOn && (
        <div className="mt-2 w-24 rotate-[-2deg] overflow-hidden rounded-xl border-4 border-card bg-heading shadow-[0_4px_0_var(--color-heading)] lg:w-40">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`aspect-4/3 w-full object-cover ${isMirrored ? "-scale-x-100" : ""}`}
          />
        </div>
      )}

      <div className="relative mt-1 w-28 sm:w-32 lg:w-48 xl:w-56">
        {isSpeaking && (
          <span
            aria-hidden="true"
            className="absolute inset-x-[10%] bottom-0 -z-10 h-6 rounded-[50%] bg-gold/60 blur-md motion-safe:animate-pulse"
          />
        )}
        <div className={sideClasses.mascot}>
          <Nusa
            outfit={outfit}
            mood={mood}
            isInteractive={false}
            className="w-full"
          />
        </div>
        <span
          aria-hidden="true"
          className="absolute inset-x-[18%] -bottom-1 -z-20 h-4 rounded-[50%] bg-heading/25 blur-[2px]"
        />
      </div>

      <figcaption className="mt-2 flex w-full items-center gap-2 rounded-2xl border-2 border-card bg-card/95 px-2.5 py-1.5 text-heading shadow-[0_4px_0_var(--color-heading)] lg:px-3.5 lg:py-2">
        <span className="min-w-0 flex-1">
          <b className="block truncate text-xs font-extrabold lg:text-base">
            {name}
          </b>
          <span className="line-clamp-2 block text-[0.65rem] leading-tight font-bold text-muted lg:text-xs">
            {text.role(roleName)}
          </span>
        </span>
        {isSpeaking && (
          <span
            aria-label={text.speaking(name)}
            className="flex h-5 items-end gap-0.5 rounded-full bg-primary px-1.5 py-1"
          >
            {SPEAKING_BAR_DELAYS_SECONDS.map((delay) => (
              <span
                key={delay}
                style={{ animationDelay: `${delay}s` }}
                className="h-3 w-0.75 origin-bottom rounded-sm bg-gold motion-safe:animate-bar"
              />
            ))}
          </span>
        )}
        {!isCameraOn && (
          <span
            title={text.cameraOff}
            className="grid size-6 shrink-0 place-items-center rounded-full bg-surface-strong text-muted lg:size-7"
          >
            <VideoOff
              className="size-3.5 lg:size-4"
              aria-label={text.cameraOff}
            />
          </span>
        )}
        {!isMicOn && (
          <span
            title={text.micOff}
            className="grid size-6 shrink-0 place-items-center rounded-full bg-danger text-page lg:size-7"
          >
            <MicOff className="size-3.5 lg:size-4" aria-label={text.micOff} />
          </span>
        )}
      </figcaption>
    </figure>
  );
}
