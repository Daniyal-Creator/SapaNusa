import { BookOpenText, Star } from "lucide-react";
import type { ReactNode } from "react";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.landing.hero.stickers;

type Sticker = {
  key: string;
  icon: ReactNode;
  content: ReactNode;
  /** Letak dan kemiringan stiker di sekitar Nusa. */
  placement: string;
};

const ICON_CLASS = "size-4 shrink-0";

const STICKERS: Sticker[] = [
  {
    key: "xp",
    icon: <Star aria-hidden className={`${ICON_CLASS} fill-gold text-gold`} />,
    content: text.xp,
    placement: "top-[18%] left-[2%] -rotate-6",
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
    placement: "bottom-[3%] right-0 -rotate-4",
  },
];

// Dua stiker miring di sekitar Nusa: gambaran isi aplikasi (XP dan kosakata).
// Warnanya kalem (tanpa oranye CTA) supaya tidak bersaing dengan judul dan tombol utama.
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
