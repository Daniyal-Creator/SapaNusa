import { sql } from "drizzle-orm";
import { z } from "zod";
import { languageCodeSchema, type LanguageCode } from "@/lib/languages";
import {
  formatRegion,
  LEADERBOARD_SIZE,
  type LeaderboardScope,
} from "@/lib/leaderboard";
import { db } from "./client";
import { resolveProfilePictures } from "./profile-photo";

const rankedRowSchema = z.object({
  user_id: z.string(),
  rank: z.coerce.number(),
  nickname: z.string(),
  province: z.string().nullable(),
  regency: z.string().nullable(),
  xp: z.coerce.number(),
  top_language_xp: z.coerce.number(),
  nusa_outfit: languageCodeSchema,
  photo_path: z.string().nullable(),
  avatar_expression: z.string().nullable(),
});

type RankedRow = z.infer<typeof rankedRowSchema>;

export type LeaderboardEntry = {
  userId: string;
  rank: number;
  nickname: string;
  region: string;
  xp: number;
  /** XP satu bahasa tertinggi; Lencana dihitung dari sini, bukan dari jumlah XP. */
  topLanguageXp: number;
  nusaOutfit: LanguageCode;
  photoUrl: string | null;
  isViewer: boolean;
};

export type Leaderboard = {
  entries: LeaderboardEntry[];
  /** Baris Akun yang membuka halaman, atau null bila XP-nya 0 di saringan ini. */
  viewer: LeaderboardEntry | null;
};

export type ViewerStanding = { rank: number; xp: number };

function languageFilter(scope: LeaderboardScope) {
  return scope === "all" ? sql`` : sql`AND language_code = ${scope}`;
}

// Seri diurutkan menurut waktu XP terakhir di saringan ini: yang lebih dulu mencapai XP itu berada di atas.
async function queryRankedRows(
  scope: LeaderboardScope,
  viewerId: string,
): Promise<RankedRow[]> {
  const rows = await db.execute(sql`
    WITH scores AS (
      SELECT user_id, SUM(xp) AS xp, MAX(xp) AS top_language_xp
      FROM user_languages
      WHERE role = 'learning' ${languageFilter(scope)}
      GROUP BY user_id
      HAVING SUM(xp) > 0
    ),
    reached AS (
      SELECT user_id, MAX(created_at) AS reached_at
      FROM xp_events
      WHERE TRUE ${languageFilter(scope)}
      GROUP BY user_id
    ),
    ranked AS (
      SELECT scores.user_id, scores.xp, scores.top_language_xp,
        profiles.nickname, profiles.province, profiles.regency,
        profiles.nusa_outfit, profiles.photo_path, profiles.avatar_expression,
        ROW_NUMBER() OVER (
          ORDER BY scores.xp DESC, reached.reached_at ASC NULLS LAST, scores.user_id
        ) AS rank
      FROM scores
      JOIN profiles ON profiles.id = scores.user_id AND profiles.onboarded_at IS NOT NULL
      LEFT JOIN reached ON reached.user_id = scores.user_id
    )
    SELECT * FROM ranked
    WHERE rank <= ${LEADERBOARD_SIZE} OR user_id = ${viewerId}
    ORDER BY rank
  `);
  return z.array(rankedRowSchema).parse(rows);
}

export async function getLeaderboard(
  scope: LeaderboardScope,
  viewerId: string,
): Promise<Leaderboard> {
  const rows = await queryRankedRows(scope, viewerId);
  const pictureSources = rows.map((row) => ({
    nusaOutfit: row.nusa_outfit,
    photoPath: row.photo_path,
    avatarExpression: row.avatar_expression,
  }));
  const pictureUrlOf = await resolveProfilePictures(pictureSources);
  const entries = rows.map((row, index): LeaderboardEntry => ({
    userId: row.user_id,
    rank: row.rank,
    nickname: row.nickname,
    region: formatRegion(row.regency, row.province),
    xp: row.xp,
    topLanguageXp: row.top_language_xp,
    nusaOutfit: row.nusa_outfit,
    photoUrl: pictureUrlOf(pictureSources[index]),
    isViewer: row.user_id === viewerId,
  }));

  return {
    entries: entries.filter(({ rank }) => rank <= LEADERBOARD_SIZE),
    viewer: entries.find(({ isViewer }) => isViewer) ?? null,
  };
}

/** Peringkat Akun sendiri di saringan Semua untuk kartu dashboard, tanpa menandatangani foto 10 besar. */
export async function getViewerStanding(
  viewerId: string,
): Promise<ViewerStanding | null> {
  const rows = await queryRankedRows("all", viewerId);
  const viewer = rows.find(({ user_id }) => user_id === viewerId);
  return viewer ? { rank: viewer.rank, xp: viewer.xp } : null;
}
