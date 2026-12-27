import { describe, expect, it } from "vitest";
import { buildGuideInstructions } from "@/lib/ai/prompts";
import { TASKS_PER_SESSION } from "@/lib/tutor/practice-session";
import {
  getPracticeStory,
  getSceneIndex,
  getStoryForTopic,
  PRACTICE_STORY_IDS,
} from "@/lib/tutor/practice-story";
import { FREE_TOPIC_FOR_NUSA } from "@/lib/tutor/practice-topics";

describe("practice stories", () => {
  it("gives every story one scene per Tugas Bicara", () => {
    for (const id of PRACTICE_STORY_IDS) {
      expect(getPracticeStory(id).scenes).toHaveLength(TASKS_PER_SESSION);
    }
  });

  it("picks the story from the chosen topic", () => {
    expect(getStoryForTopic("Salam dan Perkenalan").id).toBe("kampung");
    expect(getStoryForTopic("Keluarga").id).toBe("rumah-simbah");
    expect(getStoryForTopic("Makanan").id).toBe("pasar");
    expect(getStoryForTopic("Tempat umum").id).toBe("festival");
    expect(getStoryForTopic(FREE_TOPIC_FOR_NUSA).id).toBe("pantai");
  });

  it("keeps the opening and the first task in the first scene", () => {
    expect(getSceneIndex(0)).toBe(0);
    expect(getSceneIndex(1)).toBe(0);
    expect(getSceneIndex(3)).toBe(2);
    expect(getSceneIndex(9)).toBe(TASKS_PER_SESSION - 1);
  });

  it("tells Nusa which role to play in the current scene", () => {
    const instructions = buildGuideInstructions({
      languageCode: "jv",
      level: 1,
      nickname: "Arya",
      topic: "Makanan",
      task: null,
      turn: "next-task",
      storyId: "pasar",
      sceneIndex: 2,
    });
    expect(instructions).toContain("Jajan di Pasar Pagi");
    expect(instructions).toContain("memerankan Penjual pecel");
  });
});
