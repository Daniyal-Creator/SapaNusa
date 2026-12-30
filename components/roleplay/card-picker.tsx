"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useState, useTransition } from "react";
import {
  chooseRoomCard,
  loadCardOffer,
} from "@/app/main/ruang-peran/[code]/actions";
import { GameTourButton } from "@/components/guide/game-tour-button";
import { GameTourOverlay } from "@/components/guide/game-tour-overlay";
import type { NusaMood, NusaOutfit } from "@/components/nusa/rigs";
import { LobbyLandscape } from "@/components/room/lobby-landscape";
import { Button } from "@/components/ui/button";
import { Ribbon } from "@/components/ui/ribbon";
import { useCardDraw } from "@/hooks/use-card-draw";
import { useGameTour } from "@/hooks/use-game-tour";
import type {
  LobbyIdentity,
  LobbyMember,
  RoomEventListener,
} from "@/lib/adapters/realtime";
import type { RoleplayCard } from "@/lib/db/roleplay-cards";
import type { GameTourTargetId } from "@/lib/game-tour";
import {
  buildDrawSequence,
  CARDS_PER_CHOICE,
  CARD_CHOSEN_EVENT,
  cardChoiceResultSchema,
  getPickStage,
  type CardChoiceResult,
  type CardPick,
  type PickStage,
} from "@/lib/game/roleplay-card-choice";
import { UI_TEXT } from "@/lib/ui-text";
import { PickerActor } from "./picker-actor";
import { RoleCardOption, type CardRevealState } from "./role-card-option";

const text = UI_TEXT.matchmaking.cards;

type CardPickerProps = {
  self: LobbyIdentity;
  /** Partner di Room; null sesaat bila Presence-nya belum tersambung. */
  partner: LobbyMember | null;
  outfit: NusaOutfit;
  roomCode: string;
  listenForEvents: (listener: RoomEventListener) => () => void;
  /** Membagikan kartu yang sedang kamu lirik atau kunci ke partner lewat channel Room. */
  onPickChange: (pick: CardPick | null) => void;
};

type PickStatus = "choosing" | "waiting" | "failed";

/** Kartu yang ditetapkan server beserta urutan sorotan undiannya. */
type CardReveal = {
  choice: CardChoiceResult;
  drawSequence: string[];
};

const CHOICE_RECHECK_MS = 3_000;
const NO_DRAW: readonly string[] = [];

const PICK_MOODS: Record<PickStage, NusaMood> = {
  browsing: "idle",
  looking: "think",
  locked: "happy",
};

function getUnavailableTourTargets(
  isChoosing: boolean,
  status: PickStatus,
): GameTourTargetId[] {
  if (!isChoosing) return ["roleplay-card-list", "roleplay-card-confirm"];
  return status === "waiting" ? ["roleplay-card-confirm"] : [];
}

function getRevealState(
  cardId: string,
  reveal: CardReveal | null,
  highlightedCardId: string | null,
  isDrawing: boolean,
): CardRevealState {
  if (!reveal) return "none";
  if (isDrawing) return cardId === highlightedCardId ? "highlighted" : "dimmed";
  return cardId === reveal.choice.cardId ? "winner" : "dimmed";
}

