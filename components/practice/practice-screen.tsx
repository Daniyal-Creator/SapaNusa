"use client";

import { Mic, SendHorizontal, Volume2 } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ExpressiveNusa } from "@/components/nusa/expressive-nusa";
import { RECORDER_PROBLEM_MESSAGES } from "@/components/tutor/chat-composer";
import { Button, IconButton } from "@/components/ui/button";
import { INPUT_CLASSES } from "@/components/ui/form-field";
import {
  usePracticeSession,
  type PracticeMessage,
} from "@/hooks/use-practice-session";
import type { LanguageCode } from "@/lib/languages";
import { DEFAULT_OUTFIT, getOutfitForLanguage } from "@/lib/nusa-outfit";
import { getPracticeMascot } from "@/lib/tutor/practice-mascot";
import {
  TASKS_PER_SESSION,
  type PracticeMethod,
} from "@/lib/tutor/practice-session";
import { UI_TEXT } from "@/lib/ui-text";
import { PracticeStart } from "./practice-start";
import { PracticeSummary } from "./practice-summary";

const text = UI_TEXT.practice;

type PracticeScreenProps = {
  languageCode: LanguageCode;
  topics: string[];
};

export function PracticeScreen({ languageCode, topics }: PracticeScreenProps) {
  const [initialMethod, setInitialMethod] = useState<PracticeMethod>("voice");
  const practice = usePracticeSession({ languageCode, initialMethod });
  const { session } = practice;
  const endRef = useRef<HTMLLIElement>(null);

  // Kalimat Nusa bertambah satu per satu, jadi ikuti terus ujung percakapan.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [practice.messages]);

  if (session.phase === "choosing-topic") {
    return (
      <PracticeStart
        languageCode={languageCode}
        topics={topics}
        method={session.method}
        onMethodChange={(method) => {
          setInitialMethod(method);
          practice.changeMethod(method);
        }}
        onTopicChosen={practice.chooseTopic}
      />
    );
  }
  if (session.phase === "finished") {
    return (
      <PracticeSummary
        languageCode={languageCode}
        session={session}
        closingLines={practice.closingLines}
        getVoiceLevel={practice.voice.getLevel}
      />
    );
  }

  const mascot = getPracticeMascot(practice.expression, practice.flourish);
  // Gerakan Nusa diputar ulang setiap ada balasan baru, walau posenya sama.
  const reactionKey = String(practice.messages.at(-1)?.id ?? "start");
  const micProblem = practice.holdToTalk.problem;

  return (
    <main className="mx-auto flex h-dvh w-full max-w-2xl flex-col">
      <header className="flex flex-col items-center gap-2 border-b-2 border-border-deco bg-surface px-4 py-4">
        <ExpressiveNusa
          outfit={getOutfitForLanguage(languageCode) ?? DEFAULT_OUTFIT}
          pose={mascot.pose}
          cue={mascot.cue}
          reactionKey={reactionKey}
          getVoiceLevel={practice.voice.getLevel}
          className="w-44 lg:w-64"
        />
        <p role="status" className="text-sm font-bold text-muted">
          {practice.holdToTalk.isRecording
            ? text.listening
            : practice.isTranscribing
              ? text.transcribing
              : text.status[session.phase]}
        </p>
        {session.task && (
          <div className="w-full rounded-2xl bg-highlight px-4 py-2.5 text-center">
            <p className="text-xs font-bold text-muted">
              {text.taskLabel(session.taskNumber, TASKS_PER_SESSION)}
            </p>
            <p lang={languageCode} className="font-bold">
              {session.task}
            </p>
          </div>
        )}
      </header>

      <ol className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-4">
        {practice.messages.map((message) => (
          <MessageItem
            key={message.id}
            message={message}
            languageCode={languageCode}
          />
        ))}
        <li ref={endRef} aria-hidden />
      </ol>

      <footer className="flex flex-col gap-3 border-t-2 border-border-deco bg-page px-4 pt-3 pb-4">
        {session.imitation && (
          <div className="flex items-center gap-2 rounded-2xl border-2 border-gold px-3 py-2">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-muted">
                {text.correctSentence} ·{" "}
                {text.chancesLeft(session.imitation.chancesLeft)}
              </p>
              <p lang={languageCode} className="font-bold">
                {session.imitation.correctSentence}
              </p>
            </div>
            <IconButton
              label={text.listenAgain}
              onClick={practice.replayCorrectSentence}
            >
              <Volume2 />
            </IconButton>
          </div>
        )}
        <Notices practice={practice} />
        {micProblem && session.method === "voice" && (
          <div
            role="alert"
            className="flex flex-col gap-2 rounded-xl bg-danger-tint px-3 py-2 text-sm font-semibold text-danger"
          >
            <p>{RECORDER_PROBLEM_MESSAGES[micProblem]}</p>
            <p>{text.micProblemHint}</p>
            <Button
              variant="secondary"
              onClick={() => practice.changeMethod("text")}
            >
              {text.switchToText}
            </Button>
          </div>
        )}
        {session.method === "voice" ? (
          <HoldToTalkButton
            isRecording={practice.holdToTalk.isRecording}
            isEnabled={practice.isListening && !practice.isTranscribing}
            buttonProps={practice.holdToTalk.buttonProps}
          />
        ) : (
          <TypedAnswer
            isEnabled={practice.isListening}
            label={
              session.phase === "awaiting-imitation"
                ? text.imitateInputLabel
                : UI_TEXT.tutor.inputLabel
            }
            onSubmit={practice.submitTyped}
          />
        )}
        <Button
          variant="secondary"
          onClick={practice.stopSession}
          disabled={session.phase === "closing"}
          className="min-h-11 text-sm"
        >
          {text.endSession}
        </Button>
      </footer>
    </main>
  );
}

