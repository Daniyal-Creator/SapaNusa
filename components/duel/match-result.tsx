"use client";

import { Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  GateButton,
  GateError,
} from "@/components/gate-transition/gate-button";
import { PlayerMenu } from "@/components/player/player-menu";
import { DuelResultShareCard } from "@/components/share/duel-result-share-card";
import { ShareImageDialog } from "@/components/share/share-image-dialog";
import { Button } from "@/components/ui/button";
import {
  PAPER_EDGE_SHADOW_CLASSES,
  PaperCorners,
  PaperCurls,
  PaperOrnament,
  PaperWaves,
  ScrollRoll,
  UNROLLED_PAPER_WIDTH_CLASSES,
} from "@/components/ui/paper-scroll";
import { useGateNavigation } from "@/hooks/use-gate-navigation";
import type { VocabularyEntry } from "@/lib/db/vocabulary";
import type { DuelOutcome } from "@/lib/game/duel";
import { DUEL_SHARE_URL, getDuelShareFileName } from "@/lib/game/duel-share";
import type { LanguageCode } from "@/lib/languages";
import type { NusaOutfit } from "@/lib/nusa-outfit";
import type { PlayerIdentity } from "@/lib/player";
import { buildLanguageHref } from "@/lib/target-language";
import { UI_TEXT } from "@/lib/ui-text";
import { getDuelXpReward } from "@/lib/xp";

const text = UI_TEXT.duel;
const PLAY_PATH = "/main";
const ACTION_BUTTON_CLASSES =
  "min-h-12 whitespace-nowrap max-sm:text-[0.95rem] lg:min-h-13 lg:text-lg";

type MatchResultProps = {
  outcome: DuelOutcome;
  languageCode: LanguageCode;
  missedWords: VocabularyEntry[];
  playerName: string;
  opponentName: string;
  /** Busana maskot pemain di arena, dipakai juga di kartu bagikan. */
  playerOutfit: NusaOutfit;
  /** Lawan manusia yang bisa dijadikan Teman; null untuk Bot Latihan. */
  opponent: PlayerIdentity | null;
};

