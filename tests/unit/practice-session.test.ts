import { describe, expect, it } from "vitest";
import {
  advancePracticeSession,
  getNusaExpression,
  startPracticeSession,
  type PracticeEvent,
  type PracticeSession,
} from "@/lib/tutor/practice-session";
import type { Correction } from "@/lib/tutor/correction";

const TASK = "Ceritakan sarapanmu tadi pagi.";
const CORRECT_SENTENCE = "Kula sampun sarapan sekul pecel.";
const MISTAKE: Correction = {
  learnerSentence: "Kula sampun sarapan sega pecel.",
  mistakes: [
    {
      word: "sega",
      correction: "sekul",
      explanation: "Krama dari sega adalah sekul.",
      type: "politeness",
    },
  ],
  correctedSentence: CORRECT_SENTENCE,
};

function run(events: PracticeEvent[], session = startPracticeSession("voice")) {
  let actions: ReturnType<typeof advancePracticeSession>["actions"] = [];
  for (const event of events) {
    ({ session, actions } = advancePracticeSession(session, event));
  }
  return { session, actions };
}

const OPENED: PracticeEvent[] = [
  { type: "topic-chosen", topic: "Sarapan" },
  { type: "task-given", task: TASK },
];

const WRONG_ANSWER: PracticeEvent[] = [
  { type: "answer-heard", text: MISTAKE.learnerSentence },
  {
    type: "answer-judged",
    verdict: "needs-fix",
    correctSentence: CORRECT_SENTENCE,
    focusWords: ["sekul"],
    corrections: [MISTAKE],
  },
];

const FAILED_IMITATION: PracticeEvent = {
  type: "imitation-checked",
  result: { passed: false, missedFocusWords: ["sekul"], score: 80 },
};

function completeTask(): PracticeEvent[] {
  return [
    { type: "answer-heard", text: "Kula sampun sarapan." },
    { type: "answer-judged", verdict: "correct", corrections: [] },
    { type: "task-given", task: TASK },
  ];
}

