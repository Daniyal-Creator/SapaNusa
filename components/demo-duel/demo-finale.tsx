import { Nusa } from "@/components/nusa/nusa";
import type { NusaOutfit as NusaRigOutfit } from "@/components/nusa/rigs";
import {
  MysteryPodiumAvatar,
  OutfitAvatar,
  PodiumAvatar,
} from "@/components/victory/podium-avatar";
import { VictoryFinale } from "@/components/victory/victory-finale";
import { SIGN_UP_PATH } from "@/lib/auth-paths";
import { findDemoOutfit } from "@/lib/demo-outfits";
import type { DemoDuelState } from "@/lib/game/demo-duel";
import type { DuelOutcome } from "@/lib/game/duel";
import { withPreferredLanguage } from "@/lib/language-query";
import type { RegionalLanguage } from "@/lib/map/regional-languages";
import { UI_TEXT } from "@/lib/ui-text";

const text = UI_TEXT.demoDuel;

type DemoFinaleProps = {
  language: RegionalLanguage;
  outcome: DuelOutcome;
  scores: DemoDuelState["scores"];
  nusaOutfit: NusaRigOutfit;
  onClose: () => void;
};

// Nusa di podium memakai baju adat bahasa yang diadu; bahasa tanpa gambar baju memakai Nusa animasi.
function NusaAvatar({
  language,
  nusaOutfit,
  isWinner,
}: {
  language: RegionalLanguage;
  nusaOutfit: NusaRigOutfit;
  isWinner: boolean;
}) {
  const outfit = findDemoOutfit(language.code);
  if (outfit) return <OutfitAvatar outfit={outfit} />;
  return (
    <PodiumAvatar>
      <Nusa
        outfit={nusaOutfit}
        mood={isWinner ? "happy" : "wave"}
        isInteractive={false}
        className="w-full"
      />
    </PodiumAvatar>
  );
}

/** Penutup duel demo: skor melawan Nusa, lalu ajakan mendaftar untuk tanding lagi. */
export function DemoFinale({
  language,
  outcome,
  scores,
  nusaOutfit,
  onClose,
}: DemoFinaleProps) {
  return (
    <VictoryFinale
      outcome={outcome}
      languageName={language.name}
      contestants={{
        player: {
          name: text.playerName,
          score: String(scores.player),
          avatar: <MysteryPodiumAvatar />,
        },
        opponent: {
          name: text.nusaName,
          score: String(scores.nusa),
          avatar: (
            <NusaAvatar
              language={language}
              nusaOutfit={nusaOutfit}
              isWinner={outcome === "lose"}
            />
          ),
        },
      }}
      message={text.finale.message[outcome]}
      detail={text.result.finalScore(scores.player, scores.nusa)}
      callToAction={{
        label: text.finale.rematch,
        href: withPreferredLanguage(SIGN_UP_PATH, language.code),
        hint: text.finale.rematchHint,
      }}
      onClose={onClose}
    />
  );
}
