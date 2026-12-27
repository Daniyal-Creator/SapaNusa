import { Logo } from "@/components/shell/logo";
import type { LanguageCode } from "@/lib/languages";
import { LanguageMenu } from "./language-menu";
import { StreakMeter } from "./streak-meter";

type LearnTopBarProps = {
  languageCodes: LanguageCode[];
  activeCode: LanguageCode;
  /** Parameter URL lain yang ikut dibawa saat berganti bahasa, misalnya mode belajar. */
  extraParams: Record<string, string>;
  streakDays: number;
};

/** Topbar Belajar di layar sempit: logo di kiri, Hari Beruntun dan pengganti Bahasa Target di kanan. */
export function LearnTopBar({
  languageCodes,
  activeCode,
  extraParams,
  streakDays,
}: LearnTopBarProps) {
  return (
    <div className="relative z-20 shrink-0 lg:hidden">
      <header className="flex items-center gap-1.5 border-b-2 border-border-deco bg-surface px-3 py-2.5">
        <Logo className="mr-auto flex" />
        <StreakMeter days={streakDays} isCompact />
        <LanguageMenu
          languageCodes={languageCodes}
          activeCode={activeCode}
          extraParams={extraParams}
          isCompact
        />
      </header>
      <div className="ornament-tumpal opacity-75" />
    </div>
  );
}
