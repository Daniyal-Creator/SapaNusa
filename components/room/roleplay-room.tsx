"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useEffectEvent,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import {
  changeRoomLanguage,
  removeRoomGuests,
} from "@/app/main/ruang-peran/[code]/actions";
import { CardPicker } from "@/components/roleplay/card-picker";
import { SoloCardPicker } from "@/components/roleplay/solo-card-picker";
import { buttonClassName } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import {
  useEnterRoomThroughGate,
  useGateNavigation,
} from "@/hooks/use-gate-navigation";
import { useLobby } from "@/hooks/use-lobby";
import { useOpponentSearch } from "@/hooks/use-opponent-search";
import type { LobbyIdentity } from "@/lib/adapters/realtime";
import { getLevelRange } from "@/lib/game/matchmaking";
import {
  CAMERA_ON_VALUE,
  CAMERA_PARAM,
  ROOM_PATHS,
  roleplayRoomPath,
} from "@/lib/game/room";
import {
  DEFAULT_ROLEPLAY_MODE,
  getNextRoleplayMode,
  guestRemovedSchema,
  isFriendMode,
  MATCHED_PARAM,
  MATCHED_VALUE,
  ROOM_GUEST_REMOVED_EVENT,
  ROOM_LANGUAGE_CHANGED_EVENT,
  type RoleplayLanguageOption,
  type RoleplayMode,
} from "@/lib/game/roleplay-lobby";
import { LANGUAGE_NAMES, type LanguageCode } from "@/lib/languages";
import { LANGUAGE_PARAM } from "@/lib/target-language";
import { formatMinutesSeconds } from "@/lib/time-format";
import { UI_TEXT } from "@/lib/ui-text";
import { DeviceCheckButton } from "./device-check";
import { gateEntranceClass } from "./gate-entrance";
import { LobbyMascot, PartnerSearchSeat } from "./lobby-mascot";
import { RoleplayLobbyControls } from "./roleplay-lobby-controls";
import styles from "./roleplay-lobby.module.css";
import { RoomLobby } from "./room-lobby";

const text = UI_TEXT.roleplayLobby;
// Partner hasil Matchmaking sempat berjalan masuk dan melambai sebelum gerbang menutup ke Room kalian.
const ENTER_MATCHED_ROOM_DELAY_MS = 2600;
const MATCHED_PARTNER_ID = "partner-acak";
const GUEST_REMOVED_RETURN_MS = 4000;

type RoleplayRoomProps = {
  roomCode: string;
  languageCode: LanguageCode;
  languages: RoleplayLanguageOption[];
  player: LobbyIdentity;
  invite?: ReactNode;
  isHost: boolean;
  isCameraOnAtStart: boolean;
  /** Datang dari Matchmaking: kedua pemain langsung siap lalu memilih kartu bersama. */
  isMatched: boolean;
};

type Screen = "lobby" | "solo-cards";

function matchedRoomPath(code: string, isCameraOn: boolean): string {
  const params = new URLSearchParams();
  if (isCameraOn) params.set(CAMERA_PARAM, CAMERA_ON_VALUE);
  params.set(MATCHED_PARAM, MATCHED_VALUE);
  return `${ROOM_PATHS.roleplay(code)}?${params}`;
}

