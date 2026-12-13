import { UI_TEXT } from "@/lib/ui-text";

type ViewerPillProps = {
  className?: string;
};

/** Penanda "Kamu" pada baris milik Akun yang membuka Papan Peringkat. */
export function ViewerPill({ className = "" }: ViewerPillProps) {
  return (
    <span
      className={`rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-page ${className}`}
    >
      {UI_TEXT.leaderboard.you}
    </span>
  );
}
