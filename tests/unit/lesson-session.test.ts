import { describe, expect, it } from "vitest";
import {
  createLessonSession,
  getCorrectCount,
  reduceLessonSession,
  type LessonEvent,
  type LessonSession,
} from "@/lib/lesson/lesson-session";

const correct: LessonEvent = { type: "check", isCorrect: true };
const wrong: LessonEvent = { type: "check", isCorrect: false };
const proceed: LessonEvent = { type: "continue" };

function run(session: LessonSession, ...events: LessonEvent[]) {
  return events.reduce(reduceLessonSession, session);
}

describe("reduceLessonSession", () => {
  it("starts on the first question without any result", () => {
    expect(createLessonSession(3)).toEqual({
      questionCount: 3,
      questionIndex: 0,
      phase: "answering",
      results: [],
    });
  });

  it("shows feedback after a check and records the result", () => {
    const session = run(createLessonSession(3), wrong);

    expect(session.phase).toBe("feedback");
    expect(session.results).toEqual([false]);
  });

  it("moves to the next question after the feedback", () => {
    const session = run(createLessonSession(3), correct, proceed);

    expect(session).toMatchObject({ phase: "answering", questionIndex: 1 });
  });

  it("finishes after the last question's feedback", () => {
    const session = run(
      createLessonSession(2),
      correct,
      proceed,
      wrong,
      proceed,
    );

    expect(session.phase).toBe("finished");
    expect(session.results).toEqual([true, false]);
    expect(getCorrectCount(session)).toBe(1);
  });

  it("ignores a second check before continuing", () => {
    const checked = run(createLessonSession(3), wrong);

    expect(run(checked, correct)).toBe(checked);
  });

  it("ignores continue while a question is still open", () => {
    const session = createLessonSession(3);

    expect(run(session, proceed)).toBe(session);
  });

  it("ignores events once the lesson is finished", () => {
    const finished = run(createLessonSession(1), correct, proceed);

    expect(run(finished, correct, proceed)).toBe(finished);
  });

  it("resets back to the first question when replaying a lesson", () => {
    const finished = run(
      createLessonSession(2),
      correct,
      proceed,
      wrong,
      proceed,
    );

    expect(reduceLessonSession(finished, { type: "reset" })).toEqual({
      questionCount: 2,
      questionIndex: 0,
      phase: "answering",
      results: [],
    });
  });
});
