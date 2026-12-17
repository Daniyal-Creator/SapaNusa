import type { PlayInviteCard } from "@/lib/play-invite";
import { InviteCard } from "./invite-card";

type InviteCardListProps = {
  label: string;
  cards: PlayInviteCard[];
  viewerId: string;
};

export function InviteCardList({
  label,
  cards,
  viewerId,
}: InviteCardListProps) {
  return (
    <ul aria-label={label} className="flex flex-col gap-2">
      {cards.map((card) => (
        <li key={card.id}>
          <InviteCard card={card} viewerId={viewerId} />
        </li>
      ))}
    </ul>
  );
}
