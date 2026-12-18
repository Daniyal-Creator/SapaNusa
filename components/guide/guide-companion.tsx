"use client";

import { ArrowLeft, ArrowRight, Sparkles, X } from "lucide-react";
import { useEffect, useRef, type CSSProperties } from "react";
import { Nusa } from "@/components/nusa/nusa";
import type { NusaMood, NusaOutfit } from "@/components/nusa/rigs";
import { IconButton } from "@/components/ui/button";
import { useTypewriter } from "@/hooks/use-typewriter";
import {
  getGuideStepNumber,
  type CompanionDirection,
  type CompanionPlacement,
  type Size,
} from "@/lib/dashboard-guide";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.guide;

const COMPACT_BUTTON_BASE =
  "inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full font-bold whitespace-nowrap transition duration-100 ease-out active:translate-y-0.5 active:shadow-none";
const COMPACT_SECONDARY_BUTTON = `${COMPACT_BUTTON_BASE} border-2 border-accent-brown bg-surface px-3.5 text-xs text-primary hover:bg-highlight sm:text-[0.8125rem]`;
const COMPACT_PRIMARY_BUTTON = `${COMPACT_BUTTON_BASE} bg-primary px-4 text-xs text-page shadow-button hover:bg-gold hover:text-heading hover:shadow-button-hover active:bg-primary-active active:text-page sm:text-[0.8125rem]`;

const TAIL_CLASSES: Partial<Record<CompanionDirection, string>> = {
  right: "-left-2.5 -translate-y-1/2 border-b-2 border-l-2",
  left: "-right-2.5 -translate-y-1/2 border-t-2 border-r-2",
  bottom: "-top-2.5 -translate-x-1/2 border-t-2 border-l-2",
  top: "-bottom-2.5 -translate-x-1/2 border-r-2 border-b-2",
};

export type GuideCompanionProps = {
  stepId: string;
  stepIndex: number;
  totalSteps: number;
  title: string;
  body: string;
  outfit: NusaOutfit;
  mood: NusaMood;
  placement: CompanionPlacement;
  canGoBack: boolean;
  canDismiss: boolean;
  nextLabel?: string;
  // Diisi bila tombol Lewati perlu selalu terlihat, misalnya pada tur game pertama kali.
  skipLabel?: string;
  onSizeChange: (size: Size) => void;
  onNext: () => void;
  onPrevious: () => void;
  onSkip: () => void;
};

