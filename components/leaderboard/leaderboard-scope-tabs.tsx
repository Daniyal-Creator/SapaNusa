import Link from "next/link";
import {
  getLeaderboardHref,
  LEADERBOARD_SCOPES,
  type LeaderboardScope,
} from "@/lib/leaderboard";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.leaderboard;

type LeaderboardScopeTabsProps = {
  activeScope: LeaderboardScope;
};

export function LeaderboardScopeTabs({
  activeScope,
}: LeaderboardScopeTabsProps) {
  return (
    <nav aria-label={text.scopesLabel}>
      <ul className="flex gap-1 rounded-full border-2 border-border-deco bg-page p-1 shadow-card">
        {LEADERBOARD_SCOPES.map((scope) => (
          <li key={scope}>
            <Link
              href={getLeaderboardHref(scope)}
              aria-current={scope === activeScope ? "page" : undefined}
              className="inline-flex min-h-10 items-center rounded-full px-4 text-sm font-bold text-primary transition-colors hover:bg-highlight aria-[current=page]:bg-primary aria-[current=page]:text-page"
            >
              {text.scopes[scope]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
