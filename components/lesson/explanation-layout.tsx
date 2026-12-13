"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.lesson.explanation;

type ExplanationLayoutProps = {
  title: string;
  explanation: string;
  note?: string;
  actionLabel: string;
  onAction: () => void;
  backHref: string;
  children: ReactNode;
};

/** Kerangka bersama Penjelasan: judul, teks penjelasan, isi khusus jenis Pelajaran, catatan, lalu tombol lanjut. */
export function ExplanationLayout({
  title,
  explanation,
  note,
  actionLabel,
  onAction,
  backHref,
  children,
}: ExplanationLayoutProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  // Layar berganti tanpa navigasi, jadi pindahkan fokus ke judul Penjelasan.
  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lesson flex-col gap-6 px-4 pt-4 pb-10">
      <Link
        href={backHref}
        className="inline-flex min-h-11 items-center self-start font-bold text-primary underline"
      >
        {UI_TEXT.lesson.backToLearn}
      </Link>

      <header className="flex flex-col gap-2">
        <p className="text-sm font-extrabold tracking-wide text-muted uppercase">
          {text.label}
        </p>
        <h1 ref={titleRef} tabIndex={-1} className="text-3xl outline-none">
          {title}
        </h1>
        <p className="text-lg">{explanation}</p>
      </header>

      {children}

      {note && (
        <aside className="card flex flex-col gap-2 border-gold bg-highlight p-4">
          <h2 className="text-xl">{text.note}</h2>
          <p>{note}</p>
        </aside>
      )}

      <Button onClick={onAction} className="w-full">
        {actionLabel}
      </Button>
    </main>
  );
}
