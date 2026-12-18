import { LinkTabs } from "@/components/ui/link-tabs";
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
    <LinkTabs
      label={text.scopesLabel}
      activeKey={activeScope}
      tabs={LEADERBOARD_SCOPES.map((scope) => ({
        key: scope,
        href: getLeaderboardHref(scope),
        label: text.scopes[scope],
      }))}
    />
  );
}