describe("practice session", () => {
  it("asks Nusa to open the session once a topic is chosen", () => {
    const { session, actions } = run([OPENED[0]]);

    expect(session.topic).toBe("Sarapan");
    expect(session.phase).toBe("waiting-for-nusa");
    expect(actions).toEqual([{ type: "ask-nusa", turn: "opening" }]);
  });

  it("waits for an answer to the first Tugas Bicara", () => {
    const { session } = run(OPENED);

    expect(session).toMatchObject({
      phase: "awaiting-answer",
      task: TASK,
      taskNumber: 1,
    });
  });

  it("sends a heard answer to Nusa for judging", () => {
    const { session, actions } = run([
      ...OPENED,
      { type: "answer-heard", text: "Kula sampun sarapan." },
    ]);

    expect(session.phase).toBe("waiting-for-nusa");
    expect(actions).toEqual([
      { type: "ask-nusa", turn: "answer", learnerText: "Kula sampun sarapan." },
    ]);
  });

  it("completes the task on a correct answer and asks for the next one", () => {
    const { session, actions } = run([
      ...OPENED,
      { type: "answer-heard", text: "Kula sampun sarapan." },
      { type: "answer-judged", verdict: "correct", corrections: [] },
    ]);

    expect(session.completedTasks).toBe(1);
    expect(session.mood).toBe("proud");
    expect(session.report.correctSentences).toEqual(["Kula sampun sarapan."]);
    expect(actions).toEqual([
      { type: "ask-nusa", turn: "next-task", previousOutcome: "passed" },
    ]);
  });

  it("asks for an imitation of the Contoh Benar after a wrong answer", () => {
    const { session, actions } = run([...OPENED, ...WRONG_ANSWER]);

    expect(session.phase).toBe("awaiting-imitation");
    expect(session.imitation).toEqual({
      correctSentence: CORRECT_SENTENCE,
      focusWords: ["sekul"],
      chancesLeft: 2,
    });
    expect(session.mood).toBe("encouraging");
    expect(session.report.corrections).toEqual([MISTAKE]);
    expect(actions).toEqual([]);
  });

  it("treats an Indonesian answer like a wrong one", () => {
    const { session } = run([
      ...OPENED,
      { type: "answer-heard", text: "Saya sudah sarapan." },
      {
        type: "answer-judged",
        verdict: "indonesian",
        correctSentence: CORRECT_SENTENCE,
        focusWords: [],
        corrections: [],
      },
    ]);

    expect(session.phase).toBe("awaiting-imitation");
  });

  it("keeps the task open when a fix comes without a Contoh Benar", () => {
    const { session } = run([
      ...OPENED,
      { type: "answer-heard", text: "Aku wis sarapan." },
      { type: "answer-judged", verdict: "needs-fix", corrections: [] },
    ]);

    expect(session.phase).toBe("awaiting-answer");
  });

  it.each(["too-short", "off-topic"] as const)(
    "keeps the same task open after a %s answer",
    (verdict) => {
      const { session, actions } = run([
        ...OPENED,
        { type: "answer-heard", text: "Inggih." },
        { type: "answer-judged", verdict, corrections: [] },
      ]);

      expect(session).toMatchObject({
        phase: "awaiting-answer",
        task: TASK,
        completedTasks: 0,
      });
      expect(actions).toEqual([]);
    },
  );

  it("completes the task when the imitation passes", () => {
    const { session, actions } = run([
      ...OPENED,
      ...WRONG_ANSWER,
      {
        type: "imitation-checked",
        result: { passed: true, missedFocusWords: [], score: 100 },
      },
    ]);

    expect(session.completedTasks).toBe(1);
    expect(session.imitation).toBeNull();
    expect(session.mood).toBe("proud");
    expect(session.report.correctSentences).toEqual([CORRECT_SENTENCE]);
    expect(actions).toEqual([
      { type: "ask-nusa", turn: "next-task", previousOutcome: "passed" },
    ]);
  });

  it("replays only the missed focus words when the rest was right", () => {
    const { session, actions } = run([
      ...OPENED,
      ...WRONG_ANSWER,
      FAILED_IMITATION,
    ]);

    expect(session.imitation?.chancesLeft).toBe(1);
    expect(actions).toEqual([{ type: "replay-focus-words", words: ["sekul"] }]);
  });

  it("replays the whole Contoh Benar when more than the focus words were missed", () => {
    const { actions } = run([
      ...OPENED,
      ...WRONG_ANSWER,
      {
        type: "imitation-checked",
        result: { passed: false, missedFocusWords: ["sekul"], score: 40 },
      },
    ]);

    expect(actions).toEqual([{ type: "replay-correct-sentence" }]);
  });

  it("moves on with encouragement after both chances are used", () => {
    const { session, actions } = run([
      ...OPENED,
      ...WRONG_ANSWER,
      FAILED_IMITATION,
      FAILED_IMITATION,
    ]);

    expect(session.completedTasks).toBe(1);
    expect(session.report.missedImitations).toEqual([CORRECT_SENTENCE]);
    expect(actions).toEqual([
      { type: "ask-nusa", turn: "next-task", previousOutcome: "gave-up" },
    ]);
  });

  it("asks the learner to repeat an unclear answer without using a chance", () => {
    const { session, actions } = run([
      ...OPENED,
      ...WRONG_ANSWER,
      { type: "unclear" },
    ]);

    expect(session.phase).toBe("awaiting-imitation");
    expect(session.imitation?.chancesLeft).toBe(2);
    expect(actions).toEqual([{ type: "ask-to-repeat" }]);
  });

  it("closes the session after the fifth task", () => {
    const events = [...OPENED];
    for (let task = 1; task < 5; task += 1) events.push(...completeTask());
    events.push(
      { type: "answer-heard", text: "Kula sampun sarapan." },
      { type: "answer-judged", verdict: "correct", corrections: [] },
    );
    const { session, actions } = run(events);

    expect(session.taskNumber).toBe(5);
    expect(session.completedTasks).toBe(5);
    expect(session.phase).toBe("closing");
    expect(actions).toEqual([
      { type: "ask-nusa", turn: "closing", previousOutcome: "passed" },
    ]);
  });

  it("counts the next task once Nusa gives it", () => {
    const { session } = run([...OPENED, ...completeTask()]);

    expect(session).toMatchObject({ taskNumber: 2, phase: "awaiting-answer" });
  });

  it("closes early when the learner stops", () => {
    const { session, actions } = run([
      ...OPENED,
      ...completeTask(),
      { type: "stopped" },
    ]);

    expect(session.phase).toBe("closing");
    expect(actions).toEqual([{ type: "ask-nusa", turn: "closing" }]);
  });

  it("finishes and saves the completed task count after Nusa closes", () => {
    const { session, actions } = run([
      ...OPENED,
      ...completeTask(),
      { type: "stopped" },
      { type: "closed" },
    ]);

    expect(session.phase).toBe("finished");
    expect(actions).toEqual([{ type: "save-session", completedTasks: 1 }]);
  });

  it("keeps the current task and chances when switching to Ngobrol Teks", () => {
    const { session } = run([
      ...OPENED,
      ...WRONG_ANSWER,
      FAILED_IMITATION,
      { type: "method-changed", method: "text" },
    ]);

    expect(session).toMatchObject({
      method: "text",
      phase: "awaiting-imitation",
      task: TASK,
      imitation: { chancesLeft: 1 },
    });
  });

  it("ignores events that do not fit the current phase", () => {
    const start = startPracticeSession("voice");
    const { session, actions } = run(
      [{ type: "answer-heard", text: "Kula" }],
      start,
    );

    expect(session).toBe(start);
    expect(actions).toEqual([]);
  });
});

describe("getNusaExpression", () => {
  function sessionAfter(events: PracticeEvent[]): PracticeSession {
    return run(events).session;
  }

  it("listens while the learner records", () => {
    expect(getNusaExpression(sessionAfter(OPENED), { isRecording: true })).toBe(
      "listening",
    );
  });

  it("thinks while waiting for Nusa", () => {
    expect(
      getNusaExpression(
        sessionAfter([...OPENED, { type: "answer-heard", text: "Kula" }]),
        { isRecording: false },
      ),
    ).toBe("thinking");
  });

  it("is proud after a correct answer and encouraging after a mistake", () => {
    expect(
      getNusaExpression(sessionAfter([...OPENED, ...completeTask()]), {
        isRecording: false,
      }),
    ).toBe("proud");
    expect(
      getNusaExpression(sessionAfter([...OPENED, ...WRONG_ANSWER]), {
        isRecording: false,
      }),
    ).toBe("encouraging");
  });

  it("is neutral at the start", () => {
    expect(
      getNusaExpression(startPracticeSession("voice"), { isRecording: false }),
    ).toBe("neutral");
  });
});
