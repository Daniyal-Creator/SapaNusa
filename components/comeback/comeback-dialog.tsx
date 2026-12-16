"use client";

import { useEffect, useRef } from "react";
import { useComebackVisibility } from "@/hooks/use-comeback-visibility";
import type { ComebackGreeting } from "@/lib/comeback/status";
import { UI_TEXT } from "@/lib/ui-text";
import styles from "./comeback-dialog.module.css";
import { ComebackConversation } from "./comeback-conversation";

type ComebackDialogProps = {
  /** null berarti Hari Beruntun tidak putus, jadi Nusa tidak muncul. */
  greeting: ComebackGreeting | null;
  learnerId: string;
};

/**
 * Nusa menyambut pengguna yang kembali setelah Hari Beruntun putus, di atas dashboard yang diburamkan
 * (gaya yang sama dengan loading). Dialog bawaan browser memberi Esc, fokus tertahan, dan lapisan teratas.
 */
export function ComebackDialog({ greeting, learnerId }: ComebackDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { isOpen, dismiss } = useComebackVisibility(
    learnerId,
    greeting?.isSimulation ?? false,
  );

  // Elemen dialog tetap terpasang dan hanya dibuka lewat efek ini, jadi StrictMode tidak menutupnya saat mount.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !isOpen) return;
    dialog.showModal();
    return () => dialog.close();
  }, [isOpen]);

  if (!greeting) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-label={UI_TEXT.comeback.label}
      onClose={dismiss}
      className={styles.overlay}
    >
      {isOpen && (
        <ComebackConversation
          resumeLesson={greeting.resumeLesson}
          onDismiss={dismiss}
        />
      )}
    </dialog>
  );
}
