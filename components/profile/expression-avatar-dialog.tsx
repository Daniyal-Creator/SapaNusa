"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import {
  getExpressionAvatarSrc,
  NUSA_EXPRESSIONS,
  type NusaExpression,
} from "@/lib/nusa-avatar";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.profile.photo;
const DEFAULT_EXPRESSION: NusaExpression = "senyum";
/** Lebar tampil gambar di kisi: 4 kolom di dialog max-w-md, sekitar 80 px. */
const EXPRESSION_IMAGE_SIZE = 80;

type ExpressionAvatarDialogProps = {
  open: boolean;
  outfit: string;
  currentExpression: NusaExpression | null;
  onCancel: () => void;
  /** Mengembalikan true bila tersimpan; bila gagal, dialog tetap terbuka dengan pilihan yang sama. */
  onSave: (expression: NusaExpression) => Promise<boolean>;
};

// Dialog tetap terpasang dan hanya berganti open, seperti PhotoCropDialog.
export function ExpressionAvatarDialog({
  open,
  ...pickerProps
}: ExpressionAvatarDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={pickerProps.onCancel}
      title={text.expressionTitle}
    >
      {open && <ExpressionPicker {...pickerProps} />}
    </Dialog>
  );
}

function ExpressionPicker({
  outfit,
  currentExpression,
  onCancel,
  onSave,
}: Omit<ExpressionAvatarDialogProps, "open">) {
  const [selected, setSelected] = useState(
    currentExpression ?? DEFAULT_EXPRESSION,
  );
  const [isSaving, setIsSaving] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  async function save() {
    setIsSaving(true);
    const isSaved = await onSave(selected).catch(() => false);
    setIsSaving(false);
    setHasFailed(!isSaved);
  }

  return (
    <>
      <p className="text-sm text-muted">{text.expressionHint}</p>
      <div
        role="radiogroup"
        aria-label={text.expressionTitle}
        className="grid grid-cols-3 gap-3 sm:grid-cols-4"
      >
        {NUSA_EXPRESSIONS.map((expression) => (
          <ExpressionOption
            key={expression}
            outfit={outfit}
            expression={expression}
            isSelected={expression === selected}
            onSelect={() => setSelected(expression)}
          />
        ))}
      </div>

      {hasFailed && (
        <p role="alert" className="text-sm font-bold text-danger">
          {text.expressionSaveFailed}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          {text.cancel}
        </Button>
        <Button onClick={save} disabled={isSaving}>
          {isSaving ? text.saving : hasFailed ? text.retry : text.useExpression}
        </Button>
      </div>
    </>
  );
}

type ExpressionOptionProps = {
  outfit: string;
  expression: NusaExpression;
  isSelected: boolean;
  onSelect: () => void;
};

function ExpressionOption({
  outfit,
  expression,
  isSelected,
  onSelect,
}: ExpressionOptionProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={isSelected}
      onClick={onSelect}
      className={`flex flex-col items-center gap-1 rounded-2xl p-1.5 text-xs font-bold text-heading transition-colors ${
        isSelected ? "bg-highlight" : "hover:bg-highlight"
      }`}
    >
      <span
        className={`relative block aspect-square w-full overflow-hidden rounded-full bg-surface ${
          isSelected
            ? "border-[3px] border-gold"
            : "border-2 border-border-deco"
        }`}
      >
        <Image
          src={getExpressionAvatarSrc(outfit, expression)}
          alt=""
          width={EXPRESSION_IMAGE_SIZE}
          height={EXPRESSION_IMAGE_SIZE}
          className="size-full object-cover"
        />
      </span>
      {text.expressions[expression]}
    </button>
  );
}
