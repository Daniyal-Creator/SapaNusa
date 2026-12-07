"use client";

import { useActionState } from "react";
import { joinRoom, type JoinRoomState } from "@/app/(app)/main/actions";
import { Button } from "@/components/ui/button";
import { FormField, INPUT_CLASSES } from "@/components/ui/form-field";
import { ROOM_CODE_LENGTH } from "@/lib/game/room-code";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.play.join;
const INITIAL_STATE: JoinRoomState = { error: null, code: "" };

export function JoinRoomForm() {
  const [state, formAction, isPending] = useActionState(
    joinRoom,
    INITIAL_STATE,
  );

  return (
    <form
      action={formAction}
      noValidate
      className="rounded-3xl border-2 border-dashed border-border-deco bg-surface p-4"
    >
      <FormField
        label={text.label}
        errors={state.error ? [state.error] : undefined}
      >
        {(controlProps) => (
          <div className="flex gap-2">
            <input
              {...controlProps}
              name="code"
              defaultValue={state.code}
              maxLength={ROOM_CODE_LENGTH}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder={text.placeholder}
              className={`${INPUT_CLASSES} min-w-0 flex-1 text-lg font-extrabold tracking-[0.2em] uppercase`}
            />
            <Button
              type="submit"
              disabled={isPending}
              className="min-h-12 shrink-0 px-5"
            >
              {isPending ? text.submitting : text.action}
            </Button>
          </div>
        )}
      </FormField>
    </form>
  );
}
