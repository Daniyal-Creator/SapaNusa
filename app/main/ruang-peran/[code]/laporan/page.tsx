import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PlayerMenu } from "@/components/player/player-menu";
import { PeerRatingForm } from "@/components/report/peer-rating-form";
import { ReportActions } from "@/components/report/report-actions";
import { ReportSummary } from "@/components/report/report-summary";
import { SentenceCard } from "@/components/report/sentence-card";
import { StatusMessage } from "@/components/shell/status-message";
import { buttonClassName } from "@/components/ui/button";
import { getLearner } from "@/lib/db/learning";
import { getRoleplayReport } from "@/lib/db/roleplay-reports";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.report;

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
    <main className="mx-auto flex w-full max-w-content flex-col gap-4 px-4 pt-3 pb-28 lg:px-8 lg:pt-6 lg:pb-10">
      <header className="flex items-center gap-1.5">
        <Link
          href="/main"
          aria-label={text.back}
          className="grid size-11 shrink-0 place-items-center rounded-full text-primary hover:bg-highlight"
        >
          <ChevronLeft className="size-6" />
        </Link>
        <div>
          <h1 className="text-2xl leading-tight lg:text-3xl">{text.heading}</h1>
          {report.partnerId ? (
            <div className="flex items-center gap-1 text-xs font-semibold text-muted">
              {UI_TEXT.player.opponentLabel}
              <PlayerMenu
                player={{ id: report.partnerId, nickname: report.partnerName }}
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

      <div className="grid gap-5 lg:grid-cols-[24rem_minmax(0,1fr)] lg:items-start lg:gap-8">
        <div className="flex flex-col gap-4 lg:sticky lg:top-6">
          <ReportSummary report={report} />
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
        </div>

        <section className="flex flex-col gap-3">
          <h2 className="text-xl">{text.sentencesHeading}</h2>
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
      </div>
    </main>
  );
}
