"use client";

import { CircleHelp, Ticket } from "lucide-react";
import { useState, useTransition, type FormEvent } from "react";
import { findRoomToJoin } from "@/app/(app)/main/actions";
import { RoomCodeGuideDialog } from "@/components/play/room-code-guide-dialog";
import { Button } from "@/components/ui/button";
import { FormField, INPUT_CLASSES } from "@/components/ui/form-field";
import { useEnterRoomThroughGate } from "@/hooks/use-gate-navigation";
import { ROOM_CODE_LENGTH } from "@/lib/game/room-code";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.play.join;

export function JoinRoomForm() {
  const gate = useEnterRoomThroughGate();
  const [error, setError] = useState<string | null>(null);
  const [isSearching, startSearch] = useTransition();
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const isBusy = isSearching || gate.isBusy;

  // Kode dicek dulu sebelum gerbang menutup: kode yang salah cukup diberi pesan di form,
  // tanpa gerbang menutup lalu terbuka lagi.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBusy) return;
    const code = String(new FormData(event.currentTarget).get("code") ?? "");
    startSearch(async () => {
      const result = await findRoomToJoin(code);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setError(null);
      gate.enterRoom(result.path, result.languageCode);
    });
  }

  return (
    <>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-4 rounded-3xl border-[3px] border-border-deco bg-card p-4 shadow-card md:flex-row md:items-center md:justify-between md:px-5"
      >
        <div className="flex items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gold text-heading shadow-button">
            <Ticket className="size-6" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-xl leading-tight">{text.title}</h2>
            <p className="text-sm text-muted">
              {text.helper(ROOM_CODE_LENGTH)}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 md:w-[min(34rem,58%)]">
          <FormField
            label={text.inputLabel}
            isLabelHidden
            errors={error ? [error] : undefined}
          >
            {(controlProps) => (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  {...controlProps}
                  name="code"
                  maxLength={ROOM_CODE_LENGTH}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  placeholder={text.placeholder}
                  className={`${INPUT_CLASSES} min-w-0 flex-1 text-lg font-extrabold tracking-[0.2em] uppercase`}
                />
                <Button
                  type="submit"
                  disabled={isBusy}
                  className="min-h-12 shrink-0 cursor-pointer px-6"
                >
                  {isBusy ? text.submitting : text.action}
                </Button>
                <button
                  type="button"
                  onClick={() => setIsGuideOpen(true)}
                  className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full px-2.5 sm:ml-1 sm:rounded-none sm:border-l-2 sm:border-border-deco/60 sm:pl-3 text-sm font-bold text-primary underline-offset-4 transition-colors hover:bg-highlight hover:underline active:bg-surface-strong"
                >
                  <CircleHelp className="size-4" aria-hidden="true" />
                  {text.guideTrigger}
                </button>
              </div>
            )}
          </FormField>
        </div>
      </form>

      <RoomCodeGuideDialog
        open={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />
    </>
  );
}
