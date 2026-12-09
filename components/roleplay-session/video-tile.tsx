import { MicOff, VideoOff } from "lucide-react";
import { useEffect, useRef } from "react";
import { Nusa } from "@/components/nusa/nusa";
import type { NusaMood } from "@/components/nusa/rigs";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.roleplay;
const SPEAKING_BAR_DELAYS_SECONDS = [0, 0.15, 0.3];

type VideoTileProps = {
  name: string;
  roleName: string;
  outfit: LanguageCode;
  isSpeaking: boolean;
  videoTrack: MediaStreamTrack | null;
  isMicOn: boolean;
  mood: NusaMood;
  isMirrored?: boolean;
};

// Tanpa video, Nusa berbaju adat mewakili pemain.
export function VideoTile({
  name,
  roleName,
  outfit,
  isSpeaking,
  videoTrack,
  isMicOn,
  mood,
  isMirrored = false,
}: VideoTileProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const isCameraOn = videoTrack !== null;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.srcObject = videoTrack ? new MediaStream([videoTrack]) : null;
  }, [videoTrack]);

  return (
    <figure
      aria-label={name}
      className={`relative flex h-44 items-end justify-center overflow-hidden rounded-3xl border-2 border-border-deco bg-primary lg:h-auto lg:min-h-64 lg:flex-1 ${isSpeaking ? "shadow-[0_0_0_3px_var(--color-gold)]" : ""}`}
    >
      {isCameraOn ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`absolute inset-0 size-full object-cover ${isMirrored ? "-scale-x-100" : ""}`}
        />
      ) : (
        <Nusa outfit={outfit} mood={mood} className="-mb-3 w-24 lg:w-40" />
      )}

      {isSpeaking && (
        <span
          aria-label={text.speaking(name)}
          className="absolute top-2.5 left-2.5 flex h-6 items-end gap-0.5 rounded-full bg-heading/70 px-2 py-1.5"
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
      <span className="absolute top-2.5 right-2.5 flex gap-1">
        {!isCameraOn && (
          <span
            title={text.cameraOff}
            className="grid size-7 place-items-center rounded-full bg-heading/65 text-surface"
          >
            <VideoOff className="size-4" aria-label={text.cameraOff} />
          </span>
        )}
        {!isMicOn && (
          <span
            title={text.micOff}
            className="grid size-7 place-items-center rounded-full bg-danger text-page"
          >
            <MicOff className="size-4" aria-label={text.micOff} />
          </span>
        )}
      </span>
      <figcaption className="absolute bottom-2 left-2 rounded-xl bg-heading/80 px-2.5 py-1 text-xs font-extrabold text-page">
        {name}
        <span className="block text-[0.65rem] font-semibold text-highlight">
          {text.role(roleName)}
        </span>
      </figcaption>
    </figure>
  );
}
