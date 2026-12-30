// Penanda global "suara sedang diputar": setiap pemutaran lewat useSpeechPlayback menyalakannya, dan hanya pemutaran terbaru yang boleh mematikannya.
type Listener = () => void;

let playingText: string | null = null;
let latestPlaybackId = 0;
const listeners = new Set<Listener>();

function notify() {
  for (const listener of listeners) listener();
}

export function startSpeechNotice(spokenText: string): number {
  latestPlaybackId += 1;
  playingText = spokenText;
  notify();
  return latestPlaybackId;
}

export function endSpeechNotice(playbackId: number) {
  if (playbackId !== latestPlaybackId) return;
  playingText = null;
  notify();
}

export function subscribeSpeechNotice(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getPlayingText() {
  return playingText;
}

export function getServerPlayingText() {
  return null;
}