export function GuideCompanion({
  stepId,
  stepIndex,
  totalSteps,
  title,
  body,
  outfit,
  mood,
  placement,
  canGoBack,
  canDismiss,
  nextLabel = text.next,
  skipLabel,
  onSizeChange,
  onNext,
  onPrevious,
  onSkip,
}: GuideCompanionProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const { displayedText, isTyping, revealAll } = useTypewriter(body);
  const tailClass = TAIL_CLASSES[placement.direction];
  const tailStyle = getTailOffsetStyle(
    placement.direction,
    placement.arrowOffset,
  );
  const stepNumber = getGuideStepNumber(stepIndex, totalSteps);

  useEffect(() => {
    const node = cardRef.current;
    if (!node) return;

    const reportSize = () => {
      const rect = node.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        onSizeChange({
          width: Math.ceil(rect.width),
          height: Math.ceil(rect.height),
        });
      }
    };

    reportSize();
    const observer = new ResizeObserver(reportSize);
    observer.observe(node);
    return () => observer.disconnect();
  }, [stepId, onSizeChange]);

  return (
    <section
      role="dialog"
      aria-modal="false"
      aria-label={text.dialogLabel}
      className="fixed z-60 transition-[top,left,width] duration-400 ease-standard"
      style={{
        top: placement.top,
        left: placement.left,
        width: placement.width,
      }}
    >
      <div
        ref={cardRef}
        key={stepId}
        className="relative max-h-[calc(100dvh-2rem)] rounded-3xl border-2 border-border-deco bg-card p-4 shadow-popup motion-safe:animate-guide-enter"
      >
        {tailClass && (
          <span
            aria-hidden="true"
            style={tailStyle}
            className={`pointer-events-none absolute hidden size-4 rotate-45 border-border-deco bg-card lg:block ${tailClass}`}
          />
        )}

        <div className="flex items-start gap-3">
          <div className="relative shrink-0 pt-1">
            <div className="motion-safe:animate-nusa-hop">
              <Nusa
                outfit={outfit}
                mood={mood}
                isInteractive={false}
                className="w-18 sm:w-22"
              />
            </div>
            <Sparkles
              aria-hidden="true"
              className="pointer-events-none absolute -top-1 -right-1 size-4 text-gold"
            />
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full bg-highlight px-2.5 py-0.5 font-heading text-xs font-extrabold text-heading">
                {text.stepCounter(stepNumber, totalSteps)}
              </span>
              {canDismiss ? (
                <IconButton
                  label={text.closeLabel}
                  onClick={onSkip}
                  className="-mt-1.5 -mr-1.5 size-9 min-h-9 min-w-9"
                >
                  <X className="size-4" />
                </IconButton>
              ) : (
                skipLabel && (
                  <button
                    type="button"
                    onClick={onSkip}
                    className="-mr-1.5 inline-flex min-h-8 cursor-pointer items-center rounded-full px-2.5 text-xs font-bold text-muted transition-colors hover:bg-surface hover:text-heading"
                  >
                    {skipLabel}
                  </button>
                )
              )}
            </div>

            <h2 className="text-lg leading-snug text-heading sm:text-xl">
              {title}
            </h2>

            <p
              onClick={isTyping ? revealAll : undefined}
              className={`min-h-[3.75rem] text-sm leading-relaxed text-muted ${isTyping ? "cursor-pointer" : ""}`}
            >
              {displayedText}
              {isTyping && (
                <span
                  aria-hidden="true"
                  className="ml-0.5 inline-block h-3.5 w-0.5 align-middle bg-primary motion-safe:animate-guide-caret"
                />
              )}
            </p>
          </div>
        </div>

        <div
          className={`mt-3 border-t border-border-deco/40 pt-3 ${
            canGoBack
              ? "flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between"
              : "flex items-center justify-between gap-2"
          }`}
        >
          <StepDots currentIndex={stepIndex} totalSteps={totalSteps} />

          <div
            className={
              canGoBack
                ? "grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:items-center"
                : "flex shrink-0 items-center"
            }
          >
            {canGoBack && (
              <button
                type="button"
                onClick={onPrevious}
                className={COMPACT_SECONDARY_BUTTON}
              >
                <ArrowLeft className="size-3.5 shrink-0" aria-hidden="true" />
                {text.back}
              </button>
            )}
            <button
              type="button"
              onClick={onNext}
              className={COMPACT_PRIMARY_BUTTON}
            >
              {nextLabel}
              <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function getTailOffsetStyle(
  direction: CompanionDirection,
  offset: number,
): CSSProperties | undefined {
  if (direction === "right" || direction === "left") {
    return { top: offset };
  }
  if (direction === "top" || direction === "bottom") {
    return { left: offset };
  }
  return undefined;
}

function StepDots({
  currentIndex,
  totalSteps,
}: {
  currentIndex: number;
  totalSteps: number;
}) {
  return (
    <div aria-hidden="true" className="flex items-center gap-1.5">
      {Array.from({ length: totalSteps }, (_, index) => {
        const isCurrent = index === currentIndex;
        const isCompleted = index < currentIndex;
        return (
          <span
            key={index}
            className={`h-2 rounded-full transition-all duration-300 ${
              isCurrent
                ? "w-5 bg-primary"
                : isCompleted
                  ? "w-2 bg-gold"
                  : "w-2 bg-surface-strong"
            }`}
          />
        );
      })}
    </div>
  );
}
