import { generateText, Output } from "ai";
import type { RoleplayCard } from "@/lib/db/roleplay-cards";
import {
  topicCheckSchema,
  type TopicCheck,
} from "@/lib/game/roleplay-session-events";
import { getTutorModel } from "./model";
import { buildTopicCheckInstructions } from "./prompts";

export async function checkTopic(
  card: RoleplayCard,
  lines: string[],
): Promise<TopicCheck> {
  const { output } = await generateText({
    model: getTutorModel(),
    instructions: buildTopicCheckInstructions(card),
    prompt: lines.join("\n"),
    output: Output.object({ schema: topicCheckSchema }),
  });
  return output;
}