// Hasil pertandingan tertulis di gulungan kertas di tengah layar lebar (lawan tidak ditampilkan lagi),
// dan menggantikan kotak soal di HP. Tombol Main lagi dan Balik ke Arena pindah halaman lewat Gerbang Nusantara.
export function MatchResult({
  outcome,
  languageCode,
  missedWords,
  playerName,
  opponentName,
  playerOutfit,
  opponent,
}: MatchResultProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const { isBusy, errorMessage, enterNewDuelRoom, returnThroughGate } =
    useGateNavigation(languageCode);
  const description =
    outcome === "win"
      ? text.result.winCheer[languageCode]
      : text.result.description[outcome];

  // Hasil muncul tanpa navigasi, jadi pindahkan fokus ke judul hasil.
  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  return (
    <section
      aria-labelledby="match-result-title"
      className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-3 py-6 lg:absolute lg:inset-0 lg:z-20 lg:m-auto lg:h-fit lg:max-w-xl lg:flex-none lg:py-0"
    >
      <div className="drop-shadow-[0_10px_14px_rgb(60_30_10/0.35)] motion-safe:animate-scroll-drop">
        <div className="relative z-20">
          <ScrollRoll castShadow="down" />
        </div>
        {/* Kertas terbentang dari tinggi 0 sehingga gagang bawah ikut turun seperti gulungan yang dibuka. */}
        {/* Lebar kertas sama dengan kertas yang tergulung di gagang, jadi terlihat menyambung dari gulungannya. */}
        <div
          className={`-my-2 grid grid-rows-[1fr] short-desktop:-my-1.5 motion-safe:animate-scroll-open ${UNROLLED_PAPER_WIDTH_CLASSES}`}
        >
          <div className="relative min-h-0 overflow-hidden">
            <div
              className={`relative isolate flex max-h-[calc(100dvh-9rem)] flex-col items-center gap-3 overflow-y-auto border-x-2 border-bronze-light bg-linear-to-r from-surface-strong via-card to-surface-strong px-6 pt-8 pb-10 text-center text-heading lg:gap-4 lg:px-10 lg:pt-7 ${PAPER_EDGE_SHADOW_CLASSES}`}
            >
              <PaperWaves />
              {/* Motif kawung samar membuat kertas terasa seperti lembaran naskah kuno. */}
              <div
                aria-hidden="true"
                className="ornament-kawung pointer-events-none absolute inset-0 -z-10 opacity-[0.07]"
              />
              <PaperCorners />
              <PaperOrnament />
              <h2
                id="match-result-title"
                ref={titleRef}
                tabIndex={-1}
                className="text-4xl outline-none lg:text-5xl"
              >
                {text.result.title[outcome]}
              </h2>
              <p className="font-semibold lg:text-lg">{description}</p>
              {opponent && (
                <div className="flex items-center gap-1.5 text-sm">
                  <span>{UI_TEXT.player.opponentLabel}</span>
                  <PlayerMenu player={opponent} className="font-extrabold" />
                </div>
              )}
              <p className="rounded-full border-2 border-accent-brown/40 bg-gold px-5 py-1.5 text-lg font-extrabold text-heading shadow-button lg:px-7 lg:text-xl">
                {UI_TEXT.xpReward(getDuelXpReward(outcome))}
              </p>

              <section className="w-full border-t-[1.5px] border-dashed border-bronze-light pt-3">
                <h3 className="text-lg lg:text-xl">{text.missedWords}</h3>
                {missedWords.length === 0 ? (
                  <p className="mt-1 font-semibold">{text.noMissedWords}</p>
                ) : (
                  <ul className="mt-1.5 flex flex-wrap justify-center gap-x-4 gap-y-1 font-semibold">
                    {missedWords.map(({ word, indonesianMeaning }) => (
                      <li key={word}>
                        <span lang={languageCode} className="font-bold">
                          {word}
                        </span>{" "}
                        ({indonesianMeaning})
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <GateError message={errorMessage} />
              {/* Main lagi paling menonjol di baris sendiri; di bawahnya Balik ke Arena (kiri) dan Bagikan (kanan). */}
              <div className="mt-1 flex w-full flex-col gap-3">
                <GateButton
                  isBusy={isBusy}
                  className={`w-full ${ACTION_BUTTON_CLASSES}`}
                  onClick={enterNewDuelRoom}
                >
                  {text.playAgain}
                </GateButton>
                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                  <GateButton
                    variant="secondary"
                    isBusy={isBusy}
                    className={`px-2! ${ACTION_BUTTON_CLASSES}`}
                    onClick={() =>
                      returnThroughGate(
                        buildLanguageHref(PLAY_PATH, languageCode),
                      )
                    }
                  >
                    {text.backToArena}
                  </GateButton>
                  <Button
                    variant="secondary"
                    disabled={isBusy}
                    className={`px-2! ${ACTION_BUTTON_CLASSES}`}
                    onClick={() => setIsShareOpen(true)}
                  >
                    <Share2 className="size-5" aria-hidden="true" />
                    {text.share.button}
                  </Button>
                </div>
              </div>
            </div>
            <PaperCurls />
          </div>
        </div>
        <div className="relative z-20">
          <ScrollRoll castShadow="up" />
        </div>
      </div>

      <ShareImageDialog
        open={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        title={text.share.dialogTitle}
        shareUrl={DUEL_SHARE_URL}
        getFileName={(format) =>
          getDuelShareFileName(languageCode, outcome, format)
        }
        renderCard={(format, ref) => (
          <DuelResultShareCard
            ref={ref}
            outcome={outcome}
            languageCode={languageCode}
            playerName={playerName}
            opponentName={opponentName}
            playerOutfit={playerOutfit}
            format={format}
          />
        )}
      />
    </section>
  );
}
