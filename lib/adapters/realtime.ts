import { hasSimulationFlag } from "./simulation-flags";

export type LobbyMember = {
  id: string;
  name: string;
  level: number;
  isReady: boolean;
};

type LobbyListener = (members: LobbyMember[]) => void;

// Antarmuka sama dengan versi akhir (Presence Supabase di channel room:<kode>), jadi lobby tidak berubah saat adaptor diganti.
export type LobbyChannel = {
  /** Mengabarkan pemain lain di Room, tanpa diri sendiri. Mengembalikan fungsi berhenti berlangganan. */
  subscribe: (listener: LobbyListener) => () => void;
  setReady: (isReady: boolean) => void;
};

export type LobbyJoiner = (
  roomCode: string,
  self: Omit<LobbyMember, "isReady">,
) => LobbyChannel;

const FRIEND_JOIN_MS = 2_500;
const FRIEND_READY_MS = 2_000;
const LONELY_PARAM = "lobi";
const LONELY_VALUE = "sepi";
const SIMULATED_FRIEND_NAME = "Sekar";

// shortcut: teman disimulasikan masuk lalu siap setelah jeda. Tambahkan ?lobi=sepi agar tidak ada yang masuk; hapus saat Supabase Realtime dipasang.
export const simulatedLobby: LobbyJoiner = (roomCode, self) => ({
  subscribe(listener) {
    if (hasSimulationFlag(LONELY_PARAM, LONELY_VALUE)) return () => {};

    const friend: LobbyMember = {
      id: `guest-${roomCode}`,
      name: SIMULATED_FRIEND_NAME,
      level: self.level,
      isReady: false,
    };
    const joinTimer = setTimeout(() => listener([friend]), FRIEND_JOIN_MS);
    const readyTimer = setTimeout(
      () => listener([{ ...friend, isReady: true }]),
      FRIEND_JOIN_MS + FRIEND_READY_MS,
    );
    return () => {
      clearTimeout(joinTimer);
      clearTimeout(readyTimer);
    };
  },
  setReady() {},
});
