import { Check, X } from "lucide-react";
import type { ReactNode } from "react";
import { UI_TEXT } from "@/lib/ui-text";
import {
  isPasswordLongEnough,
  MIN_PASSWORD_LENGTH,
} from "@/lib/validators/account";

const text = UI_TEXT.auth;

type RuleLineProps = {
  isMet: boolean;
  /** Bila true, syarat yang belum terpenuhi ditandai merah (bukan sekadar abu-abu). */
  isWarning?: boolean;
  children: ReactNode;
};

// Satu baris syarat sandi dengan bulatan centang yang langsung berubah saat mengetik.
function RuleLine({ isMet, isWarning = false, children }: RuleLineProps) {
  const tone = isMet
    ? "text-success"
    : isWarning
      ? "text-danger"
      : "text-muted";
  const dot = isMet
    ? "border-success bg-success text-page"
    : isWarning
      ? "border-danger bg-danger text-page"
      : "border-border-deco";
  return (
    <p
      aria-live="polite"
      className={`flex items-center gap-1.5 text-sm font-semibold transition-colors ${tone}`}
    >
      <span
        aria-hidden="true"
        className={`inline-flex size-5 items-center justify-center rounded-full border-2 transition-colors ${dot}`}
      >
        {isMet && <Check className="size-3.5" strokeWidth={3} />}
        {!isMet && isWarning && <X className="size-3.5" strokeWidth={3} />}
      </span>
      {children}
    </p>
  );
}

export function LengthRule({ length }: { length: number }) {
  const isMet = isPasswordLongEnough(length);
  return (
    <RuleLine isMet={isMet}>
      {text.passwordRule.label(MIN_PASSWORD_LENGTH)}
      <span className="sr-only">
        {isMet ? text.passwordRule.met : text.passwordRule.unmet}
      </span>
      {!isMet && (
        <span aria-hidden="true" className="ml-auto text-xs tabular-nums">
          {text.passwordRule.progress(length, MIN_PASSWORD_LENGTH)}
        </span>
      )}
    </RuleLine>
  );
}

export function MatchRule({ isMatch }: { isMatch: boolean }) {
  return (
    <RuleLine isMet={isMatch} isWarning={!isMatch}>
      {isMatch ? text.passwordMatch.matched : text.passwordMatch.mismatched}
    </RuleLine>
  );
}
