"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { buttonClassName } from "@/components/ui/button";
import { useComebackDialogue } from "@/hooks/use-comeback-dialogue";
import {
  COMEBACK_STEPS,
  getComebackStepNumber,
  type ComebackStep,
} from "@/lib/comeback/dialogue";
import {
  buildComebackLessonHref,
  type ComebackLesson,
} from "@/lib/comeback/status";
import { UI_TEXT } from "@/lib/ui-text";
import { ComebackNusa } from "./comeback-nusa";
import styles from "./comeback-dialog.module.css";

const text = UI_TEXT.comeback;

type ComebackConversationProps = {
  resumeLesson: ComebackLesson;
  onDismiss: () => void;
};

export function ComebackConversation({
  resumeLesson,
  onDismiss,
}: ComebackConversationProps) {
  const dialogue = useComebackDialogue();
  const isReadyToContinue = dialogue.isLastLine && !dialogue.isTyping;

  return (
    // Fokus awal jatuh ke panggung, bukan ke bubble, supaya bubble tidak langsung bercincin fokus.
    <div tabIndex={-1} autoFocus className={styles.scene}>
      <div className={styles.bubble}>
        <span className={styles.speaker}>{text.speaker}</span>
        <button
          type="button"
          onClick={dialogue.tapBubble}
          disabled={isReadyToContinue}
          className={styles.line}
        >
          {/* Pembaca layar mendengar kalimat utuh sekali, bukan tiap huruf yang diketik. */}
          <span className="sr-only" aria-live="polite">
            {dialogue.line}
          </span>
          <span aria-hidden="true">
            {dialogue.displayedText}
            {dialogue.isTyping && <span className={styles.caret} />}
          </span>
          {!dialogue.isLastLine && !dialogue.isTyping && (
            <span aria-hidden="true" className={styles.tapHint}>
              {text.tapToContinue}
            </span>
          )}
        </button>

        {isReadyToContinue && (
          <div className={styles.actions}>
            <Link
              href={buildComebackLessonHref(resumeLesson)}
              onClick={onDismiss}
              autoFocus
              className={buttonClassName("cta", "w-full")}
            >
              {text.continueLearning}
              <ArrowRight aria-hidden="true" className="size-5" />
            </Link>
            <span className={styles.lessonCaption}>
              {text.lastLesson(resumeLesson.title)}
            </span>
          </div>
        )}

        <StepDots step={dialogue.step} />
      </div>

      <ComebackNusa step={dialogue.step} />

      <button type="button" onClick={onDismiss} className={styles.later}>
        {text.later}
      </button>
    </div>
  );
}

function StepDots({ step }: { step: ComebackStep }) {
  const current = getComebackStepNumber(step);

  return (
    <span
      role="img"
      aria-label={text.stepProgress(current, COMEBACK_STEPS.length)}
      className={styles.dots}
    >
      {COMEBACK_STEPS.map((dotStep, index) => (
        <span
          key={dotStep}
          className={index < current ? styles.dotDone : styles.dot}
        />
      ))}
    </span>
  );
}
