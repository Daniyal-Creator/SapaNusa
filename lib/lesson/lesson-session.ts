type LessonPhase = "answering" | "feedback" | "finished";

export type LessonSession = {
  questionCount: number;
  questionIndex: number;
  phase: LessonPhase;
  results: boolean[];
};

export type LessonEvent =
  | { type: "check"; isCorrect: boolean }
  | { type: "continue" }
  | { type: "reset" };

export function createLessonSession(questionCount: number): LessonSession {
  return { questionCount, questionIndex: 0, phase: "answering", results: [] };
}

export function reduceLessonSession(
  session: LessonSession,
  event: LessonEvent,
): LessonSession {
  switch (event.type) {
    case "check":
      return session.phase === "answering"
        ? {
            ...session,
            phase: "feedback",
            results: [...session.results, event.isCorrect],
          }
        : session;
    case "continue":
      if (session.phase !== "feedback") return session;
      return session.questionIndex === session.questionCount - 1
        ? { ...session, phase: "finished" }
        : {
            ...session,
            phase: "answering",
            questionIndex: session.questionIndex + 1,
          };
    case "reset":
      return createLessonSession(session.questionCount);
  }
}

export function getCorrectCount(session: LessonSession): number {
  return session.results.filter(Boolean).length;
}
