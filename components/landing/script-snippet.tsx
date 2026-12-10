import {
  Noto_Sans_Arabic,
  Noto_Sans_Balinese,
  Noto_Sans_Batak,
  Noto_Sans_Buginese,
  Noto_Sans_Javanese,
  Noto_Sans_Sundanese,
} from "next/font/google";
import type { RegionalScript, ScriptFont } from "@/lib/map/regional-scripts";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.landing.panel;

// Font aksara tidak di-preload karena hanya dipakai setelah pengguna memilih bahasanya di peta.
const javaneseFont = Noto_Sans_Javanese({
  subsets: ["javanese"],
  preload: false,
});
const sundaneseFont = Noto_Sans_Sundanese({
  subsets: ["sundanese"],
  preload: false,
});
const balineseFont = Noto_Sans_Balinese({
  subsets: ["balinese"],
  preload: false,
});
const batakFont = Noto_Sans_Batak({
  subsets: ["batak"],
  weight: "400",
  preload: false,
});
const bugineseFont = Noto_Sans_Buginese({
  subsets: ["buginese"],
  weight: "400",
  preload: false,
});
const arabicFont = Noto_Sans_Arabic({ subsets: ["arabic"], preload: false });

const SCRIPT_FONT_CLASSES: Record<ScriptFont, string> = {
  javanese: javaneseFont.className,
  sundanese: sundaneseFont.className,
  balinese: balineseFont.className,
  batak: batakFont.className,
  buginese: bugineseFont.className,
  arabic: arabicFont.className,
};

export function ScriptSnippet({ script }: { script: RegionalScript }) {
  return (
    <figure className="flex flex-col items-center gap-1.5 rounded-2xl border-[1.5px] border-dashed border-border-deco bg-page px-4 py-3 text-center">
      <figcaption className="text-xs font-bold tracking-wide text-muted uppercase">
        {text.scriptLabel(script.name)}
      </figcaption>
      <p
        dir={script.direction}
        aria-label={script.latin}
        className={`${SCRIPT_FONT_CLASSES[script.font]} text-3xl leading-relaxed text-heading`}
      >
        {script.text}
      </p>
      <p className="text-sm font-semibold text-muted">{script.latin}</p>
    </figure>
  );
}
