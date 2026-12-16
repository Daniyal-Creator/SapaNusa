import { useState, useSyncExternalStore } from "react";
import {
  hasSeenComeback,
  markComebackSeen,
  subscribeComebackSeen,
} from "@/lib/comeback/seen-storage";

// Di server pop-up selalu tertutup. Ia baru dibuka setelah hidrasi, sehingga StrictMode
// tidak menutup dialog yang terbuka sejak mount lalu menganggapnya sudah ditutup pengguna.
const OPEN_ON_SERVER = false;

/** Mode simulasi mengabaikan tanda "sudah dilihat" agar demo bisa diulang dengan memuat ulang halaman. */
export function useComebackVisibility(
  learnerId: string,
  ignoresSeenMark: boolean,
) {
  const isWaiting = useSyncExternalStore(
    subscribeComebackSeen,
    () => ignoresSeenMark || !hasSeenComeback(learnerId),
    () => OPEN_ON_SERVER,
  );
  const [isDismissed, setIsDismissed] = useState(false);

  function dismiss() {
    markComebackSeen(learnerId);
    setIsDismissed(true);
  }

  return { isOpen: isWaiting && !isDismissed, dismiss };
}