function MessageItem({
  message,
  languageCode,
}: {
  message: PracticeMessage;
  languageCode: LanguageCode;
}) {
  if (message.speaker === "learner") {
    return (
      <li className="flex flex-col items-end gap-1">
        <p className="text-xs font-bold text-muted">{text.heard}</p>
        <p
          lang={languageCode}
          className="max-w-[82%] rounded-[18px_18px_4px_18px] bg-primary px-3.5 py-2.5 text-page"
        >
          {message.lines.map((line) => line.text).join(" ")}
        </p>
      </li>
    );
  }
  if (message.lines.length === 0) return null;
  return (
    <li className="flex max-w-[86%] flex-col gap-1 rounded-[18px_18px_18px_4px] border-[1.5px] border-border-deco bg-surface px-3.5 py-2.5">
      {message.lines.map((line, index) => (
        <p
          key={index}
          lang={line.language === "regional" ? languageCode : "id"}
          className={line.isSlow ? "font-bold" : undefined}
        >
          {line.text}
        </p>
      ))}
    </li>
  );
}

function Notices({
  practice,
}: {
  practice: ReturnType<typeof usePracticeSession>;
}) {
  return (
    <>
      {practice.shouldHoldLonger && (
        <p className="text-sm font-semibold text-muted">{text.holdLonger}</p>
      )}
      {practice.hasTranscriptionFailed && (
        <p role="alert" className="text-sm font-semibold text-danger">
          {UI_TEXT.tutor.transcriptionFailed}
        </p>
      )}
      {practice.voice.hasFailed && (
        <p className="text-sm font-semibold text-muted">
          {UI_TEXT.tutor.voiceFailed}
        </p>
      )}
      {practice.hasNusaFailed && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-xl bg-danger-tint px-3 py-2 text-sm font-semibold text-danger"
        >
          <p>{text.nusaFailed}</p>
          <Button variant="secondary" onClick={practice.retryNusaTurn}>
            {text.retry}
          </Button>
        </div>
      )}
    </>
  );
}

function HoldToTalkButton({
  isRecording,
  isEnabled,
  buttonProps,
}: {
  isRecording: boolean;
  isEnabled: boolean;
  buttonProps: ReturnType<
    typeof usePracticeSession
  >["holdToTalk"]["buttonProps"];
}) {
  return (
    <button
      type="button"
      disabled={!isEnabled && !isRecording}
      aria-label={isRecording ? text.releaseToSend : text.holdToTalk}
      {...buttonProps}
      className={`mx-auto flex min-h-16 w-full max-w-xs touch-none items-center justify-center gap-2 rounded-full border-[3px] border-page font-extrabold text-page shadow-[0_0_0_2px_var(--color-border-deco),0_4px_0_var(--color-heading)] select-none disabled:cursor-not-allowed disabled:opacity-60 ${isRecording ? "bg-danger" : "bg-primary"}`}
    >
      <Mic className="size-6" />
      {isRecording ? text.releaseToSend : text.holdToTalk}
    </button>
  );
}

function TypedAnswer({
  isEnabled,
  label,
  onSubmit,
}: {
  isEnabled: boolean;
  label: string;
  onSubmit: (typed: string) => void;
}) {
  const [draft, setDraft] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!isEnabled || !draft.trim()) return;
    onSubmit(draft);
    setDraft("");
  }

  return (
    <form onSubmit={submit} className="flex items-center gap-2">
      <label htmlFor="practice-input" className="sr-only">
        {label}
      </label>
      <input
        id="practice-input"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder={label}
        autoComplete="off"
        className={`${INPUT_CLASSES} min-w-0 flex-1 rounded-full px-4`}
      />
      <IconButton
        type="submit"
        label={UI_TEXT.tutor.send}
        disabled={!isEnabled || !draft.trim()}
      >
        <SendHorizontal />
      </IconButton>
    </form>
  );
}
