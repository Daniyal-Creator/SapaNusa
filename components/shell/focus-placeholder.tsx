import { UI_TEXT } from "@/lib/ui-text";

export function FocusPlaceholder() {
  return (
    <main className="grid min-h-dvh place-items-center">
      <p role="status" className="animate-pulse font-bold text-muted">
        {UI_TEXT.loading}
      </p>
    </main>
  );
}
