import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";

// Tombol tetap terlihat tertekan selama gerbang bergerak; aria-disabled dipakai karena gaya disabled
// bawaan tombol mengembalikan posisi tombol ke atas.
const PRESSED_CLASSES = "translate-y-0.5 shadow-none cursor-wait";
// Dipisah dari PRESSED_CLASSES supaya kursor tunggu tidak bertabrakan dengan kursor tangan.
const READY_CLASSES = "cursor-pointer";

type GateButtonProps = ComponentProps<typeof Button> & {
  /** Gerbang sedang bergerak, jadi klik berikutnya diabaikan. */
  isBusy: boolean;
};

export function GateButton({
  isBusy,
  className = "",
  ...props
}: GateButtonProps) {
  return (
    <Button
      {...props}
      aria-disabled={isBusy}
      className={`${className} ${isBusy ? PRESSED_CLASSES : READY_CLASSES}`}
    />
  );
}

export function GateError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="rounded-2xl bg-danger-tint px-3 py-2 text-sm font-semibold text-danger"
    >
      {message}
    </p>
  );
}
