import type { RealtimeChannel } from "@supabase/supabase-js";
import { z } from "zod";
import { cardPickSchema, type CardPick } from "@/lib/game/roleplay-card-choice";
import { roomTopic } from "@/lib/game/room";
import { NUSA_OUTFIT_NAMES } from "@/lib/nusa-outfit";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";

const lobbyMemberSchema = z.object({
  id: z.string(),
  name: z.string(),
  level: z.int(),
  isReady: z.boolean(),
  outfit: z.enum(NUSA_OUTFIT_NAMES),
  // Kosong di luar layar pilih kartu; pemain versi lama tidak mengirimnya sama sekali.
  cardPick: cardPickSchema.nullable().default(null),
});

export type LobbyMember = z.infer<typeof lobbyMemberSchema>;
/** Data diri pemain yang tidak berubah selama di Room; status siap dikelola channel. */
export type LobbyIdentity = Omit<LobbyMember, "isReady" | "cardPick">;

type LobbyListener = (members: LobbyMember[]) => void;
export type RoomEventListener = (name: string, payload: unknown) => void;

export type RoomChannel = {
  /** Mengabarkan pemain lain di Room, tanpa diri sendiri. Mengembalikan fungsi berhenti berlangganan. */
  subscribe: (listener: LobbyListener) => () => void;
  setReady: (isReady: boolean) => void;
  /** Bahasa Room berganti di Ruang Tunggu Ruang Peran, jadi busana dan Level pemain ikut diperbarui. */
  setIdentity: (identity: LobbyIdentity) => void;
  /** Kartu yang sedang dilirik atau dikunci di layar pilih kartu, supaya partner melihatnya seketika. */
  setCardPick: (pick: CardPick | null) => void;
  /** Event game dari server (round:start, match:end, dan seterusnya). Mengembalikan fungsi berhenti mendengar. */
  listenForEvents: (listener: RoomEventListener) => () => void;
};

// Presence datang dari perangkat pemain lain, jadi bentuknya diperiksa sebelum dipakai.
function readOtherMembers(
  state: Record<string, unknown[]>,
  selfId: string,
): LobbyMember[] {
  return Object.entries(state).flatMap(([key, presences]) => {
    if (key === selfId) return [];
    const member = lobbyMemberSchema.safeParse(presences[0]);
    return member.success ? [member.data] : [];
  });
}

// Satu channel private room:KODE per Room: Presence untuk lobby, broadcast untuk event game dari server.
// Hanya anggota Room yang diizinkan policy database.
export function joinRoomChannel(
  roomCode: string,
  self: LobbyIdentity,
): RoomChannel {
  // Presence baru boleh dikirim setelah channel tersambung; sebelum itu cukup disimpan,
  // lalu dikirim sekaligus saat status SUBSCRIBED.
  let channel: RealtimeChannel | null = null;
  let isJoined = false;
  let presence: LobbyMember = { ...self, isReady: false, cardPick: null };
  const eventListeners = new Set<RoomEventListener>();

  function updatePresence(change: Partial<LobbyMember>) {
    presence = { ...presence, ...change };
    if (isJoined) void channel?.track(presence);
  }

  return {
    subscribe(listener) {
      const supabase = getSupabaseBrowserClient();
      const lobby = supabase.channel(roomTopic(roomCode), {
        config: { private: true, presence: { key: self.id } },
      });
      channel = lobby;
      lobby.on("presence", { event: "sync" }, () =>
        listener(readOtherMembers(lobby.presenceState(), self.id)),
      );
      lobby.on("broadcast", { event: "*" }, ({ event, payload }) =>
        eventListeners.forEach((onEvent) => onEvent(event, payload)),
      );
      void supabase.realtime.setAuth().then(() =>
        lobby.subscribe((status) => {
          if (status !== "SUBSCRIBED" || channel !== lobby) return;
          isJoined = true;
          void lobby.track(presence);
        }),
      );
      return () => {
        channel = null;
        isJoined = false;
        void supabase.removeChannel(lobby);
      };
    },
    setReady(isReady) {
      updatePresence({ isReady });
    },
    setIdentity(identity) {
      updatePresence(identity);
    },
    setCardPick(cardPick) {
      updatePresence({ cardPick });
    },
    listenForEvents(listener) {
      eventListeners.add(listener);
      return () => eventListeners.delete(listener);
    },
  };
}