// Kedua pemain memilih dari tiga kartu yang sama sambil melihat kartu yang dilirik partnernya secara langsung.
// Server mengundi bila pilihan berbeda lalu mengabarkan hasilnya ke keduanya.
export function CardPicker({
  self,
  partner,
  outfit,
  roomCode,
  listenForEvents,
  onPickChange,
}: CardPickerProps) {
  const router = useRouter();
  const [cards, setCards] = useState<RoleplayCard[] | null>(null);
  const [selectedId, setSelectedId] = useState("");
  const [status, setStatus] = useState<PickStatus>("choosing");
  const [reveal, setReveal] = useState<CardReveal | null>(null);
  const [isPending, startTransition] = useTransition();
  const draw = useCardDraw(reveal?.drawSequence ?? NO_DRAW);

  const partnerName = partner?.name ?? text.partnerFallback;
  const partnerPick = partner?.cardPick ?? null;
  const selfPick: CardPick | null = selectedId
    ? { cardId: selectedId, isLocked: status === "waiting" }
    : null;
  const selfStage = getPickStage(selfPick);
  const partnerStage = getPickStage(partnerPick);

  useEffect(() => {
    void loadCardOffer(roomCode).then((offer) => setCards(offer ?? []));
  }, [roomCode]);

  // Partner melihat kartu yang kamu lirik dan kunci saat itu juga.
  const isSelfLocked = selfPick?.isLocked ?? false;
  useEffect(() => {
    onPickChange(
      selectedId ? { cardId: selectedId, isLocked: isSelfLocked } : null,
    );
  }, [onPickChange, selectedId, isSelfLocked]);
  useEffect(() => () => onPickChange(null), [onPickChange]);

  // Urutan undian dibekukan saat hasil datang, supaya tidak berubah bila partner lalu meninggalkan layar.
  function revealChoice(choice: CardChoiceResult) {
    setReveal(
      (current) =>
        current ?? {
          choice,
          drawSequence: buildDrawSequence(
            selectedId,
            partnerPick?.cardId ?? selectedId,
            choice.cardId,
          ),
        },
    );
  }

  const onRoomEvent = useEffectEvent((name: string, payload: unknown) => {
    const chosen = cardChoiceResultSchema.safeParse(payload);
    if (name === CARD_CHOSEN_EVENT && chosen.success) revealChoice(chosen.data);
  });
  useEffect(() => listenForEvents(onRoomEvent), [listenForEvents]);

  const recheckChoice = useEffectEvent(() => {
    void chooseRoomCard({ roomCode, cardId: selectedId }).then(
      (outcome) => outcome.status === "chosen" && revealChoice(outcome.choice),
    );
  });

  // Cadangan bila kabar Realtime terlewat: pemilih pertama bertanya ulang sampai kartu ditetapkan.
  useEffect(() => {
    if (status !== "waiting" || reveal) return;
    const intervalId = setInterval(recheckChoice, CHOICE_RECHECK_MS);
    return () => clearInterval(intervalId);
  }, [status, reveal]);

  function selectCard(cardId: string) {
    setSelectedId(cardId);
    if (status === "failed") setStatus("choosing");
  }

  function confirm() {
    startTransition(async () => {
      const outcome = await chooseRoomCard({ roomCode, cardId: selectedId });
      if (outcome.status === "chosen") revealChoice(outcome.choice);
      setStatus(outcome.status === "rejected" ? "failed" : "waiting");
    });
  }

  const titleOf = (cardId: string | undefined) =>
    cards?.find(({ id }) => id === cardId)?.title ?? "";
  const isRevealed = reveal !== null && !draw.isDrawing;
  // Tur menunggu daftar kartu termuat, dan tidak perlu lagi setelah kartu ditetapkan.
  const isChoosing = cards !== null && reveal === null;
  const tour = useGameTour({
    learnerId: self.id,
    context: "roleplay-cards",
    canAutoStart: isChoosing,
    unavailableTargets: getUnavailableTourTargets(isChoosing, status),
  });

  function getSelfBubble(): string {
    if (reveal) return draw.isDrawing ? text.drawingBubble : text.readyBubble;
    if (selfStage === "browsing") return text.selfBubble.browsing;
    const title = titleOf(selectedId);
    return selfStage === "locked"
      ? text.selfBubble.locked(title)
      : text.selfBubble.looking(title);
  }

  function getPartnerBubble(): string {
    if (reveal) return draw.isDrawing ? text.drawingBubble : text.readyBubble;
    if (!partner) return text.partnerBubble.absent;
    if (partnerStage === "browsing") return text.partnerBubble.browsing;
    const title = titleOf(partnerPick?.cardId);
    if (partnerStage === "locked") return text.partnerBubble.locked(title);
    return partnerPick?.cardId === selectedId
      ? text.partnerBubble.sameLook(title)
      : text.partnerBubble.looking(title);
  }

  function getMood(stage: PickStage): NusaMood {
    if (!reveal) return PICK_MOODS[stage];
    return draw.isDrawing ? "think" : "happy";
  }

  return (
    <main className="relative isolate flex min-h-dvh w-full flex-col overflow-x-hidden">
      <LobbyLandscape languageCode={outfit} />

      <header className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 pt-3 lg:px-8 lg:pt-6">
        <span />
        <h1 className="text-center drop-shadow-[0_3px_0_var(--color-heading)]">
          <Ribbon size="large">{text.title}</Ribbon>
        </h1>
        {isChoosing && (
          <GameTourButton
            onClick={tour.replay}
            isCompactOnMobile
            className="justify-self-end border-solid! border-card! bg-card/95! shadow-[0_4px_0_var(--color-heading)]"
          />
        )}
      </header>

      <p className="mx-auto mt-3 max-w-xl rounded-2xl bg-heading/75 px-4 py-2 text-center text-xs font-bold text-page lg:text-sm">
        {text.intro}
      </p>

      <div className="grid flex-1 items-end gap-4 px-3 pt-4 pb-4 [grid-template-areas:'cards'] lg:grid-cols-[minmax(0,1fr)_minmax(0,52rem)_minmax(0,1fr)] lg:gap-6 lg:px-8 lg:pb-8 lg:[grid-template-areas:'self_cards_partner']">
        <div className="flex justify-center [grid-area:self] max-lg:hidden">
          <PickerActor
            side="left"
            name={self.name}
            tag={text.you}
            outfit={outfit}
            mood={getMood(selfStage)}
            bubble={getSelfBubble()}
          />
        </div>

        <div className="flex flex-col gap-4 self-center [grid-area:cards]">
          <fieldset
            data-guide-target="roleplay-card-list"
            className="grid gap-3 sm:grid-cols-3 lg:gap-4"
          >
            <legend className="sr-only">{text.title}</legend>
            {cards === null
              ? Array.from({ length: CARDS_PER_CHOICE }, (_, index) => (
                  <div
                    key={index}
                    className="h-40 animate-pulse rounded-3xl border-4 border-card bg-card/70 sm:h-64"
                  />
                ))
              : cards.map((card, index) => (
                  <RoleCardOption
                    key={card.id}
                    card={card}
                    number={index + 1}
                    isSelected={selectedId === card.id}
                    isSelfLocked={isSelfLocked}
                    partnerStage={
                      partnerPick?.cardId === card.id ? partnerStage : null
                    }
                    partnerName={partnerName}
                    selfOutfit={self.outfit}
                    partnerOutfit={partner?.outfit ?? self.outfit}
                    isDisabled={status === "waiting" || reveal !== null}
                    revealState={getRevealState(
                      card.id,
                      reveal,
                      draw.highlightedCardId,
                      draw.isDrawing,
                    )}
                    onSelect={() => selectCard(card.id)}
                  />
                ))}
            {cards === null && <p className="sr-only">{text.shuffling}</p>}
          </fieldset>

          <div className="mx-auto flex w-full max-w-md flex-col items-center gap-2">
            {reveal ? (
              <section
                aria-live="polite"
                className="flex w-full flex-col items-center gap-2 rounded-3xl border-4 border-card bg-card/95 p-4 text-center shadow-[0_6px_0_var(--color-heading)]"
              >
                {isRevealed ? (
                  <>
                    <p className="text-sm font-bold text-muted">
                      {text.chosenTitle}
                    </p>
                    <h2 className="text-2xl">
                      {titleOf(reveal.choice.cardId)}
                    </h2>
                    <p className="rounded-xl bg-surface px-3 py-1.5 text-sm font-semibold">
                      {reveal.choice.wasDrawn ? text.drawn : text.same}
                    </p>
                    <Button className="w-full" onClick={() => router.refresh()}>
                      {text.start}
                    </Button>
                  </>
                ) : (
                  <p className="font-heading text-lg">{text.drawing}</p>
                )}
              </section>
            ) : (
              <>
                {status === "failed" && (
                  <p
                    role="alert"
                    className="rounded-2xl bg-danger-tint px-3 py-1.5 text-sm font-bold text-danger"
                  >
                    {text.failed}
                  </p>
                )}
                {status !== "waiting" && partnerStage === "locked" && (
                  <p className="rounded-full bg-teal px-3.5 py-1.5 text-center text-xs font-extrabold text-page lg:text-sm">
                    {text.partnerLocked(partnerName)}
                  </p>
                )}
                {status === "waiting" ? (
                  <p
                    role="status"
                    className="rounded-full bg-heading/75 px-4 py-2 text-center text-sm font-bold text-page"
                  >
                    {text.waiting(partnerName)}
                  </p>
                ) : (
                  <Button
                    data-guide-target="roleplay-card-confirm"
                    className="w-full"
                    onClick={confirm}
                    disabled={isPending || !selectedId}
                  >
                    {selectedId ? text.choose : text.pickFirst}
                  </Button>
                )}
              </>
            )}
          </div>
        </div>

        <div className="flex justify-center [grid-area:partner] max-lg:hidden">
          <PickerActor
            side="right"
            name={partnerName}
            outfit={outfit}
            mood={getMood(partnerStage)}
            bubble={getPartnerBubble()}
          />
        </div>
      </div>

      <GameTourOverlay tour={tour} outfit={outfit} />
    </main>
  );
}
