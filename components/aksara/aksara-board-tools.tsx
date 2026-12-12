"use client";

import { Copy, Eraser } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Toast } from "@/components/ui/toast";
import { useClipboardCopy } from "@/hooks/use-clipboard-copy";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.aksara.board;
const TOOL_CLASSES = "min-h-10 px-4 text-sm";

type AksaraBoardToolsProps = {
  written: string;
  onClear: () => void;
  /** Salin hanya ditawarkan di modal; di kartu ruangnya terlalu sempit. */
  showsCopy: boolean;
};

export function AksaraBoardTools({
  written,
  onClear,
  showsCopy,
}: AksaraBoardToolsProps) {
  const { message, copy } = useClipboardCopy(text.copyFailed);
  const isEmpty = written.length === 0;

  return (
    <div className="flex justify-end gap-2">
      {showsCopy && (
        <Button
          variant="secondary"
          className={TOOL_CLASSES}
          disabled={isEmpty}
          onClick={() => copy(written, text.copied)}
        >
          <Copy className="size-4" aria-hidden="true" />
          {text.copy}
        </Button>
      )}
      <Button
        variant="secondary"
        className={TOOL_CLASSES}
        disabled={isEmpty}
        onClick={onClear}
      >
        <Eraser className="size-4" aria-hidden="true" />
        {text.clear}
      </Button>
      <Toast message={message} />
    </div>
  );
}
