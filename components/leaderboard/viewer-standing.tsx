import Link from "next/link";
import { Nusa } from "@/components/nusa/nusa";
import type { NusaOutfit } from "@/components/nusa/rigs";
import { buttonClassName } from "@/components/ui/button";
import { LEARN_PATH } from "@/lib/auth-paths";
import type { LeaderboardEntry } from "@/lib/db/leaderboard";
import { LEADERBOARD_SIZE } from "@/lib/leaderboard";
import { UI_TEXT } from "@/lib/ui-text";
import { LeaderboardRow } from "./leaderboard-row";

const text = UI_TEXT.leaderboard;

type ViewerStandingProps = {
  viewer: LeaderboardEntry | null;
  outfit: NusaOutfit;
};

/** Posisi Akun sendiri di bawah daftar: baris "Kamu" bila di luar 10 besar, ajakan bila belum punya XP. */
export function ViewerStanding({ viewer, outfit }: ViewerStandingProps) {
  if (viewer && viewer.rank <= LEADERBOARD_SIZE) return null;

  return (
    <section aria-label={text.viewerHeading} className="flex flex-col gap-2">
      <h2 className="text-lg">{text.viewerHeading}</h2>
      {viewer ? (
        <div className="overflow-hidden rounded-3xl border-2 border-primary bg-card shadow-card">
          <div aria-hidden="true" className="ornament-tumpal opacity-70" />
          <LeaderboardRow entry={viewer} />
        </div>
      ) : (
        <div className="card relative flex items-center gap-3 overflow-hidden p-4 pt-5">
          <div
            aria-hidden="true"
            className="ornament-tumpal absolute inset-x-0 top-0 opacity-70"
          />
          <Nusa outfit={outfit} mood="happy" className="w-16 shrink-0" />
          <div className="flex flex-col items-start gap-2">
            <p className="font-bold text-heading">{text.firstXpPrompt}</p>
            <Link
              href={LEARN_PATH}
              className={buttonClassName("primary", "min-h-11 px-5 text-sm")}
            >
              {text.startLearning}
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
