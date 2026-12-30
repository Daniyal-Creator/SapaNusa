import { useEffect } from "react";
import { holdMusicQuiet } from "@/lib/sound/background-music";

export function useQuietMusicWhile(isActive: boolean) {
  useEffect(() => {
    if (!isActive) return;
    return holdMusicQuiet();
  }, [isActive]);
}
