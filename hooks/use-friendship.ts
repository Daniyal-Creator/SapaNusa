import { useEffect, useState, useTransition } from "react";
import {
  changeFriendshipAction,
  readFriendshipAction,
} from "@/app/(app)/main/teman/actions";
import type { FriendshipAction, FriendshipState } from "@/lib/friendship";

type FriendshipOptions = {
  playerId: string;
  /** Tanpa nilai, keadaan dibaca dari server saat komponen tampil. */
  initialState?: FriendshipState;
  onFailure?: () => void;
};

/** Keadaan pertemanan dengan satu Akun beserta tindakan untuk mengubahnya di server. */
export function useFriendship({
  playerId,
  initialState,
  onFailure,
}: FriendshipOptions) {
  const [state, setState] = useState(initialState);
  const [hasFailed, setHasFailed] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (initialState) return;
    let isCurrent = true;
    readFriendshipAction(playerId)
      .then((loaded) => {
        if (isCurrent && loaded) setState(loaded);
      })
      // Gagal memuat keadaan berarti tombol pertemanan tidak ditampilkan; Kunjungi Profil tetap bisa dipakai.
      .catch(() => undefined);
    return () => {
      isCurrent = false;
    };
  }, [playerId, initialState]);

  function run(action: FriendshipAction) {
    startTransition(async () => {
      const next = await changeFriendshipAction(playerId, action).catch(
        () => null,
      );
      setHasFailed(next === null);
      if (next) setState(next);
      else onFailure?.();
    });
  }

  return { state, hasFailed, isPending, run };
}
