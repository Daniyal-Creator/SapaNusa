"use client";

import { useEffect, useRef } from "react";
import type { PlayInviteCard } from "@/lib/play-invite";
import { InviteCard } from "./invite-card";

type ChatFeedProps = {
  label: string;
  /** Urut dari yang paling lama ke yang paling baru, seperti percakapan. */
  cards: PlayInviteCard[];
  viewerId: string;
};

/** Isi ruang chat Papan Ajakan dengan gulirnya sendiri; turun ke pesan terbaru saat dibuka dan saat ada kartu baru. */
export function ChatFeed({ label, cards, viewerId }: ChatFeedProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const newestId = cards.at(-1)?.id;

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  }, [newestId]);

  return (
    <div
      ref={scrollerRef}
      className="max-h-[60dvh] min-h-72 overflow-y-auto overscroll-contain px-4 py-5"
    >
      <ol aria-label={label} className="flex flex-col gap-5">
        {cards.map((card) => (
          <li key={card.id}>
            <InviteCard card={card} viewerId={viewerId} />
          </li>
        ))}
      </ol>
    </div>
  );
}