export function RoleplayRoom({
  roomCode,
  languageCode,
  languages,
  player,
  invite,
  isHost,
  isCameraOnAtStart,
  isMatched,
}: RoleplayRoomProps) {
  const router = useRouter();
  const lobby = useLobby({ roomCode, self: player });
  const search = useOpponentSearch({ languageCode });
  const gate = useGateNavigation(languageCode);
  const matchedRoom = useEnterRoomThroughGate();
  const [mode, setMode] = useState<RoleplayMode>(
    isMatched ? "friend" : DEFAULT_ROLEPLAY_MODE,
  );
  const [screen, setScreen] = useState<Screen>("lobby");
  const [isPickingCard, setIsPickingCard] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(isCameraOnAtStart);
  const [isGuestRemoved, setIsGuestRemoved] = useState(false);
  const [languageError, setLanguageError] = useState(false);
  const [isChangingLanguage, startLanguageChange] = useTransition();
  // Teman yang dikeluarkan karena pembuat Room pindah mode; bila ia masuk lagi, ia dikeluarkan lagi.
  const [removedGuestIds, setRemovedGuestIds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const hasFriend = lobby.opponent !== null;
  const friendId = lobby.opponent?.id ?? null;

  // Teman hanya mengikuti pilihan pembuat Room, jadi baginya mode selalu Sama Teman.
  const shownMode: RoleplayMode = isHost ? mode : "friend";

  // Teman baru masuk saat pembuat Room di mode lain (misalnya lewat Kartu Ajakan): Room berubah jadi Sama Teman.
  if (
    isHost &&
    friendId &&
    !isFriendMode(mode) &&
    !removedGuestIds.has(friendId)
  ) {
    setMode("friend");
  }

  // Pemilihan kartu dikunci saat keduanya siap, agar tidak kembali ke lobby bila presence lawan sempat berkedip.
  if (!isPickingCard && lobby.isEveryoneReady) setIsPickingCard(true);

  // Teman yang sudah dikeluarkan tapi masuk lagi langsung dikeluarkan lagi.
  useEffect(() => {
    if (isHost && friendId && removedGuestIds.has(friendId)) {
      void removeRoomGuests(roomCode);
    }
  }, [isHost, friendId, roomCode, removedGuestIds]);

  // Partner datang lewat Matchmaking: siap otomatis supaya kalian langsung memilih kartu.
  const readyOnArrival = useEffectEvent(() => {
    if (isMatched && !lobby.isSelfReady) lobby.toggleReady();
  });
  useEffect(() => readyOnArrival(), []);

  // Kabar dari server: bahasa Room diganti pembuatnya, atau teman dikeluarkan.
  const onRoomEvent = useEffectEvent((name: string, payload: unknown) => {
    if (name === ROOM_LANGUAGE_CHANGED_EVENT) {
      lobby.cancelReady();
      router.refresh();
    }
    const removed = guestRemovedSchema.safeParse(payload);
    if (
      name === ROOM_GUEST_REMOVED_EVENT &&
      removed.success &&
      removed.data.userId === player.id
    ) {
      setIsGuestRemoved(true);
    }
  });
  const { listenForEvents } = lobby;
  useEffect(() => listenForEvents(onRoomEvent), [listenForEvents]);

  // Partner acak ketemu: tampilkan dia masuk, lalu gerbang menutup dan terbuka di Room hasil pencocokan.
  const match = search.phase === "found" ? search.match : null;
  const enterMatchedRoom = useEffectEvent((code: string) =>
    matchedRoom.enterRoom(matchedRoomPath(code, isCameraOn), languageCode),
  );
  const matchedRoomCode = match?.roomCode ?? null;
  useEffect(() => {
    if (!matchedRoomCode) return;
    const timer = window.setTimeout(
      () => enterMatchedRoom(matchedRoomCode),
      ENTER_MATCHED_ROOM_DELAY_MS,
    );
    return () => window.clearTimeout(timer);
  }, [matchedRoomCode]);

  // Teman yang dikeluarkan sempat membaca alasannya, lalu otomatis kembali ke Main supaya kursinya kosong lagi.
  const leaveRemovedRoom = useEffectEvent(() =>
    gate.returnThroughGate("/main"),
  );
  useEffect(() => {
    if (!isGuestRemoved) return;
    const timer = window.setTimeout(leaveRemovedRoom, GUEST_REMOVED_RETURN_MS);
    return () => window.clearTimeout(timer);
  }, [isGuestRemoved]);

  function changeMode() {
    const next = getNextRoleplayMode(mode);
    setMode(next);
    setLanguageError(false);
    if (!isFriendMode(next) && friendId) {
      // Efek di atas mengeluarkannya dari Room begitu daftar ini berubah.
      setRemovedGuestIds((ids) => new Set(ids).add(friendId));
    }
  }

  function changeLanguage(code: LanguageCode) {
    setLanguageError(false);
    startLanguageChange(async () => {
      const isChanged = await changeRoomLanguage({
        roomCode,
        languageCode: code,
      });
      if (!isChanged) {
        setLanguageError(true);
        return;
      }
      lobby.cancelReady();
      router.refresh();
    });
  }

  // Pilihan kamera disimpan di alamat Room, yang dibaca sesi berpasangan setelah kartu dipilih.
  function changeCamera(isOn: boolean) {
    setIsCameraOn(isOn);
    window.history.replaceState(null, "", roleplayRoomPath(roomCode, isOn));
  }

  if (isPickingCard) {
    return (
      <CardPicker
        learnerId={player.id}
        outfit={languageCode}
        roomCode={roomCode}
        listenForEvents={lobby.listenForEvents}
      />
    );
  }

  if (screen === "solo-cards") {
    return (
      <SoloCardPicker
        languageCode={languageCode}
        onBack={() => {
          lobby.cancelReady();
          setScreen("lobby");
        }}
      />
    );
  }

  const isSearching = search.phase !== "idle";
  const range = getLevelRange(player.level, search.isExpanded);
  const languageName = LANGUAGE_NAMES[languageCode];

  const controls = (
    <div className="flex flex-col gap-2">
      <RoleplayLobbyControls
        languageCode={languageCode}
        languages={languages}
        mode={shownMode}
        canChange={isHost}
        isLocked={isSearching || lobby.isSelfReady || isChangingLanguage}
        onLanguageChange={changeLanguage}
        onModeChange={changeMode}
      />
      {languageError && (
        <p
          role="alert"
          className="rounded-2xl bg-danger-tint px-3 py-1.5 text-center text-sm font-semibold text-danger"
        >
          {text.languageChangeFailed}
        </p>
      )}
    </div>
  );

  const sidePanel =
    shownMode === "friend" ? undefined : (
      <div className={`self-start ${gateEntranceClass("roomCode")}`}>
        <section
          key={shownMode}
          className={`card flex flex-col gap-2 p-5 ${styles.panelSwap}`}
        >
          {shownMode === "matchmaking" ? (
            <>
              <h2 className="text-2xl">{text.matchmakingPanel.title}</h2>
              <p className="text-sm text-muted">{text.matchmakingPanel.body}</p>
              <p className="rounded-2xl bg-surface px-3 py-2 text-sm font-bold">
                {text.matchmakingPanel.range(
                  languageName,
                  player.level,
                  range.min,
                  range.max,
                )}
              </p>
            </>
          ) : (
            <>
              <h2 className="text-2xl">{text.soloPanel.title}</h2>
              <p className="text-sm text-muted">{text.soloPanel.body}</p>
            </>
          )}
        </section>
      </div>
    );

  const emptySeat =
    shownMode !== "matchmaking" ? undefined : match ? (
      <LobbyMascot
        seat={{
          id: MATCHED_PARTNER_ID,
          name: match.opponent.name,
          outfit: player.outfit,
          isReady: true,
        }}
        label={match.opponent.name}
        partnerId={player.id}
        isFacingLeft
        arrivesWalking
      />
    ) : (
      <PartnerSearchSeat isSearching={isSearching} />
    );

  return (
    <>
      <RoomLobby
        tourContext="roleplay-lobby"
        tourOutfit={languageCode}
        languageCode={languageCode}
        roomCode={roomCode}
        invitePath={ROOM_PATHS.roleplay(roomCode)}
        self={player}
        lobby={lobby}
        isHost={isHost}
        invite={invite}
        onStartWithBot={() => setScreen("solo-cards")}
        backHref={`/main?${LANGUAGE_PARAM}=${languageCode}`}
        custom={{
          sidePanel,
          emptySeat,
          hasFixedBot: shownMode === "solo",
          botName: text.botName,
          controls,
          cornerAction: (
            <DeviceCheckButton
              isCameraOn={isCameraOn}
              onCameraChange={changeCamera}
            />
          ),
          ready:
            shownMode === "matchmaking"
              ? {
                  label: isSearching ? text.cancelSearch : text.startSearch,
                  isActive: isSearching,
                  onClick: () => {
                    if (search.phase === "searching") search.cancel();
                    else if (search.phase === "idle") search.start();
                  },
                }
              : undefined,
          status: getStatus(),
          tourUnavailableTargets: shownMode === "friend" ? [] : ["room-code"],
        }}
      />
      <Dialog
        open={search.isOfferOpen}
        onClose={search.keepWaiting}
        title={UI_TEXT.matchmaking.expand.title}
      >
        <p className="text-muted">{UI_TEXT.matchmaking.expand.body}</p>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={search.keepWaiting}
            className={buttonClassName("secondary", "flex-1 px-3!")}
          >
            {UI_TEXT.matchmaking.expand.keepWaiting}
          </button>
          <button
            type="button"
            onClick={search.expand}
            className={buttonClassName("primary", "flex-1 px-3!")}
          >
            {UI_TEXT.matchmaking.expand.agree}
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            search.cancel();
            setMode("solo");
          }}
          className="min-h-11 cursor-pointer self-center text-sm font-bold text-muted underline hover:text-heading"
        >
          {UI_TEXT.matchmaking.expand.solo}
        </button>
      </Dialog>
      <Dialog
        open={isGuestRemoved}
        onClose={() => gate.returnThroughGate("/main")}
        title={text.guestRemovedTitle}
      >
        <p className="text-muted">{text.guestRemovedBody}</p>
        <Link
          href="/main"
          onClick={(event) => {
            event.preventDefault();
            gate.returnThroughGate("/main");
          }}
          className={buttonClassName()}
        >
          {UI_TEXT.room.backToPlay}
        </Link>
      </Dialog>
    </>
  );

  function getStatus(): string | null | undefined {
    if (!isHost && hasFriend)
      return lobby.isSelfReady ? undefined : text.hostOnly;
    if (shownMode === "matchmaking") {
      if (match) return text.found(match.opponent.name);
      if (search.phase === "searching") {
        return text.searching(
          formatMinutesSeconds(search.elapsedMs),
          range.min,
          range.max,
        );
      }
      return null;
    }
    if (shownMode === "solo") {
      return lobby.isSelfReady ? text.startingSolo : null;
    }
    return undefined;
  }
}
