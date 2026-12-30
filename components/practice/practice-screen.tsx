"use client";

import { Mic, ScrollText, SendHorizontal, Volume2 } from "lucide-react";
import { useEffect, useEffectEvent, useState, type FormEvent } from "react";
import { ExpressiveNusa } from "@/components/nusa/expressive-nusa";
import { RECORDER_PROBLEM_MESSAGES } from "@/components/tutor/chat-composer";
import { Button, IconButton } from "@/components/ui/button";
import { MusicToggle } from "@/components/ui/music-toggle";
import { Dialog } from "@/components/ui/dialog";
import { INPUT_CLASSES } from "@/components/ui/form-field";
import {
  usePracticeSession,
  type PracticeMessage,
} from "@/hooks/use-practice-session";
import type { LanguageCode } from "@/lib/languages";
import { DEFAULT_OUTFIT, getOutfitForLanguage } from "@/lib/nusa-outfit";
import { getPracticeMascot } from "@/lib/tutor/practice-mascot";
import type { PracticeMethod } from "@/lib/tutor/practice-session";
import { UI_TEXT } from "@/lib/ui-text";
import { PracticeStart } from "./practice-start";
import { StoryBackdrop, StoryTitleCard } from "./story/story-backdrop";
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
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const resetIfFinished = useEffectEvent(() => {
    if (practice.session.phase === "finished") practice.restartSession();
  });

  // Next menyimpan halaman ini (tersembunyi) saat pindah ke Main. Sesi yang sudah beres dibersihkan
  // ketika halaman disembunyikan, jadi membuka Latihan lagi langsung menyiapkan sesi baru.
  useEffect(() => () => resetIfFinished(), []);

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
        onResultShown={practice.speakClosingLines}
        story={practice.story}
      />
    );
  }

  const mascot = getPracticeMascot(practice.expression, practice.flourish);
  // Gerakan Nusa diputar ulang setiap ada balasan baru, walau posenya sama.
  const reactionKey = String(practice.messages.at(-1)?.id ?? "start");
  const micProblem = practice.holdToTalk.problem;
  const story = practice.story;
  const scene = story?.scenes[practice.sceneIndex];
  const lastMessage = practice.messages.at(-1);
  const nusaMessage = practice.messages.findLast(
    (message) => message.speaker === "nusa" && message.lines.length > 0,
  );
  // Jawaban pelajar tampil sampai Nusa mulai membalas.
  const learnerMessage =
    lastMessage?.speaker === "learner"
      ? lastMessage
      : lastMessage?.speaker === "nusa" && lastMessage.lines.length === 0
        ? practice.messages.at(-2)
        : undefined;
  const isNusaThinking =
    session.phase === "waiting-for-nusa" && lastMessage?.speaker !== "nusa";

  return (
    <main className="relative isolate flex h-dvh w-full flex-col overflow-hidden">
      {story && (
        <>
          <StoryBackdrop
            story={story}
            view={story.scenes[practice.sceneIndex]}
          />
          <StoryTitleCard story={story} />
        </>
      )}

      <header className="mx-auto grid w-full max-w-3xl grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-center gap-2 px-3 pt-3 sm:px-4">
        {/* Ringkas: cukup posisi adegan dan judulnya; narasi dan pertanyaan sudah diucapkan Nusa di balon. */}
        {story && scene && (
          <div
            key={practice.sceneIndex}
            className="col-start-2 flex max-w-full min-w-0 items-center gap-3 justify-self-center rounded-full border-2 border-border-deco bg-card/90 py-1 pr-1 pl-4 shadow-card backdrop-blur-sm motion-safe:animate-speech-pop"
          >
            <p className="flex min-w-0 items-baseline gap-2">
              <span className="shrink-0 text-xs font-extrabold text-muted">
                {text.story.sceneLabel(
                  practice.sceneIndex + 1,
                  story.scenes.length,
                )}
              </span>
              <span className="truncate font-heading text-base leading-tight font-extrabold text-heading">
                {scene.title}
              </span>
            </p>
            <SceneDots
              total={story.scenes.length}
              current={practice.sceneIndex}
            />
            <IconButton
              label={text.story.openHistory}
              onClick={() => setIsHistoryOpen(true)}
              className="size-10!"
            >
              <ScrollText className="size-4" />
            </IconButton>
          </div>
        )}
        <MusicToggle className="col-start-3 size-11! border-2! border-border-deco! bg-card/90! shadow-card backdrop-blur-sm" />
      </header>

      <section className="relative mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col items-center justify-end px-3 sm:px-4">
        <NusaSpeech
          message={nusaMessage}
          isThinking={isNusaThinking}
          languageCode={languageCode}
        />
        <div
          key={practice.sceneIndex}
          className="flex flex-col items-center motion-safe:animate-nusa-hop"
        >
          {scene && (
            <p className="z-10 -mb-2 rounded-full border-2 border-heading bg-gold px-3 py-0.5 text-xs font-extrabold text-heading shadow-card">
              {text.story.nusaAs(scene.role)}
            </p>
          )}
          <ExpressiveNusa
            outfit={getOutfitForLanguage(languageCode) ?? DEFAULT_OUTFIT}
            pose={mascot.pose}
            cue={mascot.cue}
            reactionKey={reactionKey}
            getVoiceLevel={practice.voice.getLevel}
            className="w-40 sm:w-52 lg:w-60 [@media(max-height:700px)]:w-32"
          />
          <span
            aria-hidden
            className="-mt-3 h-3 w-24 rounded-[50%] bg-heading/20 sm:h-4 sm:w-32 lg:w-36"
          />
        </div>
        <p role="status" className="sr-only">
          {practice.holdToTalk.isRecording
            ? text.listening
            : practice.isTranscribing
              ? text.transcribing
              : text.status[session.phase]}
        </p>
      </section>

      <footer className="relative mx-auto flex w-full max-w-3xl flex-col gap-3 rounded-t-3xl border-x-2 border-t-2 border-border-deco bg-page/92 px-4 pt-3 pb-4 shadow-card backdrop-blur-sm">
        {learnerMessage && (
          <LearnerSpeech
            key={learnerMessage.id}
            message={learnerMessage}
            languageCode={languageCode}
          />
        )}
        <p aria-hidden className="text-center text-xs font-bold text-muted">
          {practice.holdToTalk.isRecording
            ? text.listening
            : practice.isTranscribing
              ? text.transcribing
              : text.status[session.phase]}
        </p>
        {session.imitation && (
          <div className="flex items-center gap-2 rounded-2xl border-2 border-gold bg-card px-3 py-2">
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

      <Dialog
        open={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        title={text.story.history}
        variant="wide"
      >
        <ol className="flex max-h-[60vh] flex-col gap-3 overflow-y-auto">
          {practice.messages.map((message) => (
            <MessageItem
              key={message.id}
              message={message}
              languageCode={languageCode}
            />
          ))}
        </ol>
      </Dialog>
    </main>
  );
}

function SceneDots({ total, current }: { total: number; current: number }) {
  return (
    <ol aria-hidden className="hidden shrink-0 gap-1.5 sm:flex">
      {Array.from({ length: total }, (_, index) => (
        <li
          key={index}
          className={`h-1.5 rounded-full transition-all duration-500 ${index === current ? "w-6 bg-cta" : index < current ? "w-3 bg-gold" : "w-3 bg-surface-strong"}`}
        />
      ))}
    </ol>
  );
}

// Balon ucapan Nusa di atas kepalanya: hanya giliran terakhir, seperti tokoh yang sedang bicara di adegan.
function NusaSpeech({
  message,
  isThinking,
  languageCode,
}: {
  message: PracticeMessage | undefined;
  isThinking: boolean;
  languageCode: LanguageCode;
}) {
  if (!message && !isThinking) return null;
  return (
    <div
      key={isThinking ? "thinking" : message?.id}
      aria-live="polite"
      className="relative mb-4 w-full max-w-xl rounded-3xl border-[3px] border-heading bg-card px-5 py-3.5 text-left shadow-card motion-safe:animate-speech-pop"
    >
      {isThinking ? (
        <p
          aria-label={text.status["waiting-for-nusa"]}
          className="flex gap-1.5 py-1"
        >
          {[0, 1, 2].map((dot) => (
            <span
              key={dot}
              className="size-2.5 rounded-full bg-muted motion-safe:animate-bounce"
              style={{ animationDelay: `${dot * 150}ms` }}
            />
          ))}
        </p>
      ) : (
        <div className="flex max-h-[28dvh] flex-col gap-1 overflow-y-auto">
          {message?.lines.map((line, index) => (
            <p
              key={index}
              lang={line.language === "regional" ? languageCode : "id"}
              className={
                line.language === "regional"
                  ? "text-lg font-extrabold text-heading"
                  : "text-heading"
              }
            >
              {line.text}
            </p>
          ))}
        </div>
      )}
      <span
        aria-hidden
        className="absolute -bottom-3 left-1/2 size-5 -translate-x-1/2 rotate-45 border-r-[3px] border-b-[3px] border-heading bg-card"
      />
    </div>
  );
}

function LearnerSpeech({
  message,
  languageCode,
}: {
  message: PracticeMessage;
  languageCode: LanguageCode;
}) {
  return (
    <div className="flex flex-col items-end gap-1 motion-safe:animate-speech-pop">
      <p className="text-xs font-bold text-muted">{text.story.you}</p>
      <p
        lang={languageCode}
        className="max-w-[86%] rounded-[18px_18px_4px_18px] bg-primary px-3.5 py-2 text-page"
      >
        {message.lines.map((line) => line.text).join(" ")}
      </p>
    </div>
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
