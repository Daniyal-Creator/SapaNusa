"use client";

import type { Ref } from "react";
import { useDuelMascotArt } from "@/hooks/use-duel-mascot-art";
import {
  SHARE_CARD_SIZES,
  type ShareCardFormat,
} from "@/lib/achievement/share-card";
import type {
  DuelMascotArt,
  MascotAnchor,
  MascotRole,
} from "@/lib/duel-share-art";
import type { DuelOutcome } from "@/lib/game/duel";
import type { LanguageCode } from "@/lib/languages";
import type { NusaOutfit } from "@/lib/nusa-outfit";
import { UI_TEXT } from "@/lib/ui-text";
import { ShareCardScene } from "./share-card-scene";

const text = UI_TEXT.duel.share;

// Nama panggilan paling panjang 20 huruf; di atas batas ini hurufnya dikecilkan agar tetap satu baris.
const LONG_NAME_LENGTH = 12;

type CardLayout = {
  /** Garis tanah tempat kedua maskot berpijak. */
  groundY: number;
  /** Kotak terbesar untuk gambar maskot; gambarnya diperkecil sampai muat, rata bawah di garis tanah. */
  mascotsBox: { width: number; height: number };
  /** Maskot sedikit turun dari garis tanah supaya kakinya menapak di rumput, bukan di garis cakrawala. */
  footSink: number;
  heading: string;
  headline: string;
  opponentName: string;
  longOpponentName: string;
  nameTag: string;
  nameTagGap: number;
};

// Ukuran piksel asli agar PNG tajam; pratinjau di dialog memperkecilnya dengan transform.
const CARD_LAYOUTS: Record<ShareCardFormat, CardLayout> = {
  landscape: {
    groundY: 530,
    mascotsBox: { width: 600, height: 270 },
    footSink: 30,
    heading: "top-[60px] gap-[10px]",
    headline: "text-[38px]",
    opponentName: "px-[30px] py-[9px] text-[48px]",
    longOpponentName: "px-[26px] py-[11px] text-[36px]",
    nameTag: "px-[16px] py-[5px] text-[18px]",
    nameTagGap: 9,
  },
  story: {
    groundY: 1580,
    mascotsBox: { width: 900, height: 800 },
    footSink: 70,
    heading: "top-[300px] gap-[28px]",
    headline: "text-[84px]",
    opponentName: "px-[64px] py-[22px] text-[112px]",
    longOpponentName: "px-[56px] py-[26px] text-[76px]",
    nameTag: "px-[30px] py-[10px] text-[38px]",
    nameTagGap: 22,
  },
  square: {
    groundY: 860,
    mascotsBox: { width: 760, height: 520 },
    footSink: 40,
    heading: "top-[96px] gap-[16px]",
    headline: "text-[60px]",
    opponentName: "px-[48px] py-[14px] text-[76px]",
    longOpponentName: "px-[40px] py-[18px] text-[56px]",
    nameTag: "px-[24px] py-[8px] text-[28px]",
    nameTagGap: 14,
  },
};

type DuelResultShareCardProps = {
  outcome: DuelOutcome;
  languageCode: LanguageCode;
  playerName: string;
  opponentName: string;
  /** Busana maskot pemain, sama seperti di arena. */
  playerOutfit: NusaOutfit;
  format: ShareCardFormat;
  ref?: Ref<HTMLDivElement>;
};

/**
 * Kartu gambar hasil Adu Kosakata dengan latar daerah bahasanya: maskot pemain berpose keren saat
 * menang, tersungkur saat kalah, atau dua maskot saling merangkul saat seri; lawannya disebut di atas.
 */
export function DuelResultShareCard({
  outcome,
  languageCode,
  playerName,
  opponentName,
  playerOutfit,
  format,
  ref,
}: DuelResultShareCardProps) {
  const layout = CARD_LAYOUTS[format];
  const mascotArt = useDuelMascotArt(outcome, playerOutfit);
  const opponentNameClassName =
    opponentName.length > LONG_NAME_LENGTH
      ? layout.longOpponentName
      : layout.opponentName;

  return (
    <div
      ref={ref}
      style={SHARE_CARD_SIZES[format]}
      className="relative overflow-hidden bg-page text-center text-heading"
    >
      <ShareCardScene
        languageCode={languageCode}
        format={format}
        groundY={layout.groundY}
      />

      <div
        className={`absolute inset-x-0 flex flex-col items-center ${layout.heading}`}
      >
        <h1 className={`leading-none text-primary ${layout.headline}`}>
          {text.cardHeadline[outcome]}
        </h1>
        <p
          className={`rounded-full border-[6px] border-gold bg-ribbon font-heading leading-none font-extrabold whitespace-nowrap text-gold-light shadow-[0_10px_0_rgb(60_30_10/0.25)] ${opponentNameClassName}`}
        >
          {opponentName}
        </p>
      </div>

      {mascotArt && (
        <DuelMascots
          art={mascotArt}
          layout={layout}
          names={{ player: playerName, opponent: opponentName }}
          alt={text.mascotsAlt[outcome](playerName)}
        />
      )}
    </div>
  );
}

type DuelMascotsProps = {
  art: DuelMascotArt;
  layout: CardLayout;
  names: Record<MascotRole, string>;
  alt: string;
};

type NameTag = {
  role: MascotRole;
  anchor: MascotAnchor;
  left: number;
  shift: string;
};

/**
 * Satu papan nama di tengah atas maskot. Dua maskot yang merangkul kepalanya berdempetan, jadi papan
 * namanya digeser keluar dari titik tengah keduanya agar tidak bertumpuk.
 */
function placeNameTags(
  anchors: DuelMascotArt["anchors"],
  width: number,
  gap: number,
): NameTag[] {
  const { player, opponent } = anchors;
  if (player && opponent) {
    const middleX = ((player.centerX + opponent.centerX) / 2) * width;
    return [
      {
        role: "player",
        anchor: player,
        left: middleX - gap / 2,
        shift: "-translate-x-full",
      },
      {
        role: "opponent",
        anchor: opponent,
        left: middleX + gap / 2,
        shift: "",
      },
    ];
  }
  if (!player) return [];
  return [
    {
      role: "player",
      anchor: player,
      left: player.centerX * width,
      shift: "-translate-x-1/2",
    },
  ];
}

/** Gambar maskot berpijak di tanah, dengan papan nama kecil di atas kepalanya. */
function DuelMascots({ art, layout, names, alt }: DuelMascotsProps) {
  const { mascotsBox, groundY, footSink, nameTag, nameTagGap } = layout;
  const scale = Math.min(
    mascotsBox.width / art.width,
    mascotsBox.height / art.height,
  );
  const width = art.width * scale;
  const height = art.height * scale;

  return (
    <div
      className="absolute left-1/2 -translate-x-1/2"
      style={{ width, height, top: groundY + footSink - height }}
    >
      {/* Gambar statis atau data URL hasil canvas; next/image mengubahnya ke JPEG tanpa latar transparan. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={art.src} alt={alt} className="size-full" />
      {placeNameTags(art.anchors, width, nameTagGap).map(
        ({ role, anchor, left, shift }) => (
          <p
            key={role}
            className={`absolute -translate-y-full rounded-full border-[4px] border-ribbon bg-card font-bold whitespace-nowrap ${shift} ${nameTag}`}
            style={{ left, top: anchor.top * height - nameTagGap }}
          >
            {names[role]}
          </p>
        ),
      )}
    </div>
  );
}
