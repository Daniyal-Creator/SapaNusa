import { X } from "lucide-react";
import { Nusa } from "@/components/nusa/nusa";
import { MAX_WARNINGS, type WarningKind } from "@/lib/game/roleplay-warnings";
import type { LanguageCode } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.roleplay.warnings;

type WarningToastProps = {
  kind: WarningKind;
  count: number;
  example: string;
  /** Saran AI untuk kembali ke topik; menggantikan contoh kalimat pada Peringatan keluar topik. */
  topicHint?: string;
  languageCode: LanguageCode;
  onDismiss: () => void;
};

export function WarningToast({
  kind,
  count,
  example,
  topicHint,
  languageCode,
  onDismiss,
}: WarningToastProps) {
  const message = text[kind];
  const body =
    kind === "off-topic" && topicHint ? topicHint : message.body(example);

  return (
    <div
      role="alert"
      className="flex items-center gap-2 rounded-2xl border-2 border-gold bg-ribbon py-2 pr-2.5 pl-1 text-page shadow-popup"
    >
      <Nusa outfit={languageCode} mood="think" className="w-12 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <b className="font-heading text-lg leading-tight text-gold">
          {message.title}
        </b>
        <span className="text-sm leading-snug">{body}</span>
        <span className="text-xs font-bold text-highlight">
          {text.count(count, MAX_WARNINGS)} · {text.rule}
        </span>
      </div>
      <button
        type="button"
        aria-label={text.dismiss}
        onClick={onDismiss}
        className="grid size-11 shrink-0 place-items-center rounded-full bg-page/15"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
