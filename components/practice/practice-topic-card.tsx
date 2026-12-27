import { ArrowRight } from "lucide-react";
import Image from "next/image";
import type { CssVariables } from "@/lib/css-variables";
import {
  getPracticeTopicImage,
  getPracticeTopicTone,
  type PracticeTopicTheme,
} from "@/lib/tutor/practice-topic-theme";
import { UI_TEXT } from "@/lib/ui-text";

type PracticeTopicCardLayout = "stacked" | "wide";

// Kartu "wide" mengisi satu baris penuh, jadi gambar diletakkan di samping teks, bukan di atasnya.
const LAYOUT_CLASSES: Record<
  PracticeTopicCardLayout,
  { card: string; picture: string; imageSizes: string }
> = {
  stacked: {
    card: "flex-col",
    picture: "aspect-[21/13] w-full border-b-2",
    imageSizes: "(min-width: 1024px) 280px, (min-width: 640px) 50vw, 100vw",
  },
  wide: {
    // Mulai lg kartu ini sebaris dengan kartu topik lain, jadi kembali bertumpuk seperti mereka.
    card: "flex-col sm:flex-row-reverse lg:flex-col",
    picture:
      "aspect-[2/1] w-full border-b-2 sm:aspect-auto sm:min-h-52 sm:w-1/2 sm:border-b-0 sm:border-l-2 lg:aspect-[21/13] lg:min-h-0 lg:w-full lg:border-b-2 lg:border-l-0",
    imageSizes: "(min-width: 1024px) 280px, (min-width: 640px) 45vw, 100vw",
  },
};

type PracticeTopicCardProps = {
  theme: PracticeTopicTheme;
  label: string;
  title: string;
  hint: string;
  layout?: PracticeTopicCardLayout;
  onChoose: () => void;
};

// Hover dibuat halus: kartu naik sedikit dan ilustrasi membesar pelan.
export function PracticeTopicCard({
  theme,
  label,
  title,
  hint,
  layout = "stacked",
  onChoose,
}: PracticeTopicCardProps) {
  const tone = getPracticeTopicTone(theme);
  const toneStyle: CssVariables = {
    "--topic-ink": tone.ink,
  };
  const layoutClasses = LAYOUT_CLASSES[layout];

  return (
    <button
      type="button"
      onClick={onChoose}
      style={toneStyle}
      className={`group flex h-full w-full overflow-hidden rounded-3xl border-2 border-border-deco bg-card text-left shadow-card transition duration-300 ease-standard hover:border-(--topic-ink) hover:shadow-popup focus-visible:border-(--topic-ink) motion-safe:hover:-translate-y-1 ${layoutClasses.card}`}
    >
      <span
        className={`relative block shrink-0 overflow-hidden border-border-deco/60 bg-card ${layoutClasses.picture}`}
      >
        <Image
          src={getPracticeTopicImage(theme)}
          alt=""
          fill
          sizes={layoutClasses.imageSizes}
          className="object-contain p-2 transition duration-500 ease-standard motion-safe:group-hover:scale-105"
        />
      </span>
      <span className="flex flex-1 flex-col items-start p-5 lg:p-4">
        <span className="rounded-full border border-(--topic-ink)/40 bg-card px-2.5 py-0.5 text-xs font-bold text-(--topic-ink)">
          {label}
        </span>
        <span className="mt-3 font-heading text-2xl leading-tight text-heading lg:mt-2 lg:text-xl">
          {title}
        </span>
        <span className="mt-1 text-sm text-muted">{hint}</span>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm lg:pt-3 font-bold text-primary">
          {UI_TEXT.practice.startTopic}
          <ArrowRight className="size-4 transition-transform duration-300 motion-safe:group-hover:translate-x-1" />
        </span>
      </span>
    </button>
  );
}
