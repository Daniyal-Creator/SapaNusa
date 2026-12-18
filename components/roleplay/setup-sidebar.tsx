import { X } from "lucide-react";
import type { ReactNode } from "react";
import { UI_TEXT } from "@/lib/ui-text";

type SetupSidebarProps = {
  isOpen: boolean;
  /** Saat mencari partner panel tidak bisa ditutup; pencarian dibatalkan lewat tombolnya sendiri. */
  canClose: boolean;
  onClose: () => void;
  children: ReactNode;
};

// Di layar lebar panel meluncur dari kanan di atas peta; di HP muncul dari bawah layar.
export function SetupSidebar({
  isOpen,
  canClose,
  onClose,
  children,
}: SetupSidebarProps) {
  return (
    <aside
      aria-label={UI_TEXT.matchmaking.setup.title}
      inert={!isOpen}
      className={`fixed inset-x-0 bottom-0 z-40 max-h-[85dvh] overflow-y-auto rounded-t-3xl border-[3px] border-b-0 border-border-deco bg-page p-5 shadow-popup transition-[translate,opacity] duration-300 ease-out motion-reduce:transition-none lg:absolute lg:inset-x-auto lg:top-3 lg:right-3 lg:bottom-3 lg:max-h-none lg:w-[24rem] lg:rounded-3xl lg:border-b-[3px] ${
        isOpen
          ? "translate-y-0 opacity-100 lg:translate-x-0"
          : "pointer-events-none translate-y-full opacity-0 lg:translate-x-[110%] lg:translate-y-0"
      }`}
    >
      {canClose && (
        <button
          type="button"
          aria-label={UI_TEXT.close}
          onClick={onClose}
          className="absolute top-3 right-3 z-10 grid size-11 cursor-pointer place-items-center rounded-full text-primary transition-colors hover:bg-highlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-heading"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      )}
      {children}
    </aside>
  );
}
