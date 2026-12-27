import { ChevronDown, ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PlayerMenu } from "@/components/player/player-menu";
import { PeerRatingForm } from "@/components/report/peer-rating-form";
import { ReportActions } from "@/components/report/report-actions";
import { ReportSummary } from "@/components/report/report-summary";
import { SentenceCard } from "@/components/report/sentence-card";
import { LobbyLandscape } from "@/components/room/lobby-landscape";
import { StatusMessage } from "@/components/shell/status-message";
import { buttonClassName } from "@/components/ui/button";
import { getLearner } from "@/lib/db/learning";
import { getRoleplayReport } from "@/lib/db/roleplay-reports";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.report;
const SENTENCES_ID = "kalimatmu";

export const metadata: Metadata = {
  title: text.pageTitle,
};

export default async function RoleplayReportPage({
  params,
}: PageProps<"/main/ruang-peran/[code]/laporan">) {
  const { code } = await params;
  const learner = await getLearner();
  const report = await getRoleplayReport(code, learner.id);

  if (!report) {
    return (
      <StatusMessage
        mood="think"
        title={text.notFoundTitle}
        description={text.notFoundBody}
      >
        <Link href="/main" className={buttonClassName()}>
          {text.back}
        </Link>
      </StatusMessage>
    );
  }

  return (
    <main className="relative isolate w-full">
      <LobbyLandscape languageCode={report.languageCode} />

      <section className="mx-auto flex min-h-dvh w-full max-w-7xl flex-col px-4 pt-3 pb-20 lg:min-h-[calc(100dvh-3.5rem)] lg:pb-0 lg:px-8 lg:pt-6">
        <header className="flex items-center gap-2.5">
          <Link
            href="/main"
            aria-label={text.back}
            className="inline-flex min-h-12 shrink-0 items-center gap-1 rounded-full border-2 border-card bg-card/95 px-3 font-extrabold text-primary shadow-[0_4px_0_var(--color-heading)] transition hover:bg-highlight active:translate-y-0.5 active:shadow-none"
          >
            <ChevronLeft className="size-6" />
          </Link>
          <div className="min-w-0 rounded-2xl border-2 border-card bg-card/95 px-4 py-1.5 shadow-[0_4px_0_var(--color-heading)]">
            <h1 className="truncate text-lg leading-tight lg:text-2xl">
              {text.heading}
            </h1>
            {report.partnerId ? (
              <div className="flex items-center gap-1 text-xs font-semibold text-muted">
                {UI_TEXT.player.opponentLabel}
                <PlayerMenu
                  player={{
                    id: report.partnerId,
                    nickname: report.partnerName,
                  }}
                  className="text-heading"
                />
              </div>
            ) : (
              <p className="text-xs font-semibold text-muted">
                {text.withPartner(report.partnerName)}
              </p>
            )}
          </div>
        </header>

        <div className="flex flex-1 items-end py-5 lg:pb-[4vh]">
          <ReportSummary report={report} />
        </div>

        <a
          href={`#${SENTENCES_ID}`}
          className="mx-auto mb-4 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-heading/75 px-4 text-sm font-extrabold text-page transition hover:bg-heading"
        >
          {text.seeSentences}
          <ChevronDown className="size-4 motion-safe:animate-bounce" />
        </a>
      </section>

      <div
        id={SENTENCES_ID}
        className="scroll-mt-4 rounded-t-[2rem] border-t-4 border-card bg-page shadow-[0_-6px_0_var(--color-heading)]"
      >
        <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 pt-6 pb-28 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:gap-8 lg:px-8 lg:pt-8 lg:pb-12">
          <section className="flex flex-col gap-3">
            <h2 className="text-xl lg:text-2xl">{text.sentencesHeading}</h2>
            {report.sentences.length === 0 ? (
              <p className="text-muted">{text.noSentences}</p>
            ) : (
              report.sentences.map((sentence, index) => (
                <SentenceCard
                  key={index}
                  number={index + 1}
                  sentence={sentence}
                  languageCode={report.languageCode}
                />
              ))
            )}
          </section>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-6">
            {!report.isSolo && (
              <PeerRatingForm
                roomCode={report.roomCode}
                partnerName={report.partnerName}
                initialRating={report.peerRating}
              />
            )}
            <div className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-border-deco bg-page px-4 pt-3 pb-4 lg:static lg:border-0 lg:bg-transparent lg:p-0">
              <ReportActions
                roomCode={report.roomCode}
                languageCode={report.languageCode}
                isSavedInitially={report.isSavedToProfile}
              />
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
