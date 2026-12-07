import { useSyncExternalStore } from "react";

const subscribeToNothing = () => () => {};

// False saat render di server dan saat hidrasi, true setelahnya. Untuk tampilan yang memakai angka acak.
export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
}
