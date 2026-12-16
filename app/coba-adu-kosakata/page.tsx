import type { Metadata } from "next";
import { Suspense } from "react";
import { DemoDuel } from "@/components/demo-duel/demo-duel";
import { LandingHeader } from "@/components/landing/landing-header";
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
    <div className="flex min-h-dvh flex-col">
      <LandingHeader hrefPrefix="/" />
      <main className="mx-auto w-full max-w-content flex-1 px-4 pt-6 pb-10">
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
