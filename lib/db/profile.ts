import { and, desc, eq, inArray } from "drizzle-orm";
import {
  isPlaySource,
  PLAY_SOURCES,
  toPlayHistoryEntry,
  type PlayHistoryEntry,
} from "@/lib/play-history";
import {
  preferencesSchema,
  type Preferences,
} from "@/lib/validators/preferences";
import { db } from "./client";
import { profiles, xpEvents } from "./schema";

const PLAY_HISTORY_LIMIT = 10;

const preferenceColumns = {
  nusaOutfit: profiles.nusaOutfit,
  nusaVoice: profiles.nusaVoice,
  isCameraOffAtStart: profiles.isCameraOffAtStart,
  hasMascotEffects: profiles.hasMascotEffects,
};

export async function getPreferences(learnerId: string): Promise<Preferences> {
  const [row] = await db
    .select(preferenceColumns)
    .from(profiles)
    .where(eq(profiles.id, learnerId));
  return preferencesSchema.parse(row);
}

export async function updatePreferences(
  learnerId: string,
  patch: Partial<Preferences>,
): Promise<Preferences> {
  const [row] = await db
    .update(profiles)
    .set(patch)
    .where(eq(profiles.id, learnerId))
    .returning(preferenceColumns);
  return preferencesSchema.parse(row);
}

export async function getPlayHistory(
  learnerId: string,
): Promise<PlayHistoryEntry[]> {
  const events = await db
    .select({
      id: xpEvents.id,
      source: xpEvents.source,
      languageCode: xpEvents.languageCode,
      amount: xpEvents.amount,
      createdAt: xpEvents.createdAt,
    })
    .from(xpEvents)
    .where(
      and(
        eq(xpEvents.userId, learnerId),
        inArray(xpEvents.source, PLAY_SOURCES),
      ),
    )
    .orderBy(desc(xpEvents.createdAt))
    .limit(PLAY_HISTORY_LIMIT);
  return events.flatMap(({ source, ...event }) =>
    isPlaySource(source) ? [toPlayHistoryEntry({ ...event, source })] : [],
  );
}
