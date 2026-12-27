"use client";

import { Caveat } from "next/font/google";
import Link from "next/link";
import { type RefObject, useRef } from "react";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import { BadgeEmblem } from "@/components/share/badge-emblem";
import { buttonClassName } from "@/components/ui/button";
import { useFocusOnMount } from "@/hooks/use-focus-on-mount";
import { DEMO_DUEL_PATH, SIGN_IN_PATH, SIGN_UP_PATH } from "@/lib/auth-paths";
import type { Inviter } from "@/lib/db/invitations";
import { ENVELOPE_ART } from "@/lib/invitation-scene/envelope";
import { LANGUAGE_NAMES } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import { LetterCorners } from "./letter-corners";
import { revealStyle } from "./reveal-style";
import styles from "./invitation-letter.module.css";

const text = UI_TEXT.invitation;
// Isi surat mulai muncul saat lipatan kertasnya hampir terbuka penuh.
const REVEAL_START_MS = 850;

const handwritingFont = Caveat({ subsets: ["latin"], weight: "700" });

type InvitationLetterProps = {
  letterRef: RefObject<HTMLElement | null>;
  inviter: Inviter;
  /** Tampilkan surat yang sudah terbuka, tanpa animasi lipatan. */
  isSettled: boolean;
  takesFocus: boolean;
};

export function InvitationLetter({
  letterRef,
  inviter,
  isSettled,
  takesFocus,
}: InvitationLetterProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useFocusOnMount(headingRef, takesFocus);
  const reveal = (order: number, className = "") => ({
    className: `${styles.reveal} ${className}`,
    style: revealStyle(order, isSettled ? 0 : REVEAL_START_MS),
  });

  return (
    <article ref={letterRef} data-settled={isSettled} className={styles.letter}>
      <div className={styles.sheet}>
        <LetterCorners />
        <div {...reveal(0)}>
          <ProfileAvatar
            outfit={inviter.nusaOutfit}
            photoUrl={inviter.photoUrl}
            name={inviter.nickname}
            size="medium"
          />
        </div>
        <div {...reveal(1)}>
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="text-[1.6rem] leading-tight text-balance wrap-anywhere outline-none sm:text-3xl"
          >
            {text.heading(inviter.nickname)}
          </h1>
        </div>
        <div {...reveal(2, "max-w-sm")}>
          <p className="font-heading text-xl font-bold text-cta">
            {text.greeting}
          </p>
          <p className="mt-0.5 leading-relaxed text-pretty text-heading">
            {text.message}
          </p>
        </div>
        <div {...reveal(3, "w-full")}>
          <InviterProgress inviter={inviter} />
        </div>
        <div {...reveal(4, "w-full max-w-sm")}>
          <Link
            href={SIGN_UP_PATH}
            className={buttonClassName("cta", "w-full")}
          >
            {text.signUp}
          </Link>
          <p className="mt-3 text-sm text-muted">
            {text.hasAccount}{" "}
            <Link
              href={SIGN_IN_PATH}
              className="-my-3 inline-block py-3 font-bold text-primary underline"
            >
              {text.signIn}
            </Link>
          </p>
        </div>
        <div {...reveal(5, "w-full max-w-sm")}>
          <Link
            href={DEMO_DUEL_PATH}
            className={buttonClassName("secondary", "w-full")}
          >
            {text.tryDemo}
          </Link>
        </div>
        <div {...reveal(6, "w-full max-w-sm")}>
          <p
            className={`${handwritingFont.className} -rotate-2 text-right text-2xl leading-none wrap-anywhere text-accent-brown`}
          >
            {text.closing}
            <br />
            <span className="text-3xl text-primary">{inviter.nickname}</span>
          </p>
        </div>
      </div>
      {!isSettled && <LetterFolds />}
    </article>
  );
}

// Dua lipatan yang menutupi sepertiga tengah kertas sampai suratnya dibentangkan.
function LetterFolds() {
  return (
    <div aria-hidden="true">
      <span className={styles.bottomFold} />
      <span
        className={styles.topFold}
        style={{ backgroundImage: `url(${ENVELOPE_ART.foldedLetter})` }}
      />
    </div>
  );
}

function InviterProgress({ inviter }: { inviter: Inviter }) {
  const badge = inviter.highestBadge;

  return (
    <dl className="mx-auto flex w-fit max-w-full flex-col items-center gap-2 rounded-2xl border-[1.5px] border-dashed border-border-deco bg-surface/60 px-4 py-2.5">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <dt className="text-sm font-bold text-muted">{text.learningLabel}</dt>
        {inviter.targetLanguages.map(({ code }) => (
          <dd
            key={code}
            className="rounded-full bg-highlight px-3 py-0.5 text-sm font-bold text-heading"
          >
            {LANGUAGE_NAMES[code]}
          </dd>
        ))}
      </div>
      {badge && (
        <div className="flex items-center gap-2 whitespace-nowrap">
          <dt className="text-sm font-bold text-muted">{text.badgeLabel}</dt>
          <dd className="flex items-center gap-1.5 text-sm font-bold text-primary">
            <BadgeEmblem tierId={badge.id} className="size-8" />
            {UI_TEXT.achievement.badgeNames[badge.id]}
          </dd>
        </div>
      )}
    </dl>
  );
}
