"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { loadSoloCards } from "@/app/main/ruang-peran/[code]/actions";
import { Button } from "@/components/ui/button";
import { Ribbon } from "@/components/ui/ribbon";
import type { RoleplayCard } from "@/lib/db/roleplay-cards";
import { soloRoleplayPath } from "@/lib/game/room";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.roleplayLobby.soloCards;

type SoloCardPickerProps = {
  languageCode: LanguageCode;
  onBack: () => void;
};

// Mode Solo: pemain memilih sendiri Kartu Roleplay, lalu langsung ngobrol dengan Nusa AI.
export function SoloCardPicker({ languageCode, onBack }: SoloCardPickerProps) {
  const router = useRouter();
  const [cards, setCards] = useState<RoleplayCard[] | null>(null);
  const [selectedId, setSelectedId] = useState("");
  const [isStarting, startTransition] = useTransition();

  useEffect(() => {
    void loadSoloCards(languageCode).then((offer) => {
      setCards(offer);
      setSelectedId(offer[0]?.id ?? "");
    });
  }, [languageCode]);

  function start() {
    startTransition(() =>
      router.push(soloRoleplayPath(languageCode, selectedId)),
    );
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-5 px-4 py-8">
      <div className="-mb-3 flex">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-3 text-sm font-extrabold text-primary hover:bg-highlight"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          {text.back}
        </button>
      </div>
      <h1 className="text-center">
        <Ribbon size="large">{text.title}</Ribbon>
      </h1>
      <section className="card flex flex-col gap-3 p-5">
        <p className="text-sm text-muted">{text.intro}</p>
        {cards?.length === 0 && (
          <p className="text-sm font-bold text-muted">{text.empty}</p>
        )}
        <fieldset className="flex flex-col gap-2">
          <legend className="sr-only">{text.title}</legend>
          {cards?.map((card) => (
            <label
              key={card.id}
              className="flex cursor-pointer flex-col gap-1 rounded-2xl border-2 border-border-deco bg-surface p-3.5 transition-colors has-checked:border-primary-active has-checked:bg-highlight has-focus-visible:outline-3 has-focus-visible:outline-gold"
            >
              <span className="flex items-center gap-2">
                <input
                  type="radio"
                  name="solo-roleplay-card"
                  value={card.id}
                  checked={selectedId === card.id}
                  onChange={() => setSelectedId(card.id)}
                  className="sr-only"
                />
                <b className="font-heading text-lg">{card.title}</b>
              </span>
              <span className="text-sm text-muted">{card.situation}</span>
              <span className="text-xs font-bold">
                {UI_TEXT.matchmaking.cards.roles(card.roleA, card.roleB)}
              </span>
            </label>
          ))}
        </fieldset>
        <Button onClick={start} disabled={isStarting || !selectedId}>
          {text.start}
        </Button>
      </section>
    </main>
  );
}
