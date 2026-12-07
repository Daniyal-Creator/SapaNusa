import { ROUND_COUNT } from "@/lib/game/duel";
import { UI_TEXT } from "@/lib/ui-text";
import { RoundTimer } from "./round-timer";

const text = UI_TEXT.duel;

type RoundHeaderProps = {
  roundNumber: number;
  languageName: string;
  isTimerRunning: boolean;
  onExpire: () => void;
};

export function RoundHeader({
  roundNumber,
  languageName,
  isTimerRunning,
  onExpire,
}: RoundHeaderProps) {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center">
      <span className="text-sm font-extrabold text-muted">
        {text.roundCounter(roundNumber, ROUND_COUNT)}
      </span>
      <RoundTimer
        key={roundNumber}
        isRunning={isTimerRunning}
        onExpire={onExpire}
      />
      <span className="justify-self-end rounded-full bg-highlight px-3 py-1 text-xs font-extrabold">
        {text.languageBadge(languageName)}
      </span>
    </div>
  );
}
