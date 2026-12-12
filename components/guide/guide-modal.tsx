"use client";

import { ArrowRight, Sparkles, X } from "lucide-react";
import type { CSSProperties } from "react";
import { Nusa } from "@/components/nusa/nusa";
import type { NusaOutfit } from "@/components/nusa/rigs";
import { Button, IconButton } from "@/components/ui/button";
import { Ribbon } from "@/components/ui/ribbon";
import { useTypewriter } from "@/hooks/use-typewriter";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.guide;

const CONFETTI_PIECES = [
  {
    left: "16%",
    top: "30%",
    x: "-52px",
    y: "-72px",
    rot: "-140deg",
    delay: "0s",
    color: "bg-gold",
  },
  {
    left: "28%",
    top: "24%",
    x: "-26px",
    y: "-94px",
    rot: "160deg",
    delay: "0.08s",
    color: "bg-primary",
  },
  {
    left: "42%",
    top: "20%",
    x: "-8px",
    y: "-102px",
    rot: "-200deg",
    delay: "0.14s",
    color: "bg-success",
  },
  {
    left: "58%",
    top: "20%",
    x: "14px",
    y: "-98px",
    rot: "190deg",
    delay: "0.05s",
    color: "bg-gold-light",
  },
  {
    left: "72%",
    top: "24%",
    x: "38px",
    y: "-88px",
    rot: "-165deg",
    delay: "0.12s",
    color: "bg-border-deco",
  },
  {
    left: "84%",
    top: "32%",
    x: "56px",
    y: "-68px",
    rot: "210deg",
    delay: "0.18s",
    color: "bg-gold",
  },
  {
    left: "22%",
    top: "48%",
    x: "-64px",
    y: "-34px",
    rot: "120deg",
    delay: "0.1s",
    color: "bg-highlight",
  },
  {
    left: "78%",
    top: "48%",
    x: "66px",
    y: "-38px",
    rot: "-135deg",
    delay: "0.16s",
    color: "bg-success",
  },
] as const;

type GuideModalProps = {
  variant: "intro" | "finale";
  outfit: NusaOutfit;
  nickname: string;
  canDismiss: boolean;
  onPrimaryAction: () => void;
  onSkip: () => void;
};

export function GuideModal({
  variant,
  outfit,
  nickname,
  canDismiss,
  onPrimaryAction,
  onSkip,
}: GuideModalProps) {
  const isIntro = variant === "intro";
  const title = isIntro
    ? text.steps.intro.title(nickname)
    : text.steps.finale.title;
  const body = isIntro ? text.steps.intro.body : text.steps.finale.body;
  const { displayedText, isTyping, revealAll } = useTypewriter(body);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={text.dialogLabel}
      className="fixed inset-0 z-60 flex items-center justify-center bg-heading/60 p-4 backdrop-blur-[2px]"
    >
      <div className="relative flex w-full max-w-md flex-col items-center gap-3 overflow-visible rounded-[2rem] border-[3px] border-border-deco bg-card px-6 pt-7 pb-6 text-center shadow-popup motion-safe:animate-guide-enter">
        {canDismiss && (
          <IconButton
            label={text.closeLabel}
            onClick={onSkip}
            className="absolute top-3 right-3 size-10 min-h-10 min-w-10"
          >
            <X className="size-4" />
          </IconButton>
        )}

        {!isIntro && <FinaleConfetti />}

        <Ribbon>{text.greetings[outfit]}</Ribbon>

        <div className="relative mt-1 flex items-center justify-center">
          <div className="rounded-full border-2 border-dashed border-border-deco bg-surface px-5 py-3">
            <div className="motion-safe:animate-nusa-hop">
              <Nusa
                outfit={outfit}
                mood={isIntro ? "wave" : "happy"}
                isInteractive={false}
                className="w-28 sm:w-32"
              />
            </div>
          </div>
          <Sparkles
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 -right-2 size-6 text-gold motion-safe:animate-guide-bob"
          />
        </div>

        <h2 className="mt-1 text-2xl leading-tight text-heading sm:text-3xl">
          {title}
        </h2>

        <p
          onClick={isTyping ? revealAll : undefined}
          className={`min-h-[4.25rem] max-w-sm text-sm leading-relaxed text-muted sm:text-base ${isTyping ? "cursor-pointer" : ""}`}
        >
          {displayedText}
          {isTyping && (
            <span
              aria-hidden="true"
              className="ml-0.5 inline-block h-4 w-0.5 align-middle bg-primary motion-safe:animate-guide-caret"
            />
          )}
        </p>

        <div className="mt-2 flex w-full flex-col gap-2">
          <Button
            variant="primary"
            onClick={onPrimaryAction}
            className="w-full"
          >
            {isIntro ? text.start : text.finish}
            <ArrowRight className="size-5" />
          </Button>
          {isIntro && canDismiss && (
            <button
              type="button"
              onClick={onSkip}
              className="min-h-11 cursor-pointer rounded-full text-sm font-bold text-muted transition-colors hover:bg-surface hover:text-heading"
            >
              {text.skip}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function FinaleConfetti() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      {CONFETTI_PIECES.map((piece, index) => (
        <span
          key={index}
          className={`absolute size-2.5 rounded-sm motion-safe:animate-guide-confetti ${piece.color}`}
          style={
            {
              left: piece.left,
              top: piece.top,
              animationDelay: piece.delay,
              "--confetti-x": piece.x,
              "--confetti-y": piece.y,
              "--confetti-rot": piece.rot,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
