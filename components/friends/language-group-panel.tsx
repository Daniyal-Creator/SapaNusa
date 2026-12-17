import type { ReactNode } from "react";
import {
  joinLanguageGroupAction,
  leaveLanguageGroupAction,
} from "@/app/(app)/main/teman/group-actions";
import { Button } from "@/components/ui/button";
import { LinkTabs } from "@/components/ui/link-tabs";
import type { LanguageGroup } from "@/lib/db/language-groups";
import { LANGUAGE_NAMES } from "@/lib/languages";
import { friendsTabHref } from "@/lib/play-board";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.friends;

type LanguageGroupPanelProps = {
  groups: LanguageGroup[];
  selected: LanguageGroup;
  /** Isi grup (Kartu Ajakan); hanya ditampilkan untuk anggota. */
  children: ReactNode;
};

/** Tab Grup Bahasa: pilihan grup, keanggotaan, lalu isi grup bagi anggotanya. */
export function LanguageGroupPanel({
  groups,
  selected,
  children,
}: LanguageGroupPanelProps) {
  const groupName = text.groupName(LANGUAGE_NAMES[selected.languageCode]);
  const membershipAction = selected.isMember
    ? leaveLanguageGroupAction.bind(null, selected.languageCode)
    : joinLanguageGroupAction.bind(null, selected.languageCode);

  return (
    <div className="flex flex-col gap-4">
      <LinkTabs
        label={text.groupsLabel}
        activeKey={selected.languageCode}
        tabs={groups.map(({ languageCode }) => ({
          key: languageCode,
          href: friendsTabHref("grup", languageCode),
          label: text.groupName(LANGUAGE_NAMES[languageCode]),
        }))}
      />
      <section aria-label={groupName} className="flex flex-col gap-3">
        <div className="card flex flex-wrap items-center gap-3 p-4">
          <div className="flex min-w-0 flex-1 flex-col">
            <h2 className="text-xl">{groupName}</h2>
            <p className="text-sm text-muted">
              {text.memberCount(selected.memberCount)}
            </p>
          </div>
          <form action={membershipAction}>
            <Button
              type="submit"
              variant={selected.isMember ? "secondary" : "primary"}
              className="min-h-11 px-5 text-sm"
            >
              {selected.isMember ? text.leaveGroup : text.joinGroup}
            </Button>
          </form>
        </div>
        {selected.isMember ? (
          children
        ) : (
          <p className="text-sm text-muted">{text.notMemberHint}</p>
        )}
      </section>
    </div>
  );
}
