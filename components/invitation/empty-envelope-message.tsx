"use client";

import Link from "next/link";
import { useRef } from "react";
import { buttonClassName } from "@/components/ui/button";
import { useFocusOnMount } from "@/hooks/use-focus-on-mount";
import { HOME_PATH } from "@/lib/auth-paths";
import { UI_TEXT } from "@/lib/ui-text";
import { revealStyle } from "./reveal-style";
import styles from "./invitation-letter.module.css";

const text = UI_TEXT.invitation;
// Pesan menyusul setelah Nusa menatap pengguna dan tanda tanyanya muncul.
const REVEAL_START_MS = 650;

type EmptyEnvelopeMessageProps = { isSettled: boolean; takesFocus: boolean };

export function EmptyEnvelopeMessage({
  isSettled,
  takesFocus,
}: EmptyEnvelopeMessageProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useFocusOnMount(headingRef, takesFocus);
  const reveal = (order: number) => ({
    className: styles.reveal,
    style: revealStyle(order, isSettled ? 0 : REVEAL_START_MS),
  });

  return (
    <div className="flex max-w-md flex-col items-center gap-3 px-5 pb-8 text-center">
      <div {...reveal(0)}>
        <h1 ref={headingRef} tabIndex={-1} className="text-3xl outline-none">
          {text.notFoundTitle}
        </h1>
      </div>
      <div {...reveal(1)}>
        <p className="text-pretty text-muted">{text.notFoundDescription}</p>
      </div>
      <div {...reveal(2)}>
        <Link href={HOME_PATH} className={buttonClassName("primary", "mt-2")}>
          {text.back}
        </Link>
      </div>
    </div>
  );
}
