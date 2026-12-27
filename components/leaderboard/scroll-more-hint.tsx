"use client";

import { ChevronsDown } from "lucide-react";
import { useEffect, useState } from "react";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.leaderboard;

/** Jarak gulir (px) sebelum petunjuk dianggap sudah dipahami dan disembunyikan. */
const HIDE_AFTER_SCROLL_PX = 48;

type ScrollMoreHintProps = {
  /** id daftar Peringkat 4 ke bawah yang dituju tombol ini. */
  targetId: string;
};

/** Pil melayang di bawah layar yang memberi tahu ada Peringkat 4 ke bawah; hilang begitu daftar terlihat penuh atau halaman digulir. */
export function ScrollMoreHint({ targetId }: ScrollMoreHintProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const target = document.getElementById(targetId);
    if (!target) return;

    const update = () => {
      const { bottom } = target.getBoundingClientRect();
      const isListCut = bottom > window.innerHeight + 4;
      setIsVisible(isListCut && window.scrollY < HIDE_AFTER_SCROLL_PX);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [targetId]);

  const scrollToList = () => {
    document
      .getElementById(targetId)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div
      aria-hidden={!isVisible}
      className={`pointer-events-none fixed inset-x-0 bottom-24 z-30 flex justify-center transition-all duration-300 lg:bottom-5 lg:left-sidebar-offset ${isVisible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}
    >
      <button
        type="button"
        tabIndex={isVisible ? 0 : -1}
        onClick={scrollToList}
        className={`flex items-center gap-1.5 rounded-full border-2 border-border-deco bg-card/95 px-4 py-2 font-heading text-sm font-extrabold text-heading shadow-card backdrop-blur-[2px] transition-colors hover:bg-highlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${isVisible ? "pointer-events-auto" : ""}`}
      >
        {text.scrollMore}
        <ChevronsDown
          className="size-4 text-primary motion-safe:animate-bounce"
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
