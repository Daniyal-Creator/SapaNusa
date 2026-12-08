import Link from "next/link";
import type { ReactNode } from "react";
import { Nusa } from "@/components/nusa/nusa";
import { buttonClassName } from "@/components/ui/button";
import { Ribbon } from "@/components/ui/ribbon";
import type { FoundOpponent } from "@/lib/adapters/matchmaking";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.matchmaking.found;

type FoundPanelProps = {
  languageCode: LanguageCode;
  ownLevel: number;
  ownArea: string;
  opponent: FoundOpponent;
  roomPath: string;
  onSearchAgain: () => void;
};

export function FoundPanel({
  languageCode,
  ownLevel,
  ownArea,
  opponent,
  roomPath,
  onSearchAgain,
}: FoundPanelProps) {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-center">
        <Ribbon size="large">{text.title}</Ribbon>
      </h2>
      <div className="flex items-center justify-between gap-2">
        <PlayerBadge name={text.you} meta={text.playerMeta(ownLevel, ownArea)}>
          <Nusa outfit={languageCode} mood="happy" className="w-14" />
        </PlayerBadge>
        <span className="font-heading text-3xl font-extrabold text-primary-active">
          &amp;
        </span>
        <PlayerBadge
          name={opponent.name}
          meta={text.playerMeta(opponent.level, opponent.area)}
        >
          <span className="font-heading text-4xl font-extrabold text-primary">
            {opponent.name.charAt(0)}
          </span>
        </PlayerBadge>
      </div>
      <p className="rounded-2xl border-[1.5px] border-border-deco bg-surface px-3.5 py-3 text-sm leading-relaxed">
        {text.body(LANGUAGE_NAMES[languageCode])}
      </p>
      <Link href={roomPath} className={buttonClassName()}>
        {text.enterRoom}
      </Link>
      <button
        type="button"
        onClick={onSearchAgain}
        className="min-h-11 text-sm font-bold text-muted underline hover:text-heading"
      >
        {text.searchAgain}
      </button>
    </div>
  );
}

type PlayerBadgeProps = {
  name: string;
  meta: string;
  children: ReactNode;
};

function PlayerBadge({ name, meta, children }: PlayerBadgeProps) {
  return (
    <div className="flex flex-1 flex-col items-center gap-1 text-center">
      <div className="grid size-22 place-items-center overflow-hidden rounded-full border-[3px] border-border-deco bg-surface">
        {children}
      </div>
      <b>{name}</b>
      <span className="text-xs text-muted">{meta}</span>
    </div>
  );
}
