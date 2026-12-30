"use client";

import { X } from "lucide-react";
import { type CSSProperties, useState } from "react";
import { useExpiringState } from "@/hooks/use-expiring-state";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import type { LearningMode } from "@/lib/learning-mode";
import {
  findLearningSwitch,
  type LearningSelection,
  type LearningSwitchKind,
} from "@/lib/learning-switch";
import { REGIONAL_CULTURES } from "@/lib/regional-culture";
import { UI_TEXT } from "@/lib/ui-text";
import { LEARNING_MODE_ICONS } from "./learning-mode-icons";
import { RegionalEmblem } from "./regional-emblem";

const text = UI_TEXT.learn.switchNotice;

// Sedikit lebih lama dari jeda sebelum animasi keluar (--animate-notice di globals.css) agar kartu sempat naik lagi.
const NOTICE_DURATION_MS = 4000;

const CONFETTI_PIECES = [
  { x: "-150px", y: "46px", rotation: "-200deg", className: "bg-gold" },
  { x: "-95px", y: "78px", rotation: "160deg", className: "bg-cta" },
  { x: "-40px", y: "92px", rotation: "-140deg", className: "bg-teal" },
  { x: "40px", y: "92px", rotation: "220deg", className: "bg-gold" },
  { x: "95px", y: "78px", rotation: "-180deg", className: "bg-plum" },
  { x: "150px", y: "46px", rotation: "200deg", className: "bg-cta" },
];

type Notice = LearningSelection & { kind: LearningSwitchKind };

type LearningSwitchNoticeProps = {
  languageCode: LanguageCode;
  /** Bahasa Aktif tersimpan; bila berbeda, bahasa baru saja diganti dari halaman lain. */
  savedLanguageCode: LanguageCode | null;
  mode?: LearningMode;
  /** Jarak kartu dari atas layar, disesuaikan dengan ruang kosong di tiap halaman. */
  topClassName: string;
};

/** Memberi tahu di tengah atas layar setelah Bahasa Aktif atau mode belajar berganti. */
export function LearningSwitchNotice({
  languageCode,
  savedLanguageCode,
  mode,
  topClassName,
}: LearningSwitchNoticeProps) {
  const [announced, setAnnounced] = useState<LearningSelection>({
    languageCode: savedLanguageCode ?? languageCode,
    mode,
  });
  const [notice, setNotice] = useExpiringState<Notice>(NOTICE_DURATION_MS);

  const selection: LearningSelection = { languageCode, mode };
  const kind = findLearningSwitch(announced, selection);
  if (kind) {
    setAnnounced(selection);
    setNotice({ kind, ...selection });
  }

  return (
    <div
      role="status"
      className={`pointer-events-none fixed inset-x-0 z-50 flex justify-center px-4 ${topClassName}`}
    >
      {notice && (
        // Key baru mengulang animasi saat pilihan diganti lagi sebelum kartu hilang.
        <NoticeCard
          key={`${notice.languageCode}:${notice.mode}`}
          notice={notice}
          onDismiss={() => setNotice(null)}
        />
      )}
    </div>
  );
}

type NoticeCardProps = {
  notice: Notice;
  onDismiss: () => void;
};

function NoticeCard({ notice, onDismiss }: NoticeCardProps) {
  return (
    <div className="relative animate-notice">
      <NoticeConfetti />
      <div className="relative flex items-center gap-3 rounded-3xl border-2 border-gold bg-ribbon px-3 py-2.5 text-page shadow-popup">
        <span aria-hidden="true" className="animate-notice-medal shrink-0">
          <NoticeMedal notice={notice} />
        </span>
        <p className="flex flex-col">
          <b className="font-heading text-lg leading-tight text-gold lg:text-xl">
            {text.title[notice.kind]}
          </b>
          <span className="text-sm font-bold lg:text-base">
            {describeSelection(notice)}
          </span>
        </p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label={text.dismiss}
          className="pointer-events-auto grid size-9 shrink-0 cursor-pointer place-items-center self-start rounded-full text-gold-light transition-colors hover:bg-page/15 hover:text-page"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </div>
    </div>
  );
}

function describeSelection({ kind, languageCode, mode }: Notice): string {
  const languageName = LANGUAGE_NAMES[languageCode];
  return kind === "mode" && mode
    ? text.modeBody[mode](languageName)
    : text.languageBody(languageName);
}

function NoticeMedal({
  notice: { kind, languageCode, mode },
}: {
  notice: Notice;
}) {
  if (kind === "mode" && mode) {
    const Icon = LEARNING_MODE_ICONS[mode];
    return (
      <span className="grid size-13 place-items-center rounded-full border-3 border-bronze bg-gold-light text-ribbon">
        <Icon className="size-6" />
      </span>
    );
  }
  return (
    <RegionalEmblem
      emblem={REGIONAL_CULTURES[languageCode].emblem}
      className="size-13"
    />
  );
}

function NoticeConfetti() {
  return (
    <span aria-hidden="true" className="absolute top-1/2 left-1/2">
      {CONFETTI_PIECES.map(({ x, y, rotation, className }) => (
        <span
          key={x}
          style={
            {
              "--confetti-x": x,
              "--confetti-y": y,
              "--confetti-rot": rotation,
            } as CSSProperties
          }
          className={`absolute h-3.5 w-2 animate-notice-confetti rounded-sm ${className}`}
        />
      ))}
    </span>
  );
}
