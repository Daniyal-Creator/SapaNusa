"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { saveReportToProfile } from "@/app/main/ruang-peran/[code]/laporan/actions";
import { Button, buttonClassName } from "@/components/ui/button";
import { Toast } from "@/components/ui/toast";
import { useToast } from "@/hooks/use-toast";
import type { LanguageCode } from "@/lib/languages";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.report;

type ReportActionsProps = {
  roomCode: string;
  languageCode: LanguageCode;
  isSavedInitially: boolean;
};

export function ReportActions({
  roomCode,
  languageCode,
  isSavedInitially,
}: ReportActionsProps) {
  const [isSaved, setIsSaved] = useState(isSavedInitially);
  const [isPending, startTransition] = useTransition();
  const { message, showToast } = useToast();

  function save() {
    startTransition(async () => {
      const ok = await saveReportToProfile(roomCode);
      setIsSaved(ok);
      showToast(ok ? text.saved : text.saveFailed);
    });
  }

  return (
    <div className="flex gap-2.5">
      <Link
        href={`/main/ruang-peran?${LANGUAGE_PARAM}=${languageCode}`}
        className={buttonClassName("secondary", "flex-1 px-3 text-sm")}
      >
        {text.searchAgain}
      </Link>
      {isSaved ? (
        <Link
          href="/profil"
          className={buttonClassName("primary", "flex-1 px-3 text-sm")}
        >
          <Check className="size-4" />
          {text.viewInProfile}
        </Link>
      ) : (
        <Button
          onClick={save}
          disabled={isPending}
          className="flex-1 px-3 text-sm"
        >
          {isPending ? text.saving : text.save}
        </Button>
      )}
      <Toast message={message} />
    </div>
  );
}
