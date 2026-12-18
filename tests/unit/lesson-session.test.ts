import { describe, expect, it } from "vitest";
import {
  canOpenExplanation,
  createLessonSession,
  getCorrectCount,
  reduceLessonSession,
  type LessonEvent,
  type LessonSession,
} from "@/lib/lesson/lesson-session";

const correct: LessonEvent = { type: "check", isCorrect: true };
const wrong: LessonEvent = { type: "check", isCorrect: false };
const proceed: LessonEvent = { type: "continue" };
const openExplanation: LessonEvent = { type: "openExplanation" };
const closeExplanation: LessonEvent = { type: "closeExplanation" };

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
      showsExplanation: false,
      startsWithExplanation: false,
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
      showsExplanation: false,
      startsWithExplanation: false,
    });
  });
});

describe("Penjelasan in a lesson session", () => {
  it("starts on the Penjelasan when asked and ignores answers there", () => {
    const session = createLessonSession(3, { startsWithExplanation: true });

    expect(session).toMatchObject({
      showsExplanation: true,
      phase: "answering",
      questionIndex: 0,
    });
    expect(run(session, correct)).toBe(session);
  });

  it("moves to the first question when the Penjelasan is closed", () => {
    const session = run(
      createLessonSession(3, { startsWithExplanation: true }),
      closeExplanation,
    );

    expect(session.showsExplanation).toBe(false);
    expect(run(session, correct).phase).toBe("feedback");
  });

  it("shows the Penjelasan again after a reset of an unfinished lesson", () => {
    const answered = run(
      createLessonSession(3, { startsWithExplanation: true }),
      closeExplanation,
      correct,
    );

    expect(reduceLessonSession(answered, { type: "reset" })).toMatchObject({
      showsExplanation: true,
      questionIndex: 0,
      results: [],
    });
  });

  it("opens the Penjelasan again before the first answer", () => {
    const session = run(createLessonSession(3), openExplanation);

    expect(session.showsExplanation).toBe(true);
  });

  it("keeps the Penjelasan closed in the middle of the questions", () => {
    const checked = run(createLessonSession(3), correct);
    const secondQuestion = run(checked, proceed);

    expect(canOpenExplanation(checked)).toBe(false);
    expect(run(checked, openExplanation)).toBe(checked);
    expect(run(secondQuestion, openExplanation)).toBe(secondQuestion);
  });

  it("opens the Penjelasan from the result and returns to it unchanged", () => {
    const finished = run(createLessonSession(1), wrong, proceed);
    const reading = run(finished, openExplanation);

    expect(reading.showsExplanation).toBe(true);
    expect(run(reading, closeExplanation)).toEqual(finished);
  });

  it("allows reset to skip Penjelasan after the lesson has been completed", () => {
    const finished = run(
      createLessonSession(1, { startsWithExplanation: true }),
      closeExplanation,
      correct,
      proceed,
    );

    expect(
      reduceLessonSession(finished, {
        type: "reset",
        startsWithExplanation: false,
      }),
    ).toMatchObject({
      phase: "answering",
      questionIndex: 0,
      results: [],
      showsExplanation: false,
      startsWithExplanation: false,
    });
  });
});
