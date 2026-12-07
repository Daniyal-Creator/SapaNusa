import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useEffect, useRef } from "react";
import type { CorrectionState, TutorMessage } from "@/hooks/use-tutor-session";
import type { LanguageCode } from "@/lib/languages";
import type { Correction } from "@/lib/tutor/correction";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.tutor;
const TYPING_DOT_DELAYS_SECONDS = [0, 0.15, 0.3];

type ChatMessagesProps = {
  messages: TutorMessage[];
  languageCode: LanguageCode;
};

export function ChatMessages({ messages, languageCode }: ChatMessagesProps) {
  const endRef = useRef<HTMLDivElement>(null);

  // Balasan bertambah per kata, jadi ikuti terus ujung percakapan.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  return (
    <>
      <ol className="flex flex-col gap-3">
        {messages.map((message) => (
          <li
            key={message.id}
            className={`flex flex-col gap-1.5 ${message.role === "learner" ? "items-end" : "items-start"}`}
          >
            {message.role === "learner" ? (
              <>
                <p
                  lang={languageCode}
                  className="max-w-[82%] rounded-[18px_18px_4px_18px] bg-primary px-3.5 py-2.5 text-page"
                >
                  {message.text}
                </p>
                <CorrectionNote
                  state={message.correction}
                  languageCode={languageCode}
                />
              </>
            ) : (
              <TutorBubble message={message} languageCode={languageCode} />
            )}
          </li>
        ))}
      </ol>
      <div ref={endRef} />
    </>
  );
}

function TutorBubble({
  message,
  languageCode,
}: {
  message: Extract<TutorMessage, { role: "tutor" }>;
  languageCode: LanguageCode;
}) {
  if (message.status === "failed") {
    return (
      <p
        role="alert"
        className="max-w-[82%] rounded-[18px_18px_18px_4px] bg-danger-tint px-3.5 py-2.5 text-sm font-semibold text-danger"
      >
        {text.replyFailed}
      </p>
    );
  }

  if (!message.text) {
    return (
      <p
        aria-label={text.typing}
        className="flex gap-1.5 rounded-[18px_18px_18px_4px] border-[1.5px] border-border-deco bg-surface px-3.5 py-3.5"
      >
        {TYPING_DOT_DELAYS_SECONDS.map((delay) => (
          <span
            key={delay}
            style={{ animationDelay: `${delay}s` }}
            className="size-2 rounded-full bg-muted motion-safe:animate-pulse"
          />
        ))}
      </p>
    );
  }

  return (
    <p
      lang={languageCode}
      className="max-w-[82%] rounded-[18px_18px_18px_4px] border-[1.5px] border-border-deco bg-surface px-3.5 py-2.5"
    >
      {message.text}
    </p>
  );
}

function CorrectionNote({
  state,
  languageCode,
}: {
  state: CorrectionState;
  languageCode: LanguageCode;
}) {
  if (state.status === "checking") {
    return (
      <p className="text-xs font-semibold text-muted">
        {text.correction.checking}
      </p>
    );
  }
  if (state.status === "failed") {
    return (
      <p className="text-xs font-semibold text-muted">
        {text.correction.failed}
      </p>
    );
  }
  if (state.correction.mistakes.length === 0) {
    return (
      <p className="flex items-center gap-1 text-xs font-bold text-success">
        <CheckCircle2 className="size-3.5" />
        {text.correction.none}
      </p>
    );
  }
  return (
    <CorrectionCard
      correction={state.correction}
      languageCode={languageCode}
      className="max-w-[86%]"
    />
  );
}

type CorrectionCardProps = {
  correction: Correction;
  languageCode: LanguageCode;
  className?: string;
};

export function CorrectionCard({
  correction,
  languageCode,
  className = "",
}: CorrectionCardProps) {
  return (
    <div
      className={`flex flex-col gap-1 rounded-2xl border-[1.5px] border-border-deco bg-card px-3 py-2.5 text-sm leading-relaxed ${className}`}
    >
      <p className="flex items-center gap-1.5 font-bold text-danger">
        <AlertCircle className="size-3.5" />
        {text.correction.count(correction.mistakes.length)}
      </p>
      <ul>
        {correction.mistakes.map((mistake) => (
          <li key={mistake.word}>
            <s lang={languageCode} className="text-danger">
              {mistake.word}
            </s>{" "}
            →{" "}
            <b lang={languageCode} className="text-success">
              {mistake.correction}
            </b>
            : {mistake.explanation}
          </li>
        ))}
      </ul>
      <p className="text-muted">
        {text.correction.corrected}{" "}
        <i lang={languageCode}>{correction.correctedSentence}</i>
      </p>
    </div>
  );
}
