import { ATTACK_DAMAGE, type RoundStatus } from "@/lib/game/duel";
import { UI_TEXT } from "@/lib/ui-text";

const STATUS_COLOR_CLASSES: Record<RoundStatus, string> = {
  open: "text-muted",
  locked: "text-danger",
  won: "text-success",
  lost: "text-danger",
  "no-winner": "text-muted",
};

function getHintText(status: RoundStatus, opponentName: string): string {
  const hints = UI_TEXT.duel.roundStatus;

  switch (status) {
    case "won":
      return hints.won(opponentName, ATTACK_DAMAGE);
    case "lost":
      return hints.lost(opponentName, ATTACK_DAMAGE);
    default:
      return hints[status];
  }
}

type RoundHintProps = {
  status: RoundStatus;
  opponentName: string;
};

export function RoundHint({ status, opponentName }: RoundHintProps) {
  return (
    <p
      role="status"
      className={`min-h-10 text-center text-sm font-bold lg:mx-auto lg:min-h-0 lg:w-fit lg:rounded-full lg:bg-card/90 lg:px-4 lg:py-2 lg:shadow-card ${STATUS_COLOR_CLASSES[status]}`}
    >
      {getHintText(status, opponentName)}
    </p>
  );
}
