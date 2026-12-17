"use server";

import { refresh } from "next/cache";
import { getLearner } from "@/lib/db/learning";
import {
  joinLanguageGroup,
  leaveLanguageGroup,
} from "@/lib/db/language-groups";
import { languageCodeSchema } from "@/lib/languages";

export async function joinLanguageGroupAction(language: unknown) {
  const parsed = languageCodeSchema.safeParse(language);
  if (!parsed.success) return;
  const learner = await getLearner();
  await joinLanguageGroup(learner.id, parsed.data);
  refresh();
}

export async function leaveLanguageGroupAction(language: unknown) {
  const parsed = languageCodeSchema.safeParse(language);
  if (!parsed.success) return;
  const learner = await getLearner();
  await leaveLanguageGroup(learner.id, parsed.data);
  refresh();
}
