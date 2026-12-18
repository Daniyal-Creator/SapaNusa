import { Lock } from "lucide-react";
import Link from "next/link";
import { Nusa } from "@/components/nusa/nusa";
import { Button, buttonClassName } from "@/components/ui/button";
import { useMicLevel } from "@/hooks/use-mic-level";
import { getLevelRange } from "@/lib/game/matchmaking";
import { soloRoleplayPath } from "@/lib/game/room";
import { LANGUAGE_NAMES } from "@/lib/languages";
import { UI_TEXT } from "@/lib/ui-text";
import type { MatchmakingLanguage } from "./matchmaking-screen";

const text = UI_TEXT.matchmaking.setup;
const MIC_PROBLEM_MESSAGES = {
  "permission-denied": UI_TEXT.lesson.speaking.permissionDenied,
  unavailable: UI_TEXT.lesson.speaking.unavailable,
};
const METER_BAR_COUNT = 14;

type SetupPanelProps = {
  language: MatchmakingLanguage;
  isCameraOn: boolean;
  onCameraChange: (isOn: boolean) => void;
  onSearch: () => void;
  onCreateRoom: () => void;
};

export function SetupPanel({
  language,
  isCameraOn,
  onCameraChange,
  onSearch,
  onCreateRoom,
}: SetupPanelProps) {
  const languageName = LANGUAGE_NAMES[language.code];
  const range = getLevelRange(language.level, false);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 pr-10">
        <Nusa outfit={language.code} mood="wave" className="w-14 shrink-0" />
        <div>
          <h2 className="text-xl">{text.title}</h2>
          <p className="text-sm text-muted">{text.intro}</p>
        </div>
      </div>

      <div
        data-guide-target="roleplay-language"
        className="flex flex-col gap-1 rounded-2xl border-[1.5px] border-border-deco bg-surface p-3.5"
      >
        <span className="text-xs font-bold tracking-wider text-muted uppercase">
          {text.languageLabel}
        </span>
        <span className="font-heading text-2xl font-extrabold">
          {UI_TEXT.landing.panel.languageName(languageName)}
        </span>
        <span className="text-sm">
          {text.levelRange(language.level, range.min, range.max)}
        </span>
      </div>

      {language.lockedRequirement !== null ? (
        <p className="flex items-center gap-2 rounded-2xl bg-surface-strong px-3 py-2.5 text-sm font-bold text-muted">
          <Lock className="size-4 shrink-0" />
          {text.locked(language.lockedRequirement, languageName)}
        </p>
      ) : (
        <>
          <div className="flex flex-col gap-3 rounded-2xl border-[1.5px] border-border-deco bg-surface p-3.5">
            <MicTest />
            <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 border-t-[1.5px] border-dashed border-border-deco pt-3 text-sm font-bold">
              <span>
                {text.camera}
                <span className="block text-xs font-medium text-muted">
                  {text.cameraHint}
                </span>
              </span>
              <input
                type="checkbox"
                checked={isCameraOn}
                onChange={(event) => onCameraChange(event.target.checked)}
                className="size-5.5 shrink-0 accent-primary-active"
              />
            </label>
          </div>
          <div
            data-guide-target="roleplay-mode"
            className="flex flex-col gap-3"
          >
            <Button onClick={onSearch}>{text.search}</Button>
            <Button variant="secondary" onClick={onCreateRoom}>
              {text.createRoom}
            </Button>
            <Link
              href={soloRoleplayPath(language.code)}
              className={buttonClassName("secondary")}
            >
              {UI_TEXT.room.practiceSolo}
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

function MicTest() {
  const mic = useMicLevel();
  const isTesting = mic.status === "testing";
  const litBars = Math.round(mic.level * METER_BAR_COUNT);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-bold">{text.micTest}</span>
        <Button
          variant="secondary"
          onClick={isTesting ? mic.stop : mic.start}
          className="min-h-11 px-4 text-sm"
        >
          {isTesting ? text.micTestStop : text.micTestStart}
        </Button>
      </div>
      <div
        role="meter"
        aria-label={text.micMeter}
        aria-valuemin={0}
        aria-valuemax={1}
        aria-valuenow={Number(mic.level.toFixed(2))}
        className="flex h-7 items-end gap-1"
      >
        {Array.from({ length: METER_BAR_COUNT }, (_, index) => (
          <span
            key={index}
            className={`h-full flex-1 rounded-sm transition-colors duration-100 ${index < litBars ? "bg-success" : "bg-surface-strong"}`}
          />
        ))}
      </div>
      {mic.problem ? (
        <p role="alert" className="text-sm font-semibold text-danger">
          {MIC_PROBLEM_MESSAGES[mic.problem]}
        </p>
      ) : (
        isTesting && <p className="text-xs text-muted">{text.micHint}</p>
      )}
    </div>
  );
}
