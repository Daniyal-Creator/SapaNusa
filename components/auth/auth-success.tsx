"use client";

import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Nusa } from "@/components/nusa/nusa";
import { buttonClassName } from "@/components/ui/button";
import { showNavigationLoaderFor } from "@/lib/page-transition-store";
import { UI_TEXT } from "@/lib/ui-text";
import type { AuthMode } from "./auth-form";

const text = UI_TEXT.auth.successScreen;

// Cukup lama untuk membaca sapaan, cukup singkat agar tidak terasa menunggu.
const REDIRECT_DELAY_MS = 2200;

type AuthSuccessProps = {
  mode: AuthMode;
  greetingName?: string;
  nextPath: string;
};

export function AuthSuccess({
  mode,
  greetingName,
  nextPath,
}: AuthSuccessProps) {
  const router = useRouter();
  const copy = text[mode];

  useEffect(() => {
    const timer = setTimeout(() => {
      showNavigationLoaderFor(nextPath);
      router.replace(nextPath);
    }, REDIRECT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [nextPath, router]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 grid place-items-center bg-heading/50 px-5 backdrop-blur-sm"
    >
      <div className="card flex w-full max-w-sm flex-col items-center gap-3 bg-card px-6 pt-6 pb-6 text-center motion-safe:animate-success-pop">
        <Nusa
          outfit="su"
          mood="happy"
          className="-mt-20 w-40 motion-safe:animate-nusa-float"
        />
        <p className="inline-flex items-center gap-1.5 rounded-full bg-success-tint px-3 py-1 text-sm font-bold text-success">
          <CheckCircle2 aria-hidden="true" className="size-4" />
          {copy.badge}
        </p>
        <h2 className="text-3xl leading-tight">{copy.title(greetingName)}</h2>
        <p className="text-muted">{copy.body}</p>
        <div
          aria-hidden="true"
          className="h-2 w-full overflow-hidden rounded-full bg-surface-strong"
        >
          <div
            className="h-full origin-left rounded-full bg-gold motion-safe:animate-countdown"
            style={{ animationDuration: `${REDIRECT_DELAY_MS}ms` }}
          />
        </div>
        <Link
          href={nextPath}
          replace
          className={buttonClassName("primary", "w-full")}
        >
          {copy.continue}
        </Link>
      </div>
    </div>
  );
}
