import { LeaderboardBadge } from "@/components/leaderboard/leaderboard-badge";
import { FriendshipButton } from "@/components/player/friendship-button";
import { PlayerMenu } from "@/components/player/player-menu";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import type { PlayerCard } from "@/lib/db/player-cards";
import type { FriendshipState } from "@/lib/friendship";

type PlayerCardRowProps = {
  player: PlayerCard;
  friendship: FriendshipState;
};

/** Satu Akun di daftar Teman atau Permintaan Pertemanan; tombol pertemanannya ada di baris, jadi Menu Pemain cukup berisi Kunjungi Profil. */
export function PlayerCardRow({ player, friendship }: PlayerCardRowProps) {
  return (
    <div className="card flex flex-col gap-3 p-3">
      <div className="flex items-center gap-3">
        <ProfileAvatar
          outfit={player.nusaOutfit}
          photoUrl={player.photoUrl}
          name={player.nickname}
          size="small"
        />
        <div className="min-w-0 flex-1 font-heading font-extrabold text-heading">
          <PlayerMenu player={player} hideFriendship />
        </div>
        <LeaderboardBadge topLanguageXp={player.topLanguageXp} />
      </div>
      <FriendshipButton playerId={player.id} initialState={friendship} />
    </div>
  );
}
