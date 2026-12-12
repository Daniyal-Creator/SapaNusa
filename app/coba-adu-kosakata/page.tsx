import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DemoDuel } from "@/components/demo-duel/demo-duel";
import { Logo } from "@/components/shell/logo";
import { LANGUAGE_QUERY_PARAM } from "@/lib/language-query";
import { findPreferredLanguage } from "@/lib/preferred-language";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.demoDuel;

export const metadata: Metadata = {
  title: text.pageTitle,
};

type DemoDuelPageProps = PageProps<"/coba-adu-kosakata">;

export default function DemoDuelPage({ searchParams }: DemoDuelPageProps) {
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-lesson items-center justify-between gap-3 px-4 py-4">
        <Logo href="/" className="flex" />
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-muted hover:text-heading"
        >
          <ArrowLeft aria-hidden className="size-4" />
          {text.back}
        </Link>
      </header>
      <main className="mx-auto w-full max-w-lesson px-4 pt-2 pb-10">
        {/* Pemilih bahasa tampil dari kerangka statis; pilihan dari ?bahasa= menyusul saat permintaan dibaca. */}
        <Suspense fallback={<DemoDuel initialLanguage={null} />}>
          <DemoDuelWithLanguage searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}

async function DemoDuelWithLanguage({
  searchParams,
}: Pick<DemoDuelPageProps, "searchParams">) {
  const initialLanguage = findPreferredLanguage(
    (await searchParams)[LANGUAGE_QUERY_PARAM],
  );
  return <DemoDuel initialLanguage={initialLanguage} />;
}
