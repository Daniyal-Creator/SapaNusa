import { useEffect, useSyncExternalStore } from "react";
import { attachMusicScreen } from "@/lib/sound/background-music";
import {
  isMusicEnabled,
  isMusicEnabledOnServer,
  setMusicEnabled,
  subscribeMusicPreference,
} from "@/lib/sound/music-preference";
import {
  getPlayingText,
  getServerPlayingText,
  subscribeSpeechNotice,
} from "@/lib/speech-notice";
import { useQuietMusicWhile } from "./use-quiet-music-while";

// Musik latar berbunyi selama layar ini terpasang dan pemain belum mematikannya.
export function useBackgroundMusic() {
  const isEnabled = useSyncExternalStore(
    subscribeMusicPreference,
    isMusicEnabled,
    isMusicEnabledOnServer,
  );
  const isSpeechPlaying =
    useSyncExternalStore(
      subscribeSpeechNotice,
      getPlayingText,
      getServerPlayingText,
    ) !== null;

  useEffect(() => attachMusicScreen(), []);
  useQuietMusicWhile(isSpeechPlaying);

  return { isEnabled, toggle: () => setMusicEnabled(!isEnabled) };
}
