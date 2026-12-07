import Link from "next/link";
import { ListenButton } from "@/components/lesson/listen-button";
import type { MapSelection } from "@/components/map/indonesia-map";
import { Nusa } from "@/components/nusa/nusa";
import type { NusaMood } from "@/components/nusa/rigs";
import { buttonClassName } from "@/components/ui/button";
import { Ribbon } from "@/components/ui/ribbon";
import type { PlaybackStatus } from "@/hooks/use-speech-playback";
import type { SpeechRate } from "@/lib/adapters/speech";
import type { RegionalLanguage } from "@/lib/map/regional-languages";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.landing.panel;
const SIGN_UP_PATH = "/daftar";

type GreetingPanelProps = {
  selection: MapSelection | null;
  isSoundOn: boolean;
  isPlaying: boolean;
  statusOf: (rate: SpeechRate) => PlaybackStatus;
  onListen: (rate: SpeechRate) => void;
  onEnableSound: () => void;
};

export function GreetingPanel({
  selection,
  isPlaying,
  ...soundProps
}: GreetingPanelProps) {
  const language = selection?.kind === "language" ? selection.language : null;
  const mood: NusaMood = isPlaying ? "talk" : language ? "wave" : "idle";

  return (
    <aside className="card flex flex-col gap-4 bg-page p-5 lg:flex-1">
      <Nusa
        outfit={language?.code === "su" ? "su" : "jv"}
        mood={mood}
        className="w-28 self-center"
      />
      <div aria-live="polite" className="flex flex-col gap-3">
        {!selection && (
          <div className="flex flex-col gap-2 text-center">
            <h3 className="text-2xl">{text.emptyTitle}</h3>
            <p className="text-muted">{text.emptyBody}</p>
          </div>
        )}
        {selection?.kind === "soon" && (
          <div className="flex flex-col items-center gap-3 text-center">
            <h3>
              <Ribbon size="large">{selection.provinceName}</Ribbon>
            </h3>
            <p className="text-muted">{text.soonBody}</p>
          </div>
        )}
        {language && <SelectedLanguage language={language} {...soundProps} />}
      </div>
    </aside>
  );
}

type SelectedLanguageProps = Omit<
  GreetingPanelProps,
  "selection" | "isPlaying"
> & {
  language: RegionalLanguage;
};

function SelectedLanguage({
  language,
  isSoundOn,
  statusOf,
  onListen,
  onEnableSound,
}: SelectedLanguageProps) {
  const hasVoice = language.mode === "full";

  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-center">
        <Ribbon size="large">{text.languageName(language.name)}</Ribbon>
      </h3>
      <p className="text-center text-sm font-semibold text-muted">
        {language.area} · {UI_TEXT.map.modes[language.mode]}
      </p>
      <div className="rounded-2xl border-[1.5px] border-border-deco bg-surface px-4 py-3.5">
        <p lang={language.code} className="text-xl leading-snug font-bold">
          “{language.greeting}”
        </p>
        <p className="mt-1.5 text-sm text-muted">{language.meaning}</p>
      </div>

      {!hasVoice && (
        <p className="rounded-lg bg-highlight px-3 py-2 text-sm font-semibold text-muted">
          {text.noVoice}
        </p>
      )}
      {hasVoice && isSoundOn && (
        <div className="flex flex-wrap gap-2">
          <ListenButton
            label={text.replay}
            status={statusOf("normal")}
            onListen={() => onListen("normal")}
          />
          <ListenButton
            label={text.slower}
            status={statusOf("slow")}
            onListen={() => onListen("slow")}
          />
        </div>
      )}
      {hasVoice && !isSoundOn && (
        <button
          type="button"
          onClick={onEnableSound}
          className="min-h-11 rounded-full border-2 border-dashed border-accent-brown px-4 text-sm font-bold text-primary hover:bg-highlight"
        >
          {text.soundMuted}
        </button>
      )}

      <p className="text-sm leading-relaxed">{language.fact}</p>
      <Link href={SIGN_UP_PATH} className={buttonClassName()}>
        {hasVoice ? text.ctaFull(language.name) : text.ctaVocab}
      </Link>
    </div>
  );
}
