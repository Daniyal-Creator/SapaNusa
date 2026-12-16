import { BookOpenText, Flame, Star, Trophy } from "lucide-react";
import type { ReactNode } from "react";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.landing.hero.stickers;

type Sticker = {
  key: string;
  icon: ReactNode;
  content: ReactNode;
  /** Letak, kemiringan, dan kapan stiker tampil. Di HP hanya dua stiker supaya layar 360 px tidak penuh. */
  placement: string;
};

const ICON_CLASS = "size-4 shrink-0";

const STICKERS: Sticker[] = [
  {
    key: "xp",
    icon: <Star aria-hidden className={`${ICON_CLASS} fill-gold text-gold`} />,
    content: text.xp,
    placement: "top-[40%] left-0 -rotate-6 md:top-[20%]",
  },
  {
    key: "streak",
    icon: <Flame aria-hidden className={`${ICON_CLASS} text-map-mid`} />,
    content: text.streak,
    placement: "top-[30%] -right-6 rotate-5 max-md:hidden",
  },
  {
    key: "level",
    icon: <Trophy aria-hidden className={`${ICON_CLASS} text-gold`} />,
    content: text.level,
    placement: "bottom-[16%] -left-4 rotate-3 max-md:hidden",
  },
  {
    key: "vocab",
    icon: <BookOpenText aria-hidden className={`${ICON_CLASS} text-teal`} />,
    content: (
      <>
        <span className="font-extrabold">{text.vocabWord}</span>
        <span className="text-muted">= {text.vocabMeaning}</span>
      </>
    ),
    placement: "bottom-[6%] right-1 -rotate-4 md:-right-1",
  },
];

// Stiker miring di sekitar Nusa: gambaran isi aplikasi (XP, Level, Hari Beruntun, kosakata).
// Warnanya dibuat kalem (tanpa oranye CTA) supaya tidak bersaing dengan judul dan tombol utama.
export function HeroStickers() {
  return (
    <ul aria-hidden="true" className="contents">
      {STICKERS.map((sticker) => (
        <li
          key={sticker.key}
          className={`absolute z-20 flex items-center gap-1.5 rounded-xl border-2 border-border-deco bg-card px-3 py-1.5 text-xs font-bold whitespace-nowrap text-heading shadow-card sm:text-sm ${sticker.placement}`}
        >
          {sticker.icon}
          {sticker.content}
        </li>
      ))}
    </ul>
  );
}
