"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import {
  chooseRoomCard,
  loadCardOffer,
} from "@/app/main/ruang-peran/[code]/actions";
import { GameTourButton } from "@/components/guide/game-tour-button";
import { GameTourOverlay } from "@/components/guide/game-tour-overlay";
import type { NusaOutfit } from "@/components/nusa/rigs";
import { Button } from "@/components/ui/button";
import { Ribbon } from "@/components/ui/ribbon";
import { useGameTour } from "@/hooks/use-game-tour";
import type { RoomEventListener } from "@/lib/adapters/realtime";
import type { RoleplayCard } from "@/lib/db/roleplay-cards";
import type { GameTourTargetId } from "@/lib/game-tour";
import {
  CARD_CHOSEN_EVENT,
  cardChoiceResultSchema,
  type CardChoiceResult,
} from "@/lib/game/roleplay-card-choice";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.matchmaking.cards;

type CardPickerProps = {
  learnerId: string;
  outfit: NusaOutfit;
  roomCode: string;
  listenForEvents: (listener: RoomEventListener) => () => void;
};

type PickStatus = "choosing" | "waiting" | "failed";

const CHOICE_RECHECK_MS = 3_000;

function getUnavailableTourTargets(
  isChoosing: boolean,
  status: PickStatus,
): GameTourTargetId[] {
  if (!isChoosing) return ["roleplay-card-list", "roleplay-card-confirm"];
  return status === "waiting" ? ["roleplay-card-confirm"] : [];
}

// Kedua pemain memilih dari tiga kartu yang sama; server mengundi bila berbeda lalu mengabarkan hasilnya ke keduanya.
export function CardPicker({
  learnerId,
  outfit,
  roomCode,
  listenForEvents,
}: CardPickerProps) {
  const router = useRouter();
  const [cards, setCards] = useState<RoleplayCard[] | null>(null);
  const [selectedId, setSelectedId] = useState("");
  const [status, setStatus] = useState<PickStatus>("choosing");
  const [choice, setChoice] = useState<CardChoiceResult | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    void loadCardOffer(roomCode).then((offer) => {
      setCards(offer ?? []);
      setSelectedId(offer?.[0]?.id ?? "");
    });
  }, [roomCode]);

  useEffect(
    () =>
      listenForEvents((name, payload) => {
        const chosen = cardChoiceResultSchema.safeParse(payload);
        if (name === CARD_CHOSEN_EVENT && chosen.success) {
          setChoice(chosen.data);
        }
      }),
    [listenForEvents],
  );

  // Cadangan bila kabar Realtime terlewat: pemilih pertama bertanya ulang sampai kartu ditetapkan.
  useEffect(() => {
    if (status !== "waiting" || choice) return;
    const intervalId = setInterval(() => {
      void chooseRoomCard({ roomCode, cardId: selectedId }).then(
        (outcome) => outcome.status === "chosen" && setChoice(outcome.choice),
      );
    }, CHOICE_RECHECK_MS);
    return () => clearInterval(intervalId);
  }, [status, choice, roomCode, selectedId]);

  function confirm() {
    startTransition(async () => {
      const outcome = await chooseRoomCard({ roomCode, cardId: selectedId });
      if (outcome.status === "chosen") setChoice(outcome.choice);
      setStatus(outcome.status === "rejected" ? "failed" : "waiting");
    });
  }

  const chosenCard = cards?.find(({ id }) => id === choice?.cardId);
  // Tur menunggu daftar kartu termuat, dan tidak perlu lagi setelah kartu ditetapkan.
  const isChoosing = cards !== null && choice === null;
  const tour = useGameTour({
    learnerId,
    context: "roleplay-cards",
    canAutoStart: isChoosing,
    unavailableTargets: getUnavailableTourTargets(isChoosing, status),
  });

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-5 px-4 py-8">
      {isChoosing && (
        <div className="-mb-3 flex justify-end">
          <GameTourButton onClick={tour.replay} />
        </div>
      )}
      <h1 className="text-center">
        <Ribbon size="large">{text.title}</Ribbon>
      </h1>
      {choice ? (
        <section aria-live="polite" className="card flex flex-col gap-3 p-5">
          <p className="text-sm font-bold text-muted">{text.chosenTitle}</p>
          <h2 className="text-2xl">{chosenCard?.title}</h2>
          <p className="rounded-xl bg-surface px-3 py-2 text-sm font-semibold">
            {choice.wasDrawn ? text.drawn : text.same}
          </p>
          <Button onClick={() => router.refresh()}>{text.start}</Button>
        </section>
      ) : (
        <section className="card flex flex-col gap-3 p-5">
          <p className="text-sm text-muted">{text.intro}</p>
          <fieldset
            data-guide-target="roleplay-card-list"
            className="flex flex-col gap-2"
          >
            <legend className="sr-only">{text.title}</legend>
            {cards?.map((card) => (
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
                    disabled={status === "waiting"}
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
          {status === "failed" && (
            <p role="alert" className="text-sm font-bold text-danger">
              {text.failed}
            </p>
          )}
          {status === "waiting" ? (
            <p role="status" className="text-center text-sm text-muted">
              {text.waiting}
            </p>
          ) : (
            <Button
              data-guide-target="roleplay-card-confirm"
              onClick={confirm}
              disabled={isPending || !selectedId}
            >
              {text.choose}
            </Button>
          )}
        </section>
      )}
      <GameTourOverlay tour={tour} outfit={outfit} />
    </main>
  );
}
