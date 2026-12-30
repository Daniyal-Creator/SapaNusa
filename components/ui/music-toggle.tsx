"use client";

import { Music, VolumeX } from "lucide-react";
import { useBackgroundMusic } from "@/hooks/use-background-music";
import { UI_TEXT } from "@/lib/ui-text";
import { IconButton } from "./button";

const text = UI_TEXT.backgroundMusic;

type MusicToggleProps = {
  className?: string;
};

/** Tombol nyala/mati musik latar; selama tombol ini tampil, musik latar ikut berbunyi. */
export function MusicToggle({ className = "" }: MusicToggleProps) {
  const music = useBackgroundMusic();
  const Icon = music.isEnabled ? Music : VolumeX;

  return (
    <IconButton
      label={music.isEnabled ? text.turnOff : text.turnOn}
      title={music.isEnabled ? text.turnOff : text.turnOn}
      aria-pressed={music.isEnabled}
      onClick={music.toggle}
      className={className}
    >
      <Icon className="size-5" aria-hidden="true" />
    </IconButton>
  );
}
