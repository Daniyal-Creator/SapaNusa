"use client";

import { Plus } from "lucide-react";
import { useState, useTransition, type FormEvent } from "react";
import { createBoardRoomAction } from "@/app/(app)/main/teman/actions";
import { Button } from "@/components/ui/button";
import { ChoiceGroup, ChoiceOption } from "@/components/ui/choice-option";
import { Dialog } from "@/components/ui/dialog";
import type { GameKind } from "@/lib/game/game-gates";
import {
  LANGUAGE_CODES,
  LANGUAGE_NAMES,
  type LanguageCode,
} from "@/lib/languages";
import { GLOBAL_BOARD, type BoardKey } from "@/lib/play-board";
import { PRESET_MESSAGES } from "@/lib/play-invite-messages";
import { UI_TEXT } from "@/lib/ui-text";
import { PresetMessageChoices } from "./preset-message-choices";

const text = UI_TEXT.playInvite;
const GAMES: GameKind[] = ["duel", "roleplay"];

/** Tombol Buat Ajakan di papan: memilih game (dan bahasa di Papan Global), lalu Room dibuat beserta kartunya. */
export function CreateBoardInviteButton({ boardKey }: { boardKey: BoardKey }) {
  const isGlobal = boardKey === GLOBAL_BOARD;
  const [isOpen, setIsOpen] = useState(false);
  const [game, setGame] = useState<GameKind>("duel");
  const [languageCode, setLanguageCode] = useState<LanguageCode>(
    isGlobal ? LANGUAGE_CODES[0] : boardKey,
  );
  const [messageId, setMessageId] = useState(
    PRESET_MESSAGES[languageCode][0].id,
  );
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function chooseLanguage(code: LanguageCode) {
    setLanguageCode(code);
    setMessageId(PRESET_MESSAGES[code][0].id);
  }

  function create(event: FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      // Bila berhasil, aksi server langsung membuka Ruang Tunggu.
      setError(
        await createBoardRoomAction({
          boardKey,
          game,
          languageCode,
          messageId,
        }),
      );
    });
  }

  return (
    <>
      <Button className="self-start" onClick={() => setIsOpen(true)}>
        <Plus className="size-5" aria-hidden="true" />
        {text.createOnBoard}
      </Button>
      <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title={text.createTitle}
        variant="sheet"
      >
        <form onSubmit={create} className="flex flex-col gap-4">
          <ChoiceGroup legend={text.gameLegend}>
            {GAMES.map((option) => (
              <ChoiceOption
                key={option}
                type="radio"
                name="board-game"
                checked={game === option}
                onChange={() => setGame(option)}
              >
                {UI_TEXT.play[option].title}
              </ChoiceOption>
            ))}
          </ChoiceGroup>
          {isGlobal && (
            <ChoiceGroup legend={text.languageLegend}>
              {LANGUAGE_CODES.map((code) => (
                <ChoiceOption
                  key={code}
                  type="radio"
                  name="board-language"
                  checked={languageCode === code}
                  onChange={() => chooseLanguage(code)}
                >
                  {LANGUAGE_NAMES[code]}
                </ChoiceOption>
              ))}
            </ChoiceGroup>
          )}
          <PresetMessageChoices
            languageCode={languageCode}
            messageId={messageId}
            onChange={setMessageId}
          />
          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}
          <Button type="submit" disabled={isPending}>
            {text.create}
          </Button>
        </form>
      </Dialog>
    </>
  );
}
