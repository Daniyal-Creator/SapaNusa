"use client";

import { ChevronLeft, Volume2, VolumeX } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Nusa } from "@/components/nusa/nusa";
import type { NusaMood } from "@/components/nusa/rigs";
import { Button } from "@/components/ui/button";
import {
  useTutorSession,
  type TutorMessage,
  type TutorStatus,
} from "@/hooks/use-tutor-session";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import type { Correction } from "@/lib/tutor/correction";
import { TUTOR_TOPICS } from "@/lib/tutor/modes";
import { UI_TEXT } from "@/lib/ui-text";
import { ChatComposer } from "./chat-composer";
import { ChatMessages, CorrectionCard } from "./chat-messages";
import { ModePicker } from "./mode-picker";
import { SessionSummary } from "./session-summary";

const text = UI_TEXT.tutor;

const NUSA_MOOD_BY_STATUS: Record<TutorStatus, NusaMood> = {
  ready: "wave",
  listening: "idle",
  thinking: "think",
  speaking: "talk",
};

function collectCorrections(messages: TutorMessage[]): Correction[] {
  return messages.flatMap((message) =>
    message.role === "learner" &&
    message.correction.status === "done" &&
    message.correction.correction.mistakes.length > 0
      ? [message.correction.correction]
      : [],
  );
}

type TutorScreenProps = {
  languageCode: LanguageCode;
  level: number;
};

export function TutorScreen({ languageCode, level }: TutorScreenProps) {
  const session = useTutorSession({ languageCode, level });
  const [isEnded, setIsEnded] = useState(false);
  const corrections = collectCorrections(session.messages);
  const learnerTurnCount = session.messages.filter(
    ({ role }) => role === "learner",
  ).length;
  const context = text.context(
    LANGUAGE_NAMES[languageCode],
    level,
    TUTOR_TOPICS[session.mode],
  );

  if (isEnded) {
    return (
      <SessionSummary
        languageCode={languageCode}
        learnerTurnCount={learnerTurnCount}
        correctionCount={corrections.length}
      />
    );
  }

  const isRecording = session.recorder.status === "recording";

  return (
    <div className="mx-auto flex h-dvh w-full max-w-content flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-6 lg:px-8 lg:py-6">
      <main className="flex min-h-0 flex-1 flex-col lg:card lg:overflow-hidden">
        <header className="flex flex-col gap-2.5 border-b-2 border-border-deco bg-surface px-3.5 py-3">
          <div className="flex items-center gap-2.5">
            <Link
              href="/main"
              aria-label={text.back}
              className="grid size-11 shrink-0 place-items-center rounded-full text-primary hover:bg-highlight"
            >
              <ChevronLeft className="size-6" />
            </Link>
            <Nusa
              outfit={languageCode}
              mood={NUSA_MOOD_BY_STATUS[session.status]}
              className="w-12 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-lg lg:text-xl">
                {text.title(text.modes[session.mode])}
              </h1>
              <p role="status" className="text-xs font-semibold text-muted">
                {text.status[session.status]}
              </p>
            </div>
            <button
              type="button"
              aria-pressed={session.isVoiceOn}
              aria-label={text.voiceToggle}
              onClick={session.toggleVoice}
              className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-primary bg-page text-primary transition-colors aria-pressed:bg-primary aria-pressed:text-page"
            >
              {session.isVoiceOn ? (
                <Volume2 className="size-5" />
              ) : (
                <VolumeX className="size-5" />
              )}
            </button>
          </div>
          <ModePicker
            mode={session.mode}
            onChange={session.changeMode}
            className="lg:hidden"
          />
        </header>

        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3.5 py-4">
          <p className="self-center rounded-full bg-surface-strong px-3 py-1 text-center text-xs font-bold text-muted lg:hidden">
            {context}
          </p>
          <ChatMessages
            messages={session.messages}
            languageCode={languageCode}
          />
        </div>

        <footer className="flex flex-col gap-2 border-t-2 border-border-deco bg-page px-3.5 pt-3 pb-4">
          {session.hasVoiceFailed && (
            <p className="text-xs font-semibold text-muted">
              {text.voiceFailed}
            </p>
          )}
          <ChatComposer
            isBusy={session.isBusy}
            isRecording={isRecording}
            recorderProblem={session.recorder.problem}
            hasTranscriptionFailed={session.hasTranscriptionFailed}
            onSend={session.send}
            onToggleRecording={
              isRecording ? session.recorder.stop : session.recorder.start
            }
          />
          <Button
            variant="secondary"
            onClick={() => setIsEnded(true)}
            disabled={session.isBusy}
            className="min-h-11 text-sm lg:hidden"
          >
            {text.endSession}
          </Button>
        </footer>
      </main>

      <aside className="hidden min-h-0 flex-col gap-5 overflow-y-auto lg:flex">
        <section className="card flex flex-col gap-3 p-4">
          <h2 className="text-lg">{text.modesLabel}</h2>
          <ModePicker mode={session.mode} onChange={session.changeMode} />
          <h2 className="text-lg">{text.contextHeading}</h2>
          <p className="text-sm font-semibold text-muted">{context}</p>
          <Button
            variant="secondary"
            onClick={() => setIsEnded(true)}
            disabled={session.isBusy}
          >
            {text.endSession}
          </Button>
        </section>
        <section className="card flex flex-col gap-3 p-4">
          <h2 className="text-lg">{text.correctionsHeading}</h2>
          {corrections.length === 0 ? (
            <p className="text-sm text-muted">{text.noCorrections}</p>
          ) : (
            corrections.map((correction, index) => (
              <CorrectionCard
                key={index}
                correction={correction}
                languageCode={languageCode}
              />
            ))
          )}
        </section>
      </aside>
    </div>
  );
}
