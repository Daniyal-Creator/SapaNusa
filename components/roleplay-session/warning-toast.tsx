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
  /** Jumlah pesan lain yang antre di HP (hanya satu pesan tampil di sana). */
  moreCount?: number;
  onDismiss: () => void;
};

export function WarningToast({
  kind,
  count,
  example,
  topicHint,
  languageCode,
  moreCount = 0,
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
      <Nusa
        outfit={languageCode}
        mood="think"
        className="w-10 shrink-0 lg:w-12"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <b className="font-heading text-base leading-tight text-gold lg:text-lg">
          {message.title}
        </b>
        <span className="text-sm leading-snug max-lg:line-clamp-2">{body}</span>
        <span className="text-xs font-bold text-highlight">
          {text.count(count, MAX_WARNINGS)}
          <span className="max-lg:hidden"> · {text.rule}</span>
          {moreCount > 0 && (
            <span className="lg:hidden">
              {" "}
              · {UI_TEXT.roleplay.moreMessages(moreCount)}
            </span>
          )}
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
