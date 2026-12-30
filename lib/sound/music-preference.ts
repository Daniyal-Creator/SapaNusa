// Pilihan musik latar disimpan di perangkat dan dibagikan ke semua tombol musik yang sedang tampil.
type Listener = () => void;

const MUSIC_PREFERENCE_KEY = "sapanusa:background-music";
const MUSIC_OFF_VALUE = "off";
const MUSIC_ON_VALUE = "on";

const listeners = new Set<Listener>();
// Cadangan bila localStorage ditolak, agar tombol tetap bekerja selama halaman terbuka.
let unsavedPreference: boolean | null = null;

function readStorage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    // Mode privat sebagian peramban menolak akses localStorage.
    return null;
  }
}

export function isMusicEnabled(): boolean {
  if (unsavedPreference !== null) return unsavedPreference;
  return readStorage()?.getItem(MUSIC_PREFERENCE_KEY) !== MUSIC_OFF_VALUE;
}

// Server tidak tahu pilihan pemain; musik baru menyala setelah halaman hidup di peramban.
export function isMusicEnabledOnServer(): boolean {
  return false;
}

export function setMusicEnabled(isEnabled: boolean) {
  try {
    readStorage()?.setItem(
      MUSIC_PREFERENCE_KEY,
      isEnabled ? MUSIC_ON_VALUE : MUSIC_OFF_VALUE,
    );
  } catch {
    unsavedPreference = isEnabled;
  }
  listeners.forEach((listener) => listener());
}

export function subscribeMusicPreference(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
