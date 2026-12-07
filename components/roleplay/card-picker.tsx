"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  submitCardChoice,
  type CardChoiceOutcome,
} from "@/app/main/ruang-peran/actions";
import { Button, buttonClassName } from "@/components/ui/button";
import type { RoleplayCard } from "@/lib/db/roleplay-cards";
import { CAMERA_ON_VALUE, CAMERA_PARAM, ROOM_PATHS } from "@/lib/game/room";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.matchmaking.cards;

type CardPickerProps = {
  languageCode: LanguageCode;
  cards: RoleplayCard[];
  isCameraOn: boolean;
};

export function CardPicker({
  languageCode,
  cards,
  isCameraOn,
}: CardPickerProps) {
  const [selectedId, setSelectedId] = useState(cards[0]?.id ?? "");
  const [outcome, setOutcome] = useState<CardChoiceOutcome | null>(null);
  const [isPending, startTransition] = useTransition();

  function confirm() {
    startTransition(async () => {
      setOutcome(await submitCardChoice({ languageCode, cardId: selectedId }));
    });
  }

  if (outcome?.ok) {
    const chosen = cards.find(({ id }) => id === outcome.cardId);
    const sessionHref = `${ROOM_PATHS.roleplay(outcome.roomCode)}${isCameraOn ? `?${CAMERA_PARAM}=${CAMERA_ON_VALUE}` : ""}`;
    return (
      <div aria-live="polite" className="flex flex-col gap-3">
        <p className="text-sm font-bold text-muted">{text.chosenTitle}</p>
        <p className="font-heading text-2xl font-extrabold">{chosen?.title}</p>
        <p className="rounded-xl bg-surface px-3 py-2 text-sm font-semibold">
          {outcome.wasDrawn ? text.drawn : text.same}
        </p>
        <Link href={sessionHref} className={buttonClassName()}>
          {text.start}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted">{text.intro}</p>
      <fieldset className="flex flex-col gap-2">
        <legend className="sr-only">{text.title}</legend>
        {cards.map((card) => (
          <label
            key={card.id}
            className="flex cursor-pointer flex-col gap-1 rounded-2xl border-2 border-border-deco bg-surface p-3.5 transition-colors has-checked:border-primary-active has-checked:bg-highlight has-focus-visible:outline-3 has-focus-visible:outline-gold"
          >
            <span className="flex items-center gap-2">
              <input
                type="radio"
                name="roleplay-card"
                value={card.id}
                checked={selectedId === card.id}
                onChange={() => setSelectedId(card.id)}
                className="sr-only"
              />
              <b className="font-heading text-lg">{card.title}</b>
            </span>
            <span className="text-sm text-muted">{card.situation}</span>
            <span className="text-xs font-bold">
              {text.roles(card.roleA, card.roleB)}
            </span>
          </label>
        ))}
      </fieldset>
      {outcome && !outcome.ok && (
        <p role="alert" className="text-sm font-bold text-danger">
          {text.failed}
        </p>
      )}
      <Button onClick={confirm} disabled={isPending || !selectedId}>
        {isPending ? text.waiting : text.choose}
      </Button>
    </div>
  );
}
